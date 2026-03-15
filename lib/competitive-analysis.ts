import { diagnoseToolDefinition } from "@/lib/diagnostics";
import type {
  AgentSelectionDimension,
  AgentSimulationResult,
  CompetitiveCompareResult,
  TaskScenario,
  ToolDefinition,
} from "@/lib/types";

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "into",
  "from",
  "this",
  "that",
  "tool",
  "using",
  "use",
  "your",
  "when",
  "will",
  "data",
]);

export function runCompetitiveAnalysis(
  leftTool: ToolDefinition,
  rightTool: ToolDefinition,
  scenario: TaskScenario,
): CompetitiveCompareResult {
  const left = diagnoseToolDefinition(leftTool);
  const right = diagnoseToolDefinition(rightTool);
  const agentSimulation = simulateAgentChoice(leftTool, rightTool, scenario);
  const scoreGap = Math.abs(left.totalScore - right.totalScore);

  return {
    left,
    right,
    winner:
      left.totalScore === right.totalScore
        ? "tie"
        : left.totalScore > right.totalScore
          ? "left"
          : "right",
    scoreGap,
    scenario,
    agentSimulation,
  };
}

function simulateAgentChoice(
  leftTool: ToolDefinition,
  rightTool: ToolDefinition,
  scenario: TaskScenario,
): AgentSimulationResult {
  const leftDimensions = scoreSelectionDimensions(leftTool, scenario);
  const rightDimensions = scoreSelectionDimensions(rightTool, scenario);

  const leftScore = weightedSelectionScore(leftDimensions);
  const rightScore = weightedSelectionScore(rightDimensions);
  const selectedSide =
    Math.abs(leftScore - rightScore) < 0.5
      ? "tie"
      : leftScore > rightScore
        ? "left"
        : "right";

  const total = leftScore + rightScore;
  const selectedProbability =
    selectedSide === "tie"
      ? 50
      : Math.round(((selectedSide === "left" ? leftScore : rightScore) / total) * 100);

  const dimensions: AgentSelectionDimension[] = [
    {
      key: "match",
      label: "任务匹配度",
      left: leftDimensions.match,
      right: rightDimensions.match,
      detail: "description、tool 名称与任务关键词的直接重合度。",
    },
    {
      key: "complexity",
      label: "调用复杂度",
      left: leftDimensions.complexity,
      right: rightDimensions.complexity,
      detail: "必填参数越少、层级越浅，Agent 越愿意尝试。",
    },
    {
      key: "defaults",
      label: "默认值友好度",
      left: leftDimensions.defaults,
      right: rightDimensions.defaults,
      detail: "非关键参数默认值越全，首次调用成功率越高。",
    },
    {
      key: "clarity",
      label: "描述清晰度",
      left: leftDimensions.clarity,
      right: rightDimensions.clarity,
      detail: "description 是否明确动作、输入和适用场景。",
    },
  ];

  return {
    selectedSide,
    selectedToolName:
      selectedSide === "tie"
        ? "两者接近"
        : selectedSide === "left"
          ? leftTool.name
          : rightTool.name,
    selectedProbability,
    confidenceLabel: getConfidenceLabel(selectedProbability, selectedSide),
    leftScore,
    rightScore,
    rationale: buildSelectionRationale(leftTool, rightTool, scenario, leftDimensions, rightDimensions),
    dimensions,
  };
}

function scoreSelectionDimensions(tool: ToolDefinition, scenario: TaskScenario) {
  const description = `${tool.name} ${tool.description}`.toLowerCase();
  const tokens = new Set(tokenize(description));
  const schemaKeys = Object.keys(tool.inputSchema?.properties ?? {}).map((key) => key.toLowerCase());
  const schemaTokenSet = new Set(schemaKeys.flatMap((key) => tokenize(key)));
  const requiredCount = tool.inputSchema?.required?.length ?? 0;
  const parameterCount = Object.keys(tool.inputSchema?.properties ?? {}).length;
  const defaultCount = Object.values(tool.inputSchema?.properties ?? {}).filter(
    (value) => value.default !== undefined,
  ).length;
  const defaultCoverage =
    parameterCount === 0 ? 0 : Math.round((defaultCount / parameterCount) * 100);
  const depth = estimateDepth(tool.inputSchema, 1);

  let keywordHits = 0;

  for (const keyword of scenario.keywords) {
    const normalized = keyword.toLowerCase();
    if (tokens.has(normalized) || schemaTokenSet.has(normalized)) {
      keywordHits += 1;
      continue;
    }

    const compact = normalized.replace(/\s+/g, "");
    if (description.includes(compact)) {
      keywordHits += 0.75;
    }
  }

  const match = clamp(Math.round((keywordHits / scenario.keywords.length) * 100), 0, 100);
  const complexityPenalty = requiredCount * 9 + Math.max(0, parameterCount - 4) * 4 + Math.max(0, depth - 2) * 8;
  const complexity = clamp(100 - complexityPenalty, 10, 100);
  const defaults = clamp(Math.round(defaultCoverage * 0.9 + Math.max(0, 25 - requiredCount * 3)), 0, 100);
  const clarity = clamp(scoreClarity(tool.description), 0, 100);

  return { match, complexity, defaults, clarity };
}

