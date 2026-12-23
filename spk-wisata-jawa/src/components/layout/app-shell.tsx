"use client";

import {
  Calculator,
  LayoutDashboard,
  LogOut,
  MapPinned,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { DEMO_USER, logout } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { LogoMark, Wordmark } from "./brand";

const NAV: { href: string; label: string; short: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Dashboard", short: "Beranda", icon: LayoutDashboard },
  { href: "/kriteria", label: "Data kriteria", short: "Kriteria", icon: SlidersHorizontal },
  { href: "/alternatif", label: "Data alternatif", short: "Alternatif", icon: MapPinned },
  { href: "/proses-spk", label: "Perhitungan SMART", short: "Proses", icon: Calculator },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/kriteria": "Data kriteria",
  "/alternatif": "Data alternatif",
  "/proses-spk": "Perhitungan SMART",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentTitle = [...NAV]
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.label ?? PAGE_TITLES["/dashboard"];

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#konten"
        className="sr-only z-[80] rounded-lg bg-ink px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 print:hidden"
      >
        Lewati ke konten
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-slate-800 bg-slate-900 px-4 py-6 text-white lg:flex print:hidden">
        <Link href="/dashboard" aria-label="Wisata Jawa, ke ringkasan" className="mb-9 flex items-center gap-3 px-2">
          <LogoMark className="size-10 shrink-0" />
          <Wordmark />
        </Link>

        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Menu utama</p>
        <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  active ? "bg-white text-slate-900" : "text-slate-300 hover:bg-slate-800 hover:text-white",
                )}
              >
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 pt-4">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-9 place-items-center rounded-full bg-slate-700 text-sm font-bold text-white">
              {DEMO_USER.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{DEMO_USER.name}</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
              className="grid size-9 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60 print:pl-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <LogoMark tile className="size-9 shrink-0 lg:hidden" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{currentTitle}</p>
              <p className="hidden text-xs text-ink-soft sm:block">Sistem Pendukung Keputusan · Metode SMART</p>
            </div>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <span className="max-w-32 truncate text-sm font-medium text-ink-soft">{DEMO_USER.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
          <p className="hidden text-sm font-medium text-ink-soft lg:block">{DEMO_USER.name}</p>
        </header>

        <main
          id="konten"
          className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 print:max-w-none print:p-0"
        >
          {children}
        </main>
      </div>

      <nav
        aria-label="Menu utama"
        className="fixed inset-x-3 bottom-3 z-40 rounded-xl border border-line bg-white p-1.5 shadow-lg shadow-slate-900/10 sm:inset-x-auto sm:left-1/2 sm:w-[27rem] sm:-translate-x-1/2 lg:hidden print:hidden"
      >
        <ul className="grid grid-cols-4 gap-1">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold transition-colors",
                    active ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                  <span>{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
