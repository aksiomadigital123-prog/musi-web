import { cookies } from "next/headers";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import {
  DUMMY_ARTICLES,
  DUMMY_BANNERS,
  DUMMY_COMMENTS,
  DUMMY_COMPLAINTS,
  DUMMY_PROFILES,
  DUMMY_REACTIONS,
  DUMMY_SETTINGS,
  DUMMY_SUBMISSIONS,
  type DummyReactionRecord,
} from "@/lib/data/dummy";
import {
  estimateReadingTime,
  generateTicketNumber,
  getSectionFromRubric,
  isSupabaseConfigured,
  slugify,
} from "@/lib/utils";
import type {
  Article,
  ArticleReactionCounts,
  ArticleReactionSummary,
  ArticleReactionType,
  ArticleRubric,
  ArticleSearchResult,
  ArticleSection,
  ArticleStatus,
  Banner,
  BannerSlot,
  Comment,
  Complaint,
  ComplaintStatus,
  ComplaintUrgency,
  Profile,
  SiteSettingsMap,
  Submission,
  SubmissionStatus,
  UserRole,
} from "@/types/database.types";

interface DemoStore {
  articles: Article[];
  comments: Comment[];
  submissions: Submission[];
  complaints: Complaint[];
  banners: Banner[];
  settings: SiteSettingsMap;
  profiles: Profile[];
  reactions: DummyReactionRecord[];
}

const globalForDemo = globalThis as unknown as {
  __musiDemoStore?: DemoStore;
};

function getDemoStore(): DemoStore {
  if (!globalForDemo.__musiDemoStore) {
    globalForDemo.__musiDemoStore = {
      articles: structuredClone(DUMMY_ARTICLES),
      comments: structuredClone(DUMMY_COMMENTS),
      submissions: structuredClone(DUMMY_SUBMISSIONS),
      complaints: structuredClone(DUMMY_COMPLAINTS),
      banners: structuredClone(DUMMY_BANNERS),
      settings: structuredClone(DUMMY_SETTINGS),
      profiles: structuredClone(DUMMY_PROFILES),
      reactions: structuredClone(DUMMY_REACTIONS),
    };
  }
  if (!globalForDemo.__musiDemoStore.reactions) {
    globalForDemo.__musiDemoStore.reactions = structuredClone(DUMMY_REACTIONS);
  }
  return globalForDemo.__musiDemoStore;
}

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  if (!isSupabaseConfigured()) {
    return { ...getDemoStore().settings };
  }
  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error("[Repository][Supabase] Client tidak tersedia saat memuat site_settings.");
      return { ...DUMMY_SETTINGS };
    }
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");
    if (error) {
      console.error("[Repository][Supabase] Gagal memuat tabel site_settings:", {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return { ...DUMMY_SETTINGS };
    }
    if (!data || data.length === 0) {
      return { ...DUMMY_SETTINGS };
    }
    const merged: SiteSettingsMap = { ...DUMMY_SETTINGS };
    for (const row of data) {
      merged[row.key] = row.value;
    }
    return merged;
  } catch (err) {
    console.error("[Repository][Supabase] Exception saat memuat site_settings:", err);
    return { ...DUMMY_SETTINGS };
  }
}

const SITE_SETTING_LABELS: Record<string, string> = {
  musi_archive_url: "URL Tautan Eksternal Musi Archive",
  instagram_embed_url: "URL Sematan Instagram Musi Jurnal",
  tiktok_embed_url: "URL Sematan TikTok Musi Jurnal",
  editorial_email: "Email Redaksi Musi Jurnal",
  whatsapp_hotline: "Hotline WhatsApp KEMASS Mesir",
  popup_active: "Status Aktif Popup Infografis Beranda",
  popup_title: "Judul Popup Infografis / Pengumuman Beranda",
  popup_image_url: "URL Gambar Poster Popup Infografis",
  popup_target_url: "URL Tujuan Klik Popup Infografis",
  popup_show_once_per_day: "Frekuensi Popup Sekali Sehari (24 Jam)",
};

