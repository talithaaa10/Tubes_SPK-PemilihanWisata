import type { Criterion, Parameter } from "./types";

/** Format Indonesia tanpa Intl: 0,7976 dan 50.000 (hasil sama di server & browser) */
export function fmtNum(n: number, digits = 4) {
  const safe = Math.abs(n) < 0.5 * 10 ** -digits ? 0 : n;
  return safe.toFixed(digits).replace(".", ",");
}

export function fmtInt(n: number) {
  const neg = n < 0;
  const [int, frac] = (Math.round(Math.abs(n) * 100) / 100).toString().split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${neg ? "-" : ""}${grouped}${frac ? `,${frac}` : ""}`;
}

/** Bobot ternormalisasi: 0,20 jika bulat per persen, selain itu 4 desimal */
export function fmtWeight(w: number) {
  const pct = w * 100;
  return Math.abs(pct - Math.round(pct)) < 1e-9 ? fmtNum(w, 2) : fmtNum(w, 4);
}

export function fmtValue(c: Criterion, v: number) {
  if (c.input === "scale") return fmtInt(v);
  if (c.unit === "Rp") return `Rp ${fmtInt(v)}`;
  return c.unit ? `${fmtInt(v)} ${c.unit}` : fmtInt(v);
}

export function rangeLabel(c: Criterion, p: Parameter) {
  const money = c.unit === "Rp";
  const f = (n: number) => (money ? `Rp ${fmtInt(n)}` : `${fmtInt(n)} ${c.unit}`.trim());
  if (p.from == null && p.to != null) return `≤ ${f(p.to)}`;
  if (p.from != null && p.to == null) return `> ${f(p.from)}`;
  if (p.from != null && p.to != null) {
    const lo = Number.isInteger(p.from) ? p.from + 1 : p.from;
    return money
      ? `Rp ${fmtInt(lo)} – Rp ${fmtInt(p.to)}`
      : `${fmtInt(lo)} – ${fmtInt(p.to)} ${c.unit}`.trim();
  }
  return "Semua nilai";
}

export function parameterValueLabel(c: Criterion, p: Parameter) {
  return c.input === "scale" ? (p.value == null ? "-" : fmtInt(p.value)) : rangeLabel(c, p);
}

export function sortParameters(c: Criterion, list: Parameter[]) {
  return [...list].sort((a, b) =>
    c.input === "scale"
      ? (b.value ?? 0) - (a.value ?? 0)
      : (a.to ?? Number.POSITIVE_INFINITY) - (b.to ?? Number.POSITIVE_INFINITY),
  );
}

/** Cari kategori untuk nilai riil (lebih dari `from`, sampai dengan `to`) */
export function classifyActual(list: Parameter[], value: number) {
  return list.find(
    (p) => (p.from == null || value > p.from) && (p.to == null || value <= p.to),
  );
}

export function shortName(c: Criterion) {
  return c.short.trim() || c.name;
}
