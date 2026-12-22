"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Store,
  Search,
  RefreshCw,
  ArrowRight,
  Package,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface CreatorSummary {
  key: string;
  name: string;
  assetCount: number;
  categories: string[];
  startingPrice: number;
  sampleThumbnails: string[];
}

export default function SellersDirectoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadCreators = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<
        Product[] | { products?: Product[]; items?: Product[] }
      >("/api/products?limit=100");

      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.products || res.data?.items || [];

      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load marketplace creators."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadCreators();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const creators = useMemo<CreatorSummary[]>(() => {
    const map = new Map<string, CreatorSummary>();

    for (const p of products) {
      const name = (p.sellerName || "PixelMart Creator").trim();
      const record = p as Product & { sellerId?: string };
      const key = (record.sellerId || name.toLowerCase().replace(/\s+/g, "-")).trim();
      const effectivePrice = Number(p.discountPrice ?? p.price ?? 0);

      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          key,
          name,
          assetCount: 1,
          categories: p.category ? [p.category] : [],
          startingPrice: effectivePrice,
          sampleThumbnails: p.thumbnailUrl ? [p.thumbnailUrl] : [],
        });
      } else {
        existing.assetCount += 1;
        if (p.category && !existing.categories.includes(p.category)) {
          existing.categories.push(p.category);
        }
        if (effectivePrice > 0 && effectivePrice < existing.startingPrice) {
          existing.startingPrice = effectivePrice;
        }
        if (
          p.thumbnailUrl &&
          existing.sampleThumbnails.length < 3 &&
          !existing.sampleThumbnails.includes(p.thumbnailUrl)
        ) {
          existing.sampleThumbnails.push(p.thumbnailUrl);
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.assetCount - a.assetCount);
  }, [products]);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.categories.some((cat) => cat.toLowerCase().includes(q))
    );
  }, [creators, searchQuery]);

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Creators &amp; Studios
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Browse verified PixelMart sellers and explore their digital asset
            catalogs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creator or category..."
              className="w-52 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadCreators()}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredCreators.length === 0 ? (
        <Card className="p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <Package className="h-6 w-6" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No matching creators found
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Try clearing your search term to see all studios.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCreators.map((creator) => (
            <Card
              key={creator.key}
              className="flex flex-col justify-between overflow-hidden p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-[#4F46E5] dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {creator.name}
                      </h2>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {creator.assetCount}{" "}
                        {creator.assetCount === 1 ? "asset" : "assets"} · From $
                        {creator.startingPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {creator.sampleThumbnails.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {creator.sampleThumbnails.map((thumb, idx) => (
                      // eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL
                      <img
                        key={`${creator.key}-${idx}`}
                        src={thumb}
                        alt={`${creator.name} preview ${idx + 1}`}
                        className="h-16 w-full rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                      />
                    ))}
                  </div>
                )}

                {creator.categories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {creator.categories.slice(0, 3).map((cat) => (
                      <Badge key={cat} variant="default">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href={`/sellers/${encodeURIComponent(creator.key)}`}
                className="mt-5 inline-flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                Visit Storefront
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}