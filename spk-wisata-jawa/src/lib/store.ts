import { useSyncExternalStore } from "react";
import { DEFAULT_STATE } from "./data";
import { STATE_STORAGE_KEY, isValidAppState } from "./state-validation";
import type { Alternative, AppState, Criterion, Parameter } from "./types";

/**
 * Penyimpanan tersinkron cloud (Upstash Redis melalui /api/state) dengan cache localStorage:
 * - Server & render pertama memakai DEFAULT_STATE agar hidrasi konsisten.
 * - Setelah hidrasi, data dimuat dari localStorage lalu disinkronkan dengan /api/state.
 * - Jika Redis belum dikonfigurasi (persisted: false), otomatis fallback ke localStorage saja.
 */
const POLL_INTERVAL_MS = 8000;

let state: AppState = DEFAULT_STATE;
let loaded = false;
let localVersion = 0;
let pendingWrites = 0;
let writeQueue: Promise<void> = Promise.resolve();
let cloudEnabled: boolean | null = null;
let pullInFlight = false;
let syncCleanup: (() => void) | null = null;

const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidAppState(parsed)) state = parsed;
    }
  } catch {
    /* data rusak / storage dinonaktifkan: pakai data awal */
  }
}

function persist() {
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* abaikan: mode privat / penuh */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

async function pullFromServer() {
  if (typeof window === "undefined" || cloudEnabled === false || pullInFlight || pendingWrites > 0) {
    return;
  }
  pullInFlight = true;
  const versionAtStart = localVersion;
  try {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { state?: unknown; persisted?: boolean };
    if (data.persisted === false) {
      cloudEnabled = false;
      return;
    }
    cloudEnabled = true;
    if (pendingWrites === 0 && localVersion === versionAtStart && isValidAppState(data.state)) {
      if (JSON.stringify(data.state) !== JSON.stringify(state)) {
        state = data.state;
        persist();
        emit();
      }
    }
  } catch {
    /* gangguan jaringan: pertahankan state lokal */
  } finally {
    pullInFlight = false;
  }
}

function pushToServer(next: AppState) {
  if (typeof window === "undefined" || cloudEnabled === false) return;
  pendingWrites += 1;
  writeQueue = writeQueue
    .then(async () => {
      try {
        const res = await fetch("/api/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { persisted?: boolean };
        if (data.persisted === false) cloudEnabled = false;
        else if (data.persisted === true) cloudEnabled = true;
      } catch {
        /* gangguan jaringan: data tetap aman di localStorage */
      } finally {
        pendingWrites = Math.max(0, pendingWrites - 1);
      }
    })
    .catch(() => {
      pendingWrites = Math.max(0, pendingWrites - 1);
    });
}

function startSync() {
  if (syncCleanup || typeof window === "undefined") return;

  const onStorage = (e: StorageEvent) => {
    if (e.key !== STATE_STORAGE_KEY) return;
    try {
      const parsed: unknown = e.newValue ? JSON.parse(e.newValue) : null;
      state = isValidAppState(parsed) ? parsed : DEFAULT_STATE;
    } catch {
      state = DEFAULT_STATE;
    }
    emit();
  };

  const onFocus = () => {
    void pullFromServer();
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      void pullFromServer();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);

  const timer = window.setInterval(() => {
    if (document.visibilityState === "visible" && cloudEnabled === true) {
      void pullFromServer();
    }
  }, POLL_INTERVAL_MS);

  void pullFromServer();

  syncCleanup = () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onVisibility);
    window.clearInterval(timer);
    syncCleanup = null;
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  startSync();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && syncCleanup) {
      syncCleanup();
    }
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
  localVersion += 1;
  state = fn(state);
  persist();
  emit();
  pushToServer(state);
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
