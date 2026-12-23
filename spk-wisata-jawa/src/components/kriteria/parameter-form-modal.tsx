"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { actions } from "@/lib/store";
import type { Criterion, Parameter } from "@/lib/types";

const toText = (n: number | null) => (n == null ? "" : String(n));

export function ParameterFormModal({
  open,
  criterion,
  param,
  onClose,
  onSaved,
}: {
  open: boolean;
  criterion: Criterion;
  /** null = tambah parameter baru */
  param: Parameter | null;
  onClose: () => void;
  onSaved: (mode: "add" | "edit") => void;
}) {
  const formId = useId();
  const scale = criterion.input === "scale";
  const [label, setLabel] = useState(param?.label ?? "");
  const [value, setValue] = useState(toText(param?.value ?? null));
  const [from, setFrom] = useState(toText(param?.from ?? null));
  const [to, setTo] = useState(toText(param?.to ?? null));
  const [description, setDescription] = useState(param?.description ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!label.trim()) errs.label = "Nama kategori wajib diisi.";
    const num = (s: string) => (s.trim() === "" ? null : Number(s));
    const v = num(value);
    const f = num(from);
    const t = num(to);
    if (scale) {
      if (v === null || !Number.isFinite(v)) errs.value = "Isi nilai skala dengan angka.";
    } else {
      if ((f !== null && !Number.isFinite(f)) || (t !== null && !Number.isFinite(t))) errs.range = "Batas harus berupa angka.";
      else if (f === null && t === null) errs.range = "Isi minimal satu batas (bawah atau atas).";
      else if (f !== null && t !== null && f >= t) errs.range = "Batas bawah harus lebih kecil dari batas atas.";
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const data = {
      label: label.trim(),
      description: description.trim(),
      value: scale ? v : null,
      from: scale ? null : f,
      to: scale ? null : t,
    };
    if (param) actions.updateParameter(criterion.code, param.id, data);
    else actions.addParameter(criterion.code, data);
    onSaved(param ? "edit" : "add");
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={param ? "Edit parameter" : "Tambah parameter"}
      description={`${criterion.code} · ${criterion.name}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            {param ? "Simpan perubahan" : "Tambah parameter"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-4 pb-2">
        <Field label="Kategori / parameter" error={errors.label}>
          {({ id, describedBy, invalid }) => (
            <input id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} value={label} onChange={(e) => setLabel(e.target.value)} />
          )}
        </Field>

        {scale ? (
          <Field label="Nilai skala" hint="Nilai inilah yang dipakai pada perhitungan SMART, mis. 1 sampai 5." error={errors.value}>
            {({ id, describedBy, invalid }) => (
              <input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                className={inputClass}
                type="number"
                inputMode="decimal"
                step="any"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            )}
          </Field>
        ) : (
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Rentang ({criterion.unit})</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Lebih dari (batas bawah)" error={errors.range}>
                {({ id, describedBy, invalid }) => (
                  <input id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} type="number" inputMode="decimal" step="any" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="kosong = tanpa batas" />
                )}
              </Field>
              <Field label="Sampai dengan (batas atas)">
                {({ id, describedBy }) => (
                  <input id={id} aria-describedby={describedBy} className={inputClass} type="number" inputMode="decimal" step="any" value={to} onChange={(e) => setTo(e.target.value)} placeholder="kosong = tanpa batas" />
                )}
              </Field>
            </div>
            <p className="mt-1.5 text-[13px] text-ink-soft">Rentang hanya acuan kategori. Perhitungan memakai nilai riil.</p>
          </fieldset>
        )}

        <Field label="Deskripsi indikator">
          {({ id, describedBy }) => (
            <textarea id={id} aria-describedby={describedBy} className={`${inputClass} min-h-24 resize-y`} value={description} onChange={(e) => setDescription(e.target.value)} />
          )}
        </Field>
      </form>
    </Modal>
  );
}
