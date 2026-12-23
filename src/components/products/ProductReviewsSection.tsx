"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Star,
  MessageSquarePlus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ReviewRecord {
  _id: string;
  rating: number;
  comment: string;
  createdAt?: string;
  userName?: string;
  user?: {
    name?: string;
    email?: string;
  };
}

interface ProductReviewsSectionProps {
  productId: string;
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

  const reviewEndpoint = `/api/reviews/${encodeURIComponent(productId)}`;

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

  return (
    <section className="mt-10 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Buyer Reviews
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.count > 0 ? (
              <>
                <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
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

        <Button
          variant="outline"
          size="md"
          onClick={() => void loadReviews()}
          disabled={loading}
          className="w-full sm:w-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm break-words sm:items-center ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
          )}
          <span className="min-w-0 break-words">{feedback.message}</span>
        </div>
      )}

      {isBlocked ? (
        <Card className="p-4 text-sm text-rose-700 border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:p-5">
          Your account is suspended. You can read reviews, but submitting new reviews is disabled.
        </Card>
      ) : user ? (
        <Card className="p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                <MessageSquarePlus className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg p-1 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 sm:h-8 sm:w-8"
                  >
                    <Star
                      className={`h-5 w-5 sm:h-4 sm:w-4 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-zinc-300 dark:text-zinc-700"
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
              className="min-h-24 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {comment.trim().length}/500 characters
              </span>
              <Button
                type="submit"
                size="md"
                isLoading={submitting}
                className="w-full sm:w-auto"
              >
                Submit Review
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="flex flex-col items-stretch gap-3 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="min-w-0 text-sm break-words text-zinc-600 dark:text-zinc-400">
            Sign in to leave a verified rating and review.
          </p>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#4338CA] sm:w-auto"
          >
            Sign In
          </Link>
        </Card>
      )}

      {error && (
        <Card className="flex items-start gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:items-center sm:p-5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
          <span className="min-w-0 break-words">{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <Card className="p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 sm:p-6">
          No buyer reviews published for this asset yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => {
            const reviewer =
              rev.userName ||
              rev.user?.name ||
              rev.user?.email ||
              "Verified Buyer";
            return (
              <Card
                key={rev._id}
                className="min-w-0 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="min-w-0 break-words text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {reviewer}
                    </span>
                    <div className="flex shrink-0 items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < Math.round(rev.rating || 0)
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-300 dark:text-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {rev.createdAt && (
                    <span className="shrink-0 text-xs text-zinc-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-sm text-zinc-700 [overflow-wrap:anywhere] dark:text-zinc-300">
                  {rev.comment}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
