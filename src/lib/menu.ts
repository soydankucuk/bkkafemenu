export type MenuItemRecord = {
  id: string;
  title: string;
  description: string;
  price: number | string;
  calories: string;
  image_url: string | null;
  category: string;
  is_active: boolean;
};

export type PublicMenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  calories: string;
  image: string;
};

export type PublicMenuCategory = {
  id: string;
  label: string;
  items: PublicMenuItem[];
};

export const CATEGORY_OPTIONS = [
  "Kahveler",
  "İmzalar",
  "Çaylar",
  "Soğuklar",
  "Kahvaltı",
  "Mutfak",
  "Tatlılar",
];

const CATEGORY_ORDER = CATEGORY_OPTIONS;

export function formatPrice(value: number | string) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "";
  if (Number.isInteger(amount)) return String(amount);
  return amount.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCalories(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/kcal/i.test(trimmed)) return trimmed;
  return `${trimmed} kcal`;
}

export function slugifyCategory(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("tr")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ı", "i")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function groupMenuItems(rows: MenuItemRecord[]): PublicMenuCategory[] {
  const groups = new Map<string, PublicMenuItem[]>();

  for (const row of rows) {
    const label = row.category.trim() || "Diğer";
    const items = groups.get(label) ?? [];
    items.push({
      id: row.id,
      name: row.title,
      description: row.description,
      price: Number(row.price),
      calories: row.calories,
      image: row.image_url ?? "",
    });
    groups.set(label, items);
  }

  return [...groups.entries()]
    .sort(([left], [right]) => {
      const leftIndex = CATEGORY_ORDER.indexOf(left);
      const rightIndex = CATEGORY_ORDER.indexOf(right);
      if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right, "tr");
      if (leftIndex === -1) return 1;
      if (rightIndex === -1) return -1;
      return leftIndex - rightIndex;
    })
    .map(([label, items]) => ({
      id: slugifyCategory(label) || "diger",
      label,
      items,
    }));
}

