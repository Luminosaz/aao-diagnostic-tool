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

export interface AgentPerspective {
  estimatedSelectionRate: number;
  perspective: string;
  riskFactors: string[];
}

export interface DiagnoseResult {
  toolName: string;
  totalScore: number;
  schemaHealth: SchemaHealth;
  descriptionQuality: DescriptionQuality;
  agentPerspective?: AgentPerspective;
  suggestions: SuggestionSet;
  inspectedAt: string;
}

export interface DashboardTrendPoint {
  label: string;
  score: number;
  inspectedAt: string;
}

export interface DashboardIssueStat {
  code: string;
  count: number;
}

export interface DashboardStats {
  analyzedTools: number;
  averageScore: number;
  totalDiagnoses: number;
  recentTrend: DashboardTrendPoint[];
  commonIssues: DashboardIssueStat[];
}

export interface TaskScenario {
  id: string;
  label: string;
  description: string;
  keywords: string[];
}

export interface CompareExample {
  id: string;
  label: string;
  description: string;
  left: ToolDefinition;
  right: ToolDefinition;
}

export interface AgentSelectionDimension {
  key: "match" | "complexity" | "defaults" | "clarity";
  label: string;
  left: number;
  right: number;
  detail: string;
}

export interface AgentSimulationResult {
  selectedSide: "left" | "right" | "tie";
  selectedToolName: string;
  selectedProbability: number;
  confidenceLabel: string;
  leftScore: number;
  rightScore: number;
  rationale: string[];
  dimensions: AgentSelectionDimension[];
}

export interface CompetitiveCompareResult {
  left: DiagnoseResult;
  right: DiagnoseResult;
  winner: "left" | "right" | "tie";
  scoreGap: number;
  scenario: TaskScenario;
  agentSimulation: AgentSimulationResult;
}
