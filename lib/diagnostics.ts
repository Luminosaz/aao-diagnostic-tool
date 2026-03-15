import type {
  AgentPerspective,
  DescriptionQuality,
  DiagnoseResult,
  HealthStatus,
  JsonSchema,
  SchemaHealth,
  SchemaIssue,
  SuggestionSet,
  ToolDefinition,
} from "@/lib/types";

const AMBIGUOUS_NAMES = new Set([
  "cfg",
  "msg",
  "usr",
  "val",
  "obj",
  "info",
  "data",
  "item",
  "tmp",
  "misc",
  "param",
  "params",
  "opt",
  "opts",
]);

const ACTION_VERBS = [
  "create",
  "fetch",
  "retrieve",
  "send",
  "analyze",
  "diagnose",
  "search",
  "rank",
  "compare",
  "swap",
  "convert",
  "notify",
  "generate",
  "update",
  "validate",
  "calculate",
];

const SCENARIO_MARKERS = [
  "when",
  "before",
  "after",
  "if",
  "use this tool",
  "best for",
  "call this tool",
];

const COVERAGE_MARKERS = [
  "example",
  "e.g.",
  "for example",
  "returns",
  "accepts",
  "required",
  "optional",
  "must",
  "only",
  "cannot",
  "limit",
  "supports",
];

const GENERIC_DESCRIPTION_PATTERNS = [
  "get data",
  "get portfolio data",
  "fetch data",
  "manage data",
  "handle request",
  "process input",
  "tool for",
];

interface PropertyRecord {
  name: string;
  path: string;
  schema: JsonSchema;
}

export function diagnoseToolDefinition(tool: ToolDefinition): DiagnoseResult {
  const schemaHealth = analyzeSchema(tool);
  const descriptionQuality = scoreDescription(tool);
  const suggestions = buildSuggestions(tool, schemaHealth, descriptionQuality);
  const totalScore = Math.round(
    schemaHealth.score * 0.45 + descriptionQuality.total * 0.55,
  );
  const agentPerspective = buildAgentPerspective(
    tool,
    totalScore,
    schemaHealth,
    descriptionQuality,
  );

  return {
    toolName: tool.name,
    totalScore,
    schemaHealth,
    descriptionQuality,
    agentPerspective,
    suggestions,
    inspectedAt: new Date().toISOString(),
  };
}

function analyzeSchema(tool: ToolDefinition): SchemaHealth {
  const inputSchema = tool.inputSchema;
  const properties = inputSchema?.properties ?? {};
  const topLevelEntries = Object.entries(properties);
  const required = inputSchema?.required ?? [];
  const allProperties = collectProperties(inputSchema);
  const ambiguousParameters = allProperties
    .filter((property) => isAmbiguousParameterName(property.name))
    .map((property) => property.path);
  const defaultCount = topLevelEntries.filter(([, value]) => value.default !== undefined).length;
  const parameterCount = topLevelEntries.length;
  const requiredCount = required.length;
  const defaultCoverage = parameterCount === 0 ? 0 : Math.round((defaultCount / parameterCount) * 100);
  const nestingDepth = getSchemaDepth(inputSchema);

  const issues: SchemaIssue[] = [];
  let penalties = 0;

  if (requiredCount > 5) {
    const overage = requiredCount - 5;
    penalties += Math.min(28, 12 + overage * 4);
    issues.push({
      code: "required-params",
      level: requiredCount > 7 ? "critical" : "warning",
      message: `${requiredCount} 个必填参数会显著降低 agent 选择和填参成功率，建议压到 5 个以内。`,
    });
  }

  if (parameterCount > 0 && defaultCoverage === 0) {
    penalties += 18;
    issues.push({
      code: "default-coverage",
      level: "warning",
      message: "所有参数都没有默认值，agent 需要显式填满每个字段，调用摩擦较高。",
    });
  } else if (parameterCount > 0 && defaultCoverage < 30) {
    penalties += 10;
    issues.push({
      code: "default-coverage",
      level: "warning",
      message: `默认值覆盖率只有 ${defaultCoverage}% ，建议给非关键参数提供安全默认值。`,
    });
  }

  if (ambiguousParameters.length > 0) {
    penalties += Math.min(22, ambiguousParameters.length * 6);
    issues.push({
      code: "ambiguous-names",
      level: ambiguousParameters.length > 2 ? "critical" : "warning",
      message: `参数命名存在歧义：${ambiguousParameters.join(", ")}。优先改成完整、可推断含义的字段名。`,
    });
  }

  if (nestingDepth > 3) {
    penalties += Math.min(20, 10 + (nestingDepth - 3) * 4);
    issues.push({
      code: "deep-nesting",
      level: "warning",
      message: `Schema 嵌套深度达到 ${nestingDepth} 层，建议把高频输入拍平，减少 agent 组装 JSON 的难度。`,
    });
  }

  if (parameterCount === 0) {
    issues.push({
      code: "missing-schema",
      level: "warning",
      message: "未检测到顶层参数定义，诊断结果会偏保守。",
    });
    penalties += 12;
  }

  const score = Math.max(10, 100 - penalties);
  const status = resolveHealthStatus(score);

  return {
    score,
    status,
    summary: summarizeSchema(status, issues),
    requiredCount,
    parameterCount,
    defaultCoverage,
    ambiguousParameters,
    nestingDepth,
    issues,
  };
}