export async function updateSiteSettings(
  updates: Partial<SiteSettingsMap>
): Promise<SiteSettingsMap> {
  const normalizedUpdates: Record<string, string> = {};
  for (const [k, v] of Object.entries(updates)) {
    if (typeof v !== "string") continue;
    if (k === "popup_active" || k === "popup_show_once_per_day") {
      normalizedUpdates[k] = v === "true" ? "true" : "false";
    } else {
      normalizedUpdates[k] = v.trim();
    }
  }

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    for (const [k, v] of Object.entries(normalizedUpdates)) {
      store.settings[k] = v;
    }
    return { ...store.settings };
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");

  const now = new Date().toISOString();
  const entries = Object.entries(normalizedUpdates).map(([key, value]) => ({
    key,
    value,
    label: SITE_SETTING_LABELS[key] ?? key,
    updated_at: now,
  }));

  if (entries.length > 0) {
    const { error } = await supabase
      .from("site_settings")
      .upsert(entries, { onConflict: "key" });
    if (error) {
      console.error("[Repository][Supabase] Gagal menyimpan site_settings:", {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      throw new Error(error.message);
    }
  }
  return await getSiteSettings();
}

export async function getActiveBannerResult(slot: BannerSlot): Promise<{
  banner: Banner | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    const found =
      getDemoStore().banners.find((b) => b.slot === slot && b.is_active) ?? null;
    return { banner: found, error: null };
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      const msg = "Supabase client gagal diinisialisasi saat memuat banner.";
      console.error(`[Repository][Supabase] ${msg} (slot: ${slot})`);
      return { banner: null, error: msg };
    }

    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("slot", slot)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(`[Repository][Supabase] Gagal mengambil banner slot "${slot}":`, {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return { banner: null, error: error.message };
    }

    return { banner: (data as Banner | null) ?? null, error: null };
  } catch (err) {
    console.error(`[Repository][Supabase] Exception saat mengambil banner slot "${slot}":`, err);
    return { banner: null, error: "Gagal terhubung ke Supabase." };
  }
}

export async function getActiveBannerBySlot(
  slot: BannerSlot
): Promise<Banner | null> {
  const { banner } = await getActiveBannerResult(slot);
  return banner;
}

export async function getBanners(onlyActive = false): Promise<Banner[]> {
  if (!isSupabaseConfigured()) {
    const items = getDemoStore().banners;
    return onlyActive ? items.filter((b) => b.is_active) : [...items];
  }
  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error("[Repository][Supabase] Client tidak tersedia saat memuat daftar banners.");
      return [];
    }
    let query = supabase
      .from("banners")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (onlyActive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) {
      console.error("[Repository][Supabase] Gagal memuat tabel banners:", {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return [];
    }
    return (data as Banner[]) ?? [];
  } catch (err) {
    console.error("[Repository][Supabase] Exception saat memuat banners:", err);
    return [];
  }
}

export async function saveBanner(input: {
  id?: string;
  slot: BannerSlot;
  title: string;
  subtitle?: string | null;
  image_url: string;
  target_url: string;
  is_active: boolean;
}): Promise<Banner> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    if (input.id) {
      const idx = store.banners.findIndex((b) => b.id === input.id);
      if (idx !== -1) {
        store.banners[idx] = {
          ...store.banners[idx],
          ...input,
          subtitle: input.subtitle ?? null,
          updated_at: now,
        };
        return store.banners[idx];
      }
    }
    const created: Banner = {
      id: `ban-${Date.now()}`,
      slot: input.slot,
      title: input.title,
      subtitle: input.subtitle ?? null,
      image_url: input.image_url,
      target_url: input.target_url,
      is_active: input.is_active,
      sort_order: store.banners.length + 1,
      created_at: now,
      updated_at: now,
    };
    store.banners.unshift(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");

  if (input.id) {
    const { data, error } = await supabase
      .from("banners")
      .update({
        slot: input.slot,
        title: input.title,
        subtitle: input.subtitle ?? null,
        image_url: input.image_url,
        target_url: input.target_url,
        is_active: input.is_active,
        updated_at: now,
      })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Banner;
  }

  const { data, error } = await supabase
    .from("banners")
    .insert({
      slot: input.slot,
      title: input.title,
      subtitle: input.subtitle ?? null,
      image_url: input.image_url,
      target_url: input.target_url,
      is_active: input.is_active,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Banner;
}

function filterDummyArticles(filters?: {
  section?: ArticleSection;
  rubric?: ArticleRubric;
  limit?: number;
}): Article[] {
  let list = DUMMY_ARTICLES.filter((a) => a.status === "published");
  if (filters?.section) {
    list = list.filter((a) => a.section === filters.section);
  }
  if (filters?.rubric) {
    list = list.filter((a) => a.rubric === filters.rubric);
  }
  list.sort(
    (a, b) =>
      new Date(b.published_at ?? b.created_at).getTime() -
      new Date(a.published_at ?? a.created_at).getTime()
  );
  return filters?.limit ? list.slice(0, filters.limit) : list;
}

export async function getPublishedArticles(filters?: {
  section?: ArticleSection;
  rubric?: ArticleRubric;
  limit?: number;
}): Promise<Article[]> {
  if (!isSupabaseConfigured()) {
    let list = getDemoStore().articles.filter((a) => a.status === "published");
    if (filters?.section) {
      list = list.filter((a) => a.section === filters.section);
    }
    if (filters?.rubric) {
      list = list.filter((a) => a.rubric === filters.rubric);
    }
    list.sort(
      (a, b) =>
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime()
    );
    return filters?.limit ? list.slice(0, filters.limit) : list;
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error("[Repository][Supabase] Client tidak tersedia saat memuat articles.");
      return filterDummyArticles(filters);
    }
    let query = supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (filters?.section) query = query.eq("section", filters.section);
    if (filters?.rubric) query = query.eq("rubric", filters.rubric);
    if (filters?.limit) query = query.limit(filters.limit);
    const { data, error } = await query;
    if (error) {
      console.error("[Repository][Supabase] Gagal memuat tabel articles:", {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return filterDummyArticles(filters);
    }
    if (!data || data.length === 0) {
      return filterDummyArticles(filters);
    }
    return data as Article[];
  } catch (err) {
    console.error("[Repository][Supabase] Exception saat memuat articles:", err);
    return filterDummyArticles(filters);
  }
}

export async function getAllArticlesAdmin(): Promise<Article[]> {
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().articles].sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  }
  try {
    const supabase = await createClient();
    if (!supabase) return DUMMY_ARTICLES;
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) {
      console.error("[Repository][Supabase] Gagal memuat getAllArticlesAdmin:", error);
      return [];
    }
    return (data as Article[]) ?? [];
  } catch (err) {
    console.error("[Repository][Supabase] Exception getAllArticlesAdmin:", err);
    return [];
  }
}

export async function getArticleBySlug(
  slug: string,
  section?: ArticleSection
): Promise<Article | null> {
  if (!isSupabaseConfigured()) {
    const found = getDemoStore().articles.find(
      (a) =>
        a.slug === slug &&
        a.status === "published" &&
        (!section || a.section === section)
    );
    return found ?? null;
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error(`[Repository][Supabase] Client tidak tersedia saat memuat slug "${slug}".`);
      const dummy = DUMMY_ARTICLES.find(
        (a) => a.slug === slug && (!section || a.section === section)
      );
      return dummy ?? null;
    }
    let query = supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published");
    if (section) query = query.eq("section", section);
    const { data, error } = await query.maybeSingle();
    if (error) {
      console.error(`[Repository][Supabase] Gagal memuat artikel slug "${slug}":`, {
        code: error.code,
        message: error.message,
      });
    }
    if (error || !data) {
      const dummy = DUMMY_ARTICLES.find(
        (a) => a.slug === slug && (!section || a.section === section)
      );
      return dummy ?? null;
    }
    return data as Article;
  } catch (err) {
    console.error(`[Repository][Supabase] Exception getArticleBySlug "${slug}":`, err);
    const dummy = DUMMY_ARTICLES.find(
      (a) => a.slug === slug && (!section || a.section === section)
    );
    return dummy ?? null;
  }
}

