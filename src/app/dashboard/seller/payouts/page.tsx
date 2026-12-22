"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  DollarSign,
  Percent,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SellerSaleRecord {
  _id: string;
  orderNumber?: string;
  productName?: string;
  grossAmount?: number;
  amount?: number;
  platformFee?: number;
  sellerPayout?: number;
  netAmount?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
}

export default function SellerPayoutsPage() {
  const [sales, setSales] = useState<SellerSaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayouts = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<
        SellerSaleRecord[] | { sales?: SellerSaleRecord[]; orders?: SellerSaleRecord[] }
      >("/api/orders/seller/sales");

      const data = res.data;
      if (Array.isArray(data)) {
        setSales(data);
      } else if (data && Array.isArray(data.sales)) {
        setSales(data.sales);
      } else if (data && Array.isArray(data.orders)) {
        setSales(data.orders);
      } else {
        setSales([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load payout history."
      );
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadPayouts();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const summary = useMemo(() => {
    let gross = 0;
    let fee = 0;
    let net = 0;
    let paidCount = 0;
    let pendingCount = 0;

    for (const row of sales) {
      const g = Number(row.grossAmount ?? row.amount ?? 0);
      const f = Number(row.platformFee ?? g * 0.1);
      const n = Number(row.sellerPayout ?? row.netAmount ?? g - f);
      const st = (row.paymentStatus || row.status || "").toLowerCase();

      gross += g;
      fee += f;
      net += n;

      if (st === "paid" || st === "completed") {
        paidCount += 1;
      } else {
        pendingCount += 1;
      }
    }

    return { gross, fee, net, paidCount, pendingCount };
  }, [sales]);

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Payouts & Earnings"
      subtitle="Track gross sales, 10% platform fee deductions, and your net creator payouts."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>90% creator revenue share · Automatic ledger sync</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/seller/settings"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Payout Settings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadPayouts()}
            disabled={loading}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Gross Sales</span>
            <DollarSign className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `$${summary.gross.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Platform Fee (10%)</span>
            <Percent className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {loading ? "..." : `-$${summary.fee.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Net Payout (90%)</span>
            <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {loading ? "..." : `$${summary.net.toFixed(2)}`}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Settled / Pending</span>
            <CheckCircle2 className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : `${summary.paidCount} / ${summary.pendingCount}`}
          </p>
        </Card>
      </div>

      {/* Ledger Table */}
      <Card className="mt-6 overflow-hidden dark:border-zinc-800 dark:bg-zinc-950">
        <div className="border-b border-zinc-200 px-5 py-3.5 text-sm font-semibold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50">
          Payout Ledger ({sales.length})
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : sales.length === 0 ? (
          <div className="p-10 text-center">
            <Clock className="mx-auto h-8 w-8 text-zinc-400" />
            <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              No payouts recorded yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Once buyers purchase your approved digital assets, your payout
              breakdown will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Order / Asset</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Gross</th>
                  <th className="px-5 py-3 text-right">Fee (10%)</th>
                  <th className="px-5 py-3 text-right">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {sales.map((row) => {
                  const gross = Number(row.grossAmount ?? row.amount ?? 0);
                  const fee = Number(row.platformFee ?? gross * 0.1);
                  const net = Number(row.sellerPayout ?? row.netAmount ?? gross - fee);
                  const st = (row.paymentStatus || row.status || "pending").toLowerCase();
                  const isPaid = st === "paid" || st === "completed";

                  return (
                    <tr
                      key={row._id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium text-zinc-950 dark:text-zinc-50">
                          {row.productName ||
                            `Order #${row.orderNumber || row._id.slice(-8)}`}
                        </div>
                        {row.createdAt && (
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            {new Date(row.createdAt).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={isPaid ? "success" : "warning"}>
                          {st}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                        ${gross.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-amber-600 dark:text-amber-400">
                        -${fee.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        ${net.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}