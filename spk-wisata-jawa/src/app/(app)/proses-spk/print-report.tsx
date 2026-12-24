import { fmtInt, fmtNum, fmtValue, fmtWeight } from "@/lib/format";
import { CATEGORY_LABEL, type AltResult, type SmartResult } from "@/lib/smart";
import type { Criterion } from "@/lib/types";

interface PrintReportProps {
  criteria: Criterion[];
  smart: SmartResult;
  byCode: AltResult[];
  costCodes: string;
  benefitCodes: string;
  hasZeroRange: boolean;
  printedAt: string | null;
}

function formatIdList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} dan ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, dan ${items[items.length - 1]}`;
}

export function PrintReport({
  criteria,
  smart,
  byCode,
  costCodes,
  benefitCodes,
  hasZeroRange,
  printedAt,
}: PrintReportProps) {
  const costHeader = costCodes ? `Cost (${costCodes})` : "Cost";
  const benefitHeader = benefitCodes ? `Benefit (${benefitCodes})` : "Benefit";

  const winners = !smart.error ? smart.results.filter((r) => r.rank === 1) : [];
  const top = winners[0];
  const others = !smart.error ? smart.results.filter((r) => r.rank > 1) : [];
  const runnerUp = others[0];
  const third = others[1];
  const lowest = others.length > 0 ? others[others.length - 1] : null;
  const topDrivers =
    top && winners.length === 1
      ? top.cells
          .map((cell, i) => ({ cell, criterion: criteria[i] }))
          .filter(({ cell, criterion }) => criterion && cell.weighted > 0)
          .sort((a, b) => b.cell.weighted - a.cell.weighted)
          .slice(0, 3)
          .map(
            ({ cell, criterion }) =>
              `${criterion.name} (nilai ${fmtValue(criterion, cell.value)}; terbobot ${fmtNum(cell.weighted)})`,
          )
      : [];

  return (
    <div className="print-report hidden print:block">
      <header className="print-header">
        <h1>Laporan Hasil SPK Pemilihan Destinasi Wisata di Pulau Jawa</h1>
        <p>
          Metode SMART (Simple Multi-Attribute Rating Technique) · {criteria.length} kriteria, {smart.results.length} alternatif dihitung
          {printedAt ? ` · Dicetak: ${printedAt}` : ""}
        </p>
      </header>

      {smart.error ? (
        <p>{smart.error}</p>
      ) : (
        <>
          <section className="print-section">
            <h2>Tabel 1. Hasil Akhir dan Perankingan Destinasi Wisata</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col" className="text-center">Rank</th>
                  <th scope="col" className="text-left">Kode</th>
                  <th scope="col" className="text-left">Destinasi Wisata</th>
                  <th scope="col" className="text-left">Provinsi</th>
                  <th scope="col" className="text-right">{costHeader}</th>
                  <th scope="col" className="text-right">{benefitHeader}</th>
                  <th scope="col" className="text-right">Nilai Akhir u(ai)</th>
                  <th scope="col" className="text-left">Kategori</th>
                </tr>
              </thead>
              <tbody>
                {smart.results.map((r) => (
                  <tr key={r.alternative.id}>
                    <td className="text-center font-bold">{r.rank}</td>
                    <td>{r.alternative.code}</td>
                    <td>{r.alternative.name}</td>
                    <td>{r.alternative.province}</td>
                    <td className="text-right">{fmtNum(r.cost)}</td>
                    <td className="text-right">{fmtNum(r.benefit)}</td>
                    <td className="text-right font-bold">{fmtNum(r.total)}</td>
                    <td>{CATEGORY_LABEL[r.category]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="print-section">
            <h2>Tabel 2. Bobot Kriteria dan Normalisasi (wj)</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col" className="text-left">Kode</th>
                  <th scope="col" className="text-left">Kriteria</th>
                  <th scope="col" className="text-left">Sifat</th>
                  <th scope="col" className="text-right">Bobot Asli (Wj)</th>
                  <th scope="col" className="text-right">Bobot Normalisasi (wj)</th>
                </tr>
              </thead>
              <tbody>
                {criteria.map((c, i) => {
                  const s = smart.stats[i];
                  return (
                    <tr key={c.code}>
                      <td>{c.code}</td>
                      <td>{c.name}</td>
                      <td>{c.type === "cost" ? "Cost" : "Benefit"}</td>
                      <td className="text-right">{fmtInt(s.weightRaw)}</td>
                      <td className="text-right">{fmtWeight(s.weight)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="print-summary">
                  <th scope="row" colSpan={3} className="text-right">Total</th>
                  <td className="text-right">{fmtInt(smart.totalWeight)}</td>
                  <td className="text-right">{fmtWeight(1)}</td>
                </tr>
              </tfoot>
            </table>
          </section>

          <section className="print-section">
            <h2>Tabel 3. Matriks Keputusan</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col" className="text-left">Kode</th>
                  <th scope="col" className="text-left">Destinasi</th>
                  {criteria.map((c) => (
                    <th key={c.code} scope="col" className="text-right">
                      {c.code}{c.unit ? ` (${c.unit})` : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <td>{r.alternative.code}</td>
                    <td>{r.alternative.name}</td>
                    {r.cells.map((cell, i) => (
                      <td key={cell.code} className="text-right">{fmtValue(criteria[i], cell.value)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="print-summary">
                  <th scope="row" colSpan={2} className="text-left">Cmin</th>
                  {smart.stats.map((s, i) => (
                    <td key={s.code} className="text-right">{fmtValue(criteria[i], s.min)}</td>
                  ))}
                </tr>
                <tr className="print-summary">
                  <th scope="row" colSpan={2} className="text-left">Cmax</th>
                  {smart.stats.map((s, i) => (
                    <td key={s.code} className="text-right">{fmtValue(criteria[i], s.max)}</td>
                  ))}
                </tr>
                <tr className="print-summary">
                  <th scope="row" colSpan={2} className="text-left">Range</th>
                  {smart.stats.map((s) => (
                    <td key={s.code} className="text-right">{fmtInt(s.range)}</td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </section>

          <section className="print-section">
            <h2>Tabel 4. Matriks Normalisasi Utilitas</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col" className="text-left">Kode</th>
                  <th scope="col" className="text-left">Destinasi</th>
                  {criteria.map((c) => (
                    <th key={c.code} scope="col" className="text-right">
                      {c.code} ({c.type})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <td>{r.alternative.code}</td>
                    <td>{r.alternative.name}</td>
                    {r.cells.map((cell) => (
                      <td key={cell.code} className="text-right">{fmtNum(cell.utility)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="print-section">
            <h2>Tabel 5. Matriks Nilai Terbobot</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col" className="text-left">Kode</th>
                  <th scope="col" className="text-left">Destinasi</th>
                  {criteria.map((c, i) => (
                    <th key={c.code} scope="col" className="text-right">
                      {c.code} ({fmtWeight(smart.stats[i].weight)})
                    </th>
                  ))}
                  <th scope="col" className="text-right">Nilai Akhir</th>
                  <th scope="col" className="text-center">Rank</th>
                </tr>
              </thead>
              <tbody>
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <td>{r.alternative.code}</td>
                    <td>{r.alternative.name}</td>
                    {r.cells.map((cell) => (
                      <td key={cell.code} className="text-right">{fmtNum(cell.weighted)}</td>
                    ))}
                    <td className="text-right font-bold">{fmtNum(r.total)}</td>
                    <td className="text-center font-bold">{r.rank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {top && (
            <section className="print-section">
              <h2>Kesimpulan</h2>
              <div className="print-conclusion">
                {winners.length === 1 ? (
                  <p>
                    Berdasarkan hasil perhitungan metode SMART terhadap {smart.results.length} alternatif destinasi wisata menggunakan {criteria.length} kriteria, alternatif yang terpilih sebagai rekomendasi utama adalah{" "}
                    <strong>
                      {top.alternative.name} ({top.alternative.code})
                    </strong>{" "}
                    dari Provinsi {top.alternative.province} pada peringkat 1 dengan nilai akhir tertinggi sebesar{" "}
                    <strong>{fmtNum(top.total)}</strong> (kontribusi cost {fmtNum(top.cost)} dan benefit {fmtNum(top.benefit)}).
                  </p>
                ) : (
                  <p>
                    Berdasarkan hasil perhitungan metode SMART terhadap {smart.results.length} alternatif destinasi wisata menggunakan {criteria.length} kriteria, terdapat {winners.length} alternatif yang terpilih bersama pada peringkat 1 dengan nilai akhir tertinggi sebesar{" "}
                    <strong>{fmtNum(top.total)}</strong>, yaitu{" "}
                    <strong>
                      {formatIdList(winners.map((w) => `${w.alternative.name} (${w.alternative.code}, ${w.alternative.province})`))}
                    </strong>
                    .
                  </p>
                )}

                {winners.length === 1 && topDrivers.length > 0 && (
                  <p>
                    Keunggulan {top.alternative.name} terutama didukung oleh {formatIdList(topDrivers)}.
                  </p>
                )}

                {runnerUp && (
                  <p>
                    {others.length === 1 ? (
                      <>
                        Sebagai pembanding, peringkat berikutnya sekaligus nilai terendah ditempati oleh {runnerUp.alternative.name} ({runnerUp.alternative.code}) dengan nilai {fmtNum(runnerUp.total)} (selisih {fmtNum(top.total - runnerUp.total)} dari peringkat pertama).
                      </>
                    ) : others.length === 2 && lowest ? (
                      <>
                        Sebagai pembanding, peringkat berikutnya ditempati oleh {runnerUp.alternative.name} ({runnerUp.alternative.code}) dengan nilai {fmtNum(runnerUp.total)} (selisih {fmtNum(top.total - runnerUp.total)} dari peringkat pertama), sedangkan nilai terendah diperoleh {lowest.alternative.name} ({lowest.alternative.code}) sebesar {fmtNum(lowest.total)}.
                      </>
                    ) : third && lowest ? (
                      <>
                        Sebagai pembanding, peringkat berikutnya ditempati oleh {runnerUp.alternative.name} ({runnerUp.alternative.code}) dengan nilai {fmtNum(runnerUp.total)} (selisih {fmtNum(top.total - runnerUp.total)} dari peringkat pertama) dan {third.alternative.name} ({third.alternative.code}) dengan nilai {fmtNum(third.total)}, sedangkan nilai terendah diperoleh {lowest.alternative.name} ({lowest.alternative.code}) sebesar {fmtNum(lowest.total)}.
                      </>
                    ) : null}
                  </p>
                )}
              </div>
            </section>
          )}

          {(smart.incomplete.length > 0 || hasZeroRange) && (
            <div className="print-notes">
              {smart.incomplete.length > 0 && (
                <p>
                  Catatan: Alternatif belum lengkap sehingga tidak ikut dihitung:{" "}
                  {smart.incomplete.map((a) => `${a.code} (${a.name})`).join(", ")}.
                </p>
              )}
              {hasZeroRange && (
                <p>
                  Catatan: Kriteria dengan Cmax = Cmin diberi nilai utilitas 1 agar tidak terjadi pembagian dengan nol.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