function weightedSelectionScore(scores: {
  match: number;
  complexity: number;
  defaults: number;
  clarity: number;
}) {
  return Math.round(
    scores.match * 0.38 +
      scores.complexity * 0.24 +
      scores.defaults * 0.16 +
      scores.clarity * 0.22,
  );
}

function buildSelectionRationale(
  leftTool: ToolDefinition,
  rightTool: ToolDefinition,
  scenario: TaskScenario,
  leftScores: { match: number; complexity: number; defaults: number; clarity: number },
  rightScores: { match: number; complexity: number; defaults: number; clarity: number },
) {
  const reasons: string[] = [];
  const diffs = [
    {
      key: "match",
      label: "任务关键词匹配",
      delta: leftScores.match - rightScores.match,
      better:
        leftScores.match === rightScores.match
          ? null
          : leftScores.match > rightScores.match
            ? leftTool.name
            : rightTool.name,
    },
    {
      key: "complexity",
      label: "输入复杂度",
      delta: leftScores.complexity - rightScores.complexity,
      better:
        leftScores.complexity === rightScores.complexity
          ? null
          : leftScores.complexity > rightScores.complexity
            ? leftTool.name
            : rightTool.name,
    },
    {
      key: "defaults",
      label: "默认值覆盖",
      delta: leftScores.defaults - rightScores.defaults,
      better:
        leftScores.defaults === rightScores.defaults
          ? null
          : leftScores.defaults > rightScores.defaults
            ? leftTool.name
            : rightTool.name,
    },
    {
      key: "clarity",
      label: "描述清晰度",
      delta: leftScores.clarity - rightScores.clarity,
      better:
        leftScores.clarity === rightScores.clarity
          ? null
          : leftScores.clarity > rightScores.clarity
            ? leftTool.name
            : rightTool.name,
    },
  ]
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 3);

  reasons.push(`任务场景：${scenario.description}`);

  for (const item of diffs) {
    if (!item.better || Math.abs(item.delta) < 6) {
      reasons.push(`${item.label}差异不大，Agent 会更多依赖其他信号。`);
      continue;
    }

    reasons.push(`${item.better} 在${item.label}上更强，领先约 ${Math.abs(item.delta)} 分。`);
  }

  return reasons;
}

function tokenize(text: string) {
  return text
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

function estimateDepth(schema: ToolDefinition["inputSchema"], depth: number): number {
  if (!schema) {
    return 0;
  }

  let maxDepth = depth;

  if (schema.properties) {
    for (const child of Object.values(schema.properties)) {
      maxDepth = Math.max(maxDepth, estimateDepth(child, depth + 1));
    }
  }

  if (schema.items && !Array.isArray(schema.items)) {
    maxDepth = Math.max(maxDepth, estimateDepth(schema.items, depth + 1));
  }

  return maxDepth;
}

function scoreClarity(description: string) {
  const words = description.trim().split(/\s+/).filter(Boolean);
  const lower = description.toLowerCase();
  let score = 35;

  if (words.length >= 14) {
    score += 18;
  } else if (words.length >= 8) {
    score += 10;
  }

  if (/(use this tool|best for|example|optional|required|returns)/i.test(lower)) {
    score += 18;
  }

  if (/(swap|send|alert|portfolio|balance|wallet|team|token)/i.test(lower)) {
    score += 14;
  }

  if (words.length < 6) {
    score -= 18;
  }

  if (/get data|get portfolio data|tool for|handle request/i.test(lower)) {
    score -= 22;
  }

  return score;
}

function getConfidenceLabel(probability: number, selectedSide: "left" | "right" | "tie") {
  if (selectedSide === "tie") {
    return "几乎打平";
  }
  if (probability >= 74) {
    return "高置信选择";
  }
  if (probability >= 62) {
    return "中等置信";
  }
  return "轻微偏好";
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
