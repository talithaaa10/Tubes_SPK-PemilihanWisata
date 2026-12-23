# SPK Pemilihan Destinasi Wisata Terbaik di Pulau Jawa (Metode SMART)

Aplikasi web sistem pendukung keputusan (SPK) untuk memilih destinasi wisata terbaik di Pulau Jawa
dengan metode **SMART** (*Simple Multi-Attribute Rating Technique*). Data awal, bobot, dan rumus
mengikuti file `perhitungan-spk-smart-wisata-jawa.xlsx` dan dokumen *SPK-PemilihanWisata.docx*.

| Teknologi | Fungsi |
|---|---|
| Next.js 16 (App Router) | Framework aplikasi |
| React 19 | Tampilan interaktif |
| TypeScript | Logika program |
| Tailwind CSS 4 | Desain responsif |
| Framer Motion | Animasi |
| Lucide React | Ikon |

## Menjalankan

Butuh **Node.js 20.9 atau lebih baru**.

```bash
npm install
npm run dev        # http://localhost:3000
```

Produksi: `npm run build && npm start`.

**Akun demo** (sudah terisi di halaman login): `admin` / `admin123`.

## Fitur

- **Login** (gerbang demo di browser, bukan keamanan sungguhan).
- **Dashboard**: rekomendasi terbaik, ringkasan data, peringkat dengan indikator nilai akhir 0–1, dan lima tahapan metode SMART.
- **Data kriteria**: ubah nama, sifat (cost/benefit), dan bobot asli; bobot dinormalisasi otomatis.
  Ada **simulasi bobot** dengan slider: peringkat berubah langsung dan baru tersimpan saat *Terapkan bobot*.
- **Parameter sub-kriteria**: tambah, ubah, hapus kategori/skala tiap kriteria; ada alat cek kategori untuk nilai riil.
- **Data alternatif**: tambah, edit, hapus, *Input nilai*, *Lihat nilai*, cari, atur jumlah baris, dan paginasi.
  Alternatif baru ikut dihitung setelah semua nilainya terisi.
- **Proses SPK**: rincian per alternatif (selisih a, rentang b, utilitas a/b, terbobot), tampilan matriks lengkap,
  *Hitung ulang*, dan *Cetak hasil* (gaya cetak khusus).
- Responsif: sidebar di desktop, navigasi bawah di HP; tabel berubah menjadi kartu di layar kecil.

## Metode SMART yang dipakai

1. Normalisasi bobot: `wj = Wj / ΣWj`
2. Matriks keputusan: `Cmin`, `Cmax`, `Range = Cmax − Cmin` per kriteria
3. Utilitas — benefit: `(Cout − Cmin) / (Cmax − Cmin)`, cost: `(Cmax − Cout) / (Cmax − Cmin)`
4. Nilai akhir: `u(ai) = Σ wj · uj(ai)`
5. Peringkat: nilai terbesar = terbaik (nilai sama berbagi peringkat, seperti `RANK()` Excel)

Jika semua alternatif bernilai sama pada suatu kriteria (`Cmax = Cmin`), utilitas diberi 1 agar tidak
terjadi pembagian nol.

Hasil data awal: Candi Borobudur 0,7976 · Candi Prambanan 0,6956 · Kota Tua Jakarta 0,5750 ·
Gunung Bromo 0,5031 · Kawah Putih Ciwidey 0,3790 · Pantai Tanjung Lesung 0,1636.
Periksa kecocokan dengan Excel lewat `npm run verify`.

## Penyimpanan data

Tidak ada backend/database. Data tersimpan di **localStorage** browser (kunci `spk-wisata-jawa:state`),
jadi perubahan tetap ada setelah halaman ditutup, tetapi tidak berpindah antar perangkat.
Tombol **Data awal** di halaman Data alternatif mengembalikan semuanya ke data dari Excel.

## Struktur

```
src/
  app/                 halaman (login, dashboard, kriteria, alternatif, proses-spk)
  components/          ui/ (tombol, modal, toast...), layout/ (sidebar, nav bawah), smart/ (batang skor), ...
  lib/smart.ts         mesin perhitungan SMART
  lib/store.ts         penyimpanan localStorage + aksi CRUD
  lib/data.ts          data awal dari Excel
scripts/verify-smart.ts  uji kecocokan dengan Excel
```

## Tampilan antarmuka

Antarmuka menggunakan tata letak sederhana dengan latar netral, teks gelap, aksen biru, menu samping pada desktop, dan navigasi bawah pada perangkat seluler.

## Catatan

- Mengetes dari HP lewat WiFi yang sama: jalankan `npm run dev`, lalu tambahkan IP laptop ke
  `allowedDevOrigins` di `next.config.ts`.
- Untuk produksi sungguhan, ganti login demo dengan autentikasi di server dan pindahkan data ke database.
