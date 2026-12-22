"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  DollarSign,
  Receipt,
  TrendingUp,
  RefreshCw,
  Search,
  AlertCircle,
  Wallet,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SellerSaleItem {
  productId?: string;
  name?: string;
  title?: string;
  quantity?: number;
  unitPrice?: number;
  price?: number;
  subtotal?: number;
}

interface SellerSaleRecord {
  _id: string;
  orderNumber?: string;
  createdAt?: string;
  currency?: "USD" | "BDT" | string;
  paymentGateway?: "stripe" | "sslcommerz" | "demo" | string;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded" | string;
  buyerName?: string;
  buyerEmail?: string;
  buyer?: {
    name?: string;
    email?: string;
  };
  items?: SellerSaleItem[];
  grossAmount?: number;
  platformFee?: number;
  sellerPayoutTotal?: number;
  netEarnings?: number;
  totalAmount?: number;
}

interface SellerSalesResponse {
  summary?: {
    totalOrders?: number;
    grossSales?: number;
    platformFee?: number;
    sellerPayouts?: number;
    sellerPayoutTotal?: number;
  };
  sales?: SellerSaleRecord[];
}

type CurrencyFilter = "ALL" | "USD" | "BDT";

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSaleRecord[]>([]);
  const [summary, setSummary] = useState<SellerSalesResponse["summary"]>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const loadSales = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<SellerSalesResponse | SellerSaleRecord[]>(
        "/api/orders/seller/sales"
      );
      const data = res.data;

      if (Array.isArray(data)) {
        setSales(data);
        setSummary({});
      } else if (data && typeof data === "object") {
        setSales(Array.isArray(data.sales) ? data.sales : []);
        setSummary(data.summary ?? {});
      } else {
        setSales([]);
        setSummary({});
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load seller sales ledger."
      );
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadSales();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sales.filter((row) => {
      const currency = (row.currency || "USD").toUpperCase();
      if (currencyFilter !== "ALL" && currency !== currencyFilter) {
        return false;
      }

      if (!q) return true;
      const buyerName = (row.buyerName || row.buyer?.name || "").toLowerCase();
      const buyerEmail = (
        row.buyerEmail ||
        row.buyer?.email ||
        ""
      ).toLowerCase();
      const orderRef = (row.orderNumber || row._id || "").toLowerCase();
      const itemNames = (row.items || [])
        .map((i) => (i.name || i.title || "").toLowerCase())
        .join(" ");

      return (
        buyerName.includes(q) ||
        buyerEmail.includes(q) ||
        orderRef.includes(q) ||
        itemNames.includes(q)
      );
    });
  }, [sales, currencyFilter, searchQuery]);

  const computedTotals = useMemo(() => {
    const fallbackGross = filteredSales.reduce(
      (sum, row) =>
        sum + Number(row.grossAmount ?? row.totalAmount ?? 0),
      0
    );
    const fallbackFee = filteredSales.reduce(
      (sum, row) => sum + Number(row.platformFee ?? fallbackGross * 0.1),
      0
    );
    const fallbackNet = filteredSales.reduce(
      (sum, row) =>
        sum +
        Number(
          row.sellerPayoutTotal ?? row.netEarnings ?? fallbackGross * 0.9
        ),
      0
    );

    const useSummary = currencyFilter === "ALL" && !searchQuery.trim();

    return {
      ordersCount: useSummary
        ? Number(summary?.totalOrders ?? filteredSales.length)
        : filteredSales.length,
      gross: useSummary
        ? Number(summary?.grossSales ?? fallbackGross)
        : fallbackGross,
      fee: useSummary
        ? Number(summary?.platformFee ?? fallbackFee)
        : fallbackFee,
      net: useSummary
        ? Number(
            summary?.sellerPayouts ??
              summary?.sellerPayoutTotal ??
              fallbackNet
          )
        : fallbackNet,
    };
  }, [filteredSales, summary, currencyFilter, searchQuery]);

  const formatMoney = (amount: number, currency = "USD") => {
    const code = currency.toUpperCase();
    if (code === "BDT") {
      return `৳${amount.toFixed(2)}`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "paid":
        return "success" as const;
      case "refunded":
      case "failed":
        return "danger" as const;
      default:
        return "warning" as const;
    }
  };

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Sales & Order Ledger"
      subtitle="Paid orders containing your digital assets, fee breakdown, and buyer references."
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
              placeholder="Search order, buyer, asset..."
              className="w-52 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(["ALL", "USD", "BDT"] as CurrencyFilter[]).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrencyFilter(curr)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  currencyFilter === curr
                    ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-950 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadSales()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Net Seller Payout</span>
            <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading
              ? "..."
              : formatMoney(
                  computedTotals.net,
                  currencyFilter === "BDT" ? "BDT" : "USD"
                )}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Gross Sales</span>
            <TrendingUp className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading
              ? "..."
              : formatMoney(
                  computedTotals.gross,
                  currencyFilter === "BDT" ? "BDT" : "USD"
                )}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Platform Fee (10%)</span>
            <DollarSign className="h-4 w-4 text-zinc-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading
              ? "..."
              : formatMoney(
                  computedTotals.fee,
                  currencyFilter === "BDT" ? "BDT" : "USD"
                )}
          </p>
        </Card>

        <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Completed Orders</span>
            <Receipt className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
            {loading ? "..." : computedTotals.ordersCount}
          </p>
        </Card>
      </div>

      {error && (
        <Card className="mb-5 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* Ledger List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredSales.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No sales records yet
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Completed buyer checkouts containing your digital assets will appear
            here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredSales.map((row) => {
            const currency = (row.currency || "USD").toUpperCase();
            const buyerLabel =
              row.buyerName ||
              row.buyer?.name ||
              row.buyerEmail ||
              row.buyer?.email ||
              "Verified Buyer";
            const gross = Number(row.grossAmount ?? row.totalAmount ?? 0);
            const payout = Number(
              row.sellerPayoutTotal ?? row.netEarnings ?? gross * 0.9
            );

            return (
              <Card
                key={row._id}
                className="p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        #{row.orderNumber || row._id.slice(-8).toUpperCase()}
                      </span>
                      <Badge variant={getStatusBadge(row.paymentStatus)}>
                        {row.paymentStatus || "paid"}
                      </Badge>
                      {row.paymentGateway && (
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium uppercase text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                          {row.paymentGateway}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {buyerLabel}
                    </p>

                    {row.items && row.items.length > 0 && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {row.items
                          .map(
                            (item) =>
                              `${item.name || item.title || "Asset"} ×${
                                item.quantity || 1
                              }`
                          )
                          .join(" · ")}
                      </p>
                    )}

                    {row.createdAt && (
                      <p className="text-[11px] text-zinc-400">
                        {new Date(row.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Net Payout
                    </p>
                    <p className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatMoney(payout, currency)}
                    </p>
                    <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                      Gross: {formatMoney(gross, currency)}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}