import { DEFAULT_STATE } from "./data";
import { STATE_STORAGE_KEY, isValidAppState } from "./state-validation";
import type { AppState } from "./types";

function getRedisConfig() {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const url = rawUrl.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  return url && token ? { url, token } : null;
}

async function redisCommand<T = unknown>(url: string, token: string, command: string[]): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Redis REST HTTP ${res.status}`);
  }

  const json = (await res.json()) as { result?: T; error?: string };
  if (json.error) {
    throw new Error(json.error);
  }
  return json.result as T;
}

export async function readCloudState(): Promise<{ state: AppState; persisted: boolean }> {
  const cfg = getRedisConfig();
  if (!cfg) {
    return { state: DEFAULT_STATE, persisted: false };
  }

  const raw = await redisCommand<string | null>(cfg.url, cfg.token, ["GET", STATE_STORAGE_KEY]);
  if (typeof raw === "string") {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isValidAppState(parsed)) {
        return { state: parsed, persisted: true };
      }
    } catch {
      /* data korup atau versi lama: seed ulang dari DEFAULT_STATE */
    }
  }

  await redisCommand(cfg.url, cfg.token, ["SET", STATE_STORAGE_KEY, JSON.stringify(DEFAULT_STATE)]);
  return { state: DEFAULT_STATE, persisted: true };
}

export async function writeCloudState(next: AppState): Promise<{ ok: boolean; persisted: boolean }> {
  const cfg = getRedisConfig();
  if (!cfg) {
    return { ok: true, persisted: false };
  }

  await redisCommand(cfg.url, cfg.token, ["SET", STATE_STORAGE_KEY, JSON.stringify(next)]);
  return { ok: true, persisted: true };
}