export async function getArticleByIdAdmin(id: string): Promise<Article | null> {
  if (!isSupabaseConfigured()) {
    return getDemoStore().articles.find((a) => a.id === id) ?? null;
  }
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as Article;
}

function searchDummyArticles(
  q: string,
  limit = 8,
  sourceArticles: Article[] = DUMMY_ARTICLES
): ArticleSearchResult[] {
  const lower = q.toLowerCase();
  const tokens = lower.split(/\s+/).filter(Boolean);
  const scored = sourceArticles
    .filter((a) => a.status === "published")
    .map((a) => {
      const titleLower = a.title.toLowerCase();
      const excerptLower = a.excerpt.toLowerCase();
      const contentLower = a.content.toLowerCase();
      const metaLower = `${a.section} ${a.rubric} ${a.author_display_name}`.toLowerCase();
      let score = 0;
      if (titleLower.includes(lower)) score += 12;
      if (excerptLower.includes(lower)) score += 5;
      if (contentLower.includes(lower)) score += 3;
      for (const t of tokens) {
        if (titleLower.includes(t)) score += 4;
        if (excerptLower.includes(t)) score += 2;
        if (metaLower.includes(t)) score += 2;
        if (contentLower.includes(t)) score += 1;
      }
      return { article: a, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ article, score }) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    section: article.section,
    rubric: article.rubric,
    published_at: article.published_at,
    reading_time_minutes: article.reading_time_minutes,
    similarity_score: score,
  }));
}

function sanitizePostgrestFilterTerm(term: string): string {
  return term.replace(/[,()%*\\]/g, " ").replace(/\s+/g, " ").trim();
}

