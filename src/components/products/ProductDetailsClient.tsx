"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  ChevronRight,
  Download,
  FileCode2,
  Loader2,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Zap,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { initializeSslcommerzPayment } from "@/lib/order-payment";
import { useAuth } from "@/context/AuthContext";
import { getItemKey, useCart } from "@/context/CartContext";
import { Product } from "@/types";
import { WishlistButton } from "@/components/products/WishlistButton";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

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
  const [quantity, setQuantity] = useState(1);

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
    addItem(product, quantity);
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
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-6 h-4 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-12">
          <div className="space-y-4">
            <div className="aspect-[16/10] w-full animate-pulse rounded-xl border border-border/60 bg-muted" />
            <div className="h-28 animate-pulse rounded-xl bg-muted/60" />
          </div>
          <div className="h-[28rem] animate-pulse rounded-xl border border-border/60 bg-muted/60" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-xl border border-border/60 bg-card p-8">
          <h1 className="font-display text-xl font-bold tracking-[-0.025em] text-foreground">
            Asset unavailable
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "This digital product could not be found."}
          </p>
          <div className="mt-6">
            <Link
              href="/explore"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Explore
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sellerName = product.sellerName || "PixelMart Creator";
  const sellerInitials = getInitials(sellerName);
  const updatedDate = product.updatedAt
    ? new Date(product.updatedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const alertDangerClass =
    "flex items-start gap-2 rounded-lg border border-rose-200/70 bg-rose-50/70 p-3 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300";
  const alertWarningClass =
    "flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/70 p-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground sm:mb-8"
      >
        <Link
          href="/"
          className="shrink-0 transition-colors hover:text-foreground"
        >
          Home
        </Link>
        <ChevronRight
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50"
        />
        <Link
          href="/explore"
          className="shrink-0 transition-colors hover:text-foreground"
        >
          Explore
        </Link>
        <ChevronRight
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50"
        />
        <span className="truncate font-medium text-foreground">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-12">
        {/* Left: Gallery, Overview, Specifications */}
        <div className="min-w-0 space-y-10">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-border/60 bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external gallery URL */}
              <img
                src={activeImage || product.thumbnailUrl}
                alt={product.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            {galleryImages.length > 1 && (
              <div
                role="group"
                aria-label="Product previews"
                className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
              >
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`Show preview ${idx + 1} of ${galleryImages.length}`}
                    aria-pressed={activeImage === imgUrl}
                    className={`overflow-hidden rounded-lg border bg-muted transition-[border-color,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                      activeImage === imgUrl
                        ? "border-foreground opacity-100"
                        : "border-border/60 opacity-70 hover:border-foreground/30 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external gallery URL */}
                    <img
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      className="aspect-[16/10] h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <section
            aria-labelledby="overview-heading"
            className="border-t border-border/60 pt-8"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Overview
            </p>
            <h2
              id="overview-heading"
              className="mt-1.5 font-display text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl"
            >
              About this asset
            </h2>
            <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-7 text-muted-foreground [overflow-wrap:anywhere]">
              {product.description ||
                product.shortDescription ||
                product.fullDescription}
            </p>

            {product.tags && product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/60 pt-5">
                <Tag
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-muted-foreground"
                />
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="max-w-full break-words text-xs font-medium text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Specifications */}
          <section
            aria-labelledby="specs-heading"
            className="border-t border-border/60 pt-8"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Details
            </p>
            <h2
              id="specs-heading"
              className="mt-1.5 font-display text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl"
            >
              Specifications
            </h2>

            <dl className="mt-5 divide-y divide-border/60 border-y border-border/60 text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="text-right font-medium text-foreground">
                  {product.category}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <FileCode2
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  />
                  File format
                </dt>
                <dd className="text-right font-medium text-foreground">
                  {product.fileType}
                </dd>
              </div>
              {product.fileSize && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Package size</dt>
                  <dd className="text-right font-medium text-foreground">
                    {product.fileSize}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">License</dt>
                <dd className="text-right font-medium text-foreground">
                  Single commercial license
                </dd>
              </div>
              {product.version && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Version</dt>
                  <dd className="text-right font-medium tabular-nums text-foreground">
                    v{product.version}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Creator</dt>
                <dd className="text-right font-medium text-foreground">
                  {sellerName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-right font-medium text-foreground">
                  Instant post-checkout download
                </dd>
              </div>
              {updatedDate && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="text-right font-medium tabular-nums text-foreground">
                    {updatedDate}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {/* Right: Sticky Purchase Panel */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border/60 bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
              <span className="truncate font-semibold uppercase tracking-[0.12em]">
                {product.category}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                <Star
                  aria-hidden="true"
                  className="h-3.5 w-3.5 fill-current text-muted-foreground"
                />
                {product.averageRating > 0
                  ? product.averageRating.toFixed(1)
                  : "New"}
                <span className="text-muted-foreground/70">
                  ({product.reviewCount || 0})
                </span>
              </span>
            </div>

            <h1 className="mt-3 break-words font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-foreground [overflow-wrap:anywhere] sm:text-[1.75rem]">
              {product.name}
            </h1>
            <p className="mt-2.5 break-words text-sm leading-relaxed text-muted-foreground">
              {product.shortDescription}
            </p>

            <div className="mt-5 flex items-end justify-between gap-4 border-t border-border/60 pt-5">
              <div className="flex min-w-0 items-baseline gap-2.5">
                <span className="text-3xl font-bold tracking-[-0.03em] tabular-nums text-foreground">
                  ${finalPrice}
                </span>
                {hasDiscount && (
                  <span className="text-sm tabular-nums text-muted-foreground line-through">
                    ${product.price}
                  </span>
                )}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground">
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                {product.salesCount || 0} sales
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              {isBlocked && (
                <div role="alert" className={alertDangerClass}>
                  <Ban
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  />
                  <span>
                    Your account has been suspended. You can continue browsing
                    public listings, but purchasing and checkout are disabled.
                  </span>
                </div>
              )}
              {!isBlocked && isNonBuyerRole && (
                <div role="status" className={alertWarningClass}>
                  <ShieldAlert
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  />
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
                <div role="alert" className={alertDangerClass}>
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  />
                  <span>{buyNowError}</span>
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="flex items-stretch gap-2">
                <div className="inline-flex h-11 shrink-0 items-center rounded-lg border border-border/60 bg-background">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={purchaseDisabled || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-7 text-center text-sm font-medium tabular-nums text-foreground"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    disabled={purchaseDisabled || quantity >= 20}
                    aria-label="Increase quantity"
                    className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={purchaseDisabled}
                  className="inline-flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isInCart ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <ShoppingBag className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {isInCart ? "Added to cart" : "Add to Cart"}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isRedirecting || purchaseDisabled}
                  className="inline-flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border/60 bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isRedirecting ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {isRedirecting
                      ? "Redirecting to SSLCommerz..."
                      : "Buy Now — Instant License"}
                  </span>
                </button>
                <WishlistButton
                  productId={product._id}
                  slug={product.slug}
                  className="h-10 shrink-0 px-3"
                />
              </div>

              <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
                <ShieldCheck
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
                Secured by SSLCommerz checkout
              </p>
            </div>

            {/* Creator row */}
            <div className="mt-6 flex items-center gap-3 border-t border-border/60 pt-5">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted text-xs font-semibold text-foreground"
              >
                {sellerInitials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Creator
                </p>
                <p className="truncate text-sm font-semibold text-foreground">
                  {sellerName}
                </p>
              </div>
            </div>

            {/* Trust / delivery notes */}
            <ul className="mt-5 space-y-2.5 border-t border-border/60 pt-5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <Download
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span>Instant digital delivery after checkout</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span>Verified commercial license included</span>
              </li>
              <li className="flex items-start gap-2">
                <FileCode2
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span>
                  {product.fileType} file
                  {product.fileSize ? ` · ${product.fileSize}` : ""}
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
