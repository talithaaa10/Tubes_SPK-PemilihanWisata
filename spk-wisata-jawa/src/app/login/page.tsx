
"use client";

import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { DEMO_USER, login, useSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const status = useSession();

  const [username, setUsername] = useState(DEMO_USER.username);
  const [password, setPassword] = useState(DEMO_USER.password);
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mengecek status login pengguna
  useEffect(() => {
    if (status === "authed") {
      router.replace("/dashboard");
    }
  }, [status, router]);

  // Proses login
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (login(username, password)) {
      setError(null);
      router.replace("/dashboard");
    } else {
      setError("Username atau password salah. Coba lagi.");
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-100 px-5 py-10">

      {/* Kotak Login */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="
          w-full
          max-w-sm
          rounded-2xl
          border border-slate-200
          bg-white
          p-7
          shadow-xl shadow-slate-300/50
          sm:p-8
        "
      >

        {/* Input Username dan Password */}
        <div className="space-y-4">

          {/* Username */}
          <Field label="Username">
            {({ id, describedBy }) => (
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
                  aria-hidden="true"
                />

                <input
                  id={id}
                  aria-describedby={describedBy}
                  className={`${inputClass} pl-10`}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
            )}
          </Field>

          {/* Password */}
          <Field label="Password" error={error}>
            {({ id, describedBy, invalid }) => (
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
                  aria-hidden="true"
                />

                <input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  type={show ? "text" : "password"}
                  className={`${inputClass} pl-10 pr-12`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                {/* Tampilkan / Sembunyikan Password */}
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={
                    show
                      ? "Sembunyikan password"
                      : "Tampilkan password"
                  }
                  className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:bg-lilac-soft hover:text-ink"
                >
                  {show ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </Field>
        </div>

        {/* Tombol Masuk */}
        <Button
          type="submit"
          size="lg"
          className="mt-6 w-full"
        >
          Masuk
        </Button>

      </form>
    </main>
  );
}
