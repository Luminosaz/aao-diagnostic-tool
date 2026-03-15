import type { CompareExample, TaskScenario, ToolDefinition } from "@/lib/types";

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

export const COMPARE_TASK_SCENARIOS: TaskScenario[] = [
  {
    id: "swap",
    label: "Swap 100 USDC to ETH",
    description: "把 100 USDC 兑换成 ETH，优先选择可直接完成单次 swap 的工具。",
    keywords: ["swap", "usdc", "eth", "token", "wallet", "amount"],
  },
  {
    id: "alert",
    label: "Send alert to team",
    description: "向团队发送提醒消息，优先选择更适合通知和协作场景的工具。",
    keywords: ["send", "alert", "team", "message", "channel", "notify"],
  },
  {
    id: "portfolio",
    label: "Check my portfolio balance",
    description: "查看投资组合余额和持仓概览，优先选择对 portfolio/balance 最明确的工具。",
    keywords: ["portfolio", "balance", "account", "positions", "performance", "holdings"],
  },
];

export const COMPARE_EXAMPLES: CompareExample[] = [
  {
    id: "swap",
    label: "swap_tokens（好） vs 差的 swap 工具",
    description: "对比完整 swap 工具和一个名称模糊、参数重、默认值弱的竞品。",
    left: SAMPLE_TOOLS.good,
    right: {
      name: "swap_tool",
      description: "Tool for swap request processing.",
      inputSchema: {
        type: "object",
        properties: {
          src: { type: "string" },
          dst: { type: "string" },
          amt: { type: "string" },
          usr: { type: "string" },
          routeMode: { type: "string" },
          cfg: {
            type: "object",
            properties: {
              risk: {
                type: "object",
                properties: {
                  slippage: { type: "number" },
                },
              },
            },
          },
        },
        required: ["src", "dst", "amt", "usr", "routeMode"],
      },
    },
  },
  {
    id: "portfolio",
    label: "get_portfolio（好） vs 弱 portfolio 工具",
    description: "对比有明确输入和默认值的组合查询工具与只有一句 description 的弱工具。",
    left: {
      name: "get_portfolio",
      description:
        "Retrieve a portfolio balance snapshot for a specific account. Use this tool when an agent needs current balances, open positions, and optional trailing performance for a user account. Provide accountId, and rely on includePositions or includePerformance defaults when a quick balance check is enough. Example: check my portfolio balance before sending a rebalance update.",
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
          quoteCurrency: {
            type: "string",
            default: "USD",
            description: "Display currency for aggregated balances.",
          },
        },
        required: ["accountId"],
      },
    },
    right: {
      name: "portfolio_data",
      description: "Get portfolio data",
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string" },
          params: {
            type: "object",
            properties: {
              include: { type: "string" },
              mode: { type: "string" },
            },
          },
        },
        required: ["id", "params"],
      },
    },
  },
];
