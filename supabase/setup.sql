-- =====================================================================
--  39-maktab sayti uchun Supabase sozlamasi
--  Supabase -> SQL Editor -> New query -> shu faylni to'liq joylang -> RUN
--  Faylni bir necha marta ishga tushirsa ham xato bermaydi.
-- =====================================================================

-- 1) ADMINLAR RO'YXATI ------------------------------------------------
--    Faqat shu jadvaldagi email bilan kirgan foydalanuvchi saytni o'zgartira oladi.
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

-- !!! PASTDAGI EMAILNI O'ZINGIZNIKIGA ALMASHTIRING (Authentication'da yaratgan email) !!!
insert into public.admins (email) values ('gaibnazarovaruxshona9@gmail.com')
on conflict do nothing;

-- Joriy foydalanuvchi adminmi?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2) SAYT MATNLARI VA RO'YXATLARI ------------------------------------
--    key   = 'hero.title', 'about.text', 'teachers', 'news' ...
--    value = matn yoki JSON (o'qituvchilar va e'lonlar ro'yxati)
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

drop policy if exists "Hamma o'qiy oladi" on public.site_content;
create policy "Hamma o'qiy oladi" on public.site_content
  for select using (true);

drop policy if exists "Faqat admin yozadi" on public.site_content;
create policy "Faqat admin yozadi" on public.site_content
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3) SAYTDAN KELGAN ARIZALAR -----------------------------------------
create table if not exists public.requests (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100),
  age text check (char_length(age) <= 10),
  email text check (char_length(email) <= 200),
  status text not null default 'yangi',
  created_at timestamptz not null default now()
);
alter table public.requests enable row level security;

drop policy if exists "Har kim ariza yubora oladi" on public.requests;
create policy "Har kim ariza yubora oladi" on public.requests
  for insert to anon, authenticated
  with check (status = 'yangi');

drop policy if exists "Admin arizalarni ko'radi" on public.requests;
create policy "Admin arizalarni ko'radi" on public.requests
  for select to authenticated using (public.is_admin());

drop policy if exists "Admin arizani o'zgartiradi" on public.requests;
create policy "Admin arizani o'zgartiradi" on public.requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin arizani o'chiradi" on public.requests;
create policy "Admin arizani o'chiradi" on public.requests
  for delete to authenticated using (public.is_admin());

-- Ruxsatlar (RLS qoidalari baribir kim nima qila olishini cheklaydi)
grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant insert on public.requests to anon, authenticated;
grant select, update, delete on public.requests to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 4) RASMLAR UCHUN OMBOR (Storage) -----------------------------------
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = true;

drop policy if exists "Admin rasm yuklaydi" on storage.objects;
create policy "Admin rasm yuklaydi" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'images' and public.is_admin());

drop policy if exists "Admin rasmni o'zgartiradi" on storage.objects;
create policy "Admin rasmni o'zgartiradi" on storage.objects
  for update to authenticated
  using (bucket_id = 'images' and public.is_admin());

drop policy if exists "Admin rasmni o'chiradi" on storage.objects;
create policy "Admin rasmni o'chiradi" on storage.objects
  for delete to authenticated
  using (bucket_id = 'images' and public.is_admin());

-- Tayyor! Endi Table Editor'da admins, site_content, requests jadvallari,
-- Storage bo'limida esa "images" papkasi paydo bo'ladi.
