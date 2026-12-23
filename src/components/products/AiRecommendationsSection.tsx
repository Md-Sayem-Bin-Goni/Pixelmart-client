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
      className={`rounded-2xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-950 ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#4F46E5] dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles className="h-3 w-3" />
            <span>AI Asset Finder</span>
          </div>
          <h2
            id="ai-recommendations-heading"
            className={`font-bold tracking-tight text-zinc-950 dark:text-zinc-50 ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            Describe what you&apos;re building
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Get tailored digital product matches
            {initialCategory ? ` in ${initialCategory}` : ""} with short explanations.
          </p>
        </div>

        {hasSearched && !loading && !error && (
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-xs font-medium ${
              isFallback
                ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            }`}
          >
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
          <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(null);
            }}
            placeholder='e.g. "Dark mode SaaS analytics dashboard in Next.js"'
            aria-label="Describe the digital product you need"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500 dark:focus:bg-zinc-950"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Finding...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Recommend</span>
            </>
          )}
        </button>
      </form>

      {/* Suggestion Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Try:
        </span>
        {SUGGESTION_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={loading}
            onClick={() => handleChipClick(chip)}
            className="cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:flex-row sm:items-center sm:justify-between"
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
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-500/20 sm:self-center"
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
              className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="aspect-[16/10] w-full animate-pulse bg-zinc-200/80 dark:bg-zinc-800" />
              <div className="flex flex-1 flex-col gap-2.5 p-3.5">
                <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
                <div className="h-3 w-full animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
                <div className="mt-auto h-4 w-1/3 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800 pt-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assistant Reply / Summary (shown even when product list is empty) */}
      {!loading && hasSearched && !error && reply && (
        <div
          role="status"
          className="mt-4 flex items-start gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/60 p-4 text-sm leading-relaxed text-zinc-800 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-zinc-200"
        >
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-white dark:bg-indigo-500">
            <MessageSquareText className="h-3.5 w-3.5" />
          </span>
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
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-[#4F46E5]/60 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-indigo-500/60"
              >
                <Link
                  href={href}
                  className="relative block aspect-[16/10] shrink-0 overflow-hidden border-b border-zinc-100 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {imageFailed ? (
                    <div className="flex h-full w-full items-center justify-center text-zinc-400 dark:text-zinc-600">
                      <ImageOff className="h-6 w-6" />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      loading="lazy"
                      onError={() => handleImageError(product._id)}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  {hasDiscount && (
                    <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      Sale
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <span className="truncate">
                      {product.category || "Digital Asset"}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-zinc-700 dark:text-zinc-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {rating > 0 ? rating.toFixed(1) : "New"}
                    </span>
                  </div>

                  <Link
                    href={href}
                    className="mt-1.5 line-clamp-1 text-sm font-semibold tracking-tight text-zinc-950 transition-colors hover:text-[#4F46E5] dark:text-zinc-50 dark:hover:text-indigo-400"
                  >
                    {product.name}
                  </Link>

                  {product.sellerName && (
                    <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                      by {product.sellerName}
                    </p>
                  )}

                  {(product.reason || product.shortDescription) && (
                    <p className="mt-2 line-clamp-2 rounded-lg border border-indigo-100/80 bg-indigo-50/50 px-2.5 py-1.5 text-xs leading-relaxed text-zinc-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-zinc-300">
                      {product.reason || product.shortDescription}
                    </p>
                  )}

                  <div className="mt-auto pt-3">
                    <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                          ${displayPrice}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs tabular-nums text-zinc-400 line-through">
                            ${product.price}
                          </span>
                        )}
                      </div>

                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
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
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 p-6 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
          No matches found for &ldquo;{lastQuery}&rdquo;. Try broadening your prompt or picking a suggestion above.
        </div>
      )}
    </section>
  );
}
