"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  X,
  Archive,
  Trash2,
  RefreshCw,
  Search,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type AdminStatusFilter = "all" | "pending" | "approved" | "rejected" | "archived";

interface AdminProductRecord
  extends Omit<Product, "status" | "sellerName"> {
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  sellerName?: string;
  seller?: {
    name?: string;
    email?: string;
  };
}

export default function AdminProductsModerationPage() {
  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const [rejectingProduct, setRejectingProduct] =
    useState<AdminProductRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadProducts = async (filter: AdminStatusFilter = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const query =
        filter === "all"
          ? "/api/products/admin/all"
          : `/api/products/admin/all?status=${encodeURIComponent(filter)}`;
      const res = await apiFetch<AdminProductRecord[]>(query);
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load products for moderation."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const query =
      statusFilter === "all"
        ? "/api/products/admin/all"
        : `/api/products/admin/all?status=${encodeURIComponent(statusFilter)}`;

    apiFetch<AdminProductRecord[]>(query)
      .then((res) => {
        if (!active) return;
        setProducts(Array.isArray(res.data) ? res.data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load products for moderation."
        );
        setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((item) => {
      const sellerLabel = (
        item.sellerName ||
        item.seller?.name ||
        item.seller?.email ||
        ""
      ).toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        sellerLabel.includes(q)
      );
    });
  }, [products, searchQuery]);

  const updateStatus = async (
    product: AdminProductRecord,
    status: "approved" | "rejected" | "archived",
    reason?: string
  ) => {
    setActionId(product._id);
    setFeedback(null);

    try {
      const body: { status: string; rejectionReason?: string } = { status };
      if (status === "rejected") {
        body.rejectionReason = (reason || "").trim();
      }

      await apiFetch(`/api/products/admin/${product._id}/status`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });

      setFeedback({
        type: "success",
        message: `"${product.name}" marked as ${status}.`,
      });
      setRejectingProduct(null);
      setRejectionReason("");
      await loadProducts(statusFilter);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not update status.",
      });
    } finally {
      setActionId(null);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingProduct) return;

    const trimmed = rejectionReason.trim();
    if (trimmed.length < 5 || trimmed.length > 500) {
      setFeedback({
        type: "error",
        message: "Rejection reason must be between 5 and 500 characters.",
      });
      return;
    }

    await updateStatus(rejectingProduct, "rejected", trimmed);
  };

  const handleDelete = async (product: AdminProductRecord) => {
    const confirmed = window.confirm(
      `Permanently delete "${product.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionId(product._id);
    setFeedback(null);

    try {
      await apiFetch(`/api/products/admin/${product._id}`, {
        method: "DELETE",
      });
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setFeedback({
        type: "success",
        message: `"${product.name}" was deleted.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not delete product.",
      });
    } finally {
      setActionId(null);
    }
  };

  const getBadgeVariant = (status?: string) => {
    switch (status) {
      case "approved":
        return "success" as const;
      case "rejected":
      case "archived":
        return "danger" as const;
      default:
        return "warning" as const;
    }
  };

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Product Moderation"
      subtitle="Review seller submissions, approve listings, reject with feedback, or archive."
    >
      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search asset or seller..."
              className="w-52 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(
              [
                "pending",
                "approved",
                "rejected",
                "archived",
                "all",
              ] as AdminStatusFilter[]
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
          onClick={() => void loadProducts(statusFilter)}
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

      {/* Reject Reason Drawer/Card */}
      {rejectingProduct && (
        <Card className="mb-6 border-rose-200 bg-rose-50/50 p-5 dark:border-rose-500/30 dark:bg-rose-500/5">
          <form onSubmit={handleConfirmReject} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Reject &ldquo;{rejectingProduct.name}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRejectingProduct(null);
                  setRejectionReason("");
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Cancel
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide clear feedback for the seller (5–500 characters)..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-rose-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="submit"
                variant="outline"
                size="sm"
                isLoading={actionId === rejectingProduct._id}
              >
                Confirm Rejection
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No products in this queue
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Switch status tabs or search terms to inspect other listings.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const status = product.status || "pending";
            const isBusy = actionId === product._id;
            const sellerLabel =
              product.sellerName ||
              product.seller?.name ||
              product.seller?.email ||
              "Seller";

            return (
              <Card
                key={product._id}
                className="flex flex-col gap-4 p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name}
                    className="h-16 w-24 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getBadgeVariant(status)}>{status}</Badge>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {product.category} · {product.fileType} · $
                        {(product.discountPrice ?? product.price).toFixed(2)}
                      </span>
                    </div>
                    <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      By {sellerLabel}
                    </p>
                    {product.rejectionReason && (
                      <p className="text-xs text-rose-600 dark:text-rose-400">
                        Reason: {product.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                  {status === "approved" && (
                    <Link
                      href={`/products/${product.slug || product._id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      Live
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}

                  <Button
                    size="sm"
                    disabled={isBusy || status === "approved"}
                    onClick={() => void updateStatus(product, "approved")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => {
                      setRejectingProduct(product);
                      setRejectionReason(product.rejectionReason || "");
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isBusy || status === "archived"}
                    onClick={() => void updateStatus(product, "archived")}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </Button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(product)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-zinc-800 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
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