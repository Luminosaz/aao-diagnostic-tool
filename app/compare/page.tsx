import { CompetitiveCompare } from "@/components/competitive-compare";

export default function ComparePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="relative overflow-hidden rounded-[36px] border border-slate-200 bg-white px-6 py-10 shadow-panel sm:px-10 lg:px-12 lg:py-14">
        <div className="absolute inset-0 -z-0 bg-grid-fade bg-[size:24px_24px] opacity-30" />
        <div className="absolute right-0 top-0 -z-0 h-48 w-48 rounded-full bg-cyan-100 blur-3xl" />
        <div className="absolute bottom-0 left-0 -z-0 h-52 w-52 rounded-full bg-blue-100 blur-3xl" />
        <div className="relative z-10 max-w-4xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Competitive Compare
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            MCP 工具竞品对比
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
            把你的工具和竞品工具放到同一个决策面板里。AAO 诊断、Agent 选择模拟和维度条形图会直接显示谁更容易被选中。
          </p>
        </div>
      </section>

      <CompetitiveCompare />
    </main>
  );
}
