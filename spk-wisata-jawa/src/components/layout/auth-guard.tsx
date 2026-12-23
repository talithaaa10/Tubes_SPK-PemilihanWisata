"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSession } from "@/lib/auth";
import { LogoMark } from "./brand";

export function AuthGuard({ children }: { children: ReactNode }) {
  const status = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "anon") router.replace("/login");
  }, [status, router]);

  if (status !== "authed") {
    return (
      <div role="status" className="grid min-h-dvh place-items-center bg-rose">
        <div className="flex flex-col items-center gap-3">
          <LogoMark className="size-16 animate-pulse" />
          <p className="font-display text-lg font-bold text-ink">Memuat aplikasi</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