export async function searchArticlesTrgm(
  rawQuery: string,
  limit = 8
): Promise<ArticleSearchResult[]> {
  const q = rawQuery.trim();
  if (!q) return [];

  if (!isSupabaseConfigured()) {
    return searchDummyArticles(q, limit, getDemoStore().articles);
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error("[Repository][Supabase] Client tidak tersedia saat pencarian artikel.");
      return searchDummyArticles(q, limit, DUMMY_ARTICLES);
    }

    const runIlikeFallback = async (): Promise<ArticleSearchResult[]> => {
      const safeTerm = sanitizePostgrestFilterTerm(q);
      if (!safeTerm) return [];
      const { data: fallbackData, error: fallbackErr } = await supabase
        .from("articles")
        .select(
          "id, slug, title, excerpt, section, rubric, published_at, reading_time_minutes"
        )
        .eq("status", "published")
        .or(
          `title.ilike.%${safeTerm}%,excerpt.ilike.%${safeTerm}%,content.ilike.%${safeTerm}%`
        )
        .order("published_at", { ascending: false })
        .limit(limit);

      if (fallbackErr) {
        console.error("[Repository][Supabase] Fallback search articles gagal:", fallbackErr);
        return searchDummyArticles(q, limit, DUMMY_ARTICLES);
      }

      if (!fallbackData || fallbackData.length === 0) {
        const { count, error: countErr } = await supabase
          .from("articles")
          .select("id", { count: "exact", head: true })
          .eq("status", "published");
        if (countErr || !count) {
          return searchDummyArticles(q, limit, DUMMY_ARTICLES);
        }
        return [];
      }

      return fallbackData as ArticleSearchResult[];
    };

    const { data, error } = await supabase.rpc("search_articles_trgm", {
      search_query: q,
      match_limit: limit,
    });

    if (error || !data) {
      if (error) {
        console.error("[Repository][Supabase] RPC search_articles_trgm gagal:", {
          code: error.code,
          message: error.message,
        });
      }
      return await runIlikeFallback();
    }

    const rpcResults = data as ArticleSearchResult[];
    if (rpcResults.length === 0) {
      return await runIlikeFallback();
    }

    return rpcResults;
  } catch (err) {
    console.error("[Repository][Supabase] Exception searchArticlesTrgm:", err);
    return searchDummyArticles(q, limit, DUMMY_ARTICLES);
  }
}

