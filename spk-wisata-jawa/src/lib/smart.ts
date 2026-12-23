import type { Alternative, Criterion, CriterionType } from "./types";

/**
 * Metode SMART (Simple Multi-Attribute Rating Technique)
 *  1. Normalisasi bobot      : wj = Wj / ΣWj
 *  2. Matriks keputusan      : Cmin, Cmax, Range = Cmax − Cmin per kriteria
 *  3. Nilai utilitas         : benefit = (Cout − Cmin) / (Cmax − Cmin)
 *                              cost    = (Cmax − Cout) / (Cmax − Cmin)
 *  4. Nilai akhir            : u(ai) = Σ wj · uj(ai)
 *  5. Perankingan            : nilai terbesar = alternatif terbaik
 */

export type Category = "utama" | "kedua" | "ketiga" | "tambahan";

export interface CriterionStat {
  code: string;
  type: CriterionType;
  weightRaw: number;
  weight: number; // wj ternormalisasi
  min: number;
  max: number;
  range: number;
}

export interface Cell {
  code: string;
  type: CriterionType;
  value: number; // Cout
  weight: number; // wj
  diff: number; // a  (cost: Cmax − Cout | benefit: Cout − Cmin)
  range: number; // b  (Cmax − Cmin)
  utility: number; // a / b
  weighted: number; // (a / b) × wj
}

export interface AltResult {
  alternative: Alternative;
  cells: Cell[];
  cost: number;
  benefit: number;
  total: number;
  rank: number;
  category: Category;
}

export interface SmartResult {
  stats: CriterionStat[];
  /** Terurut dari peringkat terbaik */
  results: AltResult[];
  /** Alternatif yang nilainya belum lengkap (tidak ikut dihitung) */
  incomplete: Alternative[];
  totalWeight: number;
  error: string | null;
}

const EPS = 1e-9;

export function isComplete(alt: Alternative, criteria: Criterion[]) {
  return criteria.every((c) => Number.isFinite(alt.values[c.code]));
}

export function codeNumber(code: string) {
  return Number(code.replace(/\D/g, "")) || 0;
}

export function categoryOf(rank: number): Category {
  if (rank === 1) return "utama";
  if (rank === 2) return "kedua";
  if (rank === 3) return "ketiga";
  return "tambahan";
}

export const CATEGORY_LABEL: Record<Category, string> = {
  utama: "Rekomendasi Utama",
  kedua: "Pilihan Kedua",
  ketiga: "Pilihan Ketiga",
  tambahan: "Alternatif Tambahan",
};

export function computeSmart(
  criteria: Criterion[],
  alternatives: Alternative[],
): SmartResult {
  const totalWeight = criteria.reduce(
    (sum, c) => sum + (Number.isFinite(c.weight) && c.weight > 0 ? c.weight : 0),
    0,
  );
  const complete = alternatives.filter((a) => isComplete(a, criteria));
  const incomplete = alternatives.filter((a) => !isComplete(a, criteria));

  if (totalWeight <= 0) {
    return {
      stats: [],
      results: [],
      incomplete,
      totalWeight,
      error: "Total bobot kriteria harus lebih dari 0.",
    };
  }
  if (complete.length === 0) {
    return {
      stats: [],
      results: [],
      incomplete,
      totalWeight,
      error: "Belum ada alternatif dengan nilai yang lengkap.",
    };
  }

  const stats: CriterionStat[] = criteria.map((c) => {
    const values = complete.map((a) => a.values[c.code]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const raw = Number.isFinite(c.weight) && c.weight > 0 ? c.weight : 0;
    return {
      code: c.code,
      type: c.type,
      weightRaw: raw,
      weight: raw / totalWeight,
      min,
      max,
      range: max - min,
    };
  });

  const results: AltResult[] = complete.map((alternative) => {
    const cells: Cell[] = criteria.map((c, i) => {
      const st = stats[i];
      const value = alternative.values[c.code];
      const diff = c.type === "cost" ? st.max - value : value - st.min;
      // Jika semua alternatif bernilai sama (range = 0), kriteria tidak membedakan
      // alternatif; utilitas diberi 1 agar tidak terjadi pembagian dengan nol.
      const utility = st.range === 0 ? 1 : diff / st.range;
      return {
        code: c.code,
        type: c.type,
        value,
        weight: st.weight,
        diff,
        range: st.range,
        utility,
        weighted: utility * st.weight,
      };
    });
    const cost = cells.filter((x) => x.type === "cost").reduce((s, x) => s + x.weighted, 0);
    const benefit = cells.filter((x) => x.type === "benefit").reduce((s, x) => s + x.weighted, 0);
    return { alternative, cells, cost, benefit, total: cost + benefit, rank: 0, category: "tambahan" };
  });

  results.sort(
    (a, b) =>
      b.total - a.total ||
      codeNumber(a.alternative.code) - codeNumber(b.alternative.code),
  );
  for (const r of results) {
    // Setara dengan RANK() pada Excel: nilai sama berbagi peringkat
    r.rank = 1 + results.filter((x) => x.total > r.total + EPS).length;
    r.category = categoryOf(r.rank);
  }

  return { stats, results, incomplete, totalWeight, error: null };
}
