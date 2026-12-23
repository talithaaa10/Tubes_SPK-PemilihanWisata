import Link from "next/link";
import { LogoMark } from "@/components/layout/brand";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-lilac-faint px-6">
      <div className="max-w-md text-center">
        <LogoMark tile className="mx-auto mb-6 size-16" />
        <h1 className="font-display text-4xl font-bold tracking-tight">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-ink-soft">
          Alamat yang Anda buka tidak ada. Kembali ke dashboard untuk melanjutkan.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-rose px-6 font-semibold text-ink transition-colors hover:bg-[#ee4d8e]"
        >
          Ke dashboard
        </Link>
      </div>
    </main>
  );
}
