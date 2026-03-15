import { DiagnosticWorkbench } from "@/components/diagnostic-workbench";
import Link from "next/link";

const heroStats = [
  { value: "34%", label: "任务成功率" },
  { value: "62.3%", label: "选择准确率" },
  { value: "35%", label: "不可见失败率" },
];

const featureHighlights = [
  {
    title: "Schema 诊断",
    description: "识别必填参数过多、默认值缺失、命名歧义和嵌套过深等结构问题。",
  },
  {
    title: "Description 评分",
    description: "从清晰度、语义密度、场景覆盖度和差异化四个维度评估可发现性。",
  },
  {
    title: "竞品对比",
    description: "把你的工具和更优定义放到同一任务场景里做 agent 选择对比。",
    href: "/compare",
  },
];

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
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[24px] border border-slate-200/80 bg-white/80 px-5 py-4 backdrop-blur"
              >
                <p className="font-heading text-3xl font-semibold text-slate-950">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {featureHighlights.map((feature) => {
          const content = (
            <div className="h-full rounded-[28px] border border-slate-200 bg-white p-6 shadow-panel transition-colors hover:border-primary/30">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
                Feature
              </p>
              <h2 className="mt-4 font-heading text-2xl font-semibold text-slate-950">
                {feature.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
              {feature.href ? (
                <p className="mt-5 text-sm font-medium text-primary">进入对比分析</p>
              ) : null}
            </div>
          );

          return feature.href ? (
            <Link key={feature.title} href={feature.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={feature.title}>{content}</div>
          );
        })}
      </section>

      <DiagnosticWorkbench />
    </main>
  );
}
