import { fmtNum } from "@/lib/format";
import type { AltResult } from "@/lib/smart";
import { cn } from "@/lib/cn";

/* Warna indikator yang sederhana dan konsisten. */
const SEGMENT_COLORS = ["#1D4ED8", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE"];
export function segmentColor(i: number) {
  return SEGMENT_COLORS[i % SEGMENT_COLORS.length];
}

const heights = { sm: "h-2", md: "h-2.5", lg: "h-3" } as const;

/** Indikator nilai akhir pada skala 0–1. Rincian kontribusi tiap kriteria ada di halaman Proses SMART. */
export function ScoreBar({
  result,
  size = "md",
  className,
}: {
  result: AltResult;
  size?: keyof typeof heights;
  className?: string;
}) {
  const label = `${result.alternative.name}: nilai akhir ${fmtNum(result.total)} dari 1,00`;

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("w-full overflow-hidden rounded-full bg-slate-100", heights[size], className)}
      title={`Nilai akhir ${fmtNum(result.total)} dari 1,00`}
    >
      <div
        className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
        style={{ width: `${Math.max(0, Math.min(1, result.total)) * 100}%` }}
      />
    </div>
  );
}

