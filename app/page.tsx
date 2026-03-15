import { DiagnosticWorkbench } from "@/components/diagnostic-workbench";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="relative overflow-hidden rounded-[36px] border border-slate-200 bg-white px-6 py-10 shadow-panel sm:px-10 lg:px-12 lg:py-14">
        <div className="absolute inset-0 -z-0 bg-grid-fade bg-[size:24px_24px] opacity-30" />
        <div className="absolute right-0 top-0 -z-0 h-48 w-48 rounded-full bg-cyan-100 blur-3xl" />
        <div className="absolute bottom-0 left-0 -z-0 h-52 w-52 rounded-full bg-blue-100 blur-3xl" />
        <div className="relative z-10 max-w-4xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-primary">
            AAO Diagnostic Tool
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Agent Acquisition Optimization
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
            让你的 MCP 工具被 Agent 发现、选中、成功调用。粘贴 tool 定义 JSON，
            立即得到 Schema 诊断、description 评分和可复制的优化改写建议。
          </p>
        </div>
      </section>

      <DiagnosticWorkbench />
    </main>
  );
}
