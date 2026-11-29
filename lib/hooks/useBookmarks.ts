"use client";

import { useCallback, useEffect, useState } from "react";
import { getArticleHref } from "@/lib/utils";
import type { Article } from "@/types/database.types";

export const BOOKMARKS_STORAGE_KEY = "musi_bookmarks";
const BOOKMARKS_EVENT = "musi:bookmarks-changed";

export interface BookmarkedArticle extends Article {
  savedAt: string;
}

function readBookmarksFromStorage(): BookmarkedArticle[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BookmarkedArticle =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as BookmarkedArticle).id === "string" &&
        typeof (item as BookmarkedArticle).slug === "string" &&
        typeof (item as BookmarkedArticle).title === "string"
    );
  } catch {
    return [];
  }
}

function writeBookmarksToStorage(items: BookmarkedArticle[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: items }));
  } catch {
    // Abaikan bila kuota storage penuh atau mode privat ketat
  }
}

function requestServiceWorkerArticleCache(article: Article): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const articleUrl = getArticleHref(article.section, article.slug);
    navigator.serviceWorker.controller?.postMessage({
      type: "CACHE_ARTICLE_URL",
      url: articleUrl,
      imageUrl: article.cover_image_url ?? undefined,
    });
  } catch {
    // Non-fatal
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setBookmarks(readBookmarksFromStorage());
    setIsLoaded(true);

    const handleCustomSync = (event: Event) => {
      const detail = (event as CustomEvent<BookmarkedArticle[] | undefined>).detail;
      if (Array.isArray(detail)) {
        setBookmarks(detail);
      } else {
        setBookmarks(readBookmarksFromStorage());
      }
    };

    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === BOOKMARKS_STORAGE_KEY || event.key === null) {
        setBookmarks(readBookmarksFromStorage());
      }
    };

    window.addEventListener(BOOKMARKS_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener(BOOKMARKS_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const isBookmarked = useCallback(
    (idOrSlug: string): boolean => {
      return bookmarks.some(
        (item) => item.id === idOrSlug || item.slug === idOrSlug
      );
    },
    [bookmarks]
  );

  const addBookmark = useCallback((article: Article): BookmarkedArticle[] => {
    const current = readBookmarksFromStorage();
    const filtered = current.filter(
      (item) => item.id !== article.id && item.slug !== article.slug
    );
    const snapshot: BookmarkedArticle = {
      ...article,
      savedAt: new Date().toISOString(),
    };
    const next = [snapshot, ...filtered];
    writeBookmarksToStorage(next);
    setBookmarks(next);
    requestServiceWorkerArticleCache(article);
    return next;
  }, []);

  const removeBookmark = useCallback((idOrSlug: string): BookmarkedArticle[] => {
    const current = readBookmarksFromStorage();
    const next = current.filter(
      (item) => item.id !== idOrSlug && item.slug !== idOrSlug
    );
    writeBookmarksToStorage(next);
    setBookmarks(next);
    return next;
  }, []);

  const toggleBookmark = useCallback(
    (article: Article): boolean => {
      const current = readBookmarksFromStorage();
      const exists = current.some(
        (item) => item.id === article.id || item.slug === article.slug
      );
      if (exists) {
        removeBookmark(article.id);
        return false;
      }
      addBookmark(article);
      return true;
    },
    [addBookmark, removeBookmark]
  );

  const getBookmarkedArticles = useCallback((): BookmarkedArticle[] => {
    return readBookmarksFromStorage();
  }, []);

  const clearAllBookmarks = useCallback(() => {
    writeBookmarksToStorage([]);
    setBookmarks([]);
  }, []);

  return {
    bookmarks,
    count: bookmarks.length,
    isLoaded,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    getBookmarkedArticles,
    clearAllBookmarks,
  };
}