export async function saveArticleAdmin(
  input: {
    id?: string;
    title: string;
    slug?: string;
    excerpt: string;
    content: string;
    rubric: ArticleRubric;
    cover_image_url?: string | null;
    cover_caption?: string | null;
    author_display_name: string;
    author_affiliation: string;
    is_featured?: boolean;
    is_breaking?: boolean;
    status: ArticleStatus;
  },
  actor: Profile
): Promise<Article> {
  const now = new Date().toISOString();
  const section = getSectionFromRubric(input.rubric);
  const readingTime = estimateReadingTime(input.content);
  const cleanSlug =
    (input.slug?.trim() ? slugify(input.slug) : slugify(input.title)) ||
    `artikel-${Date.now()}`;

  // RBAC SERVER ENFORCEMENT: staff CANNOT override author_display_name
  const enforcedAuthorName =
    actor.role === "admin"
      ? input.author_display_name.trim() || actor.full_name
      : actor.full_name;

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    if (input.id) {
      const idx = store.articles.findIndex((a) => a.id === input.id);
      if (idx !== -1) {
        const existing = store.articles[idx];
        store.articles[idx] = {
          ...existing,
          title: input.title.trim(),
          slug: cleanSlug,
          excerpt: input.excerpt.trim(),
          content: input.content,
          section,
          rubric: input.rubric,
          cover_image_url: input.cover_image_url ?? existing.cover_image_url,
          cover_caption: input.cover_caption ?? existing.cover_caption,
          author_display_name: enforcedAuthorName,
          author_affiliation:
            input.author_affiliation.trim() || actor.affiliation,
          reading_time_minutes: readingTime,
          is_featured: Boolean(input.is_featured),
          is_breaking: Boolean(input.is_breaking),
          status: input.status,
          published_at:
            input.status === "published"
              ? existing.published_at ?? now
              : existing.published_at,
          updated_at: now,
        };
        return store.articles[idx];
      }
    }

    const created: Article = {
      id: `art-${Date.now()}`,
      slug: `${cleanSlug}-${Math.random().toString(36).slice(2, 6)}`,
      title: input.title.trim(),
      excerpt: input.excerpt.trim(),
      content: input.content,
      section,
      rubric: input.rubric,
      cover_image_url: input.cover_image_url || "/images/hero-al-azhar.jpg",
      cover_caption: input.cover_caption ?? null,
      author_id: actor.id,
      author_display_name: enforcedAuthorName,
      author_affiliation: input.author_affiliation.trim() || actor.affiliation,
      reading_time_minutes: readingTime,
      is_featured: Boolean(input.is_featured),
      is_breaking: Boolean(input.is_breaking),
      status: input.status,
      published_at: input.status === "published" ? now : null,
      created_at: now,
      updated_at: now,
    };
    store.articles.unshift(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");

  if (input.id) {
    const { data, error } = await supabase
      .from("articles")
      .update({
        title: input.title.trim(),
        slug: cleanSlug,
        excerpt: input.excerpt.trim(),
        content: input.content,
        section,
        rubric: input.rubric,
        cover_image_url: input.cover_image_url ?? null,
        cover_caption: input.cover_caption ?? null,
        author_display_name: enforcedAuthorName,
        author_affiliation: input.author_affiliation.trim() || actor.affiliation,
        reading_time_minutes: readingTime,
        is_featured: Boolean(input.is_featured),
        is_breaking: Boolean(input.is_breaking),
        status: input.status,
        published_at: input.status === "published" ? now : null,
        updated_at: now,
      })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Article;
  }

  const { data, error } = await supabase
    .from("articles")
    .insert({
      title: input.title.trim(),
      slug: cleanSlug,
      excerpt: input.excerpt.trim(),
      content: input.content,
      section,
      rubric: input.rubric,
      cover_image_url: input.cover_image_url ?? null,
      cover_caption: input.cover_caption ?? null,
      author_id: actor.id,
      author_display_name: enforcedAuthorName,
      author_affiliation: input.author_affiliation.trim() || actor.affiliation,
      reading_time_minutes: readingTime,
      is_featured: Boolean(input.is_featured),
      is_breaking: Boolean(input.is_breaking),
      status: input.status,
      published_at: input.status === "published" ? now : null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Article;
}

export async function getCommentsForArticle(
  articleId: string,
  includeUnapproved = false
): Promise<Comment[]> {
  if (!isSupabaseConfigured()) {
    return getDemoStore()
      .comments.filter(
        (c) => c.article_id === articleId && (includeUnapproved || c.is_approved)
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }
  try {
    const supabase = await createClient();
    if (!supabase) return [];
    let query = supabase
      .from("comments")
      .select("*")
      .eq("article_id", articleId)
      .order("created_at", { ascending: false });
    if (!includeUnapproved) query = query.eq("is_approved", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return data as Comment[];
  } catch {
    return [];
  }
}

export async function getAllCommentsAdmin(): Promise<Comment[]> {
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().comments].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("comments")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as Comment[]) ?? [];
}

export async function createPublicComment(input: {
  article_id: string;
  author_name: string;
  affiliation_tag: string;
  content: string;
  client_fingerprint: string;
}): Promise<Comment> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const created: Comment = {
      id: `com-${Date.now()}`,
      article_id: input.article_id,
      author_name: input.author_name.trim(),
      affiliation_tag: input.affiliation_tag.trim() || "Masisir",
      content: input.content.trim(),
      is_approved: false,
      client_fingerprint: input.client_fingerprint,
      created_at: now,
    };
    store.comments.unshift(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia.");
  const { data, error } = await supabase
    .from("comments")
    .insert({
      article_id: input.article_id,
      author_name: input.author_name.trim(),
      affiliation_tag: input.affiliation_tag.trim() || "Masisir",
      content: input.content.trim(),
      is_approved: false,
      client_fingerprint: input.client_fingerprint,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Comment;
}

export async function moderateCommentAdmin(
  id: string,
  action: "approve" | "reject" | "delete"
): Promise<void> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    if (action === "delete") {
      store.comments = store.comments.filter((c) => c.id !== id);
      return;
    }
    const target = store.comments.find((c) => c.id === id);
    if (target) {
      target.is_approved = action === "approve";
    }
    return;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");
  if (action === "delete") {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const { error } = await supabase
    .from("comments")
    .update({ is_approved: action === "approve" })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function createPublicSubmission(input: {
  sender_name: string;
  whatsapp_number: string;
  target_rubric: ArticleRubric;
  title: string;
  content_text?: string | null;
  file_path?: string | null;
  file_name?: string | null;
}): Promise<Submission> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const created: Submission = {
      id: `sub-${Date.now()}`,
      sender_name: input.sender_name.trim(),
      whatsapp_number: input.whatsapp_number.trim(),
      target_rubric: input.target_rubric,
      title: input.title.trim(),
      content_text: input.content_text?.trim() || null,
      file_path: input.file_path ?? null,
      file_name: input.file_name ?? null,
      status: "pending",
      curator_notes: null,
      converted_article_id: null,
      created_at: now,
      updated_at: now,
    };
    store.submissions.unshift(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");
  const { data, error } = await supabase
    .from("submissions")
    .insert({
      sender_name: input.sender_name.trim(),
      whatsapp_number: input.whatsapp_number.trim(),
      target_rubric: input.target_rubric,
      title: input.title.trim(),
      content_text: input.content_text?.trim() || null,
      file_path: input.file_path ?? null,
      file_name: input.file_name ?? null,
      status: "pending",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Submission;
}

export async function getSubmissionsAdmin(): Promise<Submission[]> {
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().submissions].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("submissions")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as Submission[]) ?? [];
}

export async function updateSubmissionAdmin(
  id: string,
  updates: {
    status?: SubmissionStatus;
    curator_notes?: string | null;
    converted_article_id?: string | null;
  }
): Promise<Submission | null> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const target = store.submissions.find((s) => s.id === id);
    if (!target) return null;
    if (updates.status) target.status = updates.status;
    if (updates.curator_notes !== undefined)
      target.curator_notes = updates.curator_notes;
    if (updates.converted_article_id !== undefined)
      target.converted_article_id = updates.converted_article_id;
    target.updated_at = now;
    return target;
  }

  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("submissions")
    .update({ ...updates, updated_at: now })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Submission;
}

export async function convertSubmissionToDraft(
  submissionId: string,
  actor: Profile
): Promise<Article> {
  const subs = await getSubmissionsAdmin();
  const sub = subs.find((s) => s.id === submissionId);
  if (!sub) throw new Error("Data submisi tidak ditemukan.");

  const draftContent =
    sub.content_text ||
    `Naskah kiriman dari ${sub.sender_name} (${sub.file_name ?? "Lampiran dokumen"}). Silakan salin isi dokumen lampiran ke editor ini sebelum diterbitkan.`;

  const article = await saveArticleAdmin(
    {
      title: sub.title,
      excerpt: draftContent.slice(0, 180),
      content: draftContent,
      rubric: sub.target_rubric,
      author_display_name:
        actor.role === "admin" ? sub.sender_name : actor.full_name,
      author_affiliation:
        actor.role === "admin"
          ? "Kontributor Warga KEMASS Mesir"
          : actor.affiliation,
      status: "draft",
    },
    actor
  );

  await updateSubmissionAdmin(submissionId, {
    status: "accepted",
    converted_article_id: article.id,
  });

  return article;
}

export async function createPublicComplaint(input: {
  category: string;
  urgency: ComplaintUrgency;
  description: string;
  proof_path?: string | null;
  is_anonymous: boolean;
  reporter_name?: string | null;
  reporter_contact?: string | null;
}): Promise<Complaint> {
  const now = new Date().toISOString();
  const ticketNumber = generateTicketNumber();

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const created: Complaint = {
      id: `cmp-${Date.now()}`,
      ticket_number: ticketNumber,
      category: input.category,
      urgency: input.urgency,
      description: input.description.trim(),
      proof_path: input.proof_path ?? null,
      is_anonymous: input.is_anonymous,
      reporter_name: input.is_anonymous ? null : input.reporter_name?.trim() || null,
      reporter_contact: input.is_anonymous
        ? null
        : input.reporter_contact?.trim() || null,
      status: "open",
      investigation_notes: null,
      created_at: now,
      updated_at: now,
    };
    store.complaints.unshift(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase belum terhubung.");
  const { data, error } = await supabase
    .from("complaints")
    .insert({
      ticket_number: ticketNumber,
      category: input.category,
      urgency: input.urgency,
      description: input.description.trim(),
      proof_path: input.proof_path ?? null,
      is_anonymous: input.is_anonymous,
      reporter_name: input.is_anonymous ? null : input.reporter_name?.trim() || null,
      reporter_contact: input.is_anonymous
        ? null
        : input.reporter_contact?.trim() || null,
      status: "open",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Complaint;
}

export async function getComplaintsAdmin(actor: Profile): Promise<Complaint[]> {
  if (actor.role !== "admin") {
    throw new Error("Akses ditolak: Hanya Super Admin yang berwenang mengakses pengaduan.");
  }
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().complaints].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Complaint[]) ?? [];
}

export async function updateComplaintAdmin(
  id: string,
  updates: {
    status?: ComplaintStatus;
    investigation_notes?: string | null;
  },
  actor: Profile
): Promise<Complaint | null> {
  if (actor.role !== "admin") {
    throw new Error("Akses ditolak: Hanya Super Admin yang dapat mengelola pengaduan.");
  }
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const target = store.complaints.find((c) => c.id === id);
    if (!target) return null;
    if (updates.status) target.status = updates.status;
    if (updates.investigation_notes !== undefined) {
      target.investigation_notes = updates.investigation_notes;
    }
    target.updated_at = now;
    return target;
  }

  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("complaints")
    .update({ ...updates, updated_at: now })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Complaint;
}

export async function getCurrentEditorialUser(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demoRole = cookieStore.get("mj_demo_role")?.value;
    if (demoRole === "admin") {
      return getDemoStore().profiles.find((p) => p.role === "admin") ?? null;
    }
    if (demoRole === "staff") {
      return getDemoStore().profiles.find((p) => p.role === "staff") ?? null;
    }
    return null;
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      console.error("[Auth][Supabase] Server client tidak tersedia saat memeriksa user redaksi.");
      return null;
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      const isMissingSession =
        authError.name === "AuthSessionMissingError" ||
        authError.message?.toLowerCase().includes("session missing");
      if (!isMissingSession) {
        console.error("[Auth][Supabase] Gagal memanggil auth.getUser():", {
          name: authError.name,
          message: authError.message,
        });
      }
      return null;
    }

    if (!user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (profileError) {
      console.error("[Auth][Supabase] Gagal query tabel profiles di getCurrentEditorialUser:", {
        userId: user.id,
        code: profileError.code,
        message: profileError.message,
      });
      return null;
    }

    if (!profile) {
      console.warn("[Auth][Supabase] Profil redaksi null/nonaktif untuk user:", {
        userId: user.id,
        email: user.email,
      });
      return null;
    }

    return profile as Profile;
  } catch (err) {
    console.error("[Auth][Supabase] Exception pada getCurrentEditorialUser:", err);
    return null;
  }
}

export async function getEditorialUsersAdmin(actor: Profile): Promise<Profile[]> {
  if (actor.role !== "admin") {
    throw new Error("Akses ditolak: Khusus Super Admin.");
  }
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().profiles];
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });
  return (data as Profile[]) ?? [];
}

