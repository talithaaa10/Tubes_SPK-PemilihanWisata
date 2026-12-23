"use client";

import { Check, Layers, Pencil, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { CriterionFormModal } from "@/components/kriteria/criterion-form-modal";
import { RankingList } from "@/components/smart/ranking-list";
import { segmentColor } from "@/components/smart/score-bar";
import { TypeBadge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { fmtInt, fmtNum, fmtWeight, shortName } from "@/lib/format";
import { computeSmart } from "@/lib/smart";
import { actions, useAppState } from "@/lib/store";
import type { Criterion } from "@/lib/types";
import { useDialog } from "@/lib/use-dialog";

export default function KriteriaPage() {
  const { criteria, alternatives } = useAppState();
  const toast = useToast();
  const editDialog = useDialog<Criterion>();
  const [draft, setDraft] = useState<Record<string, number> | null>(null);

  const total = criteria.reduce((s, c) => s + (c.weight > 0 ? c.weight : 0), 0);
  const weightOf = (c: Criterion) => draft?.[c.code] ?? c.weight;
  const draftTotal = criteria.reduce((s, c) => s + Math.max(0, weightOf(c)), 0);
  const dirty = draft !== null && criteria.some((c) => draft[c.code] !== c.weight);

  const saved = useMemo(() => computeSmart(criteria, alternatives), [criteria, alternatives]);
  const preview = useMemo(
    () =>
      draft
        ? computeSmart(
            criteria.map((c) => ({ ...c, weight: draft[c.code] ?? c.weight })),
            alternatives,
          )
        : saved,
    [draft, criteria, alternatives, saved],
  );
  const deltas = useMemo(() => {
    const out: Record<string, number> = {};
    for (const r of preview.results) {
      const before = saved.results.find((x) => x.alternative.id === r.alternative.id);
      if (before) out[r.alternative.id] = before.rank - r.rank;
    }
    return out;
  }, [preview, saved]);

  function setWeight(code: string, value: number) {
    setDraft((prev) => ({ ...(prev ?? Object.fromEntries(criteria.map((c) => [c.code, c.weight]))), [code]: value }));
  }

  function apply() {
    if (!draft) return;
    actions.setWeights(draft);
    setDraft(null);
    toast("Bobot diterapkan. Peringkat diperbarui.");
  }

  return (
    <>
      <PageHeader
        title="Data kriteria"
        description="Atur sifat dan bobot kriteria. Bobot asli dinormalisasi otomatis (wj = Wj ÷ ΣWj) sehingga totalnya selalu 1,00."
      />

      {/* Tabel (desktop) */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-white md:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Daftar kriteria, sifat, dan bobot</caption>
          <thead className="bg-lilac-soft text-sm">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-bold">Kode</th>
              <th scope="col" className="px-3 py-3.5 font-bold">Kriteria</th>
              <th scope="col" className="px-3 py-3.5 font-bold">Sifat</th>
              <th scope="col" className="px-3 py-3.5 text-right font-bold">Bobot asli (Wj)</th>
              <th scope="col" className="px-3 py-3.5 text-right font-bold">Normalisasi (wj)</th>
              <th scope="col" className="px-5 py-3.5 text-right font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {criteria.map((c, i) => (
              <tr key={c.code}>
                <td className="px-5 py-4 align-top">
                  <span className="inline-flex items-center gap-2 font-display font-bold">
                    <span className="size-3.5 rounded-full ring-1 ring-ink/45" style={{ background: segmentColor(i) }} />
                    {c.code}
                  </span>
                </td>
                <td className="px-3 py-4 align-top">
                  <p className="font-semibold">{c.name}</p>
                  <p className="mt-0.5 max-w-sm text-sm text-ink-soft">{c.description}</p>
                </td>
                <td className="px-3 py-4 align-top"><TypeBadge type={c.type} /></td>
                <td className="px-3 py-4 text-right align-top font-semibold tabular-nums">{fmtInt(c.weight)}</td>
                <td className="px-3 py-4 text-right align-top font-semibold tabular-nums">{total > 0 ? fmtWeight(Math.max(0, c.weight) / total) : "-"}</td>
                <td className="px-5 py-4 align-top">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="blue" icon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => editDialog.show(c)}>
                      Edit<span className="sr-only"> {c.code}</span>
                    </Button>
                    <Link href={`/kriteria/${c.code}`} className={buttonClass("secondary", "sm")}>
                      <Layers className="size-4" aria-hidden="true" />
                      Parameter<span className="sr-only"> {c.code}</span>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-ink bg-lilac-faint">
            <tr>
              <th scope="row" colSpan={3} className="px-5 py-3.5 text-left font-bold">Jumlah bobot</th>
              <td className="px-3 py-3.5 text-right font-bold tabular-nums">{fmtInt(total)}</td>
              <td className="px-3 py-3.5 text-right font-bold tabular-nums">{total > 0 ? "1,00" : "-"}</td>
              <td className="px-5 py-3.5 text-right text-sm font-semibold text-blue-deep">
                {total > 0 ? "Normalisasi terpenuhi (100%)" : "Bobot belum diisi"}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Kartu (HP) */}
      <ul className="space-y-3 md:hidden">
        {criteria.map((c, i) => (
          <li key={c.code} className="rounded-xl border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                  <span className="size-3 rounded-full ring-1 ring-ink/45" style={{ background: segmentColor(i) }} />
                  {c.code}
                </p>
                <p className="mt-0.5 font-display text-lg font-bold leading-tight">{c.name}</p>
              </div>
              <TypeBadge type={c.type} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-lilac-faint p-3 text-sm">
              <div>
                <dt className="text-ink-soft">Bobot asli (Wj)</dt>
                <dd className="font-display text-lg font-bold tabular-nums">{fmtInt(c.weight)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Normalisasi (wj)</dt>
                <dd className="font-display text-lg font-bold tabular-nums">{total > 0 ? fmtWeight(Math.max(0, c.weight) / total) : "-"}</dd>
              </div>
            </dl>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="blue" className="flex-1" icon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => editDialog.show(c)}>
                Edit<span className="sr-only"> {c.code}</span>
              </Button>
              <Link href={`/kriteria/${c.code}`} className={buttonClass("secondary", "sm", "flex-1")}>
                <Layers className="size-4" aria-hidden="true" />
                Parameter<span className="sr-only"> {c.code}</span>
              </Link>
            </div>
          </li>
        ))}
        <li className="flex items-center justify-between rounded-lg bg-lilac-soft px-4 py-3 text-sm font-bold">
          <span>Jumlah bobot</span>
          <span className="tabular-nums">{fmtInt(total)} → {total > 0 ? "1,00" : "-"}</span>
        </li>
      </ul>

      <CriterionFormModal
        key={editDialog.nonce}
        open={editDialog.open}
        criterion={editDialog.target}
        onClose={editDialog.hide}
        onSaved={(c) => {
          setDraft(null);
          editDialog.hide();
          toast(`Kriteria ${c.code} diperbarui.`);
        }}
      />
    </>
  );
}
