import { CrossModelComparison } from "@/components/cross-model-comparison";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BenchmarkPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="rounded-[36px] border border-slate-200 bg-white px-6 py-10 shadow-panel sm:px-10">
        <Badge variant="default" className="mb-4">
          Cross-Model Benchmark
        </Badge>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-950">
          跨模型 Selection 对比
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
          同一个 MCP 工具在不同大模型上的被选中率完全不同。基于 626 次真实 benchmark 测试
          （Claude Sonnet 4 vs GPT-4o），揭示跨模型 tool selection 的行为差异。
        </p>
      </section>

      <CrossModelComparison />

      <Card className="border-slate-200 bg-white">
        <CardHeader className="gap-4 border-b border-slate-100 bg-slate-50/60">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary">Methodology</Badge>
            <CardTitle>方法论说明</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <section className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <Badge variant="default" className="mb-3 w-fit">测试方法</Badge>
            <p className="text-sm leading-7 text-slate-700">
              52 个真实 MCP 工具，按功能分为 10 个类别；每轮测试都会把同类别工具同时呈现给 Agent 做选择。
            </p>
          </section>
          <section className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <Badge variant="default" className="mb-3 w-fit">模型版本</Badge>
            <p className="text-sm leading-7 text-slate-700">
              Claude Sonnet 4 和 GPT-4o。
            </p>
          </section>
          <section className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <Badge variant="default" className="mb-3 w-fit">数据规模</Badge>
            <p className="text-sm leading-7 text-slate-700">
              共 626 次测试，使用竞争环境的 pool 条件统计结果。
            </p>
          </section>
          <section className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <Badge variant="default" className="mb-3 w-fit">评价指标</Badge>
            <div className="space-y-2 text-sm leading-7 text-slate-700">
              <p><span className="font-medium text-slate-950">Selection Rate</span>：被正确选中。</p>
              <p><span className="font-medium text-slate-950">Invocation Rate</span>：被调用但可能选错。</p>
              <p><span className="font-medium text-slate-950">Mention Rate</span>：被提及但未调用。</p>
            </div>
          </section>
          <div className="md:col-span-2">
            <p className="text-sm text-slate-500">
              来源：
              {" "}
              <a
                href="https://github.com/smithery-ai/mcp-tool-selection-benchmark"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline underline-offset-4"
              >
                mcp-tool-selection-benchmark
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
