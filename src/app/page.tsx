import { MenuBoard } from "@/components/menu-board";
import { getPublicMenu } from "@/lib/menu-server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const categories = await getPublicMenu();
  return <MenuBoard categories={categories} />;
}
