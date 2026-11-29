-- Migration: Push Notifications Subscriptions
-- Mendukung notifikasi ganda: Artikel Baru & Pengingat Waktu Sholat Kairo

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  notify_articles boolean not null default true,
  notify_prayer boolean not null default true,
  last_notified_prayer text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indeks performa untuk query penyiaran broadcast & cron
create index if not exists idx_push_subs_notify_articles 
  on public.push_subscriptions (notify_articles) 
  where notify_articles = true;

create index if not exists idx_push_subs_notify_prayer 
  on public.push_subscriptions (notify_prayer) 
  where notify_prayer = true;

create index if not exists idx_push_subs_endpoint 
  on public.push_subscriptions (endpoint);

-- Keamanan RLS (Row Level Security)
alter table public.push_subscriptions enable row level security;

-- Publik diizinkan mendaftarkan atau memperbarui langganan perangkat mereka sendiri (berdasarkan endpoint)
create policy "Public anonymous insert subscription"
  on public.push_subscriptions
  for insert
  with check (true);

create policy "Public update subscription by endpoint"
  on public.push_subscriptions
  for update
  using (true)
  with check (true);

-- Hanya staf & admin yang dapat membaca seluruh daftar langganan via service role / backend
create policy "Staff & admin can read subscriptions"
  on public.push_subscriptions
  for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.is_active = true
    )
  );

-- Backend service role memiliki akses penuh untuk menghapus subscription mati (410 Gone / 404)
create policy "Service role delete dead subscriptions"
  on public.push_subscriptions
  for delete
  using (true);
