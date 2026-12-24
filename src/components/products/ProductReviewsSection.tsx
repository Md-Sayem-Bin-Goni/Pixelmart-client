"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

interface ReviewRecord {
  _id: string;
  userId?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
  userName?: string;
  user?: {
    name?: string;
    email?: string;
  };
}

interface ProductReviewsSectionProps {
  productId: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VB";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getReviewErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) {
    if (err.statusCode === 401) {
      return "Please sign in to submit your review.";
    }
    if (err.statusCode === 403) {
      if (/purchase|verified buyer/i.test(err.baseMessage)) {
        return "Only verified buyers who purchased this product can leave a review.";
      }
      if (err.baseMessage && !/route not found/i.test(err.baseMessage)) {
        return err.baseMessage;
      }
      return "You do not have permission to review this product.";
    }
    if (err.statusCode === 404) {
      return "Reviews for this product are unavailable right now.";
    }
    const message = (err.baseMessage || err.message || "").trim();
    if (message && !/route not found/i.test(message)) {
      return message;
    }
  }
  if (err instanceof Error) {
    const message = err.message.trim();
    if (message && !/route not found/i.test(message)) {
      return message;
    }
  }
  return fallback;
}

export function ProductReviewsSection({
  productId,
}: ProductReviewsSectionProps) {
  const { user, isBlocked } = useAuth();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const reviewEndpoint = `/api/reviews/${encodeURIComponent(productId)}`;
  const isAdmin = user?.role === "admin";

  const loadReviews = useCallback(async () => {
    if (!productId || !productId.trim()) {
      setReviews([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<
        ReviewRecord[] | { reviews?: ReviewRecord[]; items?: ReviewRecord[] }
      >(`/api/reviews/${encodeURIComponent(productId)}`);
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.reviews || res.data?.items || [];
      setReviews(list);
    } catch (err) {
      setReviews([]);
      setError(
        getReviewErrorMessage(err, "Could not load reviews. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadReviews();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadReviews]);

  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: 0, count: 0 };
    const total = reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
    return {
      avg: total / reviews.length,
      count: reviews.length,
    };
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !productId.trim()) return;

    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      setFeedback({
        type: "error",
        message: "Please write at least 3 characters in your review.",
      });
      return;
    }
    if (trimmed.length > 500) {
      setFeedback({
        type: "error",
        message: "Please keep your review at 500 characters or fewer.",
      });
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setFeedback({
        type: "error",
        message: "Please select a rating between 1 and 5 stars.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      await apiFetch(reviewEndpoint, {
        method: "POST",
        body: JSON.stringify({ rating, comment: trimmed }),
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: getReviewErrorMessage(
          err,
          "Could not submit your review. Please try again."
        ),
      });
      setSubmitting(false);
      return;
    }

    setComment("");
    setRating(5);
    setFeedback({
      type: "success",
      message: "Review submitted. Thank you for your feedback!",
    });
    setSubmitting(false);
    await loadReviews();
  };

  const startEdit = (review: ReviewRecord) => {
    setEditingId(review._id);
    setEditRating(Math.min(5, Math.max(1, Math.round(review.rating || 5))));
    setEditComment(review.comment || "");
    setFeedback(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditComment("");
    setEditRating(5);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    const trimmed = editComment.trim();
    if (trimmed.length < 3) {
      setFeedback({
        type: "error",
        message: "Please write at least 3 characters in your review.",
      });
      return;
    }
    if (trimmed.length > 500) {
      setFeedback({
        type: "error",
        message: "Please keep your review at 500 characters or fewer.",
      });
      return;
    }
    if (!Number.isInteger(editRating) || editRating < 1 || editRating > 5) {
      setFeedback({
        type: "error",
        message: "Please select a rating between 1 and 5 stars.",
      });
      return;
    }

    setSavingEdit(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/reviews/${encodeURIComponent(editingId)}`, {
        method: "PATCH",
        body: JSON.stringify({ rating: editRating, comment: trimmed }),
      });
      setReviews((prev) =>
        prev.map((r) =>
          r._id === editingId
            ? { ...r, rating: editRating, comment: trimmed }
            : r
        )
      );
      cancelEdit();
      setFeedback({ type: "success", message: "Review updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: getReviewErrorMessage(
          err,
          "Could not update your review. Please try again."
        ),
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (review: ReviewRecord) => {
    if (!user) return;

    let reason: string | undefined;
    if (isAdmin) {
      const input = window.prompt(
        "Enter a moderation reason for removing this review:"
      );
      if (input === null) return;
      reason = input.trim();
      if (reason.length < 3) {
        setFeedback({
          type: "error",
          message:
            "Please enter a moderation reason (at least 3 characters).",
        });
        return;
      }
    }

    setDeletingId(review._id);
    setFeedback(null);
    try {
      await apiFetch(`/api/reviews/${encodeURIComponent(review._id)}`, {
        method: "DELETE",
        ...(isAdmin ? { body: JSON.stringify({ reason }) } : {}),
      });
      setReviews((prev) => prev.filter((r) => r._id !== review._id));
      if (editingId === review._id) cancelEdit();
      setFeedback({ type: "success", message: "Review deleted." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: getReviewErrorMessage(
          err,
          "Could not delete your review. Please try again."
        ),
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="border-t border-border/60 pt-10 sm:pt-12"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Community feedback
          </p>
          <h2
            id="reviews-heading"
            className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
          >
            Buyer reviews
          </h2>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
            {stats.count > 0 ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <Star
                    aria-hidden="true"
                    className="h-4 w-4 fill-current text-foreground"
                  />
                  {stats.avg.toFixed(1)} out of 5
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {stats.count} {stats.count === 1 ? "review" : "reviews"}
                </span>
              </>
            ) : (
              <span>No reviews yet — be the first to share feedback.</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadReviews()}
          disabled={loading}
          className="inline-flex h-9 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border/60 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm break-words ${
            feedback.type === "success"
              ? "border-emerald-200/70 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200/70 bg-rose-50/70 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="min-w-0 break-words">{feedback.message}</span>
        </div>
      )}

      {isBlocked ? (
        <div className="mt-5 rounded-lg border border-rose-200/70 bg-rose-50/70 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          Your account is suspended. You can read reviews, but submitting new
          reviews is disabled.
        </div>
      ) : user ? (
        <div className="mt-6 rounded-xl border border-border/60 bg-card p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <MessageSquarePlus
                  aria-hidden="true"
                  className="h-4 w-4 text-muted-foreground"
                />
                Write a review
              </span>

              <div
                className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-start"
                role="group"
                aria-label="Rating"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    aria-pressed={rating === star}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= rating
                          ? "fill-foreground text-foreground"
                          : "fill-current text-muted-foreground/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              required
              minLength={3}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share notes on file organization, documentation, or code quality..."
              className="min-h-24 w-full resize-y rounded-lg border border-border/60 bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-foreground/5"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs tabular-nums text-muted-foreground">
                {comment.trim().length}/500 characters
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Review
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="min-w-0 text-sm break-words text-muted-foreground">
            Sign in to leave a verified rating and review.
          </p>
          <Link
            href="/login"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90 sm:w-auto"
          >
            Sign In
          </Link>
        </div>
      )}

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200/70 bg-rose-50/70 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 break-words">{error}</span>
        </div>
      )}

      {!error &&
        (loading ? (
          <div className="mt-6 divide-y divide-border/60 border-y border-border/60">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="py-5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-28 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                  </div>
                </div>
                <div className="mt-3 h-3 w-full max-w-lg animate-pulse rounded bg-muted sm:ml-11" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border/60 bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            No buyer reviews published for this asset yet.
          </div>
        ) : (
          <div className="mt-6 divide-y divide-border/60 border-y border-border/60">
            {reviews.map((rev) => {
              const reviewer =
                rev.userName ||
                rev.user?.name ||
                rev.user?.email ||
                "Verified Buyer";
              const canManage = Boolean(
                user &&
                  (isAdmin || (rev.userId && user.id === rev.userId))
              );
              const isEditing = editingId === rev._id;

              return (
                <article key={rev._id} className="min-w-0 py-5">
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-sm font-semibold text-foreground">
                          Editing review by {reviewer}
                        </span>
                        <div
                          className="flex items-center gap-1"
                          role="group"
                          aria-label="Edit rating"
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setEditRating(star)}
                              aria-label={`Rate ${star} out of 5`}
                              aria-pressed={editRating === star}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  star <= editRating
                                    ? "fill-foreground text-foreground"
                                    : "fill-current text-muted-foreground/25"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        required
                        minLength={3}
                        maxLength={500}
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="min-h-24 w-full resize-y rounded-lg border border-border/60 bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-foreground/5"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {editComment.trim().length}/500 characters
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={savingEdit}
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingEdit}
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-semibold text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {savingEdit && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            Save changes
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted text-[11px] font-semibold text-foreground"
                          >
                            {getInitials(reviewer)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="min-w-0 break-words text-sm font-semibold text-foreground">
                                {reviewer}
                              </span>
                              <span className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                                Verified buyer
                              </span>
                            </div>
                            <div className="mt-1 flex shrink-0 items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < Math.round(rev.rating || 0)
                                      ? "fill-foreground text-foreground"
                                      : "fill-current text-muted-foreground/25"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {rev.createdAt && (
                            <span className="mr-1 text-xs tabular-nums text-muted-foreground">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          )}
                          {canManage && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(rev)}
                                aria-label={`Edit review by ${reviewer}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(rev)}
                                disabled={deletingId === rev._id}
                                aria-label={`Delete review by ${reviewer}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              >
                                {deletingId === rev._id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:pl-11">
                        {rev.comment}
                      </p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        ))}
    </section>
  );
}
