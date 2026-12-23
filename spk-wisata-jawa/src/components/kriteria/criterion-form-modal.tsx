"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Segmented } from "@/components/ui/segmented";
import { actions } from "@/lib/store";
import type { Criterion, CriterionType } from "@/lib/types";

export function CriterionFormModal({
  open,
  criterion,
  onClose,
  onSaved,
}: {
  open: boolean;
  criterion: Criterion | null;
  onClose: () => void;
  onSaved: (c: Criterion) => void;
}) {
  const formId = useId();
  const [name, setName] = useState(criterion?.name ?? "");
  const [short, setShort] = useState(criterion?.short ?? "");
  const [type, setType] = useState<CriterionType>(criterion?.type ?? "benefit");
  const [weight, setWeight] = useState(String(criterion?.weight ?? ""));
  const [description, setDescription] = useState(criterion?.description ?? "");
  const [errors, setErrors] = useState<{ name?: string; weight?: string }>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!criterion) return;
    const errs: { name?: string; weight?: string } = {};
    const w = Number(weight);
    if (!name.trim()) errs.name = "Nama kriteria wajib diisi.";
    if (weight.trim() === "" || !Number.isFinite(w) || w < 0) errs.weight = "Isi bobot dengan angka 0 atau lebih.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const patch = { name: name.trim(), short: short.trim(), type, weight: w, description: description.trim() };
    actions.updateCriterion(criterion.code, patch);
    onSaved({ ...criterion, ...patch });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={criterion ? `Edit kriteria ${criterion.code}` : "Edit kriteria"}
      description="Bobot dinormalisasi otomatis, jadi total tidak harus 100."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            Simpan perubahan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-4 pb-2">
        <Field label="Nama kriteria" error={errors.name}>
          {({ id, describedBy, invalid }) => (
            <input id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama singkat" hint="Dipakai pada legenda dan batang grafik.">
            {({ id, describedBy }) => (
              <input id={id} aria-describedby={describedBy} className={inputClass} value={short} onChange={(e) => setShort(e.target.value)} />
            )}
          </Field>
          <Field label="Bobot asli (Wj)" error={errors.weight}>
            {({ id, describedBy, invalid }) => (
              <input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                className={inputClass}
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            )}
          </Field>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Sifat kriteria</p>
          <Segmented
            label="Sifat kriteria"
            value={type}
            onChange={setType}
            options={[
              { value: "cost", label: "Cost (makin kecil makin baik)" },
              { value: "benefit", label: "Benefit (makin besar makin baik)" },
            ]}
            className="max-w-full flex-wrap"
          />
        </div>
        <Field label="Keterangan / satuan">
          {({ id, describedBy }) => (
            <input id={id} aria-describedby={describedBy} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} />
          )}
        </Field>
      </form>
    </Modal>
  );
}
