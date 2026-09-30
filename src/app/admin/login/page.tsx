import { CafeLogo } from "@/components/cafe-logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Yönetici girişi | BK Kafe",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#141210] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl bg-[#F4EFE6] p-8 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.7)]">
        <div className="mx-auto w-24">
          <CafeLogo className="h-24 w-24" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight text-[#1C1916]">
          BK Kafe yönetimi
        </h1>
        <p className="mt-2 text-center text-sm text-[#6F675E]">
          Menüyü düzenlemek için giriş yapın.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
