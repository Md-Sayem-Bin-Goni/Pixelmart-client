"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  Package,
  ShoppingBag,
  Plus,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SellerStats {
  grossRevenue?: number;
  netEarnings?: number;
  platformFee?: number;
  totalOrders?: number;
  totalSales?: number;
}

interface SellerSaleRecord {
  grossAmount?: number;
  platformFee?: number;
  sellerPayoutTotal?: number;
  netEarnings?: number;
  totalAmount?: number;
}

interface SellerSalesResponse {
  summary?: {
    totalOrders?: number;
    totalSales?: number;
    grossSales?: number;
    grossRevenue?: number;
    platformFee?: number;
    sellerPayouts?: number;
    sellerPayoutTotal?: number;
    netEarnings?: number;
  };
  sales?: SellerSaleRecord[];
}

const SELLER_SALES_ENDPOINT = "/api/orders/seller/sales";

const SELLER_PRODUCTS_ENDPOINTS = [
  "/api/products/seller/mine",
  "/api/products/my-products",
  "/api/products/seller",
];

function extractStatsFromSales(
  data: SellerSalesResponse | SellerSaleRecord[] | null | undefined
): SellerStats | null {
  if (!data) return null;

  if (Array.isArray(data)) {
    const grossRevenue = data.reduce(
      (sum, row) => sum + Number(row.grossAmount ?? row.totalAmount ?? 0),
      0
    );
    const platformFee = data.reduce(
      (sum, row) => sum + Number(row.platformFee ?? 0),
      0
    );
    const netEarnings = data.reduce(
      (sum, row) =>
        sum +
        Number(
          row.sellerPayoutTotal ??
            row.netEarnings ??
            Number(row.grossAmount ?? row.totalAmount ?? 0) * 0.9
        ),
      0
    );
    return {
      grossRevenue,
      platformFee: platformFee || grossRevenue * 0.1,
      netEarnings,
      totalOrders: data.length,
    };
  }

  if (typeof data === "object") {
    const summary = data.summary;
    const rows = Array.isArray(data.sales) ? data.sales : [];

    if (summary && typeof summary === "object") {
      const grossRevenue = Number(
        summary.grossSales ?? summary.grossRevenue ?? 0
      );
      const platformFee = Number(summary.platformFee ?? grossRevenue * 0.1);
      const netEarnings = Number(
        summary.sellerPayouts ??
          summary.sellerPayoutTotal ??
          summary.netEarnings ??
          grossRevenue * 0.9
      );
      return {
        grossRevenue,
        platformFee,
        netEarnings,
        totalOrders: Number(
          summary.totalOrders ?? summary.totalSales ?? rows.length
        ),
      };
    }

    if (rows.length > 0) {
      return extractStatsFromSales(rows);
    }
  }

  return null;
}

async function fetchWithFallback<T>(endpoints: string[]): Promise<T | null> {
  for (const endpoint of endpoints) {
    try {
      const res = await apiFetch<T>(endpoint);
      if (res && res.data !== undefined) {
        return res.data;
      }
    } catch {
      // Try next candidate route
    }
  }
  return null;
}

export default function SellerOverviewPage() {
  const [stats, setStats] = useState<SellerStats>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSellerData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [salesData, productsData] = await Promise.all([
        apiFetch<SellerSalesResponse | SellerSaleRecord[]>(SELLER_SALES_ENDPOINT)
          .then((res) => res?.data ?? null)
          .catch(() => null),
        fetchWithFallback<Product[]>(SELLER_PRODUCTS_ENDPOINTS),
      ]);

      const statsData = extractStatsFromSales(salesData);

      const productList = Array.isArray(productsData) ? productsData : [];
      setProducts(productList);

      if (statsData && typeof statsData === "object") {
        setStats(statsData);
      } else {
        const estimatedGross = productList.reduce((acc, item) => {
          const ext = item as Product & { salesCount?: number };
          const price = item.discountPrice ?? item.price ?? 0;
          return acc + price * (ext.salesCount || 0);
        }, 0);

        setStats({
          grossRevenue: estimatedGross,
          platformFee: estimatedGross * 0.1,
          netEarnings: estimatedGross * 0.9,
          totalOrders: productList.reduce((acc, item) => {
            const ext = item as Product & { salesCount?: number };
            return acc + (ext.salesCount || 0);
          }, 0),
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load seller analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadSellerData();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const grossRevenue = Number(stats.grossRevenue ?? 0);
  const netEarnings = Number(stats.netEarnings ?? grossRevenue * 0.9);
  const platformFee = Number(stats.platformFee ?? grossRevenue * 0.1);
  const totalOrders = Number(stats.totalOrders ?? stats.totalSales ?? 0);

  const approvedCount = products.filter(
    (p) => (p as Product & { status?: string }).status === "approved"
  ).length;
  const pendingCount = products.filter(
    (p) => (p as Product & { status?: string }).status === "pending"
  ).length;

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Seller Studio"
      subtitle="Track your revenue split, sales volume, and digital catalog status."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span>Approved: {approvedCount}</span>
          <span>·</span>
          <span>Pending review: {pendingCount}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadSellerData()}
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

      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Net Earnings (90%)</span>
            <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${netEarnings.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Gross Sales</span>
            <TrendingUp className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${grossRevenue.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Platform Fee (10%)</span>
            <ShoppingBag className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${platformFee.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Orders</span>
            <Package className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : totalOrders}
          </p>
        </Card>
      </div>

      {/* Catalog Preview */}
      <Card className="mt-6 overflow-hidden dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Recent Assets
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Manage listings, pricing, and approval statuses.
            </p>
          </div>
          <Link
            href="/dashboard/seller/products"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            Manage all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-5 text-sm text-zinc-500">Loading catalog...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No digital assets published yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Upload your first Figma kit, template, or icon pack to start
              selling.
            </p>
            <div className="mt-4">
              <Link href="/dashboard/seller/products/new">
                <Button size="sm">Publish First Asset</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {products.slice(0, 5).map((item) => {
              const status =
                (item as Product & { status?: string }).status || "pending";
              const badgeVariant =
                status === "approved"
                  ? "success"
                  : status === "rejected"
                  ? "danger"
                  : "warning";

              return (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {item.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.category} · {item.fileType} · $
                      {(item.discountPrice ?? item.price).toFixed(2)}
                    </p>
                  </div>
                  <Badge variant={badgeVariant}>{status}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}