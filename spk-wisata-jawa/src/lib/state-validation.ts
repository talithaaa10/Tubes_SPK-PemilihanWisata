import { STORAGE_VERSION } from "./data";
import type { Alternative, AppState, Criterion } from "./types";

export const STATE_STORAGE_KEY = "spk-wisata-jawa:state";

function isRecord(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

function isValidCriterion(x: unknown): x is Criterion {
  if (!isRecord(x)) return false;
  return (
    typeof x.code === "string" &&
    typeof x.name === "string" &&
    (x.type === "cost" || x.type === "benefit") &&
    typeof x.weight === "number" &&
    Number.isFinite(x.weight)
  );
}

function isValidAlternative(x: unknown): x is Alternative {
  if (!isRecord(x)) return false;
  return (
    typeof x.id === "string" &&
    typeof x.code === "string" &&
    typeof x.name === "string" &&
    typeof x.province === "string" &&
    isRecord(x.values)
  );
}

export function isValidAppState(x: unknown): x is AppState {
  if (!isRecord(x)) return false;
  return (
    x.version === STORAGE_VERSION &&
    Array.isArray(x.criteria) &&
    x.criteria.length > 0 &&
    x.criteria.every(isValidCriterion) &&
    Array.isArray(x.alternatives) &&
    x.alternatives.every(isValidAlternative) &&
    isRecord(x.parameters)
  );
}
