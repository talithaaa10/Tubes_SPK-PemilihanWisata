/**
 * Verifikasi mesin SMART terhadap file Excel (perhitungan-spk-smart-wisata-jawa.xlsx)
 * dan Tabel 12-13 pada dokumen. Jalankan:  npm run verify
 */
import { DEFAULT_STATE } from "../src/lib/data";
import { computeSmart } from "../src/lib/smart";
import type { Alternative } from "../src/lib/types";

const expected: Record<string, { total: number; rank: number }> = {
  A1: { total: 0.7976338729763388, rank: 1 },
  A2: { total: 0.5030821917808219, rank: 4 },
  A3: { total: 0.3789539227895392, rank: 5 },
  A4: { total: 0.6955790784557908, rank: 2 },
  A5: { total: 0.575, rank: 3 },
  A6: { total: 0.16363636363636364, rank: 6 },
};

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "OK  " : "FAIL"} ${name}${detail ? "  " + detail : ""}`);
  if (!ok) failed++;
};
const near = (a: number, b: number, tol = 1e-12) => Math.abs(a - b) <= tol;

const { criteria, alternatives } = DEFAULT_STATE;
const res = computeSmart(criteria, alternatives);

check("tidak ada error", res.error === null);
for (const r of res.results) {
  const e = expected[r.alternative.code];
  check(
    `${r.alternative.code} ${r.alternative.name}`,
    near(r.total, e.total) && r.rank === e.rank,
    `nilai=${r.total.toFixed(4)} rank=${r.rank}`,
  );
}
check(
  "urutan ranking = A1, A4, A5, A2, A3, A6",
  res.results.map((r) => r.alternative.code).join(",") === "A1,A4,A5,A2,A3,A6",
);

// Bobot dikali konstanta tidak mengubah hasil (normalisasi)
const scaled = computeSmart(criteria.map((c) => ({ ...c, weight: c.weight * 3 })), alternatives);
check(
  "invarian terhadap skala bobot",
  scaled.results.every((r, i) => near(r.total, res.results[i].total)),
);

// Alternatif tanpa nilai lengkap tidak ikut dihitung
const partial: Alternative = { id: "x", code: "A7", name: "Baru", province: "Banten", values: { C1: 1000 } };
const withPartial = computeSmart(criteria, [...alternatives, partial]);
check(
  "alternatif tidak lengkap dikecualikan",
  withPartial.incomplete.length === 1 && withPartial.results.length === 6 && near(withPartial.results[0].total, expected.A1.total),
);

// Nilai sama (range = 0) tidak menghasilkan NaN
const single = computeSmart(criteria, [alternatives[0]]);
check("satu alternatif: tanpa NaN", single.results.length === 1 && Number.isFinite(single.results[0].total));

// Nilai seri berbagi peringkat (seperti RANK() Excel)
const twin = { ...alternatives[0], id: "twin", code: "A8", name: "Kembaran A1" };
const tie = computeSmart(criteria, [alternatives[0], twin, alternatives[1]]);
check("nilai seri berbagi peringkat", tie.results[0].rank === 1 && tie.results[1].rank === 1 && tie.results[2].rank === 3);

// Total bobot 0 ditolak
const zero = computeSmart(criteria.map((c) => ({ ...c, weight: 0 })), alternatives);
check("total bobot 0 -> error", zero.error !== null);

console.log(failed === 0 ? "\nSemua pemeriksaan lulus: hasil identik dengan Excel/dokumen." : `\n${failed} pemeriksaan gagal.`);
process.exit(failed === 0 ? 0 : 1);
