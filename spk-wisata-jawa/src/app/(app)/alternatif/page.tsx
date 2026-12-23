"use client";

import { ChevronLeft, ChevronRight, Eye, ListChecks, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AlternativeFormModal, ValuesModal, ViewValuesModal } from "@/components/alternatif/alternative-modals";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { inputClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { computeSmart, isComplete } from "@/lib/smart";
import { actions, useAppState } from "@/lib/store";
import type { Alternative } from "@/lib/types";
import { useDialog } from "@/lib/use-dialog";

type FormTarget = { mode: "add" } | { mode: "edit"; alt: Alternative };

export default function AlternatifPage() {
  const { criteria, parameters, alternatives } = useAppState();
  const toast = useToast();
  const smart = useMemo(() => computeSmart(criteria, alternatives), [criteria, alternatives]);

  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const formDialog = useDialog<FormTarget>();
  const valuesDialog = useDialog<Alternative>();
  const viewDialog = useDialog<Alternative>();
  const deleteDialog = useDialog<Alternative>();
  const resetDialog = useDialog<true>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return alternatives;
    return alternatives.filter((a) => [a.code, a.name, a.province].some((s) => s.toLowerCase().includes(q)));
  }, [alternatives, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);
  const incompleteCount = alternatives.filter((a) => !isComplete(a, criteria)).length;

  // Selalu pakai data terbaru dari store saat dialog menampilkan alternatif
  const fresh = (a: Alternative | null) => (a ? (alternatives.find((x) => x.id === a.id) ?? a) : null);

  const renderActions = (a: Alternative, stacked = false) => {
    const w = stacked ? "w-full" : undefined;
    return (
      <div className={stacked ? "grid grid-cols-2 gap-2" : "flex flex-wrap gap-2"}>
        <Button size="sm" variant="primary" className={w} icon={<ListChecks className="size-4" aria-hidden="true" />} onClick={() => valuesDialog.show(a)}>
          Input nilai<span className="sr-only"> {a.name}</span>
        </Button>
        <Button size="sm" variant="accent" className={w} icon={<Eye className="size-4" aria-hidden="true" />} onClick={() => viewDialog.show(a)}>
          Lihat nilai<span className="sr-only"> {a.name}</span>
        </Button>
        <Button size="sm" variant="blue" className={w} icon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => formDialog.show({ mode: "edit", alt: a })}>
          Edit<span className="sr-only"> {a.name}</span>
        </Button>
        <Button size="sm" variant="ghost" className={w} icon={<Trash2 className="size-4" aria-hidden="true" />} onClick={() => deleteDialog.show(a)}>
          Hapus<span className="sr-only"> {a.name}</span>
        </Button>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Data alternatif"
        description="Kelola daftar destinasi wisata yang dibandingkan, lalu isi nilai tiap kriterianya."
        actions={
          <>
            <Button variant="ghost" icon={<RotateCcw className="size-4" aria-hidden="true" />} onClick={() => resetDialog.show(true)}>
              Data awal
            </Button>
            <Button icon={<Plus className="size-4" aria-hidden="true" />} onClick={() => formDialog.show({ mode: "add" })}>
              Tambah alternatif
            </Button>
          </>
        }
      />

      {incompleteCount > 0 && (
        <p role="status" className="mb-4 rounded-lg bg-cream-soft px-4 py-3 text-[15px] ring-1 ring-cream">
          {incompleteCount} alternatif belum punya nilai lengkap dan belum ikut dihitung. Tekan <b>Input nilai</b> untuk melengkapinya.
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          Tampilkan
          <select
            className={cn(inputClass, "w-auto py-2 pr-8")}
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {[5, 10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          data
        </label>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <input
            type="search"
            aria-label="Cari destinasi"
            placeholder="Cari destinasi atau provinsi"
            className={`${inputClass} pl-10`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {alternatives.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-soft/40 bg-white px-6 py-14 text-center">
          <p className="font-display text-xl font-bold">Belum ada alternatif</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">Tambahkan destinasi pertama, lalu isi nilai kriterianya.</p>
          <Button className="mt-5" icon={<Plus className="size-4" aria-hidden="true" />} onClick={() => formDialog.show({ mode: "add" })}>
            Tambah alternatif
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold">Tidak ada hasil</p>
          <p className="mt-1.5 text-[15px] text-ink-soft">Tidak ada destinasi yang cocok dengan “{query}”.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-line bg-white md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Daftar alternatif destinasi wisata</caption>
              <thead className="bg-lilac-soft text-sm">
                <tr>
                  <th scope="col" className="w-14 px-5 py-3.5 font-bold">No</th>
                  <th scope="col" className="w-16 px-3 py-3.5 font-bold">Kode</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">Nama alternatif</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">Provinsi</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">Status</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((a, i) => (
                  <tr key={a.id}>
                    <td className="px-5 py-4 align-middle tabular-nums">{start + i + 1}</td>
                    <td className="px-3 py-4 align-middle font-display font-bold">{a.code}</td>
                    <td className="px-3 py-4 align-middle font-semibold">{a.name}</td>
                    <td className="px-3 py-4 align-middle">{a.province}</td>
                    <td className="px-3 py-4 align-middle"><StatusBadge complete={isComplete(a, criteria)} /></td>
                    <td className="px-5 py-4 align-middle">{renderActions(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {rows.map((a) => (
              <li key={a.id} className="rounded-xl border border-line bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink-soft">{a.code}</p>
                    <p className="font-display text-lg font-bold leading-tight">{a.name}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">{a.province}</p>
                  </div>
                  <StatusBadge complete={isComplete(a, criteria)} />
                </div>
                <div className="mt-3">
                  {renderActions(a, true)}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft" aria-live="polite">
              Menampilkan {start + 1} sampai {Math.min(start + pageSize, filtered.length)} dari {filtered.length} data
            </p>
            {pageCount > 1 && (
              <nav aria-label="Halaman data" className="flex items-center gap-1.5">
                <Button size="sm" variant="ghost" disabled={current <= 1} onClick={() => setPage(current - 1)} icon={<ChevronLeft className="size-4" aria-hidden="true" />}>
                  Sebelumnya
                </Button>
                <span className="px-2 text-sm font-bold tabular-nums">
                  {current} / {pageCount}
                </span>
                <Button size="sm" variant="ghost" disabled={current >= pageCount} onClick={() => setPage(current + 1)}>
                  Berikutnya
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </nav>
            )}
          </div>
        </>
      )}

      <AlternativeFormModal
        key={`form-${formDialog.nonce}`}
        open={formDialog.open}
        mode={formDialog.target?.mode ?? "add"}
        alt={formDialog.target?.mode === "edit" ? formDialog.target.alt : null}
        onClose={formDialog.hide}
        onSaved={(alt, mode) => {
          formDialog.hide();
          if (mode === "add") {
            toast(`${alt.name} ditambahkan (${alt.code}). Lanjut isi nilainya.`);
            valuesDialog.show(alt);
          } else {
            toast("Data alternatif diperbarui.");
          }
        }}
      />

      <ValuesModal
        key={`values-${valuesDialog.nonce}`}
        open={valuesDialog.open}
        alt={fresh(valuesDialog.target)}
        criteria={criteria}
        parameters={parameters}
        onClose={valuesDialog.hide}
        onSaved={(alt, complete) => {
          valuesDialog.hide();
          toast(complete ? `Nilai ${alt.name} tersimpan dan ikut dihitung.` : `Nilai ${alt.name} tersimpan, masih ada yang kosong.`, complete ? "ok" : "info");
        }}
      />

      <ViewValuesModal
        open={viewDialog.open}
        alt={fresh(viewDialog.target)}
        criteria={criteria}
        parameters={parameters}
        result={smart.results.find((r) => r.alternative.id === viewDialog.target?.id)}
        onClose={viewDialog.hide}
        onEdit={(a) => {
          viewDialog.hide();
          valuesDialog.show(a);
        }}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        title="Hapus alternatif?"
        description={`${deleteDialog.target?.name ?? "Alternatif"} beserta seluruh nilainya akan dihapus permanen.`}
        onClose={deleteDialog.hide}
        onConfirm={() => {
          if (deleteDialog.target) actions.removeAlternative(deleteDialog.target.id);
          deleteDialog.hide();
          toast("Alternatif dihapus.", "info");
        }}
      />

      <ConfirmDialog
        open={resetDialog.open}
        title="Kembalikan data awal?"
        description="Kriteria, parameter, dan alternatif dikembalikan ke data dari file Excel. Perubahan Anda akan hilang."
        confirmLabel="Kembalikan"
        onClose={resetDialog.hide}
        onConfirm={() => {
          actions.reset();
          resetDialog.hide();
          setQuery("");
          setPage(1);
          toast("Data dikembalikan ke kondisi awal.", "info");
        }}
      />
    </>
  );
}