export async function updateEditorialUserRoleAdmin(
  targetId: string,
  updates: { role?: UserRole; is_active?: boolean; full_name?: string; affiliation?: string },
  actor: Profile
): Promise<Profile | null> {
  if (actor.role !== "admin") {
    throw new Error("Akses ditolak: Khusus Super Admin.");
  }
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const target = store.profiles.find((p) => p.id === targetId);
    if (!target) return null;
    if (updates.role) target.role = updates.role;
    if (updates.is_active !== undefined) target.is_active = updates.is_active;
    if (updates.full_name) target.full_name = updates.full_name.trim();
    if (updates.affiliation) target.affiliation = updates.affiliation.trim();
    target.updated_at = now;
    return target;
  }

  const adminClient = createAdminClient() ?? (await createClient());
  if (!adminClient) return null;
  const { data, error } = await adminClient
    .from("profiles")
    .update({ ...updates, updated_at: now })
    .eq("id", targetId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as Profile;
}

export async function createEditorialUserAdmin(
  input: {
    email: string;
    full_name: string;
    role: UserRole;
    affiliation: string;
    password?: string;
  },
  actor: Profile
): Promise<Profile> {
  if (actor.role !== "admin") {
    throw new Error("Akses ditolak: Khusus Super Admin.");
  }
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const created: Profile = {
      id: `usr-${Date.now()}`,
      email: input.email.trim().toLowerCase(),
      full_name: input.full_name.trim(),
      role: input.role,
      affiliation: input.affiliation.trim() || "Redaksi Musi Jurnal",
      avatar_url: null,
      is_active: true,
      created_at: now,
      updated_at: now,
    };
    store.profiles.push(created);
    return created;
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY diperlukan untuk membuat akun redaksi baru."
    );
  }
  const { data: createdAuth, error: authErr } =
    await adminClient.auth.admin.createUser({
      email: input.email.trim().toLowerCase(),
      password: input.password || "MusiJurnal2026!",
      email_confirm: true,
    });
  if (authErr || !createdAuth.user) {
    throw new Error(authErr?.message ?? "Gagal membuat user auth.");
  }

  const { data: profile, error: profErr } = await adminClient
    .from("profiles")
    .insert({
      id: createdAuth.user.id,
      email: input.email.trim().toLowerCase(),
      full_name: input.full_name.trim(),
      role: input.role,
      affiliation: input.affiliation.trim() || "Redaksi Musi Jurnal",
      is_active: true,
    })
    .select("*")
    .single();
  if (profErr) throw new Error(profErr.message);
  return profile as Profile;
}

