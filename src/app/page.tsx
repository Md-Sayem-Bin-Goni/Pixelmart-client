"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, TrendingUp, ShieldCheck, Store } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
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
  const [query, setQuery] = useState("");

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim()
      ? `/explore?search=${encodeURIComponent(query.trim())}`
      : "/explore";
    window.location.href = target;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Asymmetric Editorial Hero */}
      <section className="grid items-center gap-8 border-b border-zinc-200 pb-12 dark:border-zinc-800 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Admin-vetted digital assets & instant licensed downloads</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">
            Build faster with craft-grade digital tools.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Figma systems, Next.js starters, vector icon libraries, and typefaces from
            independent creators—reviewed before they ever hit the shelf.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="flex max-w-lg items-center gap-2 rounded-xl border border-zinc-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <Search className="ml-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search UI kits, templates, icons..."
              className="w-full bg-transparent px-2 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
            >
              Explore
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/explore?category=${encodeURIComponent(category)}`}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Bento Preview */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="col-span-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-indigo-400">
                Revenue Split
              </span>
              <span>Transparent</span>
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              90% Seller / 10% Fee
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Server-verified totals and instant post-payment file access.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Formats
            </p>
            <p className="mt-1.5 text-lg font-bold text-zinc-950 dark:text-zinc-50">
              FIG · ZIP · SVG
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Reviews
            </p>
            <p className="mt-1.5 text-lg font-bold text-emerald-600 dark:text-emerald-400">
              Verified Buyers
            </p>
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