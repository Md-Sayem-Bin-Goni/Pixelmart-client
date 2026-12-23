"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { ProductCard } from "@/components/products/ProductCard";
import { AiRecommendationsSection } from "@/components/products/AiRecommendationsSection";

const CATEGORIES = [
  "UI Kits",
  "Code Templates",
  "Icon Packs",
  "Fonts",
  "3D Assets",
];

const FILE_TYPES = ["FIG", "ZIP", "SVG", "PDF", "PSD", "BLEND"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Highest Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

interface ProductsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const DEFAULT_PAGE_LIMIT = 6;

function buildPageNumbers(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis-start" | "ellipsis-end"> {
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
}

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [fileType, setFileType] = useState(searchParams.get("fileType") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<ProductsMeta>({
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateUrl = useCallback(
    (overrides: Record<string, string | number>) => {
      const params = new URLSearchParams();
      const merged = {
        search: searchInput.trim(),
        category,
        fileType,
        minPrice,
        maxPrice,
        sort,
        page,
        ...overrides,
      };

      Object.entries(merged).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          if (key === "page" && Number(value) === 1) return;
          if (key === "sort" && value === "newest") return;
          params.set(key, String(value));
        }
      });

      const queryString = params.toString();
      router.push(queryString ? `/explore?${queryString}` : "/explore", {
        scroll: false,
      });
    },
    [searchInput, category, fileType, minPrice, maxPrice, sort, page, router]
  );

  // Sync URL params when navigating from Navbar or Home
  useEffect(() => {
    const id = window.setTimeout(() => {
      const s = searchParams.get("search") || "";
      const c = searchParams.get("category") || "";
      const f = searchParams.get("fileType") || "";
      const min = searchParams.get("minPrice") || "";
      const max = searchParams.get("maxPrice") || "";
      const srt = searchParams.get("sort") || "newest";
      const p = Number(searchParams.get("page")) || 1;

      setSearchInput(s);
      setCategory(c);
      setFileType(f);
      setMinPrice(min);
      setMaxPrice(max);
      setSort(srt);
      setPage(p);
    }, 0);
    return () => window.clearTimeout(id);
  }, [searchParams]);

  // Fetch products whenever URL searchParams change
  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        const s = searchParams.get("search");
        const c = searchParams.get("category");
        const f = searchParams.get("fileType");
        const min = searchParams.get("minPrice");
        const max = searchParams.get("maxPrice");
        const srt = searchParams.get("sort") || "newest";
        const p = searchParams.get("page") || "1";

        if (s) query.set("search", s);
        if (c) query.set("category", c);
        if (f) query.set("fileType", f);
        if (min) query.set("minPrice", min);
        if (max) query.set("maxPrice", max);
        query.set("sort", srt);
        query.set("page", p);
        query.set("limit", String(DEFAULT_PAGE_LIMIT));

        const res = await apiFetch<Product[]>(`/api/products?${query.toString()}`);

        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setProducts(list);

        const resMeta = (res as { meta?: ProductsMeta }).meta;
        if (resMeta) {
          setMeta({
            ...resMeta,
            limit: resMeta.limit || DEFAULT_PAGE_LIMIT,
            totalPages: Math.max(1, resMeta.totalPages || 1),
          });
        } else {
          setMeta({
            page: Number(p),
            limit: DEFAULT_PAGE_LIMIT,
            total: list.length,
            totalPages: 1,
          });
        }
      } catch {
        if (!active) return;
        setProducts([]);
        setMeta({
          page: 1,
          limit: DEFAULT_PAGE_LIMIT,
          total: 0,
          totalPages: 1,
        });
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchProducts();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ search: searchInput.trim(), page: 1 });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setCategory("");
    setFileType("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    router.push("/explore");
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    Boolean(category) ||
    Boolean(fileType) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sort !== "newest";

  const totalPages = Math.max(1, meta.totalPages || 1);
  const currentPage = Math.min(Math.max(1, meta.page || page), totalPages);
  const pageSize = meta.limit || DEFAULT_PAGE_LIMIT;
  const startItem =
    meta.total > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(meta.total, currentPage * pageSize);
  const pageNumbers = buildPageNumbers(currentPage, totalPages);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-[#4F46E5] dark:text-zinc-400 dark:hover:text-indigo-400"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2.5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Category
        </p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => updateUrl({ category: "", page: 1 })}
            className={`rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
              category === ""
                ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateUrl({ category: cat, page: 1 })}
              className={`rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                category === cat
                  ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* File Type */}
      <div className="space-y-2.5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Format
        </p>
        <div className="flex flex-wrap gap-1.5">
          {FILE_TYPES.map((type) => {
            const active = fileType.toUpperCase() === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() =>
                  updateUrl({ fileType: active ? "" : type, page: 1 })
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Price Range ($)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={() => updateUrl({ minPrice, page: 1 })}
            onKeyDown={(e) => {
              if (e.key === "Enter") updateUrl({ minPrice, page: 1 });
            }}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onBlur={() => updateUrl({ maxPrice, page: 1 })}
            onKeyDown={(e) => {
              if (e.key === "Enter") updateUrl({ maxPrice, page: 1 });
            }}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Search Bar */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Explore Marketplace
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {loading
              ? "Loading vetted digital assets..."
              : `Showing ${products.length} of ${meta.total} assets`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950 sm:w-72"
          >
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search assets..."
              className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateUrl({ sort: e.target.value, page: 1 })}
            aria-label="Sort products"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 lg:hidden dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="mt-6">
        <AiRecommendationsSection initialCategory={category || undefined} compact />
      </div>

      {/* Main Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
                />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {meta.total > 0 && (
                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800 sm:flex-row">
                  <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    Showing {startItem}–{endItem} of {meta.total} assets · Page{" "}
                    {currentPage} of {totalPages}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() =>
                        updateUrl({ page: Math.max(1, currentPage - 1) })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </button>

                    {pageNumbers.map((pageNumber, index) =>
                      typeof pageNumber === "number" ? (
                        <button
                          key={pageNumber}
                          type="button"
                          aria-current={
                            pageNumber === currentPage ? "page" : undefined
                          }
                          onClick={() => updateUrl({ page: pageNumber })}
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

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        updateUrl({
                          page: Math.min(totalPages, currentPage + 1),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-950">
              <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                No matching assets found
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Try clearing some filters or searching with a different keyword.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-white p-5 shadow-xl dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Filter Assets
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{FilterPanel}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-500 sm:px-6 lg:px-8">
          Loading marketplace...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}