import type { MockStatsResponse, ToolDefinition } from "@/lib/types";

export const SAMPLE_TOOLS: Record<string, ToolDefinition> = {
  good: {
    name: "swap_tokens",
    description:
      "Swap an input token into a target token using a quoted amount and slippage guard. Use this tool when an agent needs to execute a single-hop swap for a wallet that already has allowance configured. Provide the source token, destination token, input amount, and wallet address. Optional settings such as slippageBps and quoteSource have safe defaults. Example: swap 100 USDC into ETH before rebalancing a treasury wallet.",
    inputSchema: {
      type: "object",
      properties: {
        fromToken: {
          type: "string",
          description: "ERC-20 symbol or contract address for the source asset.",
        },
        toToken: {
          type: "string",
          description: "ERC-20 symbol or contract address for the destination asset.",
        },
        amountIn: {
          type: "string",
          description: "Human-readable amount of the source token to swap.",
        },
        walletAddress: {
          type: "string",
          description: "Wallet that will sign and receive the output token.",
        },
        slippageBps: {
          type: "integer",
          default: 50,
          description: "Maximum tolerated slippage in basis points.",
        },
        quoteSource: {
          type: "string",
          enum: ["aggregator", "dex"],
          default: "aggregator",
          description: "Preferred quote source if multiple routes are available.",
        },
      },
      required: ["fromToken", "toToken", "amountIn", "walletAddress"],
    },
  },
  schema: {
    name: "send_notification",
    description:
      "Send a notification to a user based on the provided payload and delivery settings.",
    inputSchema: {
      type: "object",
      properties: {
        usr: { type: "string" },
        channel: { type: "string" },
        msg: { type: "string" },
        priority: { type: "string" },
        locale: { type: "string" },
        templateId: { type: "string" },
        retryCount: { type: "integer" },
        deliveryWindow: { type: "string" },
        cfg: {
          type: "object",
          properties: {
            transport: {
              type: "object",
              properties: {
                vendor: {
                  type: "object",
                  properties: {
                    region: { type: "string" },
                  },
                },
              },
            },
          },
        },
      },
      required: [
        "usr",
        "channel",
        "msg",
        "priority",
        "locale",
        "templateId",
        "retryCount",
        "deliveryWindow",
      ],
    },
  },
  description: {
    name: "get_portfolio",
    description: "Get portfolio data",
    inputSchema: {
      type: "object",
      properties: {
        accountId: {
          type: "string",
          description: "Portfolio owner account identifier.",
        },
        includePositions: {
          type: "boolean",
          default: true,
          description: "Include open positions in the response.",
        },
        includePerformance: {
          type: "boolean",
          default: false,
          description: "Include trailing return metrics.",
        },
      },
      required: ["accountId"],
    },
  },
};

export const SAMPLE_TOOL_STRINGS = Object.fromEntries(
  Object.entries(SAMPLE_TOOLS).map(([key, value]) => [
    key,
    JSON.stringify(value, null, 2),
  ]),
);

export const MOCK_STATS: MockStatsResponse = {
  analyzedTools: 1428,
  averageScore: 76,
  successRate: 64,
  schemaWarningRate: 38,
  topIssue: "Descriptions are too generic for agent routing",
  recentScores: [82, 78, 91, 69, 74, 88, 72],
  commonIssues: [
    { label: "Too many required params", count: 96 },
    { label: "Missing defaults", count: 121 },
    { label: "Generic description", count: 189 },
    { label: "Weak boundary notes", count: 113 },
  ],
};
