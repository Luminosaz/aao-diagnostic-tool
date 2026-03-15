export type Severity = "info" | "warning" | "critical";
export type HealthStatus = "healthy" | "warning" | "critical";

export interface JsonSchema {
  type?: string;
  description?: string;
  default?: unknown;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema | JsonSchema[];
  enum?: unknown[];
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  allOf?: JsonSchema[];
  [key: string]: unknown;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema?: JsonSchema;
  [key: string]: unknown;
}

export interface SchemaIssue {
  code: string;
  level: Severity;
  message: string;
}

export interface DescriptionQuality {
  total: number;
  clarity: number;
  density: number;
  coverage: number;
  differentiation: number;
  findings: string[];
  summary: string;
}

export interface SchemaHealth {
  score: number;
  status: HealthStatus;
  summary: string;
  requiredCount: number;
  parameterCount: number;
  defaultCoverage: number;
  ambiguousParameters: string[];
  nestingDepth: number;
  issues: SchemaIssue[];
}

export interface SuggestionSet {
  actions: string[];
  rewrittenDescription: string;
}

export interface DiagnoseResult {
  toolName: string;
  totalScore: number;
  schemaHealth: SchemaHealth;
  descriptionQuality: DescriptionQuality;
  suggestions: SuggestionSet;
  inspectedAt: string;
}

export interface MockStatsResponse {
  analyzedTools: number;
  averageScore: number;
  successRate: number;
  schemaWarningRate: number;
  topIssue: string;
  recentScores: number[];
  commonIssues: Array<{
    label: string;
    count: number;
  }>;
}
