import type { AppState, Parameter } from "./types";

export const STORAGE_VERSION = 1;

const range = (
  id: string,
  label: string,
  from: number | null,
  to: number | null,
): Parameter => ({
  id,
  label,
  from,
  to,
  value: null,
  description: "Nilai riil digunakan pada matriks (Cost)",
});

const scale = (
  id: string,
  label: string,
  value: number,
  description: string,
): Parameter => ({ id, label, value, description, from: null, to: null });

/** Data awal: identik dengan file perhitungan-spk-smart-wisata-jawa.xlsx */
export const DEFAULT_STATE: AppState = {
  version: STORAGE_VERSION,
  criteria: [
    {
      code: "C1",
      name: "Harga Tiket Masuk (HTM)",
      short: "Harga tiket",
      type: "cost",
      weight: 20,
      input: "actual",
      unit: "Rp",
      description: "Tarif tiket reguler wisatawan nusantara (Rp)",
    },
    {
      code: "C2",
      name: "Jarak dari Pusat Kota",
      short: "Jarak",
      type: "cost",
      weight: 15,
      input: "actual",
      unit: "km",
      description: "Jarak dari pusat kota/stasiun utama terdekat (km)",
    },
    {
      code: "C3",
      name: "Kelengkapan Fasilitas",
      short: "Fasilitas",
      type: "benefit",
      weight: 25,
      input: "scale",
      unit: "",
      description: "Skala 1-5 (parkir, toilet, mushola, info, akses)",
    },
    {
      code: "C4",
      name: "Kebersihan Lingkungan",
      short: "Kebersihan",
      type: "benefit",
      weight: 20,
      input: "scale",
      unit: "",
      description: "Skala 1-5 (kebersihan kawasan & pengelolaan sampah)",
    },
    {
      code: "C5",
      name: "Daya Tarik & Kuliner Lokal",
      short: "Daya tarik & kuliner",
      type: "benefit",
      weight: 20,
      input: "scale",
      unit: "",
      description: "Skala 1-5 (keunikan atraksi & kuliner khas daerah)",
    },
  ],
  parameters: {
    C1: [
      range("p-c1-1", "Sangat Terjangkau", null, 15000),
      range("p-c1-2", "Terjangkau", 15000, 30000),
      range("p-c1-3", "Sedang", 30000, 45000),
      range("p-c1-4", "Cukup Mahal", 45000, 60000),
      range("p-c1-5", "Mahal", 60000, null),
    ],
    C2: [
      range("p-c2-1", "Sangat Dekat", null, 15),
      range("p-c2-2", "Dekat", 15, 30),
      range("p-c2-3", "Sedang", 30, 50),
      range("p-c2-4", "Jauh", 50, 70),
      range("p-c2-5", "Sangat Jauh", 70, null),
    ],
    C3: [
      scale("p-c3-5", "Sangat Lengkap", 5, "Parkir terpadu, toilet bersih, mushola, pusat informasi, shuttle/transportasi lokal, akses ramah disabilitas"),
      scale("p-c3-4", "Lengkap", 4, "Parkir memadai, toilet umum, mushola, pusat informasi, dan akomodasi sekitar"),
      scale("p-c3-3", "Cukup Lengkap", 3, "Tersedia fasilitas dasar (parkir, toilet, mushola) namun layanan pendukung terbatas"),
      scale("p-c3-2", "Kurang Lengkap", 2, "Hanya tersedia sebagian fasilitas dasar dengan kondisi kurang memadai"),
      scale("p-c3-1", "Sangat Kurang", 1, "Fasilitas umum sangat minim atau tidak terkelola"),
    ],
    C4: [
      scale("p-c4-5", "Sangat Bersih & Terjaga", 5, "Pengelolaan kebersihan berstandar tinggi, kawasan tertata rapi, konservasi lingkungan optimal"),
      scale("p-c4-4", "Bersih & Terjaga", 4, "Kawasan bersih, tersedia tempat sampah memadai, ekosistem/situs terawat baik"),
      scale("p-c4-3", "Cukup Bersih", 3, "Kebersihan cukup terjaga namun masih ditemukan penumpukan sampah pada jam/hari puncak"),
      scale("p-c4-2", "Kurang Bersih", 2, "Pengelolaan kebersihan kurang konsisten dan terlihat kotor di beberapa titik"),
      scale("p-c4-1", "Tidak Bersih", 1, "Lingkungan tidak terawat dan minim pengelolaan sampah"),
    ],
    C5: [
      scale("p-c5-5", "Sangat Menarik", 5, "Daya tarik ikonik bertaraf nasional/internasional dengan ragam atraksi & kuliner khas lokal melimpah"),
      scale("p-c5-4", "Menarik", 4, "Daya tarik unik dan populer dengan pilihan kuliner khas daerah yang beragam"),
      scale("p-c5-3", "Cukup Menarik", 3, "Daya tarik cukup baik namun variasi atraksi maupun kuliner khas lokal masih terbatas"),
      scale("p-c5-2", "Kurang Menarik", 2, "Daya tarik kurang bervariasi dan minim sentra kuliner lokal"),
      scale("p-c5-1", "Sangat Kurang", 1, "Daya tarik terbatas dan tidak tersedia pendukung kuliner lokal"),
    ],
  },
  alternatives: [
    { id: "alt-a1", code: "A1", name: "Candi Borobudur", province: "Jawa Tengah", values: { C1: 50000, C2: 17, C3: 5, C4: 5, C5: 5 } },
    { id: "alt-a2", code: "A2", name: "Gunung Bromo", province: "Jawa Timur", values: { C1: 54000, C2: 42, C3: 4, C4: 4, C5: 5 } },
    { id: "alt-a3", code: "A3", name: "Kawah Putih Ciwidey", province: "Jawa Barat", values: { C1: 30000, C2: 46, C3: 3, C4: 4, C5: 4 } },
    { id: "alt-a4", code: "A4", name: "Candi Prambanan", province: "DI Yogyakarta", values: { C1: 50000, C2: 18, C3: 5, C4: 5, C5: 4 } },
    { id: "alt-a5", code: "A5", name: "Kota Tua Jakarta", province: "DKI Jakarta", values: { C1: 10000, C2: 7, C3: 4, C4: 3, C5: 4 } },
    { id: "alt-a6", code: "A6", name: "Pantai Tanjung Lesung", province: "Banten", values: { C1: 40000, C2: 80, C3: 3, C4: 4, C5: 3 } },
  ],
};

export const JAVA_PROVINCES = [
  "Banten",
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
];
