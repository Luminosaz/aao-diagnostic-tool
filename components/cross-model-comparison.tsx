"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CLUSTER_BENCHMARKS,
  OVERALL_BENCHMARKS,
  clusterLabel,
  type ClusterBenchmark,
} from "@/lib/benchmark-data";

type SortKey = "cluster" | "claude" | "gpt4o" | "delta";

function deltaColor(delta: number): string {
  if (delta > 20) return "text-emerald-600";
  if (delta > 0) return "text-emerald-500";
  if (delta < -20) return "text-rose-600";
  if (delta < 0) return "text-rose-500";
  return "text-slate-400";
}

function deltaBadge(delta: number) {
  if (delta === 0) return <Badge variant="secondary">Tie</Badge>;
  if (delta > 0) return <Badge variant="success">Claude +{delta}%</Badge>;
  return <Badge variant="warning">GPT-4o +{Math.abs(delta)}%</Badge>;
}

function sorted(data: ClusterBenchmark[], key: SortKey, desc: boolean): ClusterBenchmark[] {
  return [...data].sort((a, b) => {
    let va: number | string;
    let vb: number | string;

    switch (key) {
      case "cluster":
        va = clusterLabel(a.cluster);
        vb = clusterLabel(b.cluster);
        return desc ? vb.localeCompare(va) : va.localeCompare(vb);
      case "claude":
        va = a.claude.successRate;
        vb = b.claude.successRate;
        break;
      case "gpt4o":
        va = a.gpt4o.successRate;
        vb = b.gpt4o.successRate;
        break;
      case "delta":
        va = a.claude.successRate - a.gpt4o.successRate;
        vb = b.claude.successRate - b.gpt4o.successRate;
        break;
    }

    return desc ? (vb as number) - (va as number) : (va as number) - (vb as number);
  });
}

export function CrossModelComparison() {
  const [sortKey, setSortKey] = useState<SortKey>("delta");
  const [sortDesc, setSortDesc] = useState(true);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDesc(!sortDesc);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const rows = sorted(CLUSTER_BENCHMARKS, sortKey, sortDesc);

  const claudePool = OVERALL_BENCHMARKS.find((b) => b.model === "claude" && b.condition === "pool");
  const gpt4oPool = OVERALL_BENCHMARKS.find((b) => b.model === "gpt4o" && b.condition === "pool");

  return (
    <div className="space-y-6">
      {/* Overall summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-200 bg-white">
          <CardHeader className="pb-3">
            <Badge variant="default" className="w-fit">Claude Sonnet 4</Badge>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-semibold text-slate-950">
              {claudePool?.successRate ?? 0}%
            </p>
            <p className="mt-2 text-sm text-slate-500">
              竞争环境下选择成功率（{claudePool?.total ?? 0} tasks）
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardHeader className="pb-3">
            <Badge variant="warning" className="w-fit">GPT-4o</Badge>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-semibold text-slate-950">
              {gpt4oPool?.successRate ?? 0}%
            </p>
            <p className="mt-2 text-sm text-slate-500">
              竞争环境下选择成功率（{gpt4oPool?.total ?? 0} tasks）
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardHeader className="pb-3">
            <Badge variant="secondary" className="w-fit">Key Insight</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-slate-700">
              两个模型总体成功率相同，但<strong>逐类别差异巨大</strong>。
              同一工具在Claude上60%成功率，到GPT-4o可能只有10%。
              跨模型优化是真需求。
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Per-cluster comparison table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle>跨模型 Tool Selection 对比（按类别）</CardTitle>
          <CardDescription>
            数据来自 626 次真实测试（mcp-tool-selection-benchmark-v2），竞争环境（pool）下的选择成功率。
            点击列头排序。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="cursor-pointer px-4 py-3 hover:text-slate-600" onClick={() => handleSort("cluster")}>
                    类别 {sortKey === "cluster" ? (sortDesc ? "↓" : "↑") : ""}
                  </th>
                  <th className="cursor-pointer px-4 py-3 hover:text-slate-600" onClick={() => handleSort("claude")}>
                    Claude {sortKey === "claude" ? (sortDesc ? "↓" : "↑") : ""}
                  </th>
                  <th className="cursor-pointer px-4 py-3 hover:text-slate-600" onClick={() => handleSort("gpt4o")}>
                    GPT-4o {sortKey === "gpt4o" ? (sortDesc ? "↓" : "↑") : ""}
                  </th>
                  <th className="cursor-pointer px-4 py-3 hover:text-slate-600" onClick={() => handleSort("delta")}>
                    差异 {sortKey === "delta" ? (sortDesc ? "↓" : "↑") : ""}
                  </th>
                  <th className="px-4 py-3">可视化</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const delta = row.claude.successRate - row.gpt4o.successRate;
                  return (
                    <tr key={row.cluster} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {clusterLabel(row.cluster)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-950">{row.claude.successRate}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-950">{row.gpt4o.successRate}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${deltaColor(delta)}`}>
                          {delta > 0 ? "+" : ""}{delta}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20">
                            <Progress
                              value={row.claude.successRate}
                              indicatorClassName="bg-blue-500"
                            />
                          </div>
                          <div className="w-20">
                            <Progress
                              value={row.gpt4o.successRate}
                              indicatorClassName="bg-amber-500"
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <div className="h-2 w-4 rounded-full bg-blue-500" />
              Claude
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-4 rounded-full bg-amber-500" />
              GPT-4o
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Divergence highlights */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <Badge variant="success" className="mb-2 w-fit">Claude 更强</Badge>
            <CardTitle className="text-lg">Claude 优势类别</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {rows
              .filter((r) => r.claude.successRate > r.gpt4o.successRate)
              .sort((a, b) => (b.claude.successRate - b.gpt4o.successRate) - (a.claude.successRate - a.gpt4o.successRate))
              .map((r) => (
                <div key={r.cluster} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="font-medium text-slate-900">{clusterLabel(r.cluster)}</span>
                  {deltaBadge(r.claude.successRate - r.gpt4o.successRate)}
                </div>
              ))}
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <Badge variant="warning" className="mb-2 w-fit">GPT-4o 更强</Badge>
            <CardTitle className="text-lg">GPT-4o 优势类别</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {rows
              .filter((r) => r.gpt4o.successRate > r.claude.successRate)
              .sort((a, b) => (b.gpt4o.successRate - b.claude.successRate) - (a.gpt4o.successRate - a.claude.successRate))
              .map((r) => (
                <div key={r.cluster} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="font-medium text-slate-900">{clusterLabel(r.cluster)}</span>
                  {deltaBadge(r.claude.successRate - r.gpt4o.successRate)}
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
