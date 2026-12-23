"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { RankingList } from "@/components/smart/ranking-list";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { fmtNum } from "@/lib/format";
import { computeSmart } from "@/lib/smart";
import { useAppState } from "@/lib/store";

const STEPS = [
  { title: "Menentukan Bobot, Kriteria, dan Alternatif" },
  { title: "Membuat Matriks keputusan", text: "Nilai setiap alternatif disusun untuk seluruh kriteria." },
  { title: "Mencari Kriteria", text: "Mencari kriteria seperti minimun, maximum, dan range" },
  { title: "Menghitung Nilai Matriks Terbobot", text: "Matriks normalisasi setiap kriteria dikalikan dengan bobot" },
  { title: "Perankingan", text: "Seluruh nilai matriks terbobot dijumlahkan dan nilai terbesar menjadi peringkat pertama." },
];

export default function DashboardPage() {
  const { criteria, alternatives } = useAppState();
  const smart = useMemo(() => computeSmart(criteria, alternatives), [criteria, alternatives]);
  const top = smart.results[0];
  const costCount = criteria.filter((criterion) => criterion.type === "cost").length;
  const totalWeight = criteria.reduce((sum, criterion) => sum + Math.max(0, criterion.weight), 0);

  return (
    <>

      {top ? (
        <section className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6" aria-label="Rekomendasi utama">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Rekomendasi utama</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{top.alternative.name}</h2>
              <p className="mt-1 text-sm text-ink-soft">{top.alternative.province} · Peringkat 1 dari {smart.results.length} destinasi</p>
            </div>
            <div className="min-w-28 rounded-lg bg-blue-50 px-4 py-3 text-right">
              <p className="text-xs font-medium text-blue-700">Nilai akhir</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-blue-800">{fmtNum(top.total)}</p>
              <p className="text-xs text-blue-700">maksimum 1,00</p>
            </div>
          </div>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`Nilai akhir ${fmtNum(top.total)} dari 1,00`}>
            <div className="h-full rounded-full bg-blue-600" style={{ width: `${top.total * 100}%` }} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/proses-spk" className={buttonClass("primary", "md")}>
              Lihat hasil perhitungan
            </Link>
            <Link href="/alternatif" className={buttonClass("ghost", "md")}>
              Kelola alternatif
            </Link>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-line bg-white p-6" aria-label="Belum ada hasil">
          <h2 className="text-lg font-semibold">Belum ada rekomendasi</h2>
          <p className="mt-1 text-sm text-ink-soft">{smart.error ?? "Lengkapi nilai seluruh kriteria pada data alternatif untuk menghitung rekomendasi."}</p>
          <Link href="/alternatif" className={buttonClass("primary", "md", "mt-4")}>Buka data alternatif</Link>
        </section>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Jumlah kriteria", value: String(criteria.length), note: `${costCount} cost · ${criteria.length - costCount} benefit` },
          { label: "Jumlah alternatif", value: String(alternatives.length), note: "Destinasi wisata" },
          { label: "Total bobot", value: `${totalWeight}%`, note: "Dinormalisasi menjadi 1,00" },
          { label: "Alternatif dihitung", value: String(smart.results.length), note: `${smart.incomplete.length} belum lengkap` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-white p-4">
            <dt className="text-xs font-medium text-ink-soft">{item.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{item.value}</dd>
            <dd className="mt-1 text-xs text-ink-soft">{item.note}</dd>
          </div>
        ))}
      </dl>

      {smart.incomplete.length > 0 && (
        <div role="status" className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {smart.incomplete.length} alternatif belum memiliki nilai lengkap dan belum ikut dihitung: <b>{smart.incomplete.map((alternative) => alternative.name).join(", ")}</b>.{" "}
            <Link href="/alternatif" className="font-semibold underline underline-offset-2">Lengkapi nilai</Link>
          </p>
        </div>
      )}

      {smart.results.length > 0 && (
        <section className="mt-8 rounded-xl border border-line bg-white px-4 sm:px-6" aria-labelledby="ranking-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line py-4">
            <div>
              <h2 id="ranking-title" className="text-lg font-semibold text-slate-900">Peringkat destinasi</h2>
              <p className="mt-1 text-sm text-ink-soft">Diurutkan dari nilai akhir SMART tertinggi.</p>
            </div>
            <Link href="/proses-spk" className="text-sm font-semibold text-blue-700 hover:underline">Detail perhitungan</Link>
          </div>
          <RankingList results={smart.results} />
        </section>
      )}

      <section className="mt-8" aria-labelledby="smart-steps-title">
        <div className="mb-4">
          <h2 id="smart-steps-title" className="text-lg font-semibold text-slate-900">Tahapan metode SMART</h2>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-line bg-white p-4">
              <span className="grid size-7 place-items-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">{index + 1}</span>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
