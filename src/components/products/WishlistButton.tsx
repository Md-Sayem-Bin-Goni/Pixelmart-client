"use client";

import React, { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const WISHLIST_STORAGE_KEY = "pixelmart_wishlist_v1";

function readWishlistIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeWishlistIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event("pixelmart:wishlist-updated"));
  } catch {
    // ignore storage quota errors
  }
}

interface WishlistButtonProps {
  productId: string;
  slug?: string;
  variant?: "icon" | "button";
  className?: string;
}

export function WishlistButton({
  productId,
  slug,
  variant = "button",
  className = "",
}: WishlistButtonProps) {
  const keys = Array.from(new Set([productId, slug].filter(Boolean))) as string[];
  const [saved, setSaved] = useState(false);

  const syncState = () => {
    const ids = readWishlistIds();
    setSaved(keys.some((k) => ids.includes(k)));
  };

  useEffect(() => {
    const id = window.setTimeout(() => syncState(), 0);
    const onUpdate = () => syncState();
    window.addEventListener("pixelmart:wishlist-updated", onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("pixelmart:wishlist-updated", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, slug]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const ids = readWishlistIds();
    const currentlySaved = keys.some((k) => ids.includes(k));

    if (currentlySaved) {
      const next = ids.filter((id) => !keys.includes(id));
      writeWishlistIds(next);
      setSaved(false);
    } else {
      const primaryKey = productId || slug;
      if (!primaryKey) return;
      const next = Array.from(new Set([...ids, primaryKey]));
      writeWishlistIds(next);
      setSaved(true);
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleSave}
        aria-pressed={saved}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
          saved
            ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400"
            : "border-border/60 bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground"
        } ${className}`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleSave}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
        saved
          ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
          : "border-border/60 bg-background text-foreground hover:border-foreground/20 hover:bg-muted/50"
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
