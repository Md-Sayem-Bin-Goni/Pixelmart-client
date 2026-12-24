"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  ShieldCheck,
  Store,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { LogoMark } from "@/components/layout/LogoMark";
import { ProductCard } from "@/components/products/ProductCard";
import { AiRecommendationsSection } from "@/components/products/AiRecommendationsSection";

const CATEGORIES = [
  { name: "UI Kits", description: "Figma systems" },
  { name: "Code Templates", description: "Next.js & React" },
  { name: "Icon Packs", description: "SVG libraries" },
  { name: "Fonts", description: "Display & text" },
  { name: "3D Assets", description: "Renders & scenes" },
];

const STEPS = [
  {
    number: "01",
    title: "Browse curated assets",
    description:
      "Filter by category, format, or use case to find files that fit your stack.",
  },
  {
    number: "02",
    title: "Review the details",
    description:
      "Check creator notes, licensing, and verified buyer feedback before you buy.",
  },
  {
    number: "03",
    title: "Download instantly",
    description:
      "Complete checkout and get immediate access to every licensed file.",
  },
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
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      {/* Editorial Split Hero */}
      <section className="overflow-x-clip border-b border-border/60 pb-10 sm:pb-12 lg:pb-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          {/* Copy + CTAs */}
          <div className="min-w-0 space-y-5 sm:space-y-6">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-border/60 bg-card text-foreground">
                <LogoMark className="h-3 w-3" />
              </span>
              <span>Curated digital marketplace</span>
            </div>

            <h1 className="max-w-xl text-balance font-display text-[2.35rem] font-bold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.4rem]">
              Studio-grade assets for teams that ship.
            </h1>

            <p className="max-w-lg text-pretty text-[15px] leading-7 text-muted-foreground sm:text-base">
              UI kits, Next.js starters, icon libraries, and typefaces from
              independent creators—every file reviewed before it reaches your
              workflow.
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/explore"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Explore the marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border/60 bg-card px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Sell on PixelMart
              </Link>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-foreground" />
                  Admin-vetted catalog
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-border/60 sm:block"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Instant licensed access
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-border/60 sm:block"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5" />
                  90% creator split
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/60 pt-3.5 text-xs">
                <span className="font-medium text-muted-foreground">
                  Categories
                </span>
                {CATEGORIES.map((category, index) => (
                  <React.Fragment key={category.name}>
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-border"
                      />
                    )}
                    <Link
                      href={`/explore?category=${encodeURIComponent(category.name)}`}
                      className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                    >
                      {category.name}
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
            <div className="absolute inset-x-3 inset-y-1 rounded-2xl border border-border/60 bg-muted/30" />

            {/* UI Kit preview */}
            <div className="absolute left-0 top-2 z-10 w-[70%] max-w-[20rem] -rotate-2 overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_8px_24px_rgba(9,9,11,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.32)] sm:left-2 sm:top-3">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-border" />
                  <span className="h-2 w-2 rounded-full bg-muted" />
                  <span className="h-2 w-2 rounded-full bg-muted" />
                </div>
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Figma · UI Kit
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      Nova Dashboard Kit
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      240 components · Auto layout
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                    $49
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2 rounded-lg border border-border/60 bg-muted/30 p-2">
                  <div className="space-y-1.5 rounded-md border border-border/60 bg-background p-1.5">
                    <div className="h-1.5 w-8 rounded-full bg-foreground/80" />
                    <div className="h-1 w-full rounded-full bg-border" />
                    <div className="h-1 w-3/4 rounded-full bg-border" />
                    <div className="h-1 w-5/6 rounded-full bg-border" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="rounded-md border border-border/60 bg-background p-1.5">
                        <div className="h-1 w-6 rounded-full bg-[#4F46E5]/80" />
                        <div className="mt-1 h-2 w-9 rounded bg-foreground" />
                      </div>
                      <div className="rounded-md border border-border/60 bg-background p-1.5">
                        <div className="h-1 w-7 rounded-full bg-emerald-500/80" />
                        <div className="mt-1 h-2 w-7 rounded bg-foreground" />
                      </div>
                    </div>
                    <div className="flex h-8 items-end gap-1 rounded-md border border-border/60 bg-background px-1.5 py-1.5">
                      <span className="h-2 w-full rounded-sm bg-border" />
                      <span className="h-4 w-full rounded-sm bg-[#4F46E5]/70" />
                      <span className="h-3 w-full rounded-sm bg-muted-foreground/40" />
                      <span className="h-5 w-full rounded-sm bg-foreground/80" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Code template preview */}
            <div className="absolute right-0 top-24 z-20 w-[64%] max-w-[18.5rem] rotate-2 overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_10px_28px_rgba(9,9,11,0.07)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.36)] sm:right-1 sm:top-28 lg:top-32">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Next.js · Starter
                </span>
                <span className="rounded border border-border/60 px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                  TS
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      Atlas Commerce Starter
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      App Router · Stripe-ready
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                    $79
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 rounded-lg border border-border/60 bg-[#09090B] p-2.5 font-mono">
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
            <div className="absolute bottom-3 left-[8%] z-30 w-[58%] max-w-[16rem] rotate-1 overflow-hidden rounded-xl border border-border/60 bg-card shadow-[0_12px_30px_rgba(9,9,11,0.08)] dark:shadow-[0_16px_38px_rgba(0,0,0,0.4)] sm:bottom-4 sm:left-[10%]">
              <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  SVG · Icon Pack
                </span>
                <span className="text-[9px] font-medium text-muted-foreground">
                  1,200
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      Lumen Icon Library
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      24px grid · Stroke & fill
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                    $24
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-2.5 rounded-sm border border-muted-foreground" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-2.5 rounded-full border border-muted-foreground" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-0.5 w-3 rounded-full bg-muted-foreground" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-2.5 rotate-45 border border-muted-foreground" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-2.5 rounded-tl-sm rounded-br-sm bg-muted-foreground" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-0.5 rounded-full bg-[#4F46E5]" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2 w-2 rounded-full border-2 border-muted-foreground/70" />
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-border/60 bg-muted/30">
                    <span className="h-2.5 w-2.5 rounded-sm bg-foreground/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Strip */}
      <section
        aria-labelledby="categories-heading"
        className="border-b border-border/60 py-10 sm:py-12"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Browse by category
            </p>
            <h2
              id="categories-heading"
              className="mt-1.5 font-display text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl"
            >
              Find your next building block.
            </h2>
          </div>
          <Link
            href="/explore"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            All assets
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {CATEGORIES.map((category, index) => (
            <Link
              key={category.name}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
              className="group flex min-h-[5.75rem] flex-col justify-between rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background last:col-span-2 sm:last:col-span-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                  0{index + 1}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-[-0.01em] text-foreground">
                  {category.name}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Section */}
      <section
        aria-labelledby="featured-heading"
        className="py-12 sm:py-16"
      >
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Curated selection
            </p>
            <h2
              id="featured-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
            >
              Featured assets
            </h2>
          </div>
          <Link
            href="/explore"
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-border/60 bg-card"
              >
                <div className="aspect-[16/10] animate-pulse bg-muted" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="mt-4 h-8 w-full animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/60 bg-muted/30 p-8 text-center text-sm text-muted-foreground">
            No featured products loaded yet. Start the API server and run{" "}
            <code className="font-mono text-foreground">npm run seed</code>.
          </div>
        )}
      </section>

      {/* How It Works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-y border-border/60 py-12 sm:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              How it works
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-2 max-w-md font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
            >
              A shorter path from browsing to building.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every listing is reviewed for quality, licensing, and file
              completeness before it goes live.
            </p>
          </div>

          <ol className="grid gap-6 sm:grid-cols-3 sm:gap-0">
            {STEPS.map((step, index) => (
              <li
                key={step.number}
                className={`border-t border-border/60 pt-4 sm:border-t-0 sm:pt-0 ${
                  index > 0
                    ? "sm:border-l sm:border-border/60 sm:pl-6"
                    : ""
                } ${index < STEPS.length - 1 ? "sm:pr-6" : ""}`}
              >
                <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
                  {step.number}
                </span>
                <h3 className="mt-2 text-sm font-semibold tracking-[-0.01em] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trending Section */}
      <section
        aria-labelledby="trending-heading"
        className="py-12 sm:py-16"
      >
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Most downloaded
            </p>
            <h2
              id="trending-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
            >
              Trending now
            </h2>
          </div>
          <Link
            href="/explore?sort=popular"
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            See popular
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-border/60 bg-card"
              >
                <div className="aspect-[16/10] animate-pulse bg-muted" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="mt-4 h-8 w-full animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : trending.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trending.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/60 bg-muted/30 p-8 text-center text-sm text-muted-foreground">
            Trending products will appear once approved items are seeded.
          </div>
        )}
      </section>

      {/* AI Asset Finder */}
      <section className="pb-12 sm:pb-16">
        <AiRecommendationsSection />
      </section>

      {/* Become a Seller CTA */}
      <section
        aria-labelledby="seller-cta-heading"
        className="rounded-2xl bg-foreground px-6 py-8 text-background sm:px-8 sm:py-10 lg:px-10"
      >
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-background/60">
              For creators &amp; studios
            </p>
            <h2
              id="seller-cta-heading"
              className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl lg:text-4xl"
            >
              Sell your digital craft on PixelMart.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-background/70">
              Publish UI kits, Next.js starters, icons, fonts, and 3D packs to a
              focused audience of builders. Keep 90% of every sale with instant
              licensed delivery and admin-reviewed quality trust.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Link
              href="/dashboard/become-seller"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-background/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60 focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
            >
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/sellers"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-background/20 px-5 text-sm font-medium text-background transition-colors hover:bg-background/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60 focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
            >
              Explore Creators
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
