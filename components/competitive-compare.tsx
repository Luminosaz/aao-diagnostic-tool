"use client";

import { useMemo, useState, useTransition } from "react";
import { ArrowLeftRight, CheckCircle2, LoaderCircle, Trophy } from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { runCompetitiveAnalysis } from "@/lib/competitive-analysis";
import { COMPARE_EXAMPLES, COMPARE_TASK_SCENARIOS } from "@/lib/mock-data";
import { normalizeToolDefinition } from "@/lib/diagnostics";
import type { CompetitiveCompareResult } from "@/lib/types";

const INITIAL_EXAMPLE = COMPARE_EXAMPLES[0];

export function CompetitiveCompare() {
  const [leftJson, setLeftJson] = useState(JSON.stringify(INITIAL_EXAMPLE.left, null, 2));
  const [rightJson, setRightJson] = useState(JSON.stringify(INITIAL_EXAMPLE.right, null, 2));
  const [scenarioId, setScenarioId] = useState(COMPARE_TASK_SCENARIOS[0]?.id ?? "");
  const [result, setResult] = useState<CompetitiveCompareResult | null>(() =>
    runCompetitiveAnalysis(
      INITIAL_EXAMPLE.left,
      INITIAL_EXAMPLE.right,
      COMPARE_TASK_SCENARIOS[0],
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedScenario = useMemo(
    () => COMPARE_TASK_SCENARIOS.find((item) => item.id === scenarioId) ?? COMPARE_TASK_SCENARIOS[0],
    [scenarioId],
  );

  const handleLoadExample = (exampleId: string) => {
    const example = COMPARE_EXAMPLES.find((item) => item.id === exampleId);
    if (!example) {
      return;
    }

    setLeftJson(JSON.stringify(example.left, null, 2));
    setRightJson(JSON.stringify(example.right, null, 2));
    setError(null);
    startTransition(() => {
      setResult(runCompetitiveAnalysis(example.left, example.right, selectedScenario));
    });
  };

  const handleAnalyze = () => {
    startTransition(() => {
      try {
        const leftTool = normalizeToolDefinition(JSON.parse(leftJson));
        const rightTool = normalizeToolDefinition(JSON.parse(rightJson));
        setResult(runCompetitiveAnalysis(leftTool, rightTool, selectedScenario));
        setError(null);
      } catch (analysisError) {
        setResult(null);
        setError(
          analysisError instanceof Error
            ? analysisError.message
            : "对比失败，请检查 JSON 结构。",
        );
      }
    });
  };

  return (
    <section className="space-y-6">
      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardHeader className="gap-5 border-b border-slate-100 bg-slate-50/80">
          <div className="space-y-2">
            <Badge variant="default" className="w-fit bg-primary/10 text-primary">
              Competitive Compare
            </Badge>
            <CardTitle>竞品对比工作台</CardTitle>
            <CardDescription>
              粘贴你的工具与竞品工具定义，系统会并排跑 AAO 诊断，并模拟 Agent 在任务场景中如何做选择。
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {COMPARE_EXAMPLES.map((example) => (
              <Button
                key={example.id}
                variant="outline"
                size="sm"
                onClick={() => handleLoadExample(example.id)}
              >
                {example.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {COMPARE_TASK_SCENARIOS.map((scenario) => (
              <Button
                key={scenario.id}
                variant={scenario.id === scenarioId ? "default" : "outline"}
                size="sm"
                onClick={() => setScenarioId(scenario.id)}
              >
                {scenario.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-5 p-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_88px_minmax(0,1fr)]">
            <CompareInputCard
              title="你的工具"
              description="左侧通常放你要优化的工具。"
              value={leftJson}
              onChange={setLeftJson}
            />
            <div className="flex items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-slate-50 font-heading text-lg font-semibold text-slate-500">
                VS
              </div>
            </div>
            <CompareInputCard
              title="竞品工具"
              description="右侧可粘贴竞品、基线工具或写得较差的版本。"
              value={rightJson}
              onChange={setRightJson}
            />
          </div>

          <div className="flex flex-col gap-3 rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">当前任务场景</p>
              <p className="text-sm leading-6 text-slate-500">{selectedScenario.description}</p>
            </div>
            <Button onClick={handleAnalyze} size="lg" className="gap-2">
              {isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  对比中
                </>
              ) : (
                <>
                  <ArrowLeftRight className="h-4 w-4" />
                  开始对比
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

      {!result ? null : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100 bg-gradient-to-br from-primary/[0.06] via-white to-slate-50">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Badge variant="secondary" className="mb-3 w-fit">
                    AAO 双工具对比
                  </Badge>
                  <CardTitle>左右两侧诊断结果</CardTitle>
                  <CardDescription>
                    总分差 {result.scoreGap} 分，{result.winner === "tie" ? "当前打平" : `${winnerLabel(result.winner)} 暂时领先`}。
                  </CardDescription>
                </div>
                <WinnerBadge winner={result.winner} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              <div className="grid gap-4 lg:grid-cols-2">
                <ToolScoreCard
                  title="你的工具"
                  result={result.left}
                  accent={result.winner === "left"}
                />
                <ToolScoreCard
                  title="竞品工具"
                  result={result.right}
                  accent={result.winner === "right"}
                />
              </div>

              <Separator />

              <section className="space-y-4">
                <div>
                  <h3 className="font-heading text-xl font-semibold text-slate-950">
                    Agent 模拟选择
                  </h3>
                  <p className="text-sm text-slate-500">
                    纯前端规则引擎，根据任务关键词、Schema 摩擦和 description 质量做选择。
                  </p>
                </div>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge
                        variant={
                          result.agentSimulation.selectedSide === "tie"
                            ? "secondary"
                            : result.agentSimulation.selectedSide === "left"
                              ? "success"
                              : "warning"
                        }
                      >
                        {result.agentSimulation.selectedSide === "tie"
                          ? "Agent 难以区分"
                          : `Agent 更可能选 ${result.agentSimulation.selectedToolName}`}
                      </Badge>
                      <span className="text-sm text-slate-500">
                        选择概率 {result.agentSimulation.selectedProbability}% · {result.agentSimulation.confidenceLabel}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                      {result.agentSimulation.rationale.map((reason) => (
                        <li key={reason} className="flex gap-3">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      <div>
                        <p className="text-sm text-slate-500">胜负标记</p>
                        <p className="font-heading text-2xl font-semibold text-slate-950">
                          {result.agentSimulation.selectedSide === "tie"
                            ? "平局"
                            : result.agentSimulation.selectedSide === "left"
                              ? "左侧胜"
                              : "右侧胜"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-3 text-sm">
                      <MiniStat label="左侧选择分" value={result.agentSimulation.leftScore} />
                      <MiniStat label="右侧选择分" value={result.agentSimulation.rightScore} />
                    </div>
                  </div>
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <h3 className="font-heading text-xl font-semibold text-slate-950">
                  各维度对比
                </h3>
                <div className="space-y-4">
                  {result.agentSimulation.dimensions.map((dimension) => (
                    <div
                      key={dimension.key}
                      className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-900">{dimension.label}</p>
                          <p className="text-sm text-slate-500">{dimension.detail}</p>
                        </div>
                        <div className="text-sm text-slate-500">
                          左 {dimension.left} / 右 {dimension.right}
                        </div>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <DimensionBar label="你的工具" value={dimension.left} tone="left" />
                        <DimensionBar label="竞品工具" value={dimension.right} tone="right" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100 bg-slate-50/70">
              <Badge variant="secondary" className="mb-3 w-fit">
                详细理由
              </Badge>
              <CardTitle>为什么 Agent 会这样选</CardTitle>
              <CardDescription>
                这里聚焦 description 清晰度、参数摩擦、默认值覆盖和场景匹配信号。
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <ReasonBlock
                title="你的工具"
                summary={result.left.descriptionQuality.summary}
                items={[
                  ...result.left.descriptionQuality.findings,
                  ...result.left.suggestions.actions.slice(0, 2),
                ]}
              />
              <ReasonBlock
                title="竞品工具"
                summary={result.right.descriptionQuality.summary}
                items={[
                  ...result.right.descriptionQuality.findings,
                  ...result.right.suggestions.actions.slice(0, 2),
                ]}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
}

function CompareInputCard({
  title,
  description,
  value,
  onChange,
}: {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <p className="font-medium text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        className="min-h-[420px] font-mono text-[13px]"
      />
    </div>
  );
}

function ToolScoreCard({
  title,
  result,
  accent,
}: {
  title: string;
  result: CompetitiveCompareResult["left"];
  accent: boolean;
}) {
  return (
    <div
      className={`rounded-[28px] border p-5 ${
        accent
          ? "border-primary/30 bg-primary/[0.04]"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="font-heading text-2xl font-semibold text-slate-950">
            {result.toolName}
          </h3>
        </div>
        <ScoreRing value={result.totalScore} size={132} strokeWidth={10} label="AAO 分数" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <MiniStat label="Schema 健康度" value={result.schemaHealth.score} />
        <MiniStat label="描述质量分" value={result.descriptionQuality.total} />
        <MiniStat label="必填参数" value={result.schemaHealth.requiredCount} />
        <MiniStat label="默认值覆盖" value={`${result.schemaHealth.defaultCoverage}%`} />
      </div>
    </div>
  );
}

function WinnerBadge({ winner }: { winner: CompetitiveCompareResult["winner"] }) {
  if (winner === "tie") {
    return <Badge variant="secondary">AAO 分数打平</Badge>;
  }

  return (
    <Badge variant={winner === "left" ? "success" : "warning"}>
      {winner === "left" ? "左侧 AAO 领先" : "右侧 AAO 领先"}
    </Badge>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-1 font-heading text-xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function DimensionBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "left" | "right";
}) {
  const barClass = tone === "left" ? "bg-primary" : "bg-sky-500";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-950">{value}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${Math.max(6, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

function ReasonBlock({
  title,
  summary,
  items,
}: {
  title: string;
  summary: string;
  items: string[];
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">{summary}</p>
      <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
        {items.map((item) => (
          <li key={`${title}-${item}`} className="flex gap-3">
            <span className="mt-2 h-2 w-2 rounded-full bg-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function winnerLabel(winner: CompetitiveCompareResult["winner"]) {
  if (winner === "left") {
    return "左侧工具";
  }

  if (winner === "right") {
    return "右侧工具";
  }

  return "双方";
}