function scoreDescription(tool: ToolDefinition): DescriptionQuality {
  const description = tool.description.trim();
  const words = description
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean);
  const wordCount = words.length;
  const lowercase = description.toLowerCase();
  const uniqueInformativeWords = new Set(
    words
      .map((word) => word.toLowerCase().replace(/[^a-z0-9_-]/g, ""))
      .filter((word) => word.length >= 5),
  ).size;
  const verbHits = countKeywordHits(lowercase, ACTION_VERBS);
  const scenarioHits = countKeywordHits(lowercase, SCENARIO_MARKERS);
  const coverageHits = countKeywordHits(lowercase, COVERAGE_MARKERS);
  const genericHits = countKeywordHits(lowercase, GENERIC_DESCRIPTION_PATTERNS);
  const propertyMentions = Object.keys(tool.inputSchema?.properties ?? {}).filter((name) =>
    lowercase.includes(name.toLowerCase()),
  ).length;

  let clarity = 8;
  clarity += Math.min(10, verbHits * 4);
  clarity += Math.min(7, scenarioHits * 3);
  if (wordCount < 12) {
    clarity -= 7;
  }

  let density = 10;
  if (wordCount >= 18 && wordCount <= 70) {
    density += 10;
  } else if (wordCount > 70) {
    density += 6;
  } else if (wordCount < 8) {
    density -= 4;
  }
  const informativeRatio = wordCount === 0 ? 0 : uniqueInformativeWords / wordCount;
  if (informativeRatio >= 0.45) {
    density += 5;
  } else if (informativeRatio >= 0.3) {
    density += 3;
  }

  let coverage = 6;
  coverage += Math.min(11, coverageHits * 3);
  if (propertyMentions >= 2) {
    coverage += 5;
  }
  if (/\b(example|e\.g\.)\b/i.test(description)) {
    coverage += 3;
  }

  let differentiation = 11;
  differentiation += Math.min(6, propertyMentions * 2);
  if (/\d/.test(description)) {
    differentiation += 2;
  }
  if (genericHits > 0) {
    differentiation -= Math.min(10, genericHits * 6);
  }
  if (wordCount < 10) {
    differentiation -= 5;
  }

  clarity = clampScore(clarity, 0, 25);
  density = clampScore(density, 0, 25);
  coverage = clampScore(coverage, 0, 25);
  differentiation = clampScore(differentiation, 0, 25);

  const total = clarity + density + coverage + differentiation;
  const findings: string[] = [];

  if (clarity < 18) {
    findings.push("Description 缺少明确动作和触发场景，agent 很难判断何时优先选它。");
  }
  if (density < 18) {
    findings.push("信息密度偏低，描述没有充分压缩关键上下文、输入和结果。");
  }
  if (coverage < 18) {
    findings.push("缺少示例、限制条件或边界说明，容易造成错误调用。");
  }
  if (differentiation < 18) {
    findings.push("描述过于通用，和“获取数据”“处理请求”这类泛化工具不够区分。");
  }
  if (findings.length === 0) {
    findings.push("Description 已经覆盖了动作、场景、参数提示和默认行为，具备较好的 agent 可发现性。");
  }

  return {
    total,
    clarity,
    density,
    coverage,
    differentiation,
    findings,
    summary: summarizeDescription(total),
  };
}

