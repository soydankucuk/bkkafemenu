import { groupMenuItems, type MenuItemRecord } from "@/lib/menu";
import { createClient } from "@/lib/supabase/server";

export async function getPublicMenu() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("id, title, description, price, calories, image_url, category, is_active")
    .eq("is_active", true)
    .order("category", { ascending: true })
    .order("title", { ascending: true });

  if (error || !data) return [];
  return groupMenuItems(data as MenuItemRecord[]);
}
