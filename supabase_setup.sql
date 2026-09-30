create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  calories text not null default '',
  image_url text,
  category text not null,
  is_active boolean not null default true
);

create index if not exists menu_items_category_idx on public.menu_items (category);
create index if not exists menu_items_active_idx on public.menu_items (is_active);

alter table public.menu_items enable row level security;

drop policy if exists "Public can read active menu items" on public.menu_items;
drop policy if exists "Admins can read all menu items" on public.menu_items;
drop policy if exists "Admins can insert menu items" on public.menu_items;
drop policy if exists "Admins can update menu items" on public.menu_items;
drop policy if exists "Admins can delete menu items" on public.menu_items;

create policy "Public can read active menu items"
on public.menu_items
for select
to anon
using (is_active = true);

create policy "Admins can read all menu items"
on public.menu_items
for select
to authenticated
using (true);

create policy "Admins can insert menu items"
on public.menu_items
for insert
to authenticated
with check (true);

create policy "Admins can update menu items"
on public.menu_items
for update
to authenticated
using (true)
with check (true);

create policy "Admins can delete menu items"
on public.menu_items
for delete
to authenticated
using (true);

grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_items to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-images',
  'menu-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read menu images" on storage.objects;
drop policy if exists "Admins can upload menu images" on storage.objects;
drop policy if exists "Admins can update menu images" on storage.objects;
drop policy if exists "Admins can delete menu images" on storage.objects;

create policy "Public can read menu images"
on storage.objects
for select
to public
using (bucket_id = 'menu-images');

create policy "Admins can upload menu images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'menu-images');

create policy "Admins can update menu images"
on storage.objects
for update
to authenticated
using (bucket_id = 'menu-images')
with check (bucket_id = 'menu-images');

create policy "Admins can delete menu images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'menu-images');