function buildSuggestions(
  tool: ToolDefinition,
  schemaHealth: SchemaHealth,
  descriptionQuality: DescriptionQuality,
): SuggestionSet {
  const actions: string[] = [];

  if (schemaHealth.requiredCount > 5) {
    actions.push(
      `把必填参数从 ${schemaHealth.requiredCount} 个压缩到 5 个以内，把优先级、重试、展示类参数改成可选并提供默认值。`,
    );
  }

  if (schemaHealth.defaultCoverage < 30) {
    actions.push("给非核心开关、模式、来源和重试策略补上默认值，减少 agent 在未指定时的猜测成本。");
  }

  if (schemaHealth.ambiguousParameters.length > 0) {
    actions.push(
      `重命名含糊字段：${schemaHealth.ambiguousParameters.join(", ")}，避免缩写和“data/info/cfg”这类弱语义命名。`,
    );
  }

  if (schemaHealth.nestingDepth > 3) {
    actions.push("把深层嵌套对象拍平成顶层或二级结构，只保留必须的层次关系。");
  }

  if (descriptionQuality.clarity < 18) {
    actions.push("开头先写清楚具体动作，再补一句“在什么场景下调用”，不要只写抽象结果。");
  }

  if (descriptionQuality.coverage < 18) {
    actions.push("至少补一个使用示例或边界条件，例如输入限制、默认行为、失败前提。");
  }

  if (descriptionQuality.differentiation < 18) {
    actions.push("把领域特征写进 description，例如目标对象、关键输入和独特约束，而不是泛写“get data”。");
  }

  if (actions.length === 0) {
    actions.push("当前工具定义整体健康，可以继续围绕失败模式、速率限制和返回结构补充更细的边界说明。");
  }

  return {
    actions,
    rewrittenDescription: rewriteDescription(tool, schemaHealth, descriptionQuality),
  };
}

function rewriteDescription(
  tool: ToolDefinition,
  schemaHealth: SchemaHealth,
  descriptionQuality: DescriptionQuality,
) {
  const propertyNames = Object.keys(tool.inputSchema?.properties ?? {});
  const topFields = propertyNames.slice(0, 4).map(humanizeToken);
  const action = inferActionPhrase(tool.name);
  const keyInputs =
    topFields.length > 0
      ? `Key inputs: ${topFields.join(", ")}.`
      : "Keep the input payload focused and explicitly named.";
  const defaultSentence =
    schemaHealth.defaultCoverage >= 30
      ? "Non-critical options should keep safe defaults so agents can call the tool with minimal configuration."
      : "Add safe defaults for non-critical options so agents only need to provide the minimum viable payload.";
  const boundarySentence =
    descriptionQuality.coverage >= 18
      ? "Document examples, limits, and preconditions so routing agents can confidently select this tool."
      : "Include at least one example plus limits or preconditions so routing agents know when this tool is the right choice.";

  return `${action}. ${keyInputs} Use this tool when an agent needs a predictable outcome with a narrow invocation surface. ${defaultSentence} ${boundarySentence}`;
}

