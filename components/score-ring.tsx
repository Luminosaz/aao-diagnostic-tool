"use client";

import { cn } from "@/lib/utils";

interface ScoreRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

function getTone(value: number) {
  if (value >= 80) {
    return {
      text: "text-emerald-600",
      track: "stroke-emerald-100",
      indicator: "stroke-emerald-500",
    };
  }

  if (value >= 60) {
    return {
      text: "text-amber-600",
      track: "stroke-amber-100",
      indicator: "stroke-amber-500",
    };
  }

  return {
    text: "text-rose-600",
    track: "stroke-rose-100",
    indicator: "stroke-rose-500",
  };
}

export function ScoreRing({
  value,
  size = 168,
  strokeWidth = 12,
  label = "Total score",
}: ScoreRingProps) {
  const bounded = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (bounded / 100) * circumference;
  const tone = getTone(bounded);

  return (
    <div className="relative flex flex-col items-center justify-center gap-3">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={cn("fill-none", tone.track)}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={cn("fill-none transition-all duration-700 ease-out", tone.indicator)}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-heading text-4xl font-semibold", tone.text)}>{bounded}</span>
        <span className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</span>
      </div>
    </div>
  );
}
