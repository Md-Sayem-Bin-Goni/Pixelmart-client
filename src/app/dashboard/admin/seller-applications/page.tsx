"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  X,
  RefreshCw,
  Search,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Store,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch, apiFetchWithFallback, isApiRouteNotFoundError } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type ApplicationStatusFilter = "all" | "pending" | "approved" | "rejected";

interface SellerApplicationAdminRecord {
  _id: string;
  storeName: string;
  storeDescription: string;
  portfolioUrl?: string;
  specialty?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  createdAt?: string;
  userId?: string;
  applicant?: {
    name?: string;
    email?: string;
    role?: string;
  };
  user?: {
    name?: string;
    email?: string;
    role?: string;
  };
}

export default function AdminSellerApplicationsPage() {
  const [applications, setApplications] = useState<
    SellerApplicationAdminRecord[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<ApplicationStatusFilter>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const [reviewingApp, setReviewingApp] =
    useState<SellerApplicationAdminRecord | null>(null);
  const [reviewDecision, setReviewDecision] = useState<"approved" | "rejected">(
    "approved"
  );
  const [reviewNote, setReviewNote] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadApplications = async (
    filter: ApplicationStatusFilter = statusFilter
  ) => {
    setLoading(true);
    setError(null);
    try {
      const url =
        filter === "all"
          ? "/api/seller-applications/admin/all"
          : `/api/seller-applications/admin/all?status=${encodeURIComponent(
              filter
            )}`;
      const res = await apiFetch<SellerApplicationAdminRecord[]>(url);
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load seller applications."
      );
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const url =
      statusFilter === "all"
        ? "/api/seller-applications/admin/all"
        : `/api/seller-applications/admin/all?status=${encodeURIComponent(
            statusFilter
          )}`;

    apiFetch<SellerApplicationAdminRecord[]>(url)
      .then((res) => {
        if (!active) return;
        setApplications(Array.isArray(res.data) ? res.data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load seller applications."
        );
        setApplications([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((app) => {
      const applicantName = (
        app.applicant?.name ||
        app.user?.name ||
        ""
      ).toLowerCase();
      const applicantEmail = (
        app.applicant?.email ||
        app.user?.email ||
        ""
      ).toLowerCase();
      return (
        app.storeName.toLowerCase().includes(q) ||
        (app.specialty || "").toLowerCase().includes(q) ||
        applicantName.includes(q) ||
        applicantEmail.includes(q)
      );
    });
  }, [applications, searchQuery]);

  const openReviewModal = (
    app: SellerApplicationAdminRecord,
    decision: "approved" | "rejected"
  ) => {
    setReviewingApp(app);
    setReviewDecision(decision);
    setReviewNote(app.reviewNote || "");
    setFeedback(null);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingApp) return;

    const trimmedNote = reviewNote.trim();
    if (trimmedNote.length > 400) {
      setFeedback({
        type: "error",
        message: "Review note must be 400 characters or fewer.",
      });
      return;
    }

    setActionId(reviewingApp._id);
    setFeedback(null);

    try {
      const reviewEndpoints = [
        `/api/seller-applications/admin/${reviewingApp._id}/review`,
        `/api/seller-applications/${reviewingApp._id}/review`,
      ];

      await apiFetchWithFallback(
        reviewEndpoints,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: reviewDecision,
            reviewNote: trimmedNote,
          }),
        },
        isApiRouteNotFoundError
      );

      setFeedback({
        type: "success",
        message: `Application for "${reviewingApp.storeName}" marked as ${reviewDecision}.`,
      });
      setReviewingApp(null);
      setReviewNote("");
      await loadApplications(statusFilter);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not submit application review.",
      });
    } finally {
      setActionId(null);
    }
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "success" as const;
      case "rejected":
        return "danger" as const;
      default:
        return "warning" as const;
    }
  };

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Seller Applications"
      subtitle="Approve creators to unlock Seller Studio or reject with a review note."
    >
      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search store or applicant..."
              className="w-52 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(
              ["pending", "approved", "rejected", "all"] as ApplicationStatusFilter[]
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === tab
                    ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-950 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadApplications(statusFilter)}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {feedback && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {error && (
        <Card className="mb-5 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* Review Composer */}
      {reviewingApp && (
        <Card className="mb-6 border-zinc-300 bg-zinc-50/70 p-5 dark:border-zinc-700 dark:bg-zinc-900/50">
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {reviewDecision === "approved" ? "Approve" : "Reject"}{" "}
                &ldquo;{reviewingApp.storeName}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => {
                  setReviewingApp(null);
                  setReviewNote("");
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Cancel
              </button>
            </div>

            <textarea
              rows={3}
              maxLength={400}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Optional review note for the applicant (max 400 chars)..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />

            <div className="flex justify-end gap-2">
              <Button
                type="submit"
                size="sm"
                isLoading={actionId === reviewingApp._id}
              >
                {reviewDecision === "approved"
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredApplications.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Store className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No seller applications in this queue
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Try another status tab or clear your search filter.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredApplications.map((app) => {
            const applicant = app.applicant || app.user;
            const isBusy = actionId === app._id;

            return (
              <Card
                key={app._id}
                className="flex flex-col gap-4 p-5 dark:border-zinc-800 dark:bg-zinc-950 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {app.storeName}
                    </h2>
                    <Badge variant={getBadgeVariant(app.status)}>
                      {app.status}
                    </Badge>
                    {app.specialty && (
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                        {app.specialty}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Applicant:{" "}
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {applicant?.name || "User"}
                    </span>
                    {applicant?.email ? ` (${applicant.email})` : ""}
                  </p>

                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {app.storeDescription}
                  </p>

                  {app.portfolioUrl && (
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
                    >
                      Portfolio link
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {app.reviewNote && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Review note: {app.reviewNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                  <Button
                    size="sm"
                    disabled={isBusy || app.status === "approved"}
                    onClick={() => openReviewModal(app, "approved")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isBusy || app.status === "rejected"}
                    onClick={() => openReviewModal(app, "rejected")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}