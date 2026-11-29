-- ============================================================================
-- MUSI JURNAL (DIVISI JURNALISTIK KEMASS MESIR)
-- SUPABASE POSTGRESQL SCHEMA, PG_TRGM SEARCH, RLS RBAC & STORAGE BUCKETS
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Custom Types
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('staff', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.article_section AS ENUM ('kabar', 'wacana', 'info');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.article_rubric AS ENUM (
    'news',
    'report',
    'feature',
    'opinion',
    'beasiswa',
    'lomba',
    'akademik',
    'panduan'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.article_status AS ENUM ('draft', 'published', 'archived');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.submission_status AS ENUM ('pending', 'reviewing', 'accepted', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.complaint_urgency AS ENUM ('low', 'medium', 'emergency');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.complaint_status AS ENUM ('open', 'investigating', 'resolved', 'closed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.banner_slot AS ENUM ('hero_bottom', 'article_mid', 'info_top');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. Tables

-- 3.1 Editorial Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'staff',
  affiliation TEXT NOT NULL DEFAULT 'Redaksi Musi Jurnal KEMASS Mesir',
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.2 Articles (Kabar, Wacana, & Direktori Musi Info)
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  section public.article_section NOT NULL,
  rubric public.article_rubric NOT NULL,
  cover_image_url TEXT,
  cover_caption TEXT,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_display_name TEXT NOT NULL,
  author_affiliation TEXT NOT NULL DEFAULT 'KEMASS Mesir',
  reading_time_minutes INTEGER NOT NULL DEFAULT 3,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_breaking BOOLEAN NOT NULL DEFAULT false,
  status public.article_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigram GIN index for fast debounced autofill search
CREATE INDEX IF NOT EXISTS idx_articles_title_trgm
  ON public.articles USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_articles_section_status
  ON public.articles (section, status, published_at DESC);

-- 3.3 Public Comments (rate-limited, moderated)
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  affiliation_tag TEXT NOT NULL DEFAULT 'Masisir',
  content TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  client_fingerprint TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_article_approved
  ON public.comments (article_id, is_approved, created_at DESC);

-- 3.4 Citizen Writing Submissions (/layanan/kirim-tulisan)
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  target_rubric public.article_rubric NOT NULL,
  title TEXT NOT NULL,
  content_text TEXT,
  file_path TEXT,
  file_name TEXT,
  status public.submission_status NOT NULL DEFAULT 'pending',
  curator_notes TEXT,
  converted_article_id UUID REFERENCES public.articles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.5 Citizen Complaints (/layanan/pengaduan)
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  urgency public.complaint_urgency NOT NULL DEFAULT 'medium',
  description TEXT NOT NULL,
  proof_path TEXT,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  reporter_name TEXT,
  reporter_contact TEXT,
  status public.complaint_status NOT NULL DEFAULT 'open',
  investigation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-generate ticket_number: MJ-ADU-YYYYMMDD-XXXX
CREATE OR REPLACE FUNCTION public.generate_complaint_ticket()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  date_part TEXT;
  rand_part TEXT;
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
    date_part := to_char(now(), 'YYYYMMDD');
    rand_part := upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 4));
    NEW.ticket_number := 'MJ-ADU-' || date_part || '-' || rand_part;
  END IF;
  IF NEW.is_anonymous THEN
    NEW.reporter_name := NULL;
    NEW.reporter_contact := NULL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_complaint_ticket ON public.complaints;
CREATE TRIGGER trg_complaint_ticket
  BEFORE INSERT ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_complaint_ticket();

-- 3.6 Dynamic Banners
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot public.banner_slot NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  target_url TEXT NOT NULL DEFAULT '/',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.7 Site Settings (Musi Archive URL, Instagram/TikTok Embed URLs, etc.)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed default site_settings
INSERT INTO public.site_settings (key, value, label)
VALUES
  ('musi_archive_url', 'https://archive.kemassmesir.org', 'URL Tautan Eksternal Musi Archive'),
  ('instagram_embed_url', 'https://www.instagram.com/musijurnal/', 'URL Sematan Instagram Musi Jurnal'),
  ('tiktok_embed_url', 'https://www.tiktok.com/@musijurnal', 'URL Sematan TikTok Musi Jurnal'),
  ('editorial_email', 'redaksi@musijurnal.org', 'Email Redaksi Musi Jurnal'),
  ('whatsapp_hotline', '+201000000000', 'Hotline WhatsApp KEMASS Mesir'),
  ('popup_active', 'false', 'Status Aktif Popup Infografis Beranda'),
  ('popup_title', 'Kajian Akbar KEMASS Mesir', 'Judul Popup Infografis / Pengumuman Beranda'),
  ('popup_image_url', '', 'URL Gambar Poster Popup Infografis'),
  ('popup_target_url', '/kabar', 'URL Tujuan Klik Popup Infografis'),
  ('popup_show_once_per_day', 'true', 'Frekuensi Popup Sekali Sehari (24 Jam)')
ON CONFLICT (key) DO NOTHING;

-- 3.8 Article Mascot Reactions
CREATE TABLE IF NOT EXISTS public.article_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL CHECK (
    reaction_type IN ('insightful', 'proud', 'love', 'surprised', 'amusing', 'inspiring')
  ),
  client_fingerprint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(article_id, reaction_type, client_fingerprint)
);

CREATE INDEX IF NOT EXISTS idx_reactions_article
  ON public.article_reactions (article_id);

-- 4. Search RPC using pg_trgm
CREATE OR REPLACE FUNCTION public.search_articles_trgm(search_query TEXT, match_limit INTEGER DEFAULT 8)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  title TEXT,
  excerpt TEXT,
  section public.article_section,
  rubric public.article_rubric,
  published_at TIMESTAMPTZ,
  reading_time_minutes INTEGER,
  similarity_score REAL
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    a.id,
    a.slug,
    a.title,
    a.excerpt,
    a.section,
    a.rubric,
    a.published_at,
    a.reading_time_minutes,
    similarity(a.title, search_query) AS similarity_score
  FROM public.articles a
  WHERE a.status = 'published'
    AND (
      a.title % search_query
      OR a.title ILIKE '%' || search_query || '%'
      OR a.excerpt ILIKE '%' || search_query || '%'
    )
  ORDER BY similarity(a.title, search_query) DESC, a.published_at DESC
  LIMIT match_limit;
$$;

-- 5. Helper functions for RBAC inside RLS
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_editorial_member()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- Enforce author_display_name lock for non-admin staff on articles
CREATE OR REPLACE FUNCTION public.enforce_staff_author_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = auth.uid();

  IF v_profile.role = 'staff' THEN
    NEW.author_display_name := v_profile.full_name;
    NEW.author_id := v_profile.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_staff_author_lock ON public.articles;
CREATE TRIGGER trg_enforce_staff_author_lock
  BEFORE INSERT OR UPDATE ON public.articles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_staff_author_lock();

-- 6. Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_reactions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_super_admin());
CREATE POLICY "Admins manage all profiles" ON public.profiles
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Articles policies
CREATE POLICY "Public reads published articles" ON public.articles
  FOR SELECT USING (status = 'published' OR public.is_editorial_member());
