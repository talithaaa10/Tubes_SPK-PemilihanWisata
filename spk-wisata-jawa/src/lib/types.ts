export type CriterionType = "cost" | "benefit";
/** actual = nilai riil (Rp, km); scale = skala dari parameter (mis. 1-5) */
export type InputMode = "actual" | "scale";

export interface Criterion {
  code: string; // C1..C5
  name: string;
  short: string;
  type: CriterionType;
  /** Bobot asli (Wj). Dinormalisasi otomatis: wj = Wj / ΣWj */
  weight: number;
  input: InputMode;
  unit: string; // "Rp" | "km" | ""
  description: string;
}

export interface Parameter {
  id: string;
  label: string;
  description: string;
  /** Dipakai kriteria bertipe skala */
  value: number | null;
  /** Dipakai kriteria nilai riil: batas bawah (lebih dari) & batas atas (sampai dengan) */
  from: number | null;
  to: number | null;
}

export interface Alternative {
  id: string;
  code: string; // A1..An
  name: string;
  province: string;
  /** key = kode kriteria; kosong berarti belum diisi */
  values: Record<string, number>;
}

export interface AppState {
  version: number;
  criteria: Criterion[];
  parameters: Record<string, Parameter[]>;
  alternatives: Alternative[];
}
