"use client";

import { useEffect, useState } from "react";
import { Activity, BarChart3, CircleAlert, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { MockStatsResponse } from "@/lib/types";

const statIcons = [Sparkles, Activity, BarChart3, CircleAlert];

export function StatsDashboard() {
  const [stats, setStats] = useState<MockStatsResponse | null>(null);

  useEffect(() => {
    async function loadStats() {
      const response = await fetch("/api/stats");
      const payload = (await response.json()) as MockStatsResponse;
      setStats(payload);
    }

    void loadStats();
  }, []);

  if (!stats) {
    return (
      <Card className="border-slate-200 bg-white">
        <CardContent className="p-6 text-sm text-slate-500">Loading dashboard…</CardContent>
      </Card>
    );
  }

  const cards = [
    { label: "已分析工具数", value: stats.analyzedTools.toLocaleString(), hint: "近 30 天累计" },
    { label: "平均分", value: `${stats.averageScore}`, hint: "跨工具平均 AAO 分" },
    { label: "调用成功率", value: `${stats.successRate}%`, hint: "Mock conversion to successful tool calls" },
    { label: "Schema 警告率", value: `${stats.schemaWarningRate}%`, hint: "含至少一个 schema 风险项" },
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
            <CardTitle>Recent Score Trend</CardTitle>
            <CardDescription>最近 7 次 mock 分析结果</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.recentScores.map((score, index) => (
              <div key={`${score}-${index}`} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Run #{index + 1}</span>
                  <span className="font-medium text-slate-950">{score}</span>
                </div>
                <Progress
                  value={score}
                  indicatorClassName={
                    score >= 80
                      ? "bg-emerald-500"
                      : score >= 60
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
            <CardTitle>Most Common Issues</CardTitle>
            <CardDescription>{stats.topIssue}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {stats.commonIssues.map((issue) => (
              <div key={issue.label} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <p className="font-medium text-slate-900">{issue.label}</p>
                  <Badge variant="warning">{issue.count}</Badge>
                </div>
                <Progress value={(issue.count / 200) * 100} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