const VALID_REACTION_TYPES: readonly ArticleReactionType[] = [
  "insightful",
  "proud",
  "love",
  "surprised",
  "amusing",
];

function createEmptyReactionCounts(): ArticleReactionCounts {
  return {
    insightful: 0,
    proud: 0,
    love: 0,
    surprised: 0,
    amusing: 0,
  };
}

function summarizeReactionRows(
  rows: { reaction_type: string; client_fingerprint: string }[],
  clientFingerprint: string | undefined,
  persistedToDb: boolean
): ArticleReactionSummary {
  const counts = createEmptyReactionCounts();
  const userSet = new Set<ArticleReactionType>();
  let total = 0;

  for (const row of rows) {
    const type = row.reaction_type as ArticleReactionType;
    if (!VALID_REACTION_TYPES.includes(type)) continue;
    counts[type] += 1;
    total += 1;
    if (clientFingerprint && row.client_fingerprint === clientFingerprint) {
      userSet.add(type);
    }
  }

  return {
    counts,
    userReactions: Array.from(userSet),
    total,
    persistedToDb,
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

function isMissingReactionTableError(error: {
  code?: string;
  message?: string;
}): boolean {
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("article_reactions")
  );
}

export async function getArticleReactionSummary(
  articleId: string,
  clientFingerprint?: string
): Promise<ArticleReactionSummary> {
  if (!isSupabaseConfigured() || !isUuid(articleId)) {
    const storeRows = getDemoStore().reactions.filter(
      (r) => r.article_id === articleId
    );
    return summarizeReactionRows(storeRows, clientFingerprint, false);
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      const storeRows = getDemoStore().reactions.filter(
        (r) => r.article_id === articleId
      );
      return summarizeReactionRows(storeRows, clientFingerprint, false);
    }

    const { data, error } = await supabase
      .from("article_reactions")
      .select("reaction_type, client_fingerprint")
      .eq("article_id", articleId);

    if (error) {
      if (isMissingReactionTableError(error)) {
        console.warn(
          "[Repository][Supabase] Tabel article_reactions belum tersedia di schema remote; menggunakan fallback lokal sementara:",
          error.message
        );
      } else {
        console.error("[Repository][Supabase] Gagal memuat article_reactions:", {
          code: error.code,
          message: error.message,
        });
      }
      const storeRows = getDemoStore().reactions.filter(
        (r) => r.article_id === articleId
      );
      return summarizeReactionRows(storeRows, clientFingerprint, false);
    }

    return summarizeReactionRows(
      (data as { reaction_type: string; client_fingerprint: string }[]) ?? [],
      clientFingerprint,
      true
    );
  } catch (err) {
    console.error("[Repository][Supabase] Exception getArticleReactionSummary:", err);
    const storeRows = getDemoStore().reactions.filter(
      (r) => r.article_id === articleId
    );
    return summarizeReactionRows(storeRows, clientFingerprint, false);
  }
}