CREATE POLICY "Editorial members insert articles" ON public.articles
  FOR INSERT WITH CHECK (public.is_editorial_member());
CREATE POLICY "Editorial members update articles" ON public.articles
  FOR UPDATE USING (public.is_editorial_member()) WITH CHECK (public.is_editorial_member());
CREATE POLICY "Admins delete articles" ON public.articles
  FOR DELETE USING (public.is_super_admin());

-- Comments policies
CREATE POLICY "Public reads approved comments" ON public.comments
  FOR SELECT USING (is_approved = true OR public.is_editorial_member());
CREATE POLICY "Public inserts pending comments" ON public.comments
  FOR INSERT WITH CHECK (is_approved = false);
CREATE POLICY "Editorial moderates comments" ON public.comments
  FOR UPDATE USING (public.is_editorial_member()) WITH CHECK (public.is_editorial_member());
CREATE POLICY "Editorial deletes comments" ON public.comments
  FOR DELETE USING (public.is_editorial_member());

-- Submissions policies
CREATE POLICY "Public creates submissions" ON public.submissions
  FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY "Editorial views & curates submissions" ON public.submissions
  FOR SELECT USING (public.is_editorial_member());
CREATE POLICY "Editorial updates submissions" ON public.submissions
  FOR UPDATE USING (public.is_editorial_member()) WITH CHECK (public.is_editorial_member());

