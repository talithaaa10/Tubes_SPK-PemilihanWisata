"use client";

import { ChevronDown, Printer, RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { RankBadge } from "@/components/smart/ranking-list";
import { ScoreBar } from "@/components/smart/score-bar";
import { TypeBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapse } from "@/components/ui/collapse";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { fmtInt, fmtNum, fmtValue, fmtWeight } from "@/lib/format";
import { codeNumber, computeSmart, type AltResult } from "@/lib/smart";
import { useAppState } from "@/lib/store";
import type { Criterion } from "@/lib/types";
import { PrintReport } from "./print-report";

const th = "px-3 py-3 text-right font-bold first:text-left";
const td = "px-3 py-2.5 text-right tabular-nums first:text-left";

function ResultCard({
  r,
  criteria,
  open,
  onToggle,
}: {
  r: AltResult;
  criteria: Criterion[];
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const costCodes = criteria.filter((c) => c.type === "cost").map((c) => c.code).join("+");
  const benefitCodes = criteria.filter((c) => c.type === "benefit").map((c) => c.code).join("+");

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-lilac-faint sm:gap-5 sm:px-6"
        >
          <RankBadge rank={r.rank} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg font-bold leading-tight">{r.alternative.name}</span>
            <span className="block text-sm text-ink-soft">
              {r.alternative.code} · {r.alternative.province}
            </span>
          </span>
          <span className="hidden w-52 shrink-0 lg:block">
            <ScoreBar result={r} size="sm" />
          </span>
          <span className="shrink-0 font-display text-xl font-bold tabular-nums">{fmtNum(r.total)}</span>
          <ChevronDown className={cn("size-5 shrink-0 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h3>

      <Collapse open={open}>
        <div id={panelId} className="border-t border-line px-4 pb-5 pt-4 sm:px-6">
          {/* Tabel (desktop) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[46rem] border-collapse text-sm">
              <thead className="text-ink-soft">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2.5 pr-3 text-left font-bold">Kriteria</th>
                  <th scope="col" className="px-3 py-2.5 text-left font-bold">Sifat</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-bold">Nilai</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-bold">Bobot (wj)</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-bold">Selisih (a)</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-bold">Cmax − Cmin (b)</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-bold">Utilitas (a/b)</th>
                  <th scope="col" className="py-2.5 pl-3 text-right font-bold">(a/b) × wj</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {r.cells.map((cell, i) => (
                  <tr key={cell.code}>
                    <th scope="row" className="py-3 pr-3 text-left font-semibold">
                      {cell.code} — {criteria[i].name}
                    </th>
                    <td className="px-3 py-3"><TypeBadge type={cell.type} /></td>
                    <td className="px-3 py-3 text-right tabular-nums">{fmtValue(criteria[i], cell.value)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{fmtWeight(cell.weight)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{fmtInt(cell.diff)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{fmtInt(cell.range)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{fmtNum(cell.utility)}</td>
                    <td className="py-3 pl-3 text-right font-bold tabular-nums">{fmtNum(cell.weighted)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-ink">
                <tr>
                  <th scope="row" colSpan={7} className="py-2.5 pr-3 text-right font-semibold">Cost ({costCodes})</th>
                  <td className="py-2.5 pl-3 text-right font-semibold tabular-nums">{fmtNum(r.cost)}</td>
                </tr>
                <tr>
                  <th scope="row" colSpan={7} className="py-2.5 pr-3 text-right font-semibold">Benefit ({benefitCodes})</th>
                  <td className="py-2.5 pl-3 text-right font-semibold tabular-nums">{fmtNum(r.benefit)}</td>
                </tr>
                <tr>
                  <th scope="row" colSpan={7} className="py-2.5 pr-3 text-right font-display text-base font-bold">Nilai akhir u(ai)</th>
                  <td className="py-2.5 pl-3 text-right font-display text-lg font-extrabold tabular-nums">{fmtNum(r.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Daftar (HP) */}
          <ul className="space-y-2.5 md:hidden">
            {r.cells.map((cell, i) => (
              <li key={cell.code} className="rounded-lg bg-lilac-faint p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold leading-snug">
                    {cell.code} — {criteria[i].name}
                  </p>
                  <TypeBadge type={cell.type} />
                </div>
                <p className="mt-1 text-sm text-ink-soft">
                  Nilai <b className="text-ink">{fmtValue(criteria[i], cell.value)}</b>
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    ["Bobot (wj)", fmtWeight(cell.weight)],
                    ["Selisih (a)", fmtInt(cell.diff)],
                    ["Cmax − Cmin (b)", fmtInt(cell.range)],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-white px-1 py-2">
                      <dt className="text-ink-soft">{k}</dt>
                      <dd className="mt-0.5 font-bold tabular-nums text-ink">{v}</dd>
                    </div>
                  ))}
                  <div className="rounded-xl bg-white px-1 py-2">
                    <dt className="text-ink-soft">Utilitas (a/b)</dt>
                    <dd className="mt-0.5 font-bold tabular-nums text-ink">{fmtNum(cell.utility)}</dd>
                  </div>
                  <div className="col-span-2 rounded-xl bg-cream px-1 py-2">
                    <dt>(a/b) × wj</dt>
                    <dd className="mt-0.5 font-display text-base font-extrabold tabular-nums">{fmtNum(cell.weighted)}</dd>
                  </div>
                </dl>
              </li>
            ))}
            <li className="rounded-lg bg-lilac-soft px-4 py-3 text-sm font-semibold">
              <p className="flex justify-between"><span>Cost ({costCodes})</span><span className="tabular-nums">{fmtNum(r.cost)}</span></p>
              <p className="mt-1 flex justify-between"><span>Benefit ({benefitCodes})</span><span className="tabular-nums">{fmtNum(r.benefit)}</span></p>
              <p className="mt-2 flex items-baseline justify-between border-t border-ink/20 pt-2 font-display text-base font-bold">
                <span>Nilai akhir u(ai)</span>
                <span className="text-xl font-extrabold tabular-nums">{fmtNum(r.total)}</span>
              </p>
            </li>
          </ul>
        </div>
      </Collapse>
    </article>
  );
}

