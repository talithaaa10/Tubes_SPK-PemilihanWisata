import { cn } from "@/lib/cn";

export function LogoMark({ className, tile = false }: { className?: string; tile?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {tile && <rect width="64" height="64" rx="14" fill="#1D4ED8" />}
      <rect x="7" y="7" width="50" height="50" rx="13" fill={tile ? "#1D4ED8" : "#DBEAFE"} />
      <path d="M15 40.5 25 23l7 11 6-8 11 14.5H15Z" fill={tile ? "#FFFFFF" : "#1D4ED8"} />
      <circle cx="43" cy="18" r="4" fill={tile ? "#BFDBFE" : "#60A5FA"} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("leading-none", className)}>
      <span className="block text-[17px] font-bold tracking-tight">Wisata Jawa</span>
      <span className="mt-1 block text-[11px] font-medium text-slate-400">SPK metode SMART</span>
    </span>
  );
}
