import type { DashboardStats, DiagnoseResult } from "@/lib/types";

export const DIAGNOSIS_HISTORY_KEY = "aao-diagnosis-history";
const MAX_DIAGNOSIS_HISTORY = 50;

function isSchemaIssue(value: unknown): value is DiagnoseResult["schemaHealth"]["issues"][number] {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.code === "string" &&
    typeof candidate.level === "string" &&
    typeof candidate.message === "string"
  );
}

function isDiagnoseResult(value: unknown): value is DiagnoseResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const schemaHealth = candidate.schemaHealth as Record<string, unknown> | undefined;
  const descriptionQuality = candidate.descriptionQuality as Record<string, unknown> | undefined;
  const suggestions = candidate.suggestions as Record<string, unknown> | undefined;

  return (
    typeof candidate.toolName === "string" &&
    typeof candidate.totalScore === "number" &&
    typeof candidate.inspectedAt === "string" &&
    !!schemaHealth &&
    typeof schemaHealth.score === "number" &&
    Array.isArray(schemaHealth.issues) &&
    schemaHealth.issues.every(isSchemaIssue) &&
    !!descriptionQuality &&
    typeof descriptionQuality.total === "number" &&
    Array.isArray(descriptionQuality.findings) &&
    !!suggestions &&
    Array.isArray(suggestions.actions) &&
    typeof suggestions.rewrittenDescription === "string"
  );
}

export function readDiagnosisHistory(): DiagnoseResult[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(DIAGNOSIS_HISTORY_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isDiagnoseResult);
  } catch {
    return [];
  }
}

export function appendDiagnosisHistory(result: DiagnoseResult): DiagnoseResult[] {
  if (typeof window === "undefined") {
    return [];
  }

  const nextHistory = [...readDiagnosisHistory(), result].slice(-MAX_DIAGNOSIS_HISTORY);
  window.localStorage.setItem(DIAGNOSIS_HISTORY_KEY, JSON.stringify(nextHistory));
  return nextHistory;
}

export function buildDashboardStats(history: DiagnoseResult[]): DashboardStats {
  const uniqueTools = new Set(history.map((entry) => entry.toolName));
  const totalScore = history.reduce((sum, entry) => sum + entry.totalScore, 0);
  const recentEntries = history.slice(-7);
  const startIndex = Math.max(history.length - recentEntries.length + 1, 1);
  const recentTrend = recentEntries.map((entry, index) => ({
    label: `第 ${startIndex + index} 次`,
    score: entry.totalScore,
    inspectedAt: entry.inspectedAt,
  }));

  const issueCounts = new Map<string, number>();
  history.forEach((entry) => {
    entry.schemaHealth.issues.forEach((issue) => {
      issueCounts.set(issue.code, (issueCounts.get(issue.code) ?? 0) + 1);
    });
  });

  const commonIssues = [...issueCounts.entries()]
    .map(([code, count]) => ({ code, count }))
    .sort((left, right) => right.count - left.count || left.code.localeCompare(right.code))
    .slice(0, 5);

  return {
    analyzedTools: uniqueTools.size,
    averageScore: history.length === 0 ? 0 : Math.round((totalScore / history.length) * 10) / 10,
    totalDiagnoses: history.length,
    recentTrend,
    commonIssues,
  };
}
