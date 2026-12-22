"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Package,
  DollarSign,
  Wallet,
  ShieldCheck,
  Clock,
  Store,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface AdminAnalyticsData {
  totalUsers?: number;
  usersCount?: number;
  totalProducts?: number;
  productsCount?: number;
  approvedProducts?: number;
  pendingProducts?: number;
  pendingSellerApplications?: number;
  pendingApplications?: number;
  totalOrders?: number;
  paidOrders?: number;
  totalRevenue?: number;
  grossRevenue?: number;
  platformRevenue?: number;
  platformFee?: number;
  sellerPayouts?: number;
  sellerPayoutTotal?: number;
  users?: {
    total?: number;
    buyers?: number;
    sellers?: number;
    admins?: number;
    blocked?: number;
  };
  products?: {
    total?: number;
    approved?: number;
    pending?: number;
    rejected?: number;
  };
  orders?: {
    total?: number;
    paid?: number;
    grossRevenue?: number;
    platformFee?: number;
    sellerPayouts?: number;
  };
  sellerApplications?: {
    pending?: number;
    approved?: number;
    rejected?: number;
  };
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalyticsData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AdminAnalyticsData>("/api/analytics/admin");
      if (res.data && typeof res.data === "object") {
        setData(res.data);
      } else {
        setData({});
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load admin analytics."
      );
      setData({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics();
  }, []);

  const totalRevenue = Number(
    data.orders?.grossRevenue ?? data.totalRevenue ?? data.grossRevenue ?? 0
  );
  const platformFee = Number(
    data.orders?.platformFee ?? data.platformRevenue ?? data.platformFee ?? 0
  );
  const sellerPayouts = Number(
    data.orders?.sellerPayouts ??
      data.sellerPayouts ??
      data.sellerPayoutTotal ??
      0
  );
  const totalUsers = Number(
    data.users?.total ?? data.totalUsers ?? data.usersCount ?? 0
  );
  const totalProducts = Number(
    data.products?.total ?? data.totalProducts ?? data.productsCount ?? 0
  );
  const pendingProducts = Number(
    data.products?.pending ?? data.pendingProducts ?? 0
  );
  const pendingApps = Number(
    data.sellerApplications?.pending ??
      data.pendingSellerApplications ??
      data.pendingApplications ??
      0
  );
  const paidOrders = Number(
    data.orders?.paid ?? data.paidOrders ?? data.orders?.total ?? data.totalOrders ?? 0
  );

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Admin Console"
      subtitle="Platform-wide revenue, moderation queues, and user oversight."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Live platform telemetry from /api/analytics/admin</span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadAnalytics()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* Primary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Gross Marketplace Volume</span>
            <DollarSign className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${totalRevenue.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Platform Revenue (10%)</span>
            <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${platformFee.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Seller Payouts (90%)</span>
            <ShoppingBag className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${sellerPayouts.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Paid Orders</span>
            <Package className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : paidOrders}
          </p>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Users</span>
            <Users className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : totalUsers}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Assets</span>
            <Package className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : totalProducts}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Pending Assets</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
            {loading ? "..." : pendingProducts}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Pending Seller Apps</span>
            <Store className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-[#4F46E5] dark:text-indigo-400">
            {loading ? "..." : pendingApps}
          </p>
        </Card>
      </div>

      {/* Action Shortcuts */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card className="flex flex-col justify-between p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Product Moderation
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Approve, reject with feedback, or archive submitted digital
              assets.
            </p>
          </div>
          <Link
            href="/dashboard/admin/products"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            Open moderation queue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="flex flex-col justify-between p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Seller Applications
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Review creator storefronts and grant seller privileges.
            </p>
          </div>
          <Link
            href="/dashboard/admin/seller-applications"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            Review applications
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="flex flex-col justify-between p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              User Management
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Search accounts, update roles, and block or unblock access.
            </p>
          </div>
          <Link
            href="/dashboard/admin/users"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            Manage users
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>
    </DashboardShell>
  );
}