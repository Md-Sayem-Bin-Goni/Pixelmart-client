"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ExternalLink,
  MessageSquare,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, apiFetchWithFallback, isApiNotFoundError } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

interface DashboardReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
  productId?: string;
  productName?: string;
  productSlug?: string;
  userName?: string;
  userEmail?: string;
  product?: {
    _id?: string;
    name?: string;
    slug?: string;
  };
  user?: {
    name?: string;
    email?: string;
  };
}

function extractReviews(payload: unknown): DashboardReview[] {
  if (Array.isArray(payload)) return payload as DashboardReview[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["reviews", "items", "results"]) {
      if (Array.isArray(record[key])) return record[key] as DashboardReview[];
    }
  }
  return [];
}

function getProductName(review: DashboardReview): string {
  return review.productName || review.product?.name || "Digital Asset";
}

function getProductKey(review: DashboardReview): string {
  return (
    review.productSlug ||
    review.product?.slug ||
    review.productId ||
    review.product?._id ||
    ""
  );
}

function getReviewerLabel(review: DashboardReview): string {
  return (
    review.userName ||
    review.user?.name ||
    review.userEmail ||
    review.user?.email ||
    "Verified Buyer"
  );
}

export default function DashboardReviewsPage() {
  const { user } = useAuth();
  const role = user?.role ?? "buyer";

  const isBuyer = role === "buyer";
  const isSeller = role === "seller";
  const isAdmin = role === "admin";
  const canModify = isBuyer || isAdmin;

  const [reviews, setReviews] = useState<DashboardReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [productFilter, setProductFilter] = useState<string>("all");

  // Inline Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [adminDeleteTarget, setAdminDeleteTarget] =
    useState<DashboardReview | null>(null);
  const [moderationReason, setModerationReason] = useState("");

  const loadReviews = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const endpoints = isAdmin
      ? ["/api/reviews/admin/all"]
      : isSeller
      ? ["/api/reviews/seller/mine"]
      : ["/api/reviews/mine", "/api/reviews/me", "/api/reviews/my-reviews"];

    try {
      const res = await apiFetchWithFallback<unknown>(endpoints);
      setReviews(extractReviews(res.data));
    } catch (err) {
      setReviews([]);
      setError(
        isApiNotFoundError(err)
          ? "Review endpoints are temporarily unavailable."
          : err instanceof Error
          ? err.message
          : "Could not load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, isSeller]);

  useEffect(() => {
    if (!user) return;
    const id = window.setTimeout(() => {
      void loadReviews();
    }, 0);
    return () => window.clearTimeout(id);
  }, [user, loadReviews]);

  const productOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reviews) {
      const key = getProductKey(r);
      if (key && !map.has(key)) {
        map.set(key, getProductName(r));
      }
    }
    return Array.from(map.entries());
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (
        ratingFilter !== "all" &&
        Math.round(Number(r.rating || 0)) !== Number(ratingFilter)
      ) {
        return false;
      }

      if (
        isSeller &&
        productFilter !== "all" &&
        getProductKey(r) !== productFilter
      ) {
        return false;
      }

      if (isAdmin && q) {
        const hay = [
          getProductName(r),
          getReviewerLabel(r),
          r.userEmail || r.user?.email || "",
          r.comment || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [reviews, ratingFilter, productFilter, searchQuery, isSeller, isAdmin]);

  const startEdit = (review: DashboardReview) => {
    setEditingId(review._id);
    setEditRating(Math.min(5, Math.max(1, Math.round(review.rating || 5))));
    setEditComment(review.comment || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditComment("");
    setEditRating(5);
  };

  const handleSaveEdit = async (reviewId: string) => {
    const trimmed = editComment.trim();
    if (trimmed.length < 3) {
      setToast({
        type: "error",
        message: "Review comment must be at least 3 characters.",
      });
      return;
    }
    if (trimmed.length > 500) {
      setToast({
        type: "error",
        message: "Review comment must be 500 characters or fewer.",
      });
      return;
    }

    setSavingEdit(true);
    try {
      try {
        await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
          method: "PATCH",
          body: JSON.stringify({ rating: editRating, comment: trimmed }),
        });
      } catch (err) {
        if (!isApiNotFoundError(err)) throw err;
        await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
          method: "PUT",
          body: JSON.stringify({ rating: editRating, comment: trimmed }),
        });
      }

      setReviews((prev) =>
        prev.map((r) =>
          r._id === reviewId
            ? { ...r, rating: editRating, comment: trimmed }
            : r
        )
      );
      cancelEdit();
      setToast({ type: "success", message: "Review updated successfully." });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not update review.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleBuyerDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: "DELETE",
      });
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setToast({ type: "success", message: "Review deleted." });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not delete review.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleAdminDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminDeleteTarget) return;

    const reason = moderationReason.trim();
    if (reason.length < 3) {
      setToast({
        type: "error",
        message: "Please enter a moderation reason (at least 3 characters).",
      });
      return;
    }

    setDeletingId(adminDeleteTarget._id);
    try {
      await apiFetch(
        `/api/reviews/${encodeURIComponent(adminDeleteTarget._id)}`,
        {
          method: "DELETE",
          body: JSON.stringify({ reason }),
        }
      );
      setReviews((prev) =>
        prev.filter((r) => r._id !== adminDeleteTarget._id)
      );
      setAdminDeleteTarget(null);
      setModerationReason("");
      setToast({
        type: "success",
        message: "Review removed with moderation reason logged.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not remove review.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const pageTitle = isAdmin
    ? "Review Moderation"
    : isSeller
    ? "Product Reviews"
    : "My Reviews";

  const pageSubtitle = isAdmin
    ? "Search, edit, or remove reviews across the PixelMart platform."
    : isSeller
    ? "Read-only feedback submitted by verified buyers on your products."
    : "Manage the ratings and comments you have posted on purchased assets.";

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title={pageTitle}
      subtitle={pageSubtitle}
    >
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950 sm:w-64">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reviews..."
                aria-label="Search reviews"
                className="w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
              />
            </div>
          )}

          {isSeller && (
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              aria-label="Filter by product"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All Products</option>
              {productOptions.map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          )}

          {(isSeller || isAdmin) && (
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label="Filter by rating"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All Ratings</option>
              {[5, 4, 3, 2, 1].map((star) => (
                <option key={star} value={String(star)}>
                  {star} {star === 1 ? "Star" : "Stars"}
                </option>
              ))}
            </select>
          )}

          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {loading
              ? "Loading..."
              : `${filteredReviews.length} ${
                  filteredReviews.length === 1 ? "review" : "reviews"
                }`}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadReviews()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {isSeller && (
        <div className="mb-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
          Seller view is read-only. Only the original buyer or a platform
          administrator can edit or remove a review.
        </div>
      )}

      {error && (
        <Card className="mb-5 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <MessageSquare className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No reviews found
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {isBuyer
              ? "Purchase a digital asset and share your feedback on its product page."
              : isSeller
              ? "Verified buyer feedback on your published products will appear here."
              : "No reviews match your current search or rating filter."}
          </p>
          {isBuyer && (
            <div className="mt-5">
              <Link href="/dashboard/orders">
                <Button size="sm">View My Orders</Button>
              </Link>
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredReviews.map((review) => {
            const productName = getProductName(review);
            const productKey = getProductKey(review);
            const productHref = productKey
              ? `/products/${encodeURIComponent(productKey)}`
              : null;
            const isEditing = editingId === review._id;
            const isDeleting = deletingId === review._id;

            return (
              <Card
                key={review._id}
                className="p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {productHref ? (
                        <Link
                          href={productHref}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-950 hover:text-[#4F46E5] hover:underline dark:text-zinc-50 dark:hover:text-indigo-400"
                        >
                          {productName}
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {productName}
                        </span>
                      )}

                      {(isSeller || isAdmin) && (
                        <Badge variant="default">
                          {getReviewerLabel(review)}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < Math.round(review.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-300 dark:text-zinc-700"
                            }`}
                          />
                        ))}
                      </div>
                      {review.createdAt && (
                        <span>
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {canModify && !isEditing && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(review)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={isDeleting}
                        onClick={() => {
                          if (isAdmin) {
                            setAdminDeleteTarget(review);
                            setModerationReason("");
                          } else {
                            void handleBuyerDelete(review._id);
                          }
                        }}
                        className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-4 space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setEditRating(star)}
                          aria-label={`Set rating to ${star}`}
                          className="rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= editRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-300 dark:text-zinc-700"
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={3}
                      minLength={3}
                      maxLength={500}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-zinc-400">
                        {editComment.trim().length}/500
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={cancelEdit}
                          disabled={savingEdit}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          isLoading={savingEdit}
                          onClick={() => void handleSaveEdit(review._id)}
                        >
                          Save Changes
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {review.comment}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Admin Moderation Delete Modal */}
      {adminDeleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="moderation-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <Card className="w-full max-w-md p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="moderation-delete-title"
                  className="text-base font-bold text-zinc-950 dark:text-zinc-50"
                >
                  Remove Review
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Provide a moderation reason before removing this review on{" "}
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {getProductName(adminDeleteTarget)}
                  </span>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminDeleteTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleAdminDeleteSubmit(e)}
              className="mt-4 space-y-4"
            >
              <textarea
                rows={3}
                required
                minLength={3}
                value={moderationReason}
                onChange={(e) => setModerationReason(e.target.value)}
                placeholder="e.g., Contains spam links, abusive language, or off-topic content..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAdminDeleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={deletingId === adminDeleteTarget._id}
                  className="bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Confirm Removal
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          variant={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </DashboardShell>
  );
}
