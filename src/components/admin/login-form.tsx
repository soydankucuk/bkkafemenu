"use client";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Loader2, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;

    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError("E-posta veya şifre hatalı.");
      setPending(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      {!configured ? (
        <p className="rounded-xl bg-[#F4EFE6] px-3 py-2 text-sm leading-relaxed text-[#6F675E]">
          Supabase bağlantısı yok. Proje köküne `.env.local` ekleyip
          `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY`
          değerlerini tanımlayın.
        </p>
      ) : null}
      <label className="block text-sm font-medium text-[#3F3832]">
        E-posta
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#1C1916]/10 bg-white px-3 py-2.5 text-[#1C1916] outline-none ring-[#C19A6B] focus:ring-2"
        />
      </label>
      <label className="block text-sm font-medium text-[#3F3832]">
        Şifre
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#1C1916]/10 bg-white px-3 py-2.5 text-[#1C1916] outline-none ring-[#C19A6B] focus:ring-2"
        />
      </label>
      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending || !configured}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#141210] px-4 py-3 text-sm font-semibold text-[#E6DC96] disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LockKeyhole className="size-4" aria-hidden />}
        Giriş yap
      </button>
    </form>
  );
}
