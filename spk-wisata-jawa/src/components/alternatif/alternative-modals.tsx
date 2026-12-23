"use client";

import { useId, useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { classifyActual, fmtInt, fmtNum, fmtValue, sortParameters } from "@/lib/format";
import { JAVA_PROVINCES } from "@/lib/data";
import { isComplete, type AltResult } from "@/lib/smart";
import { actions } from "@/lib/store";
import type { Alternative, Criterion, Parameter } from "@/lib/types";

/* ------------------------------ Tambah / Edit ------------------------------ */

export function AlternativeFormModal({
  open,
  mode,
  alt,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "add" | "edit";
  alt: Alternative | null;
  onClose: () => void;
  onSaved: (alt: Alternative, mode: "add" | "edit") => void;
}) {
  const formId = useId();
  const listId = useId();
  const [name, setName] = useState(alt?.name ?? "");
  const [province, setProvince] = useState(alt?.province ?? "");
  const [errors, setErrors] = useState<{ name?: string; province?: string }>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: { name?: string; province?: string } = {};
    if (!name.trim()) errs.name = "Nama destinasi wajib diisi.";
    if (!province.trim()) errs.province = "Provinsi wajib diisi.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    if (mode === "edit" && alt) {
      actions.updateAlternative(alt.id, { name, province });
      onSaved({ ...alt, name: name.trim(), province: province.trim() }, "edit");
    } else {
      onSaved(actions.addAlternative({ name, province }), "add");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "add" ? "Tambah alternatif" : `Edit ${alt?.code ?? "alternatif"}`}
      description={mode === "add" ? "Setelah disimpan, Anda langsung diminta mengisi nilai kriterianya." : undefined}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            {mode === "add" ? "Simpan dan isi nilai" : "Simpan perubahan"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-4 pb-2">
        <Field label="Nama destinasi wisata" error={errors.name}>
          {({ id, describedBy, invalid }) => (
            <input id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Candi Sewu" autoComplete="off" />
          )}
        </Field>
        <Field label="Provinsi" error={errors.province}>
          {({ id, describedBy, invalid }) => (
            <>
              <input id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} list={listId} value={province} onChange={(e) => setProvince(e.target.value)} placeholder="Pilih atau ketik provinsi" autoComplete="off" />
              <datalist id={listId}>
                {JAVA_PROVINCES.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </>
          )}
        </Field>
      </form>
    </Modal>
  );
}

/* -------------------------------- Input nilai ------------------------------- */

