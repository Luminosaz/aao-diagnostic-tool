"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, BarChart3, Sparkles } from "lucide-react";

import { buildDashboardStats, readDiagnosisHistory } from "@/lib/diagnosis-history";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/lib/types";

const statIcons = [Sparkles, Activity];

export function StatsDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    setStats(buildDashboardStats(readDiagnosisHistory()));
  }, []);

  if (!stats) {
    return (
      <Card className="border-slate-200 bg-white">
        <CardContent className="p-6 text-sm text-slate-500">Loading dashboard…</CardContent>
      </Card>
    );
  }

  if (stats.totalDiagnoses === 0) {
    return (
      <Card className="border-slate-200 bg-white">
        <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
          <div className="rounded-full bg-primary/10 p-4 text-primary">
            <BarChart3 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-slate-950">
              还没有诊断历史
            </h2>
            <p className="max-w-xl text-sm leading-7 text-slate-500">
              先去 Diagnostic 页完成几次工具诊断，这里会自动生成你的分析概览、趋势变化和常见问题统计。
            </p>
          </div>
          <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
            去做一次诊断
          </Link>
        </CardContent>
      </Card>
    );
  }

  const cards = [
    {
      label: "已分析工具总数",
      value: stats.analyzedTools.toLocaleString(),
      hint: `累计 ${stats.totalDiagnoses} 次诊断记录`,
    },
    { label: "平均分", value: `${stats.averageScore}`, hint: "基于全部历史诊断结果" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = statIcons[index];

          return (
            <Card key={card.label} className="border-slate-200 bg-white">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{card.label}</Badge>
                  <Icon className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="font-heading text-4xl font-semibold text-slate-950">
                  {card.value}
                </p>
                <p className="mt-2 text-sm text-slate-500">{card.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>最近 7 次诊断趋势</CardTitle>
            <CardDescription>按诊断时间顺序展示最近 7 次总分变化</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.recentTrend.map((entry) => (
              <div key={`${entry.inspectedAt}-${entry.label}`} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-slate-500">{entry.label}</span>
                    <p className="text-xs text-slate-400">{entry.inspectedAt}</p>
                  </div>
                  <span className="font-medium text-slate-950">{entry.score}</span>
                </div>
                <Progress
                  value={entry.score}
                  indicatorClassName={
                    entry.score >= 80
                      ? "bg-emerald-500"
                      : entry.score >= 60
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>最常见问题统计</CardTitle>
            <CardDescription>从历史记录中的 `issues.code` 聚合出现频次</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {stats.commonIssues.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-sm leading-7 text-slate-500">
                当前历史记录里还没有累计到明确的 schema issue code。继续做更多诊断后，这里会显示高频问题。
              </div>
            ) : (
              stats.commonIssues.map((issue) => (
                <div key={issue.code} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <p className="font-medium text-slate-900">{issue.code}</p>
                    <Badge variant="warning">{issue.count}</Badge>
                  </div>
                  <Progress
                    value={(issue.count / Math.max(stats.commonIssues[0]?.count ?? 1, 1)) * 100}
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
