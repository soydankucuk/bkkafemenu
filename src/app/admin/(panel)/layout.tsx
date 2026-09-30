import { SignOutButton } from "@/components/admin/sign-out-button";
import { createClient } from "@/lib/supabase/server";
import { LayoutGrid } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Yönetim | BK Kafe",
};

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  return (
    <div className="min-h-dvh bg-[#F4EFE6] text-[#1C1916] md:grid md:grid-cols-[250px_1fr]">
      <aside className="flex flex-col bg-[#141210] px-4 py-6 text-[#F4EFE6] md:min-h-dvh">
        <p className="px-3 text-xs font-medium tracking-[0.18em] text-[#C19A6B] uppercase">
          BK Kafe
        </p>
        <p className="mt-1 px-3 text-lg font-semibold">Yönetim</p>
        <nav className="mt-8 flex-1" aria-label="Yönetim">
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-medium text-[#E6DC96]"
          >
            <LayoutGrid className="size-4" aria-hidden />
            Menü ürünleri
          </Link>
        </nav>
        <p className="mb-3 truncate px-3 text-xs text-[#F4EFE6]/50">{user.email}</p>
        <SignOutButton />
      </aside>
      <div className="min-w-0 px-4 py-6 md:px-8 md:py-8">{children}</div>
    </div>
  );
}
