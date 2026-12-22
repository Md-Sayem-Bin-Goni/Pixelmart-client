"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  Trash2,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { getItemKey, useCart } from "@/context/CartContext";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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
  } catch {
    // ignore storage quota errors
  }
}

export default function DashboardWishlistPage() {
  const { addItem, items } = useCart();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWishlist = async () => {
    setLoading(true);
    setError(null);
    const ids = readWishlistIds();
    setSavedIds(ids);

    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch<
        Product[] | { products?: Product[]; items?: Product[] }
      >("/api/products?limit=100");

      const all = Array.isArray(res.data)
        ? res.data
        : res.data?.products || res.data?.items || [];

      const idSet = new Set(ids);
      const matched = all.filter(
        (p) => idSet.has(p._id) || (p.slug ? idSet.has(p.slug) : false)
      );
      setProducts(matched);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load saved assets."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadWishlist();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleRemove = (idOrSlug: string) => {
    const nextIds = savedIds.filter((id) => id !== idOrSlug);
    writeWishlistIds(nextIds);
    setSavedIds(nextIds);
    setProducts((prev) =>
      prev.filter((p) => p._id !== idOrSlug && p.slug !== idOrSlug)
    );
  };

  const handleAddToCart = (product: Product) => {
    addItem(product, 1);
  };

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Saved Assets"
      subtitle="Keep UI kits, starter templates, and licenses bookmarked for later."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {savedIds.length} saved {savedIds.length === 1 ? "asset" : "assets"}
        </p>

        <div className="flex items-center gap-2">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Browse Explore
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadWishlist()}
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
        <Card className="mb-5 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Heart className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Your wishlist is empty
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Explore digital products and save items here for quick checkout.
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338CA]"
          >
            Explore Marketplace
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const effectivePrice = product.discountPrice ?? product.price;
            const isInCart = items.some(
              (item) => getItemKey(item) === getItemKey(product)
            );
            return (
              <Card
                key={product._id}
                className="flex flex-col justify-between overflow-hidden dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <Link href={`/products/${product.slug || product._id}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="h-40 w-full border-b border-zinc-200 object-cover dark:border-zinc-800"
                    />
                  </Link>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{product.category}</Badge>
                      <span className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                        ${Number(effectivePrice).toFixed(2)}
                      </span>
                    </div>
                    <Link
                      href={`/products/${product.slug || product._id}`}
                      className="mt-2 block text-sm font-semibold text-zinc-950 hover:underline dark:text-zinc-50"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      By {product.sellerName} · {product.fileType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
                  <Button
                    size="sm"
                    variant={isInCart ? "outline" : "primary"}
                    className="flex-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    {isInCart ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <ShoppingCart className="h-3.5 w-3.5" />
                    )}
                    {isInCart ? "In Cart" : "Add to Cart"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleRemove(product.slug || product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-zinc-800 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}