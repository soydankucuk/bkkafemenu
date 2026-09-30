import { MenuManager } from "@/components/admin/menu-manager";
import type { MenuItemRecord } from "@/lib/menu";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("id, title, description, price, calories, image_url, category, is_active")
    .order("category", { ascending: true })
    .order("title", { ascending: true });

  return (
    <MenuManager
      initialItems={(data ?? []) as MenuItemRecord[]}
      loadError={error?.message ?? null}
    />
  );
}