function buildAgentPerspective(
  tool: ToolDefinition,
  totalScore: number,
  schemaHealth: SchemaHealth,
  descriptionQuality: DescriptionQuality,
): AgentPerspective {
  const description = tool.description.toLowerCase();
  const hasExample = /\b(example|e\.g\.|for example)\b/i.test(tool.description);
  const hasBoundarySignal = /\b(boundary|limit|required)\b/i.test(description);
  const hasClearName = isSemanticallyClearToolName(tool.name);
  const estimatedSelectionRate = Math.min(
    100,
    totalScore + (hasExample ? 5 : 0) + (hasBoundarySignal ? 5 : 0) + (hasClearName ? 5 : 0),
  );
  const reasons: string[] = [];

  if (hasExample) {
    reasons.push("description 给了 example，agent 更容易把它映射到具体任务。");
  } else {
    reasons.push("description 没有 example，agent 缺少快速对号入座的样例。");
  }

  if (hasBoundarySignal) {
    reasons.push("description 提到了 boundary、limit 或 required，调用边界更清楚。");
  } else {
    reasons.push("description 没写 boundary、limit 或 required，边界感不足。");
  }

  if (hasClearName) {
    reasons.push("toolName 语义清晰且没有明显缩写，排序阶段更容易被选中。");
  } else {
    reasons.push("toolName 语义不够直白或带缩写，agent 可能先尝试别的工具。");
  }

  if (schemaHealth.requiredCount > 5) {
    reasons.push(`当前有 ${schemaHealth.requiredCount} 个必填参数，会抬高调用门槛。`);
  }

  if (descriptionQuality.coverage < 18) {
    reasons.push("Description 覆盖度偏低，agent 很难确认前置条件和失败边界。");
  }

  let label = "Agent大概率跳过";
  if (estimatedSelectionRate >= 80) {
    label = "Agent会优先选择此工具";
  } else if (estimatedSelectionRate >= 60) {
    label = "Agent可能选择但存在犹豫";
  }

  return {
    estimatedSelectionRate,
    perspective: `${label}。${reasons.slice(0, 2).join("；")}`,
    riskFactors: extractRiskFactors(schemaHealth, descriptionQuality),
  };
}

function inferActionPhrase(name: string) {
  const [prefix, ...rest] = name.split(/[_-]/);
  const nounPhrase = (rest.length > 0 ? rest : [prefix]).map(humanizeToken).join(" ");

  switch (prefix) {
    case "get":
    case "fetch":
    case "list":
      return `Retrieve ${nounPhrase}`;
    case "send":
    case "notify":
      return `Send ${nounPhrase}`;
    case "create":
    case "add":
      return `Create ${nounPhrase}`;
    case "update":
    case "set":
      return `Update ${nounPhrase}`;
    case "delete":
    case "remove":
      return `Delete ${nounPhrase}`;
    case "swap":
      return `Swap ${nounPhrase}`;
    case "analyze":
    case "diagnose":
      return `Analyze ${nounPhrase}`;
    default:
      return `Execute ${[prefix, ...rest].map(humanizeToken).join(" ")}`;
  }
}

function humanizeToken(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .trim()
    .replace(/^./, (char) => char.toLowerCase());
}

function isSemanticallyClearToolName(name: string) {
  const normalized = name.trim();
  const parts = normalized
    .split(/[_-]/)
    .flatMap((part) => part.split(/(?=[A-Z][a-z])/))
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

  if (parts.length === 0) {
    return false;
  }

  const hasShortAbbreviation = parts.some(
    (part) =>
      (part.length <= 2 && !["id", "ip", "ui"].includes(part)) || AMBIGUOUS_NAMES.has(part),
  );

  return !hasShortAbbreviation && parts.length >= 2;
}

function isAmbiguousParameterName(name: string) {
  const normalized = name.toLowerCase();

  if (AMBIGUOUS_NAMES.has(normalized)) {
    return true;
  }

  if (normalized.length <= 2 && !["id", "to", "ip"].includes(normalized)) {
    return true;
  }

  return false;
}

