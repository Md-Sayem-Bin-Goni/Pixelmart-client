"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type StatusFilter = "all" | "approved" | "pending" | "rejected";

const SELLER_PRODUCT_ENDPOINTS = [
  "/api/products/seller/mine",
  "/api/products/my-products",
  "/api/products/seller",
];

const PAGE_SIZE = 4;

async function fetchSellerProducts(): Promise<Product[]> {
  for (const endpoint of SELLER_PRODUCT_ENDPOINTS) {
    try {
      const res = await apiFetch<Product[]>(endpoint);
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch {
      // Try next candidate route
    }
  }
  return [];
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchSellerProducts();
      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your assets."
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadProducts();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const status =
        (item as Product & { status?: string }).status || "pending";
      const matchesStatus =
        statusFilter === "all" ? true : status === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.fileType.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [products, statusFilter, searchQuery]);

  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
  const startItem = totalCount === 0 ? 0 : startIndex + 1;
  const endItem = Math.min(totalCount, startIndex + PAGE_SIZE);

  const pageNumbers = useMemo(() => {
    const pages: Array<number | "ellipsis-start" | "ellipsis-end"> = [];
    if (totalPages <= 7) {
      for (let index = 1; index <= totalPages; index += 1) {
        pages.push(index);
      }
      return pages;
    }

    pages.push(1);
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push("ellipsis-start");
    for (let index = start; index <= end; index += 1) {
      pages.push(index);
    }
    if (end < totalPages - 1) pages.push("ellipsis-end");
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(product._id);
    setFeedback(null);

    try {
      await apiFetch(`/api/products/${product._id}`, {
        method: "DELETE",
      });

      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setFeedback({
        type: "success",
        message: `"${product.name}" has been deleted.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not delete asset.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="My Assets"
      subtitle="Create, edit, monitor approval status, and manage your catalog."
    >
      {/* Top Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search assets..."
              className="w-48 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(["all", "approved", "pending", "rejected"] as StatusFilter[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    statusFilter === tab
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-950 dark:text-zinc-50"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadProducts()}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Link href="/dashboard/seller/products/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" />
              New Asset
            </Button>
          </Link>
        </div>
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

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <PackageOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No matching assets found
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Try changing your status filter or publish a new digital product.
          </p>
          <div className="mt-5">
            <Link href="/dashboard/seller/products/new">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                Create Asset
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginatedProducts.map((product) => {
            const status =
              (product as Product & { status?: string }).status || "pending";
            const salesCount =
              (product as Product & { salesCount?: number }).salesCount ?? 0;
            const badgeVariant =
              status === "approved"
                ? "success"
                : status === "rejected"
                ? "danger"
                : "warning";

            const effectivePrice =
              product.discountPrice !== undefined &&
              product.discountPrice !== null &&
              product.discountPrice >= 0 &&
              product.discountPrice < product.price
                ? product.discountPrice
                : product.price;

            return (
              <Card
                key={product._id}
                className="flex flex-col gap-4 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name}
                    className="h-16 w-24 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={badgeVariant}>{status}</Badge>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {product.category} · {product.fileType}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {product.name}
                    </p>
                    <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                      ${effectivePrice.toFixed(2)} · {salesCount} sales ·{" "}
                      {product.reviewCount || 0} reviews
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  {status === "approved" && (
                    <Link
                      href={`/products/${product.slug || product._id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      View
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}

                  <Link
                    href={`/dashboard/seller/products/${product._id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={deletingId === product._id}
                    onClick={() => void handleDelete(product)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-zinc-800 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3" />
                    {deletingId === product._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </Card>
            );
          })}

          {totalPages > 1 && (
            <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800 sm:flex-row">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Showing {startItem}–{endItem} of {totalCount}{" "}
                {totalCount === 1 ? "asset" : "assets"} · Page {currentPage} of{" "}
                {totalPages}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>

                {pageNumbers.map((pageNumber, index) =>
                  typeof pageNumber === "number" ? (
                    <button
                      key={pageNumber}
                      type="button"
                      aria-current={
                        pageNumber === currentPage ? "page" : undefined
                      }
                      onClick={() => setPage(pageNumber)}
                      className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border px-2 text-xs font-medium tabular-nums transition-colors ${
                        pageNumber === currentPage
                          ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                          : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ) : (
                    <span
                      key={`${pageNumber}-${index}`}
                      className="px-1 text-xs text-zinc-400"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  )
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}