import { StatsDashboard } from "@/components/stats-dashboard";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="rounded-[36px] border border-slate-200 bg-white px-6 py-10 shadow-panel sm:px-10">
        <Badge variant="default" className="mb-4">
          Dashboard
        </Badge>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-950">
          AAO 诊断概览
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
          这里展示 mock 统计数据，帮助你快速观察当前工具定义最常见的结构问题和 description 风险。
        </p>
      </section>

      <StatsDashboard />
    </main>
  );
}
