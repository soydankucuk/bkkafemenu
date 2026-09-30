"use client";

import {
  CATEGORY_OPTIONS,
  formatCalories,
  formatPrice,
  type MenuItemRecord,
} from "@/lib/menu";
import { createClient } from "@/lib/supabase/client";
import {
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { type FormEvent, type ReactNode, useMemo, useState } from "react";

const BUCKET = "menu-images";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type Draft = {
  id?: string;
  title: string;
  description: string;
  price: string;
  calories: string;
  category: string;
  is_active: boolean;
  image_url: string;
  file: File | null;
};

const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  price: "",
  calories: "",
  category: CATEGORY_OPTIONS[0],
  is_active: true,
  image_url: "",
  file: null,
});

export function MenuManager({
  initialItems,
  loadError,
}: {
  initialItems: MenuItemRecord[];
  loadError: string | null;
}) {
  const [items, setItems] = useState(initialItems);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(loadError);

  const categories = useMemo(() => {
    const extra = items
      .map((item) => item.category)
      .filter((category) => !CATEGORY_OPTIONS.includes(category));
    return [...CATEGORY_OPTIONS, ...new Set(extra)];
  }, [items]);

  function openCreate() {
    setError(null);
    setPreview(null);
    setDraft(emptyDraft());
  }

  function openEdit(item: MenuItemRecord) {
    setError(null);
    setPreview(null);
    setDraft({
      id: item.id,
      title: item.title,
      description: item.description,
      price: String(item.price),
      calories: item.calories,
      category: item.category,
      is_active: item.is_active,
      image_url: item.image_url ?? "",
      file: null,
    });
  }

  function closeForm() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setDraft(null);
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Yalnızca görsel dosyası yükleyebilirsiniz.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Görsel 5 MB'dan küçük olmalı.");
    }

    const supabase = createClient();
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) throw new Error(uploadError.message);

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  async function removeStoredImage(url: string | null) {
    if (!url) return;
    const marker = `/${BUCKET}/`;
    const index = url.indexOf(marker);
    if (index === -1) return;
    const path = decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
    if (!path) return;
    const supabase = createClient();
    await supabase.storage.from(BUCKET).remove([path]);
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    const title = draft.title.trim();
    const category = draft.category.trim();
    const price = Number(draft.price);

    if (!title || !category) {
      setError("Ürün adı ve kategori gerekli.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("Geçerli bir fiyat girin.");
      return;
    }
    if (!draft.id && !draft.file && !draft.image_url) {
      setError("Yeni ürün için bir görsel seçin.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      let imageUrl = draft.image_url;
      if (draft.file) {
        imageUrl = await uploadImage(draft.file);
      }

      const payload = {
        title,
        description: draft.description.trim(),
        price,
        calories: draft.calories.trim(),
        category,
        is_active: draft.is_active,
        image_url: imageUrl || null,
      };

      if (draft.id) {
        const { data, error: updateError } = await supabase
          .from("menu_items")
          .update(payload)
          .eq("id", draft.id)
          .select("id, title, description, price, calories, image_url, category, is_active")
          .single();
        if (updateError) throw new Error(updateError.message);
        if (draft.file && draft.image_url && draft.image_url !== imageUrl) {
          await removeStoredImage(draft.image_url);
        }
        setItems((current) =>
          current.map((item) => (item.id === draft.id ? (data as MenuItemRecord) : item)),
        );
      } else {
        const { data, error: insertError } = await supabase
          .from("menu_items")
          .insert(payload)
          .select("id, title, description, price, calories, image_url, category, is_active")
          .single();
        if (insertError) {
          if (draft.file) await removeStoredImage(imageUrl);
          throw new Error(insertError.message);
        }
        setItems((current) =>
          [...current, data as MenuItemRecord].sort((left, right) =>
            left.category === right.category
              ? left.title.localeCompare(right.title, "tr")
              : left.category.localeCompare(right.category, "tr"),
          ),
        );
      }

      closeForm();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Kayıt başarısız.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item: MenuItemRecord) {
    setBusyId(item.id);
    setError(null);
    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("menu_items")
      .update({ is_active: !item.is_active })
      .eq("id", item.id)
      .select("id, title, description, price, calories, image_url, category, is_active")
      .single();
    setBusyId(null);
    if (updateError || !data) {
      setError(updateError?.message ?? "Durum güncellenemedi.");
      return;
    }
    setItems((current) =>
      current.map((entry) => (entry.id === item.id ? (data as MenuItemRecord) : entry)),
    );
  }

  async function deleteItem(item: MenuItemRecord) {
    const confirmed = window.confirm(`“${item.title}” silinsin mi?`);
    if (!confirmed) return;

    setBusyId(item.id);
    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("menu_items").delete().eq("id", item.id);
    setBusyId(null);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await removeStoredImage(item.image_url);
    setItems((current) => current.filter((entry) => entry.id !== item.id));
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Menü ürünleri</h1>
          <p className="mt-1 text-sm text-[#6F675E]">
            Yayındaki ürünler dijital menüde görünür. Gizlenenler silinmez.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141210] px-4 py-2.5 text-sm font-semibold text-[#E6DC96]"
        >
          <Plus className="size-4" aria-hidden />
          Yeni ürün
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

        <div className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-[#1C1916]/10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#F6F1E8] text-xs tracking-wide text-[#6F675E] uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Ürün</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Fiyat</th>
                <th className="px-4 py-3 font-medium">Kalori</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#6F675E]">
                    Henüz ürün yok. İlk ürünü ekleyin.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-[#1C1916]/10">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#E8E0D2]">
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt=""
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.title}</p>
                          <p className="line-clamp-1 text-xs text-[#6F675E]">{item.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3 font-semibold text-[#8C6840] tabular-nums">
                      ₺{formatPrice(item.price)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatCalories(item.calories) || "—"}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(item)}
                        disabled={busyId === item.id}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.is_active
                            ? "bg-[#E7F3E4] text-[#24613A]"
                            : "bg-[#F3E6E2] text-[#8A3E32]"
                        }`}
                      >
                        {item.is_active ? "Yayında" : "Gizli"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-[#3F3832] hover:bg-[#F4EFE6]"
                          aria-label={`${item.title} düzenle`}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item)}
                          disabled={busyId === item.id}
                          className="rounded-lg p-2 text-[#8A3E32] hover:bg-red-50 disabled:opacity-50"
                          aria-label={`${item.title} sil`}
                        >
                          {busyId === item.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {draft ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#141210]/50 p-4 sm:items-center">
          <form
            onSubmit={saveItem}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#F4EFE6] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{draft.id ? "Ürünü düzenle" : "Yeni ürün"}</h2>
              <button type="button" onClick={closeForm} className="rounded-lg p-2" aria-label="Kapat">
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <Field label="Ürün adı">
                <input
                  required
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Açıklama">
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Fiyat (₺)">
                  <input
                    required
                    inputMode="decimal"
                    value={draft.price}
                    onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Kalori">
                  <input
                    value={draft.calories}
                    onChange={(event) => setDraft({ ...draft, calories: event.target.value })}
                    placeholder="120"
                    className={inputClass}
                  />
                </Field>
              </div>
              <Field label="Kategori">
                <input
                  required
                  list="menu-categories"
                  value={draft.category}
                  onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                  className={inputClass}
                />
                <datalist id="menu-categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </Field>
              <Field label="Görsel">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#1C1916]/20 bg-white px-3 py-3 text-sm text-[#6F675E]">
                  <ImagePlus className="size-5 text-[#8C6840]" aria-hidden />
                  <span>{draft.file?.name || "Dosya seç"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      if (preview) URL.revokeObjectURL(preview);
                      setPreview(file ? URL.createObjectURL(file) : null);
                      setDraft({ ...draft, file });
                    }}
                  />
                </label>
                {preview || draft.image_url ? (
                  <div className="relative mt-2 h-36 overflow-hidden rounded-xl bg-[#E8E0D2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview || draft.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </Field>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={draft.is_active}
                  onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })}
                />
                Menüde göster
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={closeForm} className="rounded-xl px-4 py-2 text-sm">
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#141210] px-4 py-2 text-sm font-semibold text-[#E6DC96] disabled:opacity-60"
              >
                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                {saving ? "Kaydediliyor" : "Kaydet"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#1C1916]/10 bg-white px-3 py-2.5 text-sm outline-none ring-[#C19A6B] focus:ring-2";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#3F3832]">
      {label}
      {children}
    </label>
  );
}
