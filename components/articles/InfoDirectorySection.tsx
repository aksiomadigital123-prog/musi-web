"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  GraduationCap,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  formatTanggalSingkat,
  getArticleHref,
  getRubricLabel,
  cn,
} from "@/lib/utils";
import type { Article, ArticleRubric } from "@/types/database.types";

interface InfoDirectorySectionProps {
  items: Article[];
}

const INFO_TABS: {
  id: "all" | Extract<ArticleRubric, "beasiswa" | "lomba" | "akademik" | "panduan">;
  label: string;
  icon: typeof Layers;
}[] = [
  { id: "all", label: "Semua Direktori", icon: Layers },
  { id: "beasiswa", label: "Beasiswa", icon: GraduationCap },
  { id: "lomba", label: "Lomba", icon: Award },
  { id: "akademik", label: "Akademik Al-Azhar", icon: BookOpen },
  { id: "panduan", label: "Panduan Masisir", icon: Compass },
];

export function InfoDirectorySection({ items }: InfoDirectorySectionProps) {
  const [activeTab, setActiveTab] =
    useState<(typeof INFO_TABS)[number]["id"]>("all");

  const filtered =
    activeTab === "all"
      ? items
      : items.filter((item) => item.rubric === activeTab);

  return (
    <section className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Direktori Musi Info
          </h2>
          <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
            Pusat rujukan cepat beasiswa daerah, kompetisi ilmiah, administrasi
            fakultas Al-Azhar, serta panduan hidup pelajar di Kairo.
          </p>
        </div>

        <Link
          href="/info"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <span>Jelajahi seluruh direktori</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Tab Filter */}
      <div
        role="tablist"
        aria-label="Filter kategori Musi Info"
        className="mb-6 flex gap-2 overflow-x-auto pb-1"
      >
        {INFO_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color] duration-150",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-ink hover:border-border-strong hover:bg-surface-muted"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bento Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-ink-muted">
          Belum ada entri untuk kategori ini.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 6).map((item, idx) => (
            <article
              key={item.id}
              className={cn(
                "group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg",
                idx === 0 && activeTab === "all" && filtered.length >= 4
                  ? "md:col-span-2 lg:col-span-2"
                  : ""
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={item.rubric === "beasiswa" ? "accent" : "primary"}
                  >
                    {getRubricLabel(item.rubric)}
                  </Badge>
                  <time
                    dateTime={item.published_at ?? item.created_at}
                    className="text-xs text-ink-muted"
                  >
                    {formatTanggalSingkat(item.published_at)}
                  </time>
                </div>

                <h3 className="text-lg font-bold leading-snug text-ink group-hover:text-primary sm:text-xl">
                  <Link href={getArticleHref(item.section, item.slug)}>
                    {item.title}
                  </Link>
                </h3>

                <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
                  {item.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-ink-muted">
                <span className="font-medium text-ink">
                  {item.author_display_name}
                </span>
                <Link
                  href={getArticleHref(item.section, item.slug)}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <span>Baca panduan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
