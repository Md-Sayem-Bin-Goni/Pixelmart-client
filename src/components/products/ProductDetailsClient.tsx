"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  ShoppingBag,
  Zap,
  Star,
  Download,
  FileCode2,
  Tag,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { initializeSslcommerzPayment } from "@/lib/order-payment";
import { useAuth } from "@/context/AuthContext";
import { getItemKey, useCart } from "@/context/CartContext";
import { Product } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { WishlistButton } from "@/components/products/WishlistButton";

export function ProductDetailsClient({
  slug,
  initialProduct,
}: {
  slug: string;
  initialProduct?: Product;
}) {
  const router = useRouter();
  const { user, isBlocked } = useAuth();

  const { addItem, items } = useCart();

  const isNonBuyerRole = Boolean(
    user && (user.role === "seller" || user.role === "admin")
  );
  const purchaseDisabled = isBlocked || isNonBuyerRole;

  const [product, setProduct] = useState<Product | null>(
    initialProduct ?? null
  );
  const [activeImage, setActiveImage] = useState<string>(
    initialProduct?.thumbnailUrl ?? ""
  );
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [buyNowError, setBuyNowError] = useState<string | null>(null);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [product.thumbnailUrl, ...(product.previewImages || [])].filter(
      Boolean
    );
    return Array.from(new Set(list));
  }, [product]);

  useEffect(() => {
    if (!slug) return;
    if (initialProduct) {
      const id = window.setTimeout(() => {
        setProduct(initialProduct);
        setActiveImage(initialProduct.thumbnailUrl);
        setLoading(false);
        setError(null);
      }, 0);
      return () => window.clearTimeout(id);
    }
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<Product>(`/api/products/${slug}`);
        if (!active) return;

        const prod = res.data;
        if (!prod) {
          setError("Product not found.");
          setProduct(null);
          return;
        }

        setProduct(prod);
        setActiveImage(prod.thumbnailUrl);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load product details."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDetails();
    return () => {
      active = false;
    };
  }, [slug, initialProduct]);

  const hasDiscount =
    product &&
    product.discountPrice !== undefined &&
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price;

  const finalPrice = product
    ? hasDiscount
      ? product.discountPrice!
      : product.price
    : 0;

  const isInCart = product
    ? items.some((item) => getItemKey(item) === getItemKey(product))
    : false;

  const handleAddToCart = () => {
    if (!product || purchaseDisabled) return;
    addItem(product, 1);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    setBuyNowError(null);

    if (isBlocked) {
      setBuyNowError(
        "Your account is suspended. Purchasing and checkout are currently disabled."
      );
      return;
    }

    if (isNonBuyerRole) {
      setBuyNowError(
        "Only buyer accounts can purchase digital assets. Switch to a buyer account to place an order."
      );
      return;
    }

    if (!user) {
      const targetPath = `/products/${product.slug || product._id}`;
      router.push(`/login?redirect=${encodeURIComponent(targetPath)}`);
      return;
    }

    setIsRedirecting(true);
    try {
      const { gatewayPageURL } = await initializeSslcommerzPayment({
        productId: product._id,
        quantity: 1,
        currency: "BDT",
      });
      window.location.href = gatewayPageURL;
    } catch (err) {
      setBuyNowError(
        err instanceof Error
          ? err.message
          : "Could not start SSLCommerz checkout. Please try again."
      );
      setIsRedirecting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card className="p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <h1 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Asset Unavailable
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {error || "This digital product could not be found."}
          </p>
          <div className="mt-6">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Explore
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Gallery & Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
            {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external gallery URL */}
            <img
              src={activeImage || product.thumbnailUrl}
              alt={product.name}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-2.5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`h-16 w-24 overflow-hidden rounded-lg border transition-all ${
                    activeImage === imgUrl
                      ? "border-[#4F46E5] ring-2 ring-[#4F46E5]/25"
                      : "border-zinc-200 opacity-75 hover:opacity-100 dark:border-zinc-800"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external gallery URL */}
                  <img
                    src={imgUrl}
                    alt={`${product.name} preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <Card className="p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              Overview & Deliverables
            </h2>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-zinc-600 [overflow-wrap:anywhere] dark:text-zinc-400">
              {product.description || product.shortDescription}
            </p>

            {product.tags && product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <Tag className="h-3.5 w-3.5 text-zinc-400" />
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="max-w-full break-words rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Purchase Box & Specs */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{product.category}</Badge>
              <Badge variant="default">{product.fileType}</Badge>
              {product.version && (
                <Badge variant="default">v{product.version}</Badge>
              )}
            </div>

            <h1 className="mt-3 break-words text-xl font-bold tracking-tight text-zinc-950 [overflow-wrap:anywhere] dark:text-zinc-50 sm:text-2xl">
              {product.name}
            </h1>
            <p className="mt-2 break-words text-sm text-zinc-600 dark:text-zinc-400">
              {product.shortDescription}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-zinc-100">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.averageRating > 0
                  ? product.averageRating.toFixed(1)
                  : "New"}
                <span className="font-normal text-zinc-500">
                  ({product.reviewCount || 0} reviews)
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" />
                {product.salesCount || 0} sales
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-2.5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <span className="text-3xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                ${finalPrice}
              </span>
              {hasDiscount && (
                <span className="text-base tabular-nums text-zinc-400 line-through">
                  ${product.price}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              {isBlocked && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Your account has been suspended. You can continue browsing
                    public listings, but purchasing and checkout are disabled.
                  </span>
                </div>
              )}
              {!isBlocked && isNonBuyerRole && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                >
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Signed in as{" "}
                    <span className="font-semibold uppercase">
                      {user?.role}
                    </span>
                    . Only buyer accounts can purchase digital assets.
                  </span>
                </div>
              )}
              {buyNowError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{buyNowError}</span>
                </div>
              )}
              <Button
                onClick={handleBuyNow}
                isLoading={isRedirecting}
                disabled={isRedirecting || purchaseDisabled}
                className="w-full"
              >
                {isRedirecting ? (
                  "Redirecting to SSLCommerz..."
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Buy Now — Instant License
                  </>
                )}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                Secured by SSLCommerz checkout
              </p>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  onClick={handleAddToCart}
                  disabled={purchaseDisabled}
                  className="flex-1"
                >
                  {isInCart ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" />
                  )}
                  {isInCart ? "In Cart" : "Add to Cart"}
                </Button>
                <WishlistButton productId={product._id} slug={product.slug} />
              </div>
            </div>

            <dl className="mt-6 space-y-2.5 border-t border-zinc-200 pt-5 text-xs dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                  <FileCode2 className="h-3.5 w-3.5" />
                  File Format
                </dt>
                <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {product.fileType}
                </dd>
              </div>
              {product.fileSize && (
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    Package Size
                  </dt>
                  <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {product.fileSize}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-zinc-500 dark:text-zinc-400">Delivery</dt>
                <dd className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Post-checkout download
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
