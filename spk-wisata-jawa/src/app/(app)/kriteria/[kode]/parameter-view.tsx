"use client";

import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ParameterFormModal } from "@/components/kriteria/parameter-form-modal";
import { TypeBadge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, inputClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { classifyActual, parameterValueLabel, sortParameters } from "@/lib/format";
import { actions, useAppState } from "@/lib/store";
import type { Parameter } from "@/lib/types";
import { useDialog } from "@/lib/use-dialog";

export function ParameterView({ code }: { code: string }) {
  const { criteria, parameters } = useAppState();
  const toast = useToast();
  const formDialog = useDialog<Parameter | null>();
  const deleteDialog = useDialog<Parameter>();
  const [probe, setProbe] = useState("");

  const criterion = criteria.find((c) => c.code === code);

  if (!criterion) {
    return (
      <div className="rounded-xl border border-line bg-white p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Kriteria tidak ditemukan</h1>
        <p className="mt-2 text-ink-soft">Kode “{code}” tidak ada pada daftar kriteria.</p>
        <Link href="/kriteria" className={buttonClass("primary", "md", "mt-5")}>
          Kembali ke data kriteria
        </Link>
      </div>
    );
  }

  const list = sortParameters(criterion, parameters[criterion.code] ?? []);
  const probeNumber = probe.trim() === "" ? null : Number(probe);
  const match =
    criterion.input === "actual" && probeNumber !== null && Number.isFinite(probeNumber)
      ? classifyActual(list, probeNumber)
      : undefined;
  const valueHeader = criterion.input === "scale" ? "Nilai" : "Rentang";

  return (
    <>
      <Link href="/kriteria" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Data kriteria
      </Link>

      <nav aria-label="Pilih kriteria" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {criteria.map((c) => (
          <Link
            key={c.code}
            href={`/kriteria/${c.code}`}
            aria-current={c.code === code ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors",
              c.code === code ? "border-ink bg-ink text-cream" : "border-line bg-white hover:bg-lilac-faint",
            )}
          >
            {c.code}
          </Link>
        ))}
      </nav>

      <PageHeader
        title={`Parameter ${criterion.code}`}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{criterion.name}</span>
            <TypeBadge type={criterion.type} />
            <span className="w-full">
              {criterion.input === "scale"
                ? "Nilai skala dipilih saat Input Nilai pada data alternatif."
                : "Perhitungan memakai nilai riil. Rentang di bawah hanya acuan kategori."}
            </span>
          </span>
        }
        actions={
          <Button icon={<Plus className="size-4" aria-hidden="true" />} onClick={() => formDialog.show(null)}>
            Tambah parameter
          </Button>
        }
      />

      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-soft/40 bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold">Belum ada parameter</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
            Tambahkan kategori agar pengisian nilai pada data alternatif lebih konsisten.
          </p>
          <Button className="mt-5" icon={<Plus className="size-4" aria-hidden="true" />} onClick={() => formDialog.show(null)}>
            Tambah parameter
          </Button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-line bg-white md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Parameter {criterion.name}</caption>
              <thead className="bg-lilac-soft text-sm">
                <tr>
                  <th scope="col" className="w-16 px-5 py-3.5 font-bold">No</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">Kategori / parameter</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">{valueHeader}</th>
                  <th scope="col" className="px-3 py-3.5 font-bold">Deskripsi indikator</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((p, i) => (
                  <tr key={p.id} className={cn(match?.id === p.id && "bg-cream-soft")}>
                    <td className="px-5 py-4 align-top tabular-nums">{i + 1}</td>
                    <td className="px-3 py-4 align-top font-semibold">{p.label}</td>
                    <td className="px-3 py-4 align-top font-display font-bold tabular-nums">{parameterValueLabel(criterion, p)}</td>
                    <td className="max-w-md px-3 py-4 align-top text-sm leading-relaxed text-ink-soft">{p.description || "-"}</td>
                    <td className="px-5 py-4 align-top">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="blue" icon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => formDialog.show(p)}>
                          Edit<span className="sr-only"> {p.label}</span>
                        </Button>
                        <Button size="sm" variant="ghost" icon={<Trash2 className="size-4" aria-hidden="true" />} onClick={() => deleteDialog.show(p)}>
                          Hapus<span className="sr-only"> {p.label}</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {list.map((p, i) => (
              <li key={p.id} className={cn("rounded-xl border border-line bg-white p-4", match?.id === p.id && "bg-cream-soft")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink-soft">No {i + 1}</p>
                    <p className="font-display text-lg font-bold leading-tight">{p.label}</p>
                  </div>
                  <p className="shrink-0 rounded-full bg-lilac-soft px-3 py-1 font-display text-sm font-bold tabular-nums">
                    {parameterValueLabel(criterion, p)}
                  </p>
                </div>
                {p.description && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.description}</p>}
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="blue" className="flex-1" icon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => formDialog.show(p)}>
                    Edit<span className="sr-only"> {p.label}</span>
                  </Button>
                  <Button size="sm" variant="ghost" className="flex-1" icon={<Trash2 className="size-4" aria-hidden="true" />} onClick={() => deleteDialog.show(p)}>
                    Hapus<span className="sr-only"> {p.label}</span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {criterion.input === "actual" && list.length > 0 && (
        <section className="mt-8 rounded-xl bg-lilac-soft p-5 sm:p-6" aria-labelledby="probe-title">
          <h2 id="probe-title" className="font-display text-lg font-bold">
            Cek kategori suatu nilai
          </h2>
          <div className="mt-3 grid items-end gap-4 sm:grid-cols-[minmax(0,16rem)_1fr]">
            <Field label={`Nilai (${criterion.unit})`}>
              {({ id, describedBy }) => (
                <input
                  id={id}
                  aria-describedby={describedBy}
                  className={inputClass}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={probe}
                  onChange={(e) => setProbe(e.target.value)}
                  placeholder={criterion.unit === "Rp" ? "mis. 45000" : "mis. 25"}
                />
              )}
            </Field>
            <p aria-live="polite" className="pb-2.5 text-[15px] font-semibold">
              {probe.trim() === "" ? "Masukkan angka untuk melihat kategorinya." : match ? `Masuk kategori: ${match.label}` : "Tidak masuk kategori mana pun."}
            </p>
          </div>
        </section>
      )}

      <ParameterFormModal
        key={`form-${formDialog.nonce}`}
        open={formDialog.open}
        criterion={criterion}
        param={formDialog.target}
        onClose={formDialog.hide}
        onSaved={(mode) => {
          formDialog.hide();
          toast(mode === "add" ? "Parameter ditambahkan." : "Parameter diperbarui.");
        }}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        title="Hapus parameter?"
        description={`Kategori “${deleteDialog.target?.label ?? ""}” akan dihapus. Nilai yang sudah terisi pada alternatif tidak berubah.`}
        onClose={deleteDialog.hide}
        onConfirm={() => {
          if (deleteDialog.target) actions.removeParameter(criterion.code, deleteDialog.target.id);
          deleteDialog.hide();
          toast("Parameter dihapus.", "info");
        }}
      />
    </>
  );
}
