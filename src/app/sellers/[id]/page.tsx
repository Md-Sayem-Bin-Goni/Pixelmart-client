"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Package,
  ShoppingCart,
  ExternalLink,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useCart } from "@/context/CartContext";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { WishlistButton } from "@/components/products/WishlistButton";

interface SellerProfileMeta {
  _id?: string;
  name?: string;
  storeName?: string;
  bio?: string;
  avatar?: string;
}

function SellerStorefrontContent() {
  const params = useParams<{ id: string }>();
  const sellerKey = decodeURIComponent(params?.id || "");
  const { addItem } = useCart();

  const [seller, setSeller] = useState<SellerProfileMeta | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStorefront = async () => {
    if (!sellerKey) return;
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<
        Product[] | { products?: Product[]; items?: Product[] }
      >("/api/products?limit=100");

      const all = Array.isArray(res.data)
        ? res.data
        : res.data?.products || res.data?.items || [];

      const needle = sellerKey.toLowerCase();
      const matched = all.filter((p) => {
        const record = p as Product & { sellerId?: string };
        const byId = (record.sellerId || "").toLowerCase() === needle;
        const byName = (p.sellerName || "").toLowerCase() === needle;
        const bySlugified =
          (p.sellerName || "").toLowerCase().replace(/\s+/g, "-") === needle;
        return byId || byName || bySlugified;
      });

      setProducts(matched);

      if (matched.length > 0) {
        setSeller({
          name: matched[0].sellerName,
          storeName: matched[0].sellerName,
        });
      } else {
        setSeller({
          name: sellerKey.replace(/-/g, " "),
          storeName: sellerKey.replace(/-/g, " "),
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load creator storefront."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadStorefront();
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerKey]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).slice(0, 6),
    [products]
  );

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadStorefront()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Creator Header */}
      <Card className="mb-8 p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-[#4F46E5] dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
              <Store className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {seller?.storeName || seller?.name || "Creator Store"}
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Verified PixelMart digital asset creator storefront
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-lg font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {products.length}
              </p>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Assets
              </p>
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {categories.map((cat) => (
              <Badge key={cat} variant="default">
                {cat}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <Package className="h-6 w-6" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No published assets found for this creator
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Explore all approved digital assets in the marketplace.
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338CA]"
          >
            Browse Explore
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const effectivePrice = product.discountPrice ?? product.price;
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
                      className="h-44 w-full border-b border-zinc-200 object-cover dark:border-zinc-800"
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
                      {product.fileType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => addItem(product, 1)}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </Button>
                  <WishlistButton
                    productId={product._id}
                    slug={product.slug}
                    variant="icon"
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function SellerStorefrontPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 py-10" />
      }
    >
      <SellerStorefrontContent />
    </Suspense>
  );
}