export async function toggleArticleReaction(input: {
  articleId: string;
  reactionType: ArticleReactionType;
  clientFingerprint: string;
}): Promise<{ summary: ArticleReactionSummary; active: boolean }> {
  const { articleId, reactionType, clientFingerprint } = input;

  const toggleInDemoStore = (persistedToDb = false) => {
    const store = getDemoStore();
    const existingIdx = store.reactions.findIndex(
      (r) =>
        r.article_id === articleId &&
        r.reaction_type === reactionType &&
        r.client_fingerprint === clientFingerprint
    );
    let active = false;
    if (existingIdx !== -1) {
      store.reactions.splice(existingIdx, 1);
      active = false;
    } else {
      store.reactions.push({
        article_id: articleId,
        reaction_type: reactionType,
        client_fingerprint: clientFingerprint,
      });
      active = true;
    }
    const rows = store.reactions.filter((r) => r.article_id === articleId);
    return {
      summary: summarizeReactionRows(rows, clientFingerprint, persistedToDb),
      active,
    };
  };

  if (!isSupabaseConfigured() || !isUuid(articleId)) {
    return toggleInDemoStore(false);
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      return toggleInDemoStore(false);
    }

    const { data: existing, error: lookupError } = await supabase
      .from("article_reactions")
      .select("id")
      .eq("article_id", articleId)
      .eq("reaction_type", reactionType)
      .eq("client_fingerprint", clientFingerprint)
      .maybeSingle();

    if (lookupError) {
      if (isMissingReactionTableError(lookupError)) {
        return toggleInDemoStore(false);
      }
      throw new Error(lookupError.message);
    }

    let active = false;
    if (existing?.id) {
      const { error: deleteErr } = await supabase
        .from("article_reactions")
        .delete()
        .eq("id", existing.id);
      if (deleteErr) {
        if (isMissingReactionTableError(deleteErr)) {
          return toggleInDemoStore(false);
        }
        throw new Error(deleteErr.message);
      }
      active = false;
    } else {
      const { error: insertErr } = await supabase
        .from("article_reactions")
        .insert({
          article_id: articleId,
          reaction_type: reactionType,
          client_fingerprint: clientFingerprint,
        });
      if (insertErr) {
        if (isMissingReactionTableError(insertErr)) {
          return toggleInDemoStore(false);
        }
        // Handle unique conflict race condition cleanly
        if (insertErr.code !== "23505") {
          throw new Error(insertErr.message);
        }
      }
      active = true;
    }

    const summary = await getArticleReactionSummary(articleId, clientFingerprint);
    return { summary, active };
  } catch (err) {
    console.error("[Repository][Supabase] Exception toggleArticleReaction:", err);
    return toggleInDemoStore(false);
  }
}
