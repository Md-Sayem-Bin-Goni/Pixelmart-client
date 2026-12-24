"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  ImageOff,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Wand2,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";

export interface AiRecommendationProduct {
  _id: string;
  slug?: string;
  name: string;
  category?: string;
  fileType?: string;
  thumbnailUrl?: string;
  price: number;
  discountPrice?: number | null;
  sellerName?: string;
  averageRating?: number;
  reviewCount?: number;
  shortDescription?: string;
  reason?: string;
}

interface NestedRecommendationItem {
  product: AiRecommendationProduct;
  reason?: string;
}

type RawRecommendationEntry = AiRecommendationProduct | NestedRecommendationItem;

export interface AiRecommendationResponse {
  reply?: string;
  summary?: string;
  answer?: string;
  recommendations?: RawRecommendationEntry[];
  items?: RawRecommendationEntry[];
  products?: RawRecommendationEntry[];
  source?: string;
  mode?: string;
  provider?: string;
  isFallback?: boolean;
  fallback?: boolean;
  aiPowered?: boolean;
  model?: string;
  message?: string;
}

export interface AiRecommendationsSectionProps {
  initialCategory?: string;
  compact?: boolean;
}

const SUGGESTION_CHIPS = [
  "SaaS UI kit",
  "Next.js dashboard",
  "Brand identity pack",
  "Minimal icon pack",
];

function isNestedItem(
  entry: RawRecommendationEntry
): entry is NestedRecommendationItem {
  return "product" in entry && typeof entry.product === "object" && entry.product !== null;
}

function normalizeRecommendations(
  payload: AiRecommendationResponse | RawRecommendationEntry[] | null | undefined,
  fallbackMessage?: string
): {
  items: AiRecommendationProduct[];
  reply: string | null;
  provider: string | null;
  isFallback: boolean;
  badgeLabel: string;
} {
  if (!payload) {
    return {
      items: [],
      reply: fallbackMessage?.trim() || null,
      provider: null,
      isFallback: false,
      badgeLabel: "AI-Ranked",
    };
  }

  const rawList = Array.isArray(payload)
    ? payload
    : payload.recommendations ?? payload.items ?? payload.products ?? [];

  const items: AiRecommendationProduct[] = rawList.map((entry) => {
    if (isNestedItem(entry)) {
      return {
        ...entry.product,
        reason: entry.reason ?? entry.product.reason,
      };
    }
    return entry;
  });

  if (Array.isArray(payload)) {
    return {
      items,
      reply: fallbackMessage?.trim() || null,
      provider: null,
      isFallback: false,
      badgeLabel: "AI-Ranked",
    };
  }

  const replyText = (
    payload.reply ??
    payload.summary ??
    payload.answer ??
    (items.length === 0 ? payload.message : undefined) ??
    ""
  ).trim();

  const provider = payload.provider?.trim() || null;
  const sourceHint = (
    payload.source ??
    payload.mode ??
    payload.provider ??
    ""
  ).toLowerCase();
  const explicitlyFallback =
    payload.isFallback === true ||
    payload.fallback === true ||
    payload.aiPowered === false ||
    sourceHint.includes("fallback") ||
    sourceHint.includes("heuristic") ||
    sourceHint.includes("keyword");

  const badgeLabel = explicitlyFallback
    ? "Fallback Match"
    : provider
      ? `AI-Ranked · ${provider}`
      : "AI-Ranked";

  return {
    items,
    reply: replyText || null,
    provider,
    isFallback: explicitlyFallback,
    badgeLabel,
  };
}

function getDisplayPrice(product: AiRecommendationProduct): {
  displayPrice: number;
  hasDiscount: boolean;
} {
  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price;

  return {
    displayPrice: hasDiscount ? (product.discountPrice as number) : product.price,
    hasDiscount,
  };
}

