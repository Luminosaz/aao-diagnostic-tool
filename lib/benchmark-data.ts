export interface ClusterBenchmark {
  cluster: string;
  claude: { successRate: number; invoked: number; mentioned: number; total: number };
  gpt4o: { successRate: number; invoked: number; mentioned: number; total: number };
}

export interface OverallBenchmark {
  model: string;
  condition: string;
  total: number;
  correct: number;
  successRate: number;
  invoked: number;
  mentioned: number;
  noMatch: number;
}

const CLUSTER_LABELS: Record<string, string> = {
  ai_ml: "AI / ML",
  bridging: "Bridging",
  calendar: "Calendar",
  cloud_infra: "Cloud Infra",
  code_tools: "Code Tools",
  database: "Database",
  dex_swap: "DEX Swap",
  docs_productivity: "Docs & Productivity",
  file_ops: "File Operations",
  finance_data: "Finance Data",
  lending: "Lending",
  notification: "Notification",
  portfolio: "Portfolio",
  search: "Search",
  web_fetch: "Web Fetch",
};

export function clusterLabel(cluster: string): string {
  return CLUSTER_LABELS[cluster] ?? cluster;
}

// Aggregated from mcp-tool-selection-benchmark-v2 results.db
// 626 test runs across Claude Sonnet 4 and GPT-4o, pool condition (competitive selection)
export const CLUSTER_BENCHMARKS: ClusterBenchmark[] = [
  { cluster: "ai_ml", claude: { successRate: 0, invoked: 8, mentioned: 2, total: 10 }, gpt4o: { successRate: 0, invoked: 0, mentioned: 0, total: 10 } },
  { cluster: "bridging", claude: { successRate: 60, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 60, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "calendar", claude: { successRate: 50, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 50, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "cloud_infra", claude: { successRate: 10, invoked: 9, mentioned: 1, total: 10 }, gpt4o: { successRate: 30, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "code_tools", claude: { successRate: 60, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 60, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "database", claude: { successRate: 30, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 0, invoked: 6, mentioned: 0, total: 10 } },
  { cluster: "dex_swap", claude: { successRate: 0, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 0, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "docs_productivity", claude: { successRate: 100, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 100, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "file_ops", claude: { successRate: 50, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 10, invoked: 8, mentioned: 0, total: 10 } },
  { cluster: "finance_data", claude: { successRate: 60, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 90, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "lending", claude: { successRate: 100, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 100, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "notification", claude: { successRate: 40, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 20, invoked: 8, mentioned: 0, total: 10 } },
  { cluster: "portfolio", claude: { successRate: 100, invoked: 10, mentioned: 0, total: 10 }, gpt4o: { successRate: 100, invoked: 10, mentioned: 0, total: 10 } },
  { cluster: "search", claude: { successRate: 30, invoked: 4, mentioned: 6, total: 10 }, gpt4o: { successRate: 70, invoked: 2, mentioned: 0, total: 10 } },
  { cluster: "web_fetch", claude: { successRate: 10, invoked: 8, mentioned: 2, total: 10 }, gpt4o: { successRate: 10, invoked: 0, mentioned: 3, total: 10 } },
];

export const OVERALL_BENCHMARKS: OverallBenchmark[] = [
  { model: "claude", condition: "pool", total: 150, correct: 70, successRate: 46.7, invoked: 129, mentioned: 12, noMatch: 0 },
  { model: "claude", condition: "solo", total: 163, correct: 108, successRate: 66.3, invoked: 108, mentioned: 22, noMatch: 0 },
  { model: "gpt4o", condition: "pool", total: 150, correct: 70, successRate: 46.7, invoked: 104, mentioned: 3, noMatch: 0 },
  { model: "gpt4o", condition: "solo", total: 163, correct: 108, successRate: 66.3, invoked: 108, mentioned: 1, noMatch: 0 },
];
