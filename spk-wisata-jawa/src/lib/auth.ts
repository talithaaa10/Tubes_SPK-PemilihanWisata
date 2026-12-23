import { useSyncExternalStore } from "react";

/**
 * Gerbang login DEMO (client-side). Cocok untuk prototipe/skripsi,
 * bukan pengamanan sungguhan — ganti dengan autentikasi server untuk produksi.
 */
export const DEMO_USER = { username: "admin", password: "admin123", name: "Admin" };

const KEY = "spk-wisata-jawa:session";
const listeners = new Set<() => void>();

export type SessionStatus = "loading" | "authed" | "anon";

function read(): SessionStatus {
  try {
    return window.localStorage.getItem(KEY) === "1" ? "authed" : "anon";
  } catch {
    return "anon";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSession(): SessionStatus {
  return useSyncExternalStore<SessionStatus>(subscribe, read, () => "loading");
}

export function login(username: string, password: string) {
  const ok =
    username.trim().toLowerCase() === DEMO_USER.username && password === DEMO_USER.password;
  if (ok) {
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      return false;
    }
    listeners.forEach((l) => l());
  }
  return ok;
}

export function logout() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
  listeners.forEach((l) => l());
}
