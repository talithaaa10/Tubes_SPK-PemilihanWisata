import { useSyncExternalStore } from "react";
import { DEFAULT_STATE, STORAGE_VERSION } from "./data";
import type { Alternative, AppState, Criterion, Parameter } from "./types";

/**
 * Penyimpanan sederhana berbasis localStorage (tanpa backend).
 * - Server & render pertama memakai DEFAULT_STATE agar hidrasi konsisten.
 * - Setelah hidrasi, data tersimpan di browser dimuat otomatis.
 */
const KEY = "spk-wisata-jawa:state";

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function isValid(x: unknown): x is AppState {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<AppState>;
  return (
    s.version === STORAGE_VERSION &&
    Array.isArray(s.criteria) &&
    s.criteria.length > 0 &&
    Array.isArray(s.alternatives) &&
    !!s.parameters &&
    typeof s.parameters === "object"
  );
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValid(parsed)) state = parsed;
    }
  } catch {
    /* data rusak / storage dinonaktifkan: pakai data awal */
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* abaikan: mode privat / penuh */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    try {
      const parsed: unknown = e.newValue ? JSON.parse(e.newValue) : null;
      state = isValid(parsed) ? parsed : DEFAULT_STATE;
    } catch {
      state = DEFAULT_STATE;
    }
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function update(fn: (s: AppState) => AppState) {
  load();
  state = fn(state);
  persist();
  emit();
}

/** crypto.randomUUID hanya ada di HTTPS/localhost, jadi tidak dipakai agar aman dibuka dari HP via IP LAN */
export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export const actions = {
  updateCriterion(code: string, patch: Partial<Omit<Criterion, "code">>) {
    update((s) => ({
      ...s,
      criteria: s.criteria.map((c) => (c.code === code ? { ...c, ...patch } : c)),
    }));
  },

  setWeights(weights: Record<string, number>) {
    update((s) => ({
      ...s,
      criteria: s.criteria.map((c) =>
        c.code in weights ? { ...c, weight: weights[c.code] } : c,
      ),
    }));
  },

  addParameter(code: string, input: Omit<Parameter, "id">) {
    update((s) => ({
      ...s,
      parameters: {
        ...s.parameters,
        [code]: [...(s.parameters[code] ?? []), { ...input, id: uid("p") }],
      },
    }));
  },

  updateParameter(code: string, id: string, patch: Partial<Omit<Parameter, "id">>) {
    update((s) => ({
      ...s,
      parameters: {
        ...s.parameters,
        [code]: (s.parameters[code] ?? []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
      },
    }));
  },

  removeParameter(code: string, id: string) {
    update((s) => ({
      ...s,
      parameters: {
        ...s.parameters,
        [code]: (s.parameters[code] ?? []).filter((p) => p.id !== id),
      },
    }));
  },

  addAlternative(input: { name: string; province: string }): Alternative {
    load();
    const next =
      state.alternatives.reduce(
        (max, a) => Math.max(max, Number(a.code.replace(/\D/g, "")) || 0),
        0,
      ) + 1;
    const alt: Alternative = {
      id: uid("alt"),
      code: `A${next}`,
      name: input.name.trim(),
      province: input.province.trim(),
      values: {},
    };
    update((s) => ({ ...s, alternatives: [...s.alternatives, alt] }));
    return alt;
  },

  updateAlternative(id: string, patch: { name: string; province: string }) {
    update((s) => ({
      ...s,
      alternatives: s.alternatives.map((a) =>
        a.id === id ? { ...a, name: patch.name.trim(), province: patch.province.trim() } : a,
      ),
    }));
  },

  setAlternativeValues(id: string, values: Record<string, number>) {
    update((s) => ({
      ...s,
      alternatives: s.alternatives.map((a) => (a.id === id ? { ...a, values } : a)),
    }));
  },

  removeAlternative(id: string) {
    update((s) => ({ ...s, alternatives: s.alternatives.filter((a) => a.id !== id) }));
  },

  reset() {
    update(() => DEFAULT_STATE);
  },
};
