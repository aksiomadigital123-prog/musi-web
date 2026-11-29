# Musi Jurnal Portal & CMS Implementation Plan

> **For agentic workers:** Implementing sequentially with clean verification gates after every major phase.

**Goal:** Build the complete Next.js 15 App Router web application for **Musi Jurnal** (Divisi Jurnalistik KEMASS Mesir) featuring public editorial news/opinion/info portals, citizen submission and anonymous-capable complaint portals, dynamic banners and social embeds, `pg_trgm`-powered search, and a role-based CMS dashboard (`staff` vs `admin`) backed by Supabase with seamless dummy fallback.

**Architecture:** Unified Next.js 15 App Router application using `@supabase/ssr` for server/browser auth and PostgreSQL queries, paired with an automatic repository fallback layer (`lib/data/repository.ts`) that serves rich realistic KEMASS/Al-Azhar Cairo data and cookie/in-memory demo CRUD when `.env.local` still holds placeholder credentials. Styling uses Tailwind CSS (`darkMode: 'class'`) with `next-themes`, CSS variables for Light Cream Paper (`#FAFAF9`) and Dark Deep Charcoal Navy (`#0B0F19`), Plus Jakarta Sans / Inter for Latin text, and Amiri / Scheherazade New (`1.25em`, `line-height: 2.2`) for Arabic *turots* blocks.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v3, `next-themes`, `lucide-react`, `@supabase/supabase-js`, `@supabase/ssr`.

## Global Constraints
- Header displays ONLY `/logo-icon.svg` and `/logo-text.svg` from `public/` (no separate KEMASS emblem in header).
- Light palette: `#FAFAF9` background, `#FFFFFF` card, `#0F172A` text, `#8B1E2D` primary, `#D4A017` accent.
- Dark palette: `#0B0F19` background, `#151D2E` card, `#F1F5F9` text, `#A82C3D` primary, `#FBBF24` accent.
- Arabic *turots* typography (`Amiri` / `Scheherazade New`) renders at `1.25em` size and `2.2` line-height.
- RBAC strict enforcement: `staff` has `author_display_name` locked/read-only and CANNOT access `/admin/complaints` or `/admin/users`; `admin` has full override on `author_display_name` and exclusive access to Complaints and Editorial User Management.
- Never use `transition: all`, `100vw`, middle-dot meta chains, uppercase tracked-caps labels, or card-inside-a-card.

## Review Focus
1. Supabase unconfigured state (placeholder `.env.local`) must never throw runtime/SSR crashes on any public or `/admin` route.
2. `staff` attempting direct navigation or API calls to `/admin/complaints`, `/admin/users`, or tampering with `author_display_name` must be blocked server-side as well as hidden in UI.
3. Anonymous complaints (`is_anonymous = true`) must strip reporter identity on submission and display protected anonymity in admin view.
4. Arabic *turots* text embedded inside Latin articles must preserve RTL flow, `1.25x` font scaling, and `2.2` line-height in both light and dark modes.
5. Comment endpoint rate limiting and submission/complaint file validation (`.pdf`/`.docx`/images) must gracefully return clear Indonesian error messages.