function MatrixTable({ title, head, children }: { title: string; head: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 font-display text-lg font-bold">{title}</h3>
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead className="bg-lilac-soft">{head}</thead>
          <tbody className="divide-y divide-line">{children}</tbody>
        </table>
      </div>
    </section>
  );
}

export default function ProsesSpkPage() {
  const { criteria, alternatives } = useAppState();
  const toast = useToast();
  const smart = useMemo(() => computeSmart(criteria, alternatives), [criteria, alternatives]);

  const [view, setView] = useState<"alternatif" | "matriks">("alternatif");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [runAt, setRunAt] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [printedAt, setPrintedAt] = useState<string | null>(null);

  const isOpen = (id: string, index: number) => open[id] ?? index === 0;
  const setAll = (value: boolean) => setOpen(Object.fromEntries(smart.results.map((r) => [r.alternative.id, value])));
  const stamp = () =>
    new Date().toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  function recalc() {
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setRunKey((k) => k + 1);
      setRunAt(stamp());
      toast("Hasil dihitung ulang dari data terbaru.");
    }, 600);
  }

  function print() {
    setPrintedAt(stamp());
    window.setTimeout(() => window.print(), 80);
  }

  useEffect(() => {
    const onBeforePrint = () => setPrintedAt(stamp());
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, []);

  const byCode = useMemo(
    () => [...smart.results].sort((a, b) => codeNumber(a.alternative.code) - codeNumber(b.alternative.code)),
    [smart.results],
  );
  const costCodes = criteria.filter((c) => c.type === "cost").map((c) => c.code).join("+");
  const benefitCodes = criteria.filter((c) => c.type === "benefit").map((c) => c.code).join("+");
  const hasZeroRange = smart.stats.some((s) => s.range === 0);

  return (
    <>
      <PrintReport
        criteria={criteria}
        smart={smart}
        byCode={byCode}
        costCodes={costCodes}
        benefitCodes={benefitCodes}
        hasZeroRange={hasZeroRange}
        printedAt={printedAt}
      />

      <div className="print:hidden">
        <PageHeader
          title="Proses SPK"
          description="Perhitungan dan perankingan metode SMART, langkah demi langkah. Hasil selalu mengikuti data terbaru."
          actions={
            <>
              <Button
                variant="accent"
                onClick={recalc}
                disabled={busy}
                icon={<RefreshCw className={cn("size-4", busy && "animate-spin")} aria-hidden="true" />}
              >
                {busy ? "Menghitung" : "Hitung ulang"}
              </Button>
              <Button
                variant="secondary"
                onClick={print}
                disabled={Boolean(smart.error)}
                icon={<Printer className="size-4" aria-hidden="true" />}
              >
                Cetak hasil
              </Button>
            </>
          }
        />

      <dl className="rounded-lg bg-lilac-soft px-4 py-4 text-[15px] leading-relaxed sm:px-5">
        <div className="sm:flex sm:gap-3">
          <dt className="shrink-0 font-bold sm:w-28">Benefit</dt>
          <dd>u<sub>i</sub>(a<sub>i</sub>) = (C<sub>out</sub> − C<sub>min</sub>) ÷ (C<sub>max</sub> − C<sub>min</sub>)</dd>
        </div>
        <div className="mt-2 sm:flex sm:gap-3">
          <dt className="shrink-0 font-bold sm:w-28">Cost</dt>
          <dd>u<sub>i</sub>(a<sub>i</sub>) = (C<sub>max</sub> − C<sub>out</sub>) ÷ (C<sub>max</sub> − C<sub>min</sub>)</dd>
        </div>
        <div className="mt-2 sm:flex sm:gap-3">
          <dt className="shrink-0 font-bold sm:w-28">Nilai akhir</dt>
          <dd>u(a<sub>i</sub>) = Σ w<sub>j</sub> × u<sub>j</sub>(a<sub>i</sub>)</dd>
        </div>
      </dl>

      <p className="mt-3 text-[13px] text-ink-soft" aria-live="polite">
        {runAt ? `Terakhir dihitung ulang ${runAt}.` : "Tekan Hitung ulang untuk memeriksa ulang hasil dan mencatat waktunya."}
      </p>

      {smart.incomplete.length > 0 && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-lg bg-cream-soft px-4 py-3.5 ring-1 ring-cream">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-[15px] leading-relaxed">
            Belum ikut dihitung karena nilainya belum lengkap: <b>{smart.incomplete.map((a) => a.name).join(", ")}</b>.{" "}
            <Link href="/alternatif" className="font-bold underline decoration-rose decoration-2 underline-offset-4">
              Lengkapi nilainya
            </Link>
          </p>
        </div>
      )}

      {smart.error ? (
        <div className="mt-6 rounded-xl border border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold">Belum bisa dihitung</p>
          <p className="mx-auto mt-1.5 max-w-md text-[15px] text-ink-soft">{smart.error}</p>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label="Tampilan hasil"
              value={view}
              onChange={setView}
              options={[
                { value: "alternatif", label: "Per alternatif" },
                { value: "matriks", label: "Matriks lengkap" },
              ]}
            />
            {view === "alternatif" && (
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setAll(true)}>Buka semua</Button>
                <Button size="sm" variant="ghost" onClick={() => setAll(false)}>Tutup semua</Button>
              </div>
            )}
          </div>

          {view === "alternatif" ? (
            <div key={runKey} className="mt-4 space-y-3">
              {smart.results.map((r, i) => (
                <ResultCard
                  key={r.alternative.id}
                  r={r}
                  criteria={criteria}
                  open={isOpen(r.alternative.id, i)}
                  onToggle={() => setOpen((prev) => ({ ...prev, [r.alternative.id]: !isOpen(r.alternative.id, i) }))}
                />
              ))}
            </div>
          ) : (
            <div className="mt-5 space-y-8">
              <MatrixTable
                title="Matriks keputusan"
                head={
                  <tr>
                    <th scope="col" className={th}>Alt</th>
                    {criteria.map((c) => (
                      <th key={c.code} scope="col" className={th}>{c.code}{c.unit ? ` (${c.unit})` : ""}</th>
                    ))}
                  </tr>
                }
              >
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <th scope="row" className={cn(td, "font-semibold")}>{r.alternative.code}</th>
                    {r.cells.map((cell, i) => (
                      <td key={cell.code} className={td}>{fmtValue(criteria[i], cell.value)}</td>
                    ))}
                  </tr>
                ))}
                {(
                  [
                    ["Cmin", (s: (typeof smart.stats)[number], c: Criterion) => fmtValue(c, s.min)],
                    ["Cmax", (s: (typeof smart.stats)[number], c: Criterion) => fmtValue(c, s.max)],
                    ["Range", (s: (typeof smart.stats)[number]) => fmtInt(s.range)],
                  ] as const
                ).map(([label, fn]) => (
                  <tr key={label} className="bg-lilac-faint font-bold">
                    <th scope="row" className={td}>{label}</th>
                    {smart.stats.map((s, i) => (
                      <td key={s.code} className={td}>{fn(s, criteria[i])}</td>
                    ))}
                  </tr>
                ))}
              </MatrixTable>

              <MatrixTable
                title="Matriks normalisasi utilitas"
                head={
                  <tr>
                    <th scope="col" className={th}>Alt</th>
                    {criteria.map((c) => (
                      <th key={c.code} scope="col" className={th}>{c.code} ({c.type === "cost" ? "cost" : "benefit"})</th>
                    ))}
                  </tr>
                }
              >
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <th scope="row" className={cn(td, "font-semibold")}>{r.alternative.code}</th>
                    {r.cells.map((cell) => (
                      <td key={cell.code} className={td}>{fmtNum(cell.utility)}</td>
                    ))}
                  </tr>
                ))}
              </MatrixTable>

              <MatrixTable
                title="Matriks berbobot"
                head={
                  <tr>
                    <th scope="col" className={th}>Alt</th>
                    {criteria.map((c, i) => (
                      <th key={c.code} scope="col" className={th}>{c.code} ({fmtWeight(smart.stats[i].weight)})</th>
                    ))}
                  </tr>
                }
              >
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <th scope="row" className={cn(td, "font-semibold")}>{r.alternative.code}</th>
                    {r.cells.map((cell) => (
                      <td key={cell.code} className={td}>{fmtNum(cell.weighted)}</td>
                    ))}
                  </tr>
                ))}
              </MatrixTable>

              <MatrixTable
                title="Nilai akhir u(ai) dan perankingan"
                head={
                  <tr>
                    <th scope="col" className={th}>Alt</th>
                    <th scope="col" className={cn(th, "text-left")}>Destinasi</th>
                    <th scope="col" className={th}>Cost ({costCodes})</th>
                    <th scope="col" className={th}>Benefit ({benefitCodes})</th>
                    <th scope="col" className={th}>Nilai akhir</th>
                    <th scope="col" className={th}>Ranking</th>
                  </tr>
                }
              >
                {byCode.map((r) => (
                  <tr key={r.alternative.id}>
                    <th scope="row" className={cn(td, "font-semibold")}>{r.alternative.code}</th>
                    <td className={cn(td, "text-left")}>{r.alternative.name}</td>
                    <td className={td}>{fmtNum(r.cost)}</td>
                    <td className={td}>{fmtNum(r.benefit)}</td>
                    <td className={cn(td, "font-bold")}>{fmtNum(r.total)}</td>
                    <td className={cn(td, "font-bold")}>{r.rank}</td>
                  </tr>
                ))}
              </MatrixTable>
            </div>
          )}

          {hasZeroRange && (
            <p className="mt-5 text-[13px] leading-relaxed text-ink-soft">
              Catatan: pada kriteria yang nilainya sama untuk semua alternatif (Cmax = Cmin), utilitas diberi 1 agar tidak terjadi pembagian dengan nol. Kriteria itu tidak mengubah urutan peringkat.
            </p>
          )}
        </>
      )}
      </div>
    </>
  );
}
