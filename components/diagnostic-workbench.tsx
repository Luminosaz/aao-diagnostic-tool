"use client";

import { useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Copy, LoaderCircle, WandSparkles } from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { appendDiagnosisHistory } from "@/lib/diagnosis-history";
import { SAMPLE_TOOL_STRINGS } from "@/lib/mock-data";
import type { DiagnoseResult } from "@/lib/types";

const EXAMPLE_OPTIONS = [
  { id: "good", label: "好的 tool" },
  { id: "schema", label: "Schema 问题" },
  { id: "description", label: "Description 问题" },
] as const;

const qualityItems: Array<{
  key: keyof DiagnoseResult["descriptionQuality"];
  label: string;
}> = [
  { key: "clarity", label: "清晰度" },
  { key: "density", label: "语义密度" },
  { key: "coverage", label: "场景覆盖度" },
  { key: "differentiation", label: "差异化" },
];

function schemaTone(score: number) {
  if (score >= 80) {
    return { variant: "success" as const, label: "Healthy" };
  }
  if (score >= 60) {
    return { variant: "warning" as const, label: "Warning" };
  }
  return { variant: "destructive" as const, label: "Critical" };
}

export function DiagnosticWorkbench() {
  const [rawJson, setRawJson] = useState(SAMPLE_TOOL_STRINGS.good);
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLoadExample = (id: keyof typeof SAMPLE_TOOL_STRINGS) => {
    setRawJson(SAMPLE_TOOL_STRINGS[id]);
    setError(null);
  };

  const handleAnalyze = () => {
    startTransition(() => {
      void (async () => {
        setCopied(false);

        let parsed: unknown;

        try {
          parsed = JSON.parse(rawJson);
        } catch {
          setError("输入内容不是合法 JSON，请检查逗号、引号和括号。");
          setResult(null);
          return;
        }

        const response = await fetch("/api/diagnose", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(parsed),
        });

        const data = (await response.json()) as DiagnoseResult | { error: string };

        if (!response.ok || "error" in data) {
          setError("error" in data ? data.error : "诊断失败，请稍后再试。");
          setResult(null);
          return;
        }

        setError(null);
        setResult(data);
        appendDiagnosisHistory(data);
      })();
    });
  };

  const handleCopy = async () => {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(result.suggestions.rewrittenDescription);
    setCopied(true);

    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardHeader className="gap-4 border-b border-slate-100 bg-slate-50/70">
          <div className="space-y-2">
            <Badge variant="default" className="w-fit bg-primary/10 text-primary">
              MCP Tool Intake
            </Badge>
            <CardTitle>粘贴 tool 定义 JSON</CardTitle>
            <CardDescription>
              支持包含 <code>name</code>、<code>description</code>、<code>inputSchema</code>{" "}
              的 MCP Server tool 定义。选择示例后可直接点击分析。
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_OPTIONS.map((option) => (
              <Button
                key={option.id}
                variant="outline"
                size="sm"
                onClick={() => handleLoadExample(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <Textarea
            value={rawJson}
            onChange={(event) => setRawJson(event.target.value)}
            spellCheck={false}
            className="min-h-[540px] font-mono text-[13px]"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-slate-500">
              AAO 会从 Schema 复杂度、description 可发现性和可调用性三个维度输出规则诊断。
            </p>
            <Button onClick={handleAnalyze} size="lg" className="gap-2">
              {isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  分析中
                </>
              ) : (
                <>
                  <WandSparkles className="h-4 w-4" />
                  开始分析
                </>
              )}
            </Button>
          </div>
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-slate-200 bg-white">
        <CardHeader className="gap-4 border-b border-slate-100 bg-gradient-to-br from-primary/[0.06] via-white to-slate-50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="secondary" className="mb-3 w-fit">
                Diagnosis Result
              </Badge>
              <CardTitle>诊断结果面板</CardTitle>
              <CardDescription>
                总分、Schema 健康度、Description 评分和可直接复用的改写建议。
              </CardDescription>
            </div>
            {result ? <ScoreRing value={result.totalScore} /> : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          {!result ? (
            <div className="flex min-h-[560px] flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
              <AlertCircle className="mb-4 h-10 w-10 text-slate-300" />
              <h3 className="font-heading text-xl font-semibold text-slate-900">
                等待诊断
              </h3>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
                左侧粘贴或选择一个示例 tool 定义，然后点击“开始分析”。结果会显示总分、风险点和推荐改写版 description。
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-500">Tool</p>
                      <h3 className="font-heading text-2xl font-semibold text-slate-950">
                        {result.toolName}
                      </h3>
                    </div>
                    <Badge
                      variant={schemaTone(result.schemaHealth.score).variant}
                      className="min-w-[92px] justify-center"
                    >
                      {schemaTone(result.schemaHealth.score).label}
                    </Badge>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {result.schemaHealth.summary}
                  </p>
                </div>
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Schema 健康度</p>
                  <div className="mt-3 flex items-end gap-2">
                    <span className="font-heading text-4xl font-semibold text-slate-950">
                      {result.schemaHealth.score}
                    </span>
                    <span className="pb-1 text-sm text-slate-400">/ 100</span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <StatPill
                      label="必填参数"
                      value={`${result.schemaHealth.requiredCount}`}
                    />
                    <StatPill
                      label="默认值覆盖"
                      value={`${result.schemaHealth.defaultCoverage}%`}
                    />
                    <StatPill
                      label="参数总数"
                      value={`${result.schemaHealth.parameterCount}`}
                    />
                    <StatPill
                      label="嵌套深度"
                      value={`${result.schemaHealth.nestingDepth}`}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-slate-950">
                      Description 质量分
                    </h3>
                    <p className="text-sm text-slate-500">{result.descriptionQuality.summary}</p>
                  </div>
                  <Badge variant="default">{result.descriptionQuality.total} / 100</Badge>
                </div>
                <div className="space-y-4">
                  {qualityItems.map((item) => {
                    const score = result.descriptionQuality[item.key] as number;
                    return (
                      <div key={item.key} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600">{item.label}</span>
                          <span className="font-medium text-slate-950">{score} / 25</span>
                        </div>
                        <Progress value={(score / 25) * 100} />
                      </div>
                    );
                  })}
                </div>
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <ul className="space-y-3 text-sm leading-6 text-slate-600">
                    {result.descriptionQuality.findings.map((finding) => (
                      <li key={finding} className="flex gap-3">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {result.agentPerspective ? (
                <>
                  <Separator />

                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-xl font-semibold text-slate-950">
                          Agent 视角模拟
                        </h3>
                        <p className="text-sm text-slate-500">
                          从 agent 真实选工具时的检索、排序和犹豫成本来估计被选中概率。
                        </p>
                      </div>
                      <Badge variant="secondary">Selection Simulation</Badge>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                      <div className="rounded-[24px] border border-primary/15 bg-primary/[0.05] p-5">
                        <p className="text-sm text-primary">estimatedSelectionRate</p>
                        <div className="mt-3 flex items-end gap-2">
                          <span className="font-heading text-5xl font-semibold tracking-tight text-slate-950">
                            {result.agentPerspective.estimatedSelectionRate}
                          </span>
                          <span className="pb-2 text-sm text-slate-400">/ 100</span>
                        </div>
                      </div>

                      <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">perspective</p>
                        <p className="mt-3 text-sm leading-7 text-slate-700">
                          {result.agentPerspective.perspective}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                      <p className="mb-3 text-sm font-medium text-slate-900">riskFactors</p>
                      <ul className="space-y-3 text-sm leading-6 text-slate-600">
                        {result.agentPerspective.riskFactors.map((factor) => (
                          <li key={factor} className="flex gap-3">
                            <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-amber-500" />
                            <span>{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                </>
              ) : null}

              <Separator />

              <section className="space-y-4">
                <h3 className="font-heading text-xl font-semibold text-slate-950">
                  优化建议
                </h3>
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <ul className="space-y-3 text-sm leading-6 text-slate-700">
                    {result.suggestions.actions.map((action) => (
                      <li key={action} className="flex gap-3">
                        <span className="mt-2 h-2 w-2 rounded-full bg-primary" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[24px] border border-primary/15 bg-primary/[0.04] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-primary">可复制的改写版 description</p>
                      <p className="text-sm text-slate-500">
                        用于替换当前工具描述，提升 agent 可发现性与调用成功率。
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                      <Copy className="h-4 w-4" />
                      {copied ? "已复制" : "复制文案"}
                    </Button>
                  </div>
                  <p className="mt-4 rounded-[20px] bg-white px-4 py-4 text-sm leading-7 text-slate-700 shadow-sm">
                    {result.suggestions.rewrittenDescription}
                  </p>
                </div>
              </section>

              <Separator />

              <section className="space-y-3">
                <h3 className="font-heading text-xl font-semibold text-slate-950">
                  Schema 具体问题
                </h3>
                <div className="space-y-3">
                  {result.schemaHealth.issues.map((issue) => (
                    <div
                      key={issue.code}
                      className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700"
                    >
                      <div className="mb-2">
                        <Badge
                          variant={
                            issue.level === "critical"
                              ? "destructive"
                              : issue.level === "warning"
                                ? "warning"
                                : "secondary"
                          }
                          className="w-fit"
                        >
                          {issue.level}
                        </Badge>
                      </div>
                      {issue.message}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-1 font-heading text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}