-- Complaints policies (STRICT ADMIN ONLY FOR READ/UPDATE)
CREATE POLICY "Public submits complaints" ON public.complaints
  FOR INSERT WITH CHECK (status = 'open');
CREATE POLICY "Only Super Admin views complaints" ON public.complaints
  FOR SELECT USING (public.is_super_admin());
CREATE POLICY "Only Super Admin updates complaints" ON public.complaints
  FOR UPDATE USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Banners policies
CREATE POLICY "Public reads active banners" ON public.banners
  FOR SELECT USING (is_active = true OR public.is_editorial_member());
CREATE POLICY "Editorial manages banners" ON public.banners
  FOR ALL USING (public.is_editorial_member()) WITH CHECK (public.is_editorial_member());

-- Site settings policies
CREATE POLICY "Public reads site settings" ON public.site_settings
  FOR SELECT USING (true);
CREATE POLICY "Editorial updates site settings" ON public.site_settings
  FOR ALL USING (public.is_editorial_member()) WITH CHECK (public.is_editorial_member());

-- Article reactions policies
CREATE POLICY "Public reads article reactions" ON public.article_reactions
  FOR SELECT USING (true);
CREATE POLICY "Public inserts article reactions" ON public.article_reactions
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Public deletes article reactions" ON public.article_reactions
  FOR DELETE USING (true);

-- 7. Storage Buckets & Policies
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('submissions', 'submissions', false),
  ('complaint-proofs', 'complaint-proofs', false),
  ('media', 'media', true),
  ('banners', 'banners', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public upload to submissions & complaint-proofs
CREATE POLICY "Public upload submissions" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'submissions');
CREATE POLICY "Editorial reads submissions files" ON storage.objects
  FOR SELECT USING (bucket_id = 'submissions' AND public.is_editorial_member());

CREATE POLICY "Public upload complaint proofs" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'complaint-proofs');
CREATE POLICY "Only Admin reads complaint proofs" ON storage.objects
  FOR SELECT USING (bucket_id = 'complaint-proofs' AND public.is_super_admin());

CREATE POLICY "Public reads media bucket" ON storage.objects
  FOR SELECT USING (bucket_id IN ('media', 'banners'));
CREATE POLICY "Editorial manages media bucket" ON storage.objects
  FOR ALL USING (bucket_id IN ('media', 'banners') AND public.is_editorial_member())
  WITH CHECK (bucket_id IN ('media', 'banners') AND public.is_editorial_member());


-- ============================================================================
-- 12. PUSH NOTIFICATIONS SUBSCRIPTIONS
-- ============================================================================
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

create index if not exists idx_push_subs_notify_articles 
  on public.push_subscriptions (notify_articles) 
  where notify_articles = true;

create index if not exists idx_push_subs_notify_prayer 
  on public.push_subscriptions (notify_prayer) 
  where notify_prayer = true;

create index if not exists idx_push_subs_endpoint 
  on public.push_subscriptions (endpoint);

alter table public.push_subscriptions enable row level security;

create policy "Public anonymous insert subscription"
  on public.push_subscriptions
  for insert
  with check (true);

create policy "Public update subscription by endpoint"
  on public.push_subscriptions
  for update
  using (true)
  with check (true);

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

create policy "Service role delete dead subscriptions"
  on public.push_subscriptions
  for delete
  using (true);