function extractRiskFactors(
  schemaHealth: SchemaHealth,
  descriptionQuality: DescriptionQuality,
) {
  const rawFactors = [
    ...schemaHealth.issues.map((issue) => issue.message),
    ...descriptionQuality.findings.filter(
      (finding) => !finding.includes("具备较好的 agent 可发现性"),
    ),
  ];

  const riskFactors = Array.from(new Set(rawFactors)).slice(0, 6);

  if (riskFactors.length > 0) {
    return riskFactors;
  }

  return ["未发现明显高风险项，当前定义对 agent 较友好。"];
}

function collectProperties(schema?: JsonSchema, prefix = ""): PropertyRecord[] {
  if (!schema?.properties) {
    return [];
  }

  return Object.entries(schema.properties).flatMap(([name, value]) => {
    const path = prefix ? `${prefix}.${name}` : name;

    return [{ name, path, schema: value }, ...collectProperties(value, path)];
  });
}

function getSchemaDepth(schema?: JsonSchema, depth = 1): number {
  if (!schema) {
    return 0;
  }

  let maxDepth = depth;

  if (schema.type === "object" && schema.properties) {
    for (const child of Object.values(schema.properties)) {
      maxDepth = Math.max(maxDepth, getSchemaDepth(child, depth + 1));
    }
  }

  if (schema.items && !Array.isArray(schema.items)) {
    maxDepth = Math.max(maxDepth, getSchemaDepth(schema.items, depth + 1));
  }

  for (const group of [schema.oneOf, schema.anyOf, schema.allOf]) {
    if (group) {
      for (const child of group) {
        maxDepth = Math.max(maxDepth, getSchemaDepth(child, depth + 1));
      }
    }
  }

  return maxDepth;
}

function countKeywordHits(text: string, keywords: string[]) {
  return keywords.reduce(
    (count, keyword) => (text.includes(keyword) ? count + 1 : count),
    0,
  );
}

function clampScore(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function resolveHealthStatus(score: number): HealthStatus {
  if (score >= 80) {
    return "healthy";
  }

  if (score >= 60) {
    return "warning";
  }

  return "critical";
}

function summarizeSchema(status: HealthStatus, issues: SchemaIssue[]) {
  if (status === "healthy") {
    return "Schema 结构清晰，输入复杂度适中，agent 可以较稳定地完成参数映射。";
  }

  if (issues.length === 0) {
    return "Schema 存在潜在可用性问题，建议补默认值并压缩输入复杂度。";
  }

  return issues[0]?.message ?? "Schema 需要进一步收敛。";
}

function summarizeDescription(score: number) {
  if (score >= 85) {
    return "Description 已经足够具体，具备较强的可检索性和工具区分度。";
  }

  if (score >= 65) {
    return "Description 基础合格，但还需要更明确的触发场景和边界说明。";
  }

  return "Description 过于模糊，agent 很难判断何时使用、需要什么输入、会得到什么结果。";
}

export function normalizeToolDefinition(payload: unknown): ToolDefinition {
  const candidate =
    payload && typeof payload === "object" && "toolDefinition" in payload
      ? (payload as { toolDefinition: unknown }).toolDefinition
      : payload;

  if (!candidate || typeof candidate !== "object") {
    throw new Error("请求体必须是一个 tool 定义 JSON 对象。");
  }

  const tool = candidate as Partial<ToolDefinition>;

  if (!tool.name || typeof tool.name !== "string") {
    throw new Error("tool.name 缺失或不是字符串。");
  }

  if (!tool.description || typeof tool.description !== "string") {
    throw new Error("tool.description 缺失或不是字符串。");
  }

  if (tool.inputSchema && typeof tool.inputSchema !== "object") {
    throw new Error("tool.inputSchema 必须是对象。");
  }

  return {
    ...tool,
    inputSchema: (tool.inputSchema as JsonSchema | undefined) ?? undefined,
  } as ToolDefinition;
}
