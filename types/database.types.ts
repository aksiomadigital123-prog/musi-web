export type UserRole = "staff" | "admin";

export type ArticleSection = "kabar" | "wacana" | "info";

export type ArticleRubric =
  | "news"
  | "report"
  | "feature"
  | "opinion"
  | "beasiswa"
  | "lomba"
  | "akademik"
  | "panduan";

export type ArticleStatus = "draft" | "published" | "archived";

export type SubmissionStatus = "pending" | "reviewing" | "accepted" | "rejected";

export type ComplaintUrgency = "low" | "medium" | "emergency";

export type ComplaintStatus = "open" | "investigating" | "resolved" | "closed";

export type BannerSlot = "hero_bottom" | "article_mid" | "info_top";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  affiliation: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  section: ArticleSection;
  rubric: ArticleRubric;
  cover_image_url: string | null;
  cover_caption: string | null;
  author_id: string | null;
  author_display_name: string;
  author_affiliation: string;
  reading_time_minutes: number;
  is_featured: boolean;
  is_breaking: boolean;
  status: ArticleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  article_id: string;
  author_name: string;
  affiliation_tag: string;
  content: string;
  is_approved: boolean;
  client_fingerprint?: string | null;
  created_at: string;
}

export interface Submission {
  id: string;
  sender_name: string;
  whatsapp_number: string;
  target_rubric: ArticleRubric;
  title: string;
  content_text: string | null;
  file_path: string | null;
  file_name: string | null;
  status: SubmissionStatus;
  curator_notes: string | null;
  converted_article_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: string;
  ticket_number: string;
  category: string;
  urgency: ComplaintUrgency;
  description: string;
  proof_path: string | null;
  is_anonymous: boolean;
  reporter_name: string | null;
  reporter_contact: string | null;
  status: ComplaintStatus;
  investigation_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: string;
  slot: BannerSlot;
  title: string;
  subtitle: string | null;
  image_url: string;
  target_url: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  key: string;
  value: string;
  label: string;
  updated_at: string;
}

export interface SiteSettingsMap {
  musi_archive_url: string;
  instagram_embed_url: string;
  tiktok_embed_url: string;
  editorial_email: string;
  whatsapp_hotline: string;
  popup_active: string;
  popup_title: string;
  popup_image_url: string;
  popup_target_url: string;
  popup_show_once_per_day: string;
  [key: string]: string;
}

export interface ArticleSearchResult {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  section: ArticleSection;
  rubric: ArticleRubric;
  published_at: string | null;
  reading_time_minutes: number;
  similarity_score?: number;
}

export type ArticleReactionType =
  | "insightful"
  | "proud"
  | "love"
  | "surprised"
  | "amusing";

export type ArticleReactionCounts = Record<ArticleReactionType, number>;

export interface ArticleReactionSummary {
  counts: ArticleReactionCounts;
  userReactions: ArticleReactionType[];
  total: number;
  persistedToDb: boolean;
}

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  notify_articles: boolean;
  notify_prayer: boolean;
  last_notified_prayer: string | null;
  user_agent?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface PushSubscriptionPreferences {
  notify_articles: boolean;
  notify_prayer: boolean;
}

