"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingBag,
  Zap,
  Star,
  Download,
  FileCode2,
  Tag,
  CheckCircle2,
  AlertCircle,
  MessageSquarePlus,
} from "lucide-react";
import { apiFetch, apiFetchWithFallback, isApiRouteNotFoundError } from "@/lib/api-client";
import { getItemKey, useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Product } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { WishlistButton } from "@/components/products/WishlistButton";

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName?: string;
  userId?:
    | {
        _id?: string;
        name?: string;
        image?: string;
      }
    | string;
}

function getReviewEndpoints(productId: string): string[] {
  const id = encodeURIComponent(productId);
  return [
    `/api/reviews/${id}`,
    `/api/reviews/product/${id}`,
    `/api/products/${id}/reviews`,
    `/api/reviews?productId=${id}`,
  ];
}

function getReviewSubmitEndpoints(productId: string): string[] {
  const id = encodeURIComponent(productId);
  return [`/api/reviews/${id}`, `/api/reviews/product/${id}`, "/api/reviews"];
}

function extractReviews(payload: unknown): ReviewItem[] {
  if (Array.isArray(payload)) return payload as ReviewItem[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["reviews", "items", "results"]) {
      if (Array.isArray(record[key])) return record[key] as ReviewItem[];
    }
  }
  return [];
}

async function fetchProductReviews(
  productId: string
): Promise<ReviewItem[] | null> {
  try {
    const res = await apiFetchWithFallback<unknown>(
      getReviewEndpoints(productId)
    );
    return extractReviews(res.data);
  } catch {
    return null;
  }
}

export function ProductDetailsClient({ slug }: { slug: string }) {
  const router = useRouter();

  const { addItem, items } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [product.thumbnailUrl, ...(product.previewImages || [])].filter(
      Boolean
    );
    return Array.from(new Set(list));
  }, [product]);

  useEffect(() => {
    if (!slug) return;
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

        const reviewData = await fetchProductReviews(prod._id);
        if (active && reviewData) {
          setReviews(reviewData);
        }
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
  }, [slug]);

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
    if (!product) return;
    addItem(product, 1);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem(product, 1);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    setReviewFeedback(null);
    setSubmittingReview(true);

    try {
      await apiFetchWithFallback(
        getReviewSubmitEndpoints(product._id),
        {
          method: "POST",
          body: JSON.stringify({
            productId: product._id,
            rating,
            comment: comment.trim(),
          }),
        },
        isApiRouteNotFoundError
      );

      setComment("");
      setRating(5);
      setReviewFeedback({
        type: "success",
        message: "Review submitted. Thank you for your feedback!",
      });

      const nextReviews = await fetchProductReviews(product._id);
      if (nextReviews) {
        setReviews(nextReviews);
      }
    } catch (err) {
      setReviewFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not submit review. Only verified buyers can review.",
      });
    } finally {
      setSubmittingReview(false);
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
                  <img
                    src={imgUrl}
                    alt={`${product.name} preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              Overview & Deliverables
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {product.description || product.shortDescription}
            </p>

            {product.tags && product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <Tag className="h-3.5 w-3.5 text-zinc-400" />
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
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
          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{product.category}</Badge>
              <Badge variant="default">{product.fileType}</Badge>
              {product.version && (
                <Badge variant="default">v{product.version}</Badge>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {product.shortDescription}
            </p>

            <div className="mt-4 flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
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
              <Button onClick={handleBuyNow} className="w-full">
                <Zap className="h-4 w-4" />
                Buy Now — Instant License
              </Button>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  onClick={handleAddToCart}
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

      {/* Reviews Section */}
      <section className="mt-12 grid gap-8 border-t border-zinc-200 pt-10 dark:border-zinc-800 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Buyer Reviews ({reviews.length})
          </h2>

          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map((rev) => {
                const authorName =
                  rev.userName ||
                  (typeof rev.userId === "object" && rev.userId?.name
                    ? rev.userId.name
                    : "Verified Buyer");
                return (
                  <Card
                    key={rev._id}
                    className="p-4 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {authorName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {rev.comment}
                    </p>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              No reviews yet. Purchased buyers can share the first review.
            </Card>
          )}
        </div>

        <div className="lg:col-span-5">
          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Leave a Review
              </h3>
            </div>

            {!user ? (
              <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                Please{" "}
                <Link
                  href="/login"
                  className="font-medium text-[#4F46E5] underline dark:text-indigo-400"
                >
                  sign in
                </Link>{" "}
                to submit a review for this asset.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                {reviewFeedback && (
                  <div
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                      reviewFeedback.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    }`}
                  >
                    {reviewFeedback.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{reviewFeedback.message}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="review-rating"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <option value={5}>5 — Excellent</option>
                    <option value={4}>4 — Very Good</option>
                    <option value={3}>3 — Good</option>
                    <option value={2}>2 — Fair</option>
                    <option value={1}>1 — Poor</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Comment
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    minLength={5}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how this asset helped your workflow..."
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <Button
                  type="submit"
                  isLoading={submittingReview}
                  className="w-full"
                >
                  Submit Review
                </Button>
              </form>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
