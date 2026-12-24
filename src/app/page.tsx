"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { LogoMark } from "@/components/layout/LogoMark";
import { ProductCard } from "@/components/products/ProductCard";
import { AiRecommendationsSection } from "@/components/products/AiRecommendationsSection";

const CATEGORIES = [
  "UI Kits",
  "Code Templates",
  "Icon Packs",
  "Fonts",
  "3D Assets",
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeProducts() {
      try {
        const [featuredRes, trendingRes] = await Promise.all([
          apiFetch<Product[]>("/api/products/featured"),
          apiFetch<Product[]>("/api/products/trending"),
        ]);

        if (!active) return;
        setFeatured(Array.isArray(featuredRes.data) ? featuredRes.data : []);
        setTrending(Array.isArray(trendingRes.data) ? trendingRes.data : []);
      } catch {
        if (!active) return;
        setFeatured([]);
        setTrending([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadHomeProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      {/* Editorial Split Hero */}
      <section className="overflow-x-clip border-b border-border/60 pb-10 sm:pb-12 lg:pb-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          {/* Copy + CTAs */}
          <div className="min-w-0 space-y-5 sm:space-y-6">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-border/60 bg-white text-[#4F46E5] dark:bg-[#121215] dark:text-indigo-400">
                <LogoMark className="h-3 w-3" />
              </span>
              <span>Curated digital marketplace</span>
            </div>

            <h1 className="max-w-xl text-balance font-display text-[2.35rem] font-bold leading-[1.05] tracking-[-0.035em] text-zinc-950 dark:text-zinc-50 sm:text-5xl lg:text-[3.4rem]">
              Studio-grade assets for teams that ship.
            </h1>

            <p className="max-w-lg text-pretty text-[15px] leading-7 text-zinc-600 dark:text-zinc-400 sm:text-base">
              UI kits, Next.js starters, icon libraries, and typefaces from
              independent creators—every file reviewed before it reaches your
              workflow.
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/explore"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#09090B] px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA] dark:bg-[#F4F4F5] dark:text-[#09090B] dark:hover:bg-white dark:focus-visible:ring-[#6366F1] dark:focus-visible:ring-offset-[#0A0A0C]"
              >
                Explore the marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border/60 bg-white px-5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA] dark:bg-[#121215] dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-white dark:focus-visible:ring-[#6366F1] dark:focus-visible:ring-offset-[#0A0A0C]"
              >
                Sell on PixelMart
              </Link>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
                  Admin-vetted catalog
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-border/60 sm:block"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                  Instant licensed access
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-border/60 sm:block"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                  90% creator split
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/60 pt-3.5 text-xs">
                <span className="font-medium text-zinc-400 dark:text-zinc-500">
                  Categories
                </span>
                {CATEGORIES.map((category, index) => (
                  <React.Fragment key={category}>
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700"
                      />
                    )}
                    <Link
                      href={`/explore?category=${encodeURIComponent(category)}`}
                      className="text-zinc-600 transition-colors hover:text-[#4F46E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/50 dark:text-zinc-400 dark:hover:text-indigo-400"
                    >
                      {category}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Staggered Asset Previews */}
          <div
            aria-hidden="true"
            className="relative mx-auto h-[23rem] w-full max-w-[31rem] min-w-0 sm:h-[26rem] lg:h-[27.5rem] lg:max-w-none"
          >
            <div className="absolute inset-x-3 inset-y-1 rounded-2xl border border-border/60 bg-zinc-50/70 dark:bg-zinc-900/30" />

            {/* UI Kit preview */}
            <div className="absolute left-0 top-2 z-10 w-[70%] max-w-[20rem] -rotate-2 overflow-hidden rounded-xl border border-border/60 bg-white shadow-[0_12px_32px_rgba(9,9,11,0.07)] dark:bg-[#121215] dark:shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:left-2 sm:top-3">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2 w-2 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <span className="h-2 w-2 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  Figma · UI Kit
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Nova Dashboard Kit
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                      240 components · Auto layout
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    $49
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2 rounded-lg border border-border/60 bg-zinc-50/80 p-2 dark:bg-zinc-900/60">
                  <div className="space-y-1.5 rounded-md border border-border/60 bg-white p-1.5 dark:bg-[#121215]">
                    <div className="h-1.5 w-8 rounded-full bg-zinc-900/80 dark:bg-zinc-100/80" />
                    <div className="h-1 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-1 w-3/4 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-1 w-5/6 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="rounded-md border border-border/60 bg-white p-1.5 dark:bg-[#121215]">
                        <div className="h-1 w-6 rounded-full bg-[#4F46E5]/80" />
                        <div className="mt-1 h-2 w-9 rounded bg-zinc-900 dark:bg-zinc-100" />
                      </div>
                      <div className="rounded-md border border-border/60 bg-white p-1.5 dark:bg-[#121215]">
                        <div className="h-1 w-7 rounded-full bg-emerald-500/80" />
                        <div className="mt-1 h-2 w-7 rounded bg-zinc-900 dark:bg-zinc-100" />
                      </div>
                    </div>
                    <div className="flex h-8 items-end gap-1 rounded-md border border-border/60 bg-white px-1.5 py-1.5 dark:bg-[#121215]">
                      <span className="h-2 w-full rounded-sm bg-zinc-200 dark:bg-zinc-800" />
                      <span className="h-4 w-full rounded-sm bg-[#4F46E5]/70" />
                      <span className="h-3 w-full rounded-sm bg-zinc-300 dark:bg-zinc-700" />
                      <span className="h-5 w-full rounded-sm bg-zinc-900/80 dark:bg-zinc-200/80" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Code template preview */}
            <div className="absolute right-0 top-24 z-20 w-[64%] max-w-[18.5rem] rotate-2 overflow-hidden rounded-xl border border-border/60 bg-white shadow-[0_14px_34px_rgba(9,9,11,0.09)] dark:bg-[#121215] dark:shadow-[0_18px_42px_rgba(0,0,0,0.4)] sm:right-1 sm:top-28 lg:top-32">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  Next.js · Starter
                </span>
                <span className="rounded border border-border/60 px-1.5 py-0.5 text-[9px] font-medium text-zinc-500 dark:text-zinc-400">
                  TS
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Atlas Commerce Starter
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                      App Router · Stripe-ready
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    $79
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 rounded-lg border border-zinc-800/80 bg-[#09090B] p-2.5 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-zinc-600">01</span>
                    <span className="h-1.5 w-9 rounded-full bg-indigo-400/80" />
                    <span className="h-1.5 w-12 rounded-full bg-zinc-600" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-zinc-600">02</span>
                    <span className="ml-3 h-1.5 w-7 rounded-full bg-emerald-400/70" />
                    <span className="h-1.5 w-14 rounded-full bg-zinc-700" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-zinc-600">03</span>
                    <span className="ml-3 h-1.5 w-16 rounded-full bg-zinc-600" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-zinc-600">04</span>
                    <span className="h-1.5 w-8 rounded-full bg-indigo-400/70" />
                    <span className="h-1.5 w-10 rounded-full bg-zinc-700" />
                  </div>
                </div>
              </div>
            </div>

            {/* Icon pack preview */}
            <div className="absolute bottom-3 left-[8%] z-30 w-[58%] max-w-[16rem] rotate-1 overflow-hidden rounded-xl border border-border/60 bg-white shadow-[0_16px_36px_rgba(9,9,11,0.1)] dark:bg-[#121215] dark:shadow-[0_20px_44px_rgba(0,0,0,0.42)] sm:bottom-4 sm:left-[10%]">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  SVG · Icon Pack
                </span>
                <span className="text-[9px] font-medium text-zinc-400">
                  1,200
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Lumen Icon Library
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                      24px grid · Stroke & fill
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    $24
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-2.5 rounded-sm border border-zinc-500 dark:border-zinc-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-2.5 rounded-full border border-zinc-500 dark:border-zinc-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-0.5 w-3 rounded-full bg-zinc-500 dark:bg-zinc-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-2.5 rotate-45 border border-zinc-500 dark:border-zinc-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-2.5 rounded-tl-sm rounded-br-sm bg-zinc-500 dark:bg-zinc-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-0.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2 w-2 rounded-full border-2 border-zinc-400 dark:border-zinc-500" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-zinc-50 dark:bg-zinc-900/60">
                    <span className="h-2.5 w-2.5 rounded-sm bg-zinc-900/80 dark:bg-zinc-200/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curated Selection</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Featured Assets
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            No featured products loaded yet. Start the API server and run{" "}
            <code className="font-mono text-zinc-800 dark:text-zinc-200">npm run seed</code>.
          </div>
        )}
      </section>

      {/* Trending Section */}
      <section className="border-t border-zinc-200 py-12 dark:border-zinc-800">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Most Downloaded</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Trending Now
            </h2>
          </div>
          <Link
            href="/explore?sort=popular"
            className="inline-flex items-center gap-1 text-sm font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            See popular
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : trending.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trending.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            Trending products will appear once approved items are seeded.
          </div>
        )}
      </section>

      {/* AI Recommendations */}
      <section className="pt-12">
        <AiRecommendationsSection />
      </section>

      {/* Become a Seller CTA */}
      <section className="mt-12 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950 sm:p-8 lg:p-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Store className="h-3 w-3" />
              <span>For Creators & Studios</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl">
              Sell your digital craft on PixelMart.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Publish UI kits, Next.js starters, icons, fonts, and 3D packs to a
              focused audience of builders. Keep 90% of every sale with instant
              licensed delivery and admin-reviewed quality trust.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Link
              href="/dashboard/become-seller"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA]"
            >
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/sellers"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Explore Creators
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}