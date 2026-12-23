import { CATEGORY_LABEL, type Category } from "@/lib/smart";
import type { CriterionType } from "@/lib/types";
import { cn } from "@/lib/cn";

export function TypeBadge({ type, className }: { type: CriterionType; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        type === "cost" ? "bg-rose-soft text-rose-deep" : "bg-blue-soft text-blue-deep",
        className,
      )}
    >
      {type === "cost" ? "Cost" : "Benefit"}
    </span>
  );
}

const categoryStyle: Record<Category, string> = {
  utama: "bg-cream text-ink",
  kedua: "bg-lilac text-ink",
  ketiga: "bg-blue-soft text-blue-deep",
  tambahan: "bg-white text-ink-soft ring-1 ring-inset ring-line",
};

export function CategoryBadge({ category, className }: { category: Category; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        categoryStyle[category],
        className,
      )}
    >
      {CATEGORY_LABEL[category]}
    </span>
  );
}

export function StatusBadge({ complete }: { complete: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        complete ? "bg-blue-soft text-blue-deep" : "bg-cream-soft text-ink ring-1 ring-inset ring-cream",
      )}
    >
      {complete ? "Nilai lengkap" : "Belum lengkap"}
    </span>
  );
}
