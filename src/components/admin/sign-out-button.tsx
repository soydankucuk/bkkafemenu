"use client";

import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[#E6DC96]/80 transition-colors hover:bg-white/5 hover:text-[#E6DC96] disabled:opacity-60"
    >
      <LogOut className="size-4" aria-hidden />
      Çıkış
    </button>
  );
}