export function ValuesModal({
  open,
  alt,
  criteria,
  parameters,
  onClose,
  onSaved,
}: {
  open: boolean;
  alt: Alternative | null;
  criteria: Criterion[];
  parameters: Record<string, Parameter[]>;
  onClose: () => void;
  onSaved: (alt: Alternative, complete: boolean) => void;
}) {
  const formId = useId();
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      criteria.map((c) => [c.code, alt && Number.isFinite(alt.values[c.code]) ? String(alt.values[c.code]) : ""]),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!alt) return;
    const errs: Record<string, string> = {};
    const out: Record<string, number> = {};
    for (const c of criteria) {
      const raw = (vals[c.code] ?? "").trim();
      if (raw === "") continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) errs[c.code] = "Isi dengan angka 0 atau lebih.";
      else out[c.code] = n;
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    actions.setAlternativeValues(alt.id, out);
    const next = { ...alt, values: out };
    onSaved(next, isComplete(next, criteria));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={alt ? `Input nilai ${alt.code}` : "Input nilai"}
      description={alt ? `${alt.name} · ${alt.province}. Alternatif baru ikut dihitung setelah semua nilai terisi.` : undefined}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            Simpan nilai
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid gap-x-5 gap-y-4 pb-2 md:grid-cols-2">
        {criteria.map((c) => {
          const list = sortParameters(c, parameters[c.code] ?? []);
          const raw = vals[c.code] ?? "";
          const set = (v: string) => setVals((prev) => ({ ...prev, [c.code]: v }));
          const label = `${c.code} · ${c.name}`;

          if (c.input === "scale" && list.length > 0) {
            const selected = list.find((p) => p.value !== null && String(p.value) === raw);
            const custom = raw !== "" && !selected;
            return (
              <Field key={c.code} label={label} error={errors[c.code]} hint={selected?.description || (custom ? "Nilai khusus (tidak ada di daftar parameter)." : "Pilih kategori yang paling sesuai.")}>
                {({ id, describedBy, invalid }) => (
                  <select id={id} aria-describedby={describedBy} aria-invalid={invalid} className={inputClass} value={raw} onChange={(e) => set(e.target.value)}>
                    <option value="">Pilih kategori</option>
                    {custom && <option value={raw}>{`${fmtInt(Number(raw))} · nilai khusus`}</option>}
                    {list.map((p) => (
                      <option key={p.id} value={String(p.value ?? "")}>
                        {`${p.value == null ? "-" : fmtInt(p.value)} · ${p.label}`}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            );
          }

          const n = raw.trim() === "" ? null : Number(raw);
          const match = c.input === "actual" && n !== null && Number.isFinite(n) ? classifyActual(list, n) : undefined;
          const hint =
            c.input === "actual"
              ? match
                ? `Kategori: ${match.label}`
                : `Nilai riil dalam ${c.unit || "satuan"}.`
              : "Isi dengan angka skala.";
          return (
            <Field key={c.code} label={label} error={errors[c.code]} hint={hint}>
              {({ id, describedBy, invalid }) => (
                <div className="relative">
                  {c.unit === "Rp" && (
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-ink-soft">Rp</span>
                  )}
                  <input
                    id={id}
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    className={`${inputClass} ${c.unit === "Rp" ? "pl-11" : ""} ${c.unit && c.unit !== "Rp" ? "pr-12" : ""}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={raw}
                    onChange={(e) => set(e.target.value)}
                  />
                  {c.unit && c.unit !== "Rp" && (
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-ink-soft">{c.unit}</span>
                  )}
                </div>
              )}
            </Field>
          );
        })}
      </form>
    </Modal>
  );
}

/* -------------------------------- Lihat nilai ------------------------------- */

export function ViewValuesModal({
  open,
  alt,
  criteria,
  parameters,
  result,
  onClose,
  onEdit,
}: {
  open: boolean;
  alt: Alternative | null;
  criteria: Criterion[];
  parameters: Record<string, Parameter[]>;
  result: AltResult | undefined;
  onClose: () => void;
  onEdit: (alt: Alternative) => void;
}) {
  const complete = alt ? isComplete(alt, criteria) : false;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={alt ? `Nilai ${alt.code} · ${alt.name}` : "Nilai alternatif"}
      description={alt?.province}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
          {alt && (
            <Button variant="secondary" onClick={() => onEdit(alt)}>
              Ubah nilai
            </Button>
          )}
        </>
      }
    >
      {alt && (
        <div className="space-y-4 pb-2">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge complete={complete} />
            {result && (
              <p className="text-sm font-semibold">
                Nilai akhir <b className="font-display text-base tabular-nums">{fmtNum(result.total)}</b> · Peringkat {result.rank}
              </p>
            )}
          </div>
          <dl className="divide-y divide-line rounded-lg border border-line">
            {criteria.map((c) => {
              const v = alt.values[c.code];
              const has = Number.isFinite(v);
              const list = parameters[c.code] ?? [];
              const label =
                has && c.input === "scale"
                  ? list.find((p) => p.value === v)?.label
                  : has
                    ? classifyActual(list, v)?.label
                    : undefined;
              return (
                <div key={c.code} className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="min-w-0 text-[15px]">
                    <span className="font-bold">{c.code}</span> · {c.name}
                  </dt>
                  <dd className="shrink-0 text-right">
                    <p className="font-display text-lg font-bold tabular-nums">{has ? fmtValue(c, v) : "-"}</p>
                    {label && <p className="text-[13px] text-ink-soft">{label}</p>}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}
    </Modal>
  );
}