export function AiRecommendationsSection({
  initialCategory,
  compact = false,
}: AiRecommendationsSectionProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AiRecommendationProduct[]>([]);
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [badgeLabel, setBadgeLabel] = useState("AI-Ranked");
  const [lastQuery, setLastQuery] = useState("");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const fetchRecommendations = useCallback(
    async (promptText: string) => {
      const trimmed = promptText.trim();
      if (!trimmed) {
        setError("Please describe what kind of digital asset you are looking for.");
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      setReply(null);
      setResults([]);
      setHasSearched(true);
      setLastQuery(trimmed);

      try {
        const res = await apiFetch<AiRecommendationResponse | RawRecommendationEntry[]>(
          "/api/ai/recommendations",
          {
            method: "POST",
            signal: controller.signal,
            body: JSON.stringify({
              query: trimmed,
              category: initialCategory || undefined,
              limit: 4,
            }),
          }
        );

        if (abortRef.current !== controller) return;

        const rawPayload =
          res &&
          typeof res === "object" &&
          "data" in res &&
          res.data !== undefined
            ? res.data
            : (res as unknown as
                | AiRecommendationResponse
                | RawRecommendationEntry[]
                | null
                | undefined);

        const normalized = normalizeRecommendations(
          rawPayload,
          res && !Array.isArray(rawPayload) && !rawPayload ? res.message : undefined
        );
        setResults(normalized.items);
        setReply(normalized.reply);
        setIsFallback(normalized.isFallback);
        setBadgeLabel(normalized.badgeLabel);
        setBrokenImages({});
      } catch (err) {
        if (abortRef.current !== controller) return;

        setResults([]);
        setReply(null);
        setError(
          err instanceof Error && err.message
            ? err.message
            : "Could not fetch AI recommendations right now. Please try again."
        );
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [initialCategory]
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void fetchRecommendations(query);
  };

  const handleChipClick = (chip: string) => {
    setQuery(chip);
    void fetchRecommendations(chip);
  };

  const handleImageError = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <section
      aria-labelledby="ai-recommendations-heading"
      className={`rounded-xl border border-border/60 bg-card ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Asset Finder</span>
          </div>
          <h2
            id="ai-recommendations-heading"
            className={`font-display font-bold tracking-[-0.025em] text-foreground ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            Describe what you&apos;re building
          </h2>
          <p className="text-sm text-muted-foreground">
            Get tailored digital product matches
            {initialCategory ? ` in ${initialCategory}` : ""} with short explanations.
          </p>
        </div>

        {hasSearched && !loading && !error && (
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border/60 bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isFallback ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            <Wand2 className="h-3 w-3" />
            {badgeLabel}
          </span>
        )}
      </div>

      {/* Prompt Form */}
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col gap-2 sm:flex-row ${compact ? "mt-4" : "mt-5"}`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(null);
            }}
            placeholder='e.g. "Dark mode SaaS analytics dashboard in Next.js"'
            aria-label="Describe the digital product you need"
            className="h-11 w-full rounded-lg border border-border/60 bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-foreground/5"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Finding...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Find assets</span>
            </>
          )}
        </button>
      </form>

      {/* Suggestion Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Try:
        </span>
        {SUGGESTION_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={loading}
            onClick={() => handleChipClick(chip)}
            className="cursor-pointer rounded-md border border-border/60 bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-col gap-3 rounded-lg border border-rose-200/70 bg-rose-50/70 p-3.5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          {lastQuery && (
            <button
              type="button"
              onClick={() => void fetchRecommendations(lastQuery)}
              disabled={loading}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-lg border border-rose-300/70 bg-background px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-500/30 dark:bg-transparent dark:text-rose-200 dark:hover:bg-rose-500/15 sm:self-center"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${
            compact ? "mt-4" : "mt-6"
          }`}
          aria-live="polite"
          aria-label="Loading recommendations"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card"
            >
              <div className="aspect-[16/10] w-full animate-pulse bg-muted" />
              <div className="flex flex-1 flex-col gap-2.5 p-3.5">
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="mt-auto h-4 w-1/3 animate-pulse rounded bg-muted pt-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assistant Reply / Summary (shown even when product list is empty) */}
      {!loading && hasSearched && !error && reply && (
        <div
          role="status"
          className="mt-4 flex items-start gap-3 rounded-lg border border-border/60 bg-muted/30 p-4 text-sm leading-relaxed text-foreground"
        >
          <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 whitespace-pre-line">{reply}</div>
        </div>
      )}

      {/* Results Grid */}
      {!loading && hasSearched && !error && results.length > 0 && (
        <div
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${
            compact ? "mt-4" : "mt-6"
          }`}
        >
          {results.map((product) => {
            const { displayPrice, hasDiscount } = getDisplayPrice(product);
            const href = `/products/${product.slug || product._id}`;
            const imageFailed =
              !product.thumbnailUrl || Boolean(brokenImages[product._id]);
            const rating = Number(product.averageRating ?? 0);

            return (
              <article
                key={product._id}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_8px_24px_rgba(9,9,11,0.05)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
              >
                <Link
                  href={href}
                  className="relative block aspect-[16/10] shrink-0 overflow-hidden border-b border-border/60 bg-muted"
                >
                  {imageFailed ? (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ImageOff className="h-6 w-6" />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      loading="lazy"
                      onError={() => handleImageError(product._id)}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                    />
                  )}
                  {hasDiscount && (
                    <span className="absolute left-3 top-3 rounded-md bg-foreground px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-background">
                      Sale
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="truncate font-medium uppercase tracking-[0.08em]">
                      {product.category || "Digital Asset"}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                      <Star className="h-3 w-3 fill-current text-muted-foreground" />
                      {rating > 0 ? rating.toFixed(1) : "New"}
                    </span>
                  </div>

                  <Link
                    href={href}
                    className="mt-2 line-clamp-1 text-sm font-semibold tracking-[-0.01em] text-foreground underline-offset-4 transition-colors hover:underline hover:decoration-border"
                  >
                    {product.name}
                  </Link>

                  {product.sellerName && (
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      by {product.sellerName}
                    </p>
                  )}

                  {(product.reason || product.shortDescription) && (
                    <p className="mt-2 line-clamp-2 border-l-2 border-border/60 pl-2.5 text-xs leading-relaxed text-muted-foreground">
                      {product.reason || product.shortDescription}
                    </p>
                  )}

                  <div className="mt-auto pt-3">
                    <div className="flex items-center justify-between border-t border-border/60 pt-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          ${displayPrice}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs tabular-nums text-muted-foreground line-through">
                            ${product.price}
                          </span>
                        )}
                      </div>

                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-foreground underline-offset-4 hover:underline"
                      >
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && hasSearched && !error && !reply && results.length === 0 && (
        <div className="mt-4 rounded-lg border border-dashed border-border/60 bg-muted/30 p-6 text-center text-sm text-muted-foreground">
          No matches found for &ldquo;{lastQuery}&rdquo;. Try broadening your prompt or picking a suggestion above.
        </div>
      )}
    </section>
  );
}
