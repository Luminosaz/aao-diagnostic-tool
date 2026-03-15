import { CrossModelComparison } from "@/components/cross-model-comparison";
import { Badge } from "@/components/ui/badge";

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
    </main>
  );
}
