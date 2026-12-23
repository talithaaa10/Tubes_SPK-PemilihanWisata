"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { CategoryBadge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { fmtNum } from "@/lib/format";
import type { AltResult } from "@/lib/smart";
import { ScoreBar } from "./score-bar";

export function RankBadge({ rank, className }: { rank: number; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold tabular-nums",
        rank === 1 ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700",
        className,
      )}
      aria-label={`Peringkat ${rank}`}
    >
      {rank}
    </span>
  );
}

export function RankingList({
  results,
  deltas,
  size = "md",
  showCategory = true,
}: {
  results: AltResult[];
  deltas?: Record<string, number>;
  size?: "sm" | "md";
  showCategory?: boolean;
}) {
  return (
    <ol className="divide-y divide-line">
      {results.map((result) => {
        const delta = deltas?.[result.alternative.id] ?? 0;
        return (
          <li key={result.alternative.id} className={size === "sm" ? "py-3" : "py-4"}>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <RankBadge rank={result.rank} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{result.alternative.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                  <span>{result.alternative.province}</span>
                  {showCategory && <CategoryBadge category={result.category} />}
                </p>
              </div>
              <div className="col-span-3 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
                <ScoreBar result={result} size="sm" />
              </div>
              <div className="row-start-1 min-w-[4.2rem] text-right sm:col-start-4">
                <p className="text-sm font-bold tabular-nums text-slate-900">{fmtNum(result.total)}</p>
                {delta !== 0 && (
                  <p className={cn("mt-0.5 inline-flex items-center gap-0.5 text-xs font-semibold", delta > 0 ? "text-emerald-700" : "text-red-600")}>
                    {delta > 0 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
                    {Math.abs(delta)}
                    <span className="sr-only">{delta > 0 ? " peringkat naik" : " peringkat turun"}</span>
                  </p>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
