"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ShoppingCart,
  Package,
  Compass,
} from "lucide-react";
import { apiFetch, isApiNotFoundError } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ResolvedOrderSummary {
  _id: string;
  orderNumber?: string;
  paymentReference?: string;
  paymentStatus?: string;
  totalAmount?: number;
}

function extractOrders(payload: unknown): ResolvedOrderSummary[] {
  if (Array.isArray(payload)) return payload as ResolvedOrderSummary[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["orders", "items", "results"]) {
      if (Array.isArray(record[key])) {
        return record[key] as ResolvedOrderSummary[];
      }
    }
  }
  return [];
}

export type PaymentResultVariant = "success" | "failed" | "cancelled";

interface PaymentStatusViewProps {
  variant: PaymentResultVariant;
}

const VARIANT_CONFIG: Record<
  PaymentResultVariant,
  {
    title: string;
    description: string;
    badge: string;
    iconBg: string;
    iconColor: string;
    badgeClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    title: "Payment successful",
    description:
      "Thank you for your purchase. Your digital assets are now unlocked and ready to download from your orders dashboard.",
    badge: "Confirmed",
    iconBg: "bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
    Icon: CheckCircle2,
  },
  failed: {
    title: "Payment failed",
    description:
      "We could not complete your transaction. No charge was finalized. Please review your cart and try again with another payment method.",
    badge: "Failed",
    iconBg: "bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/30",
    iconColor: "text-rose-600 dark:text-rose-400",
    badgeClass:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
    Icon: XCircle,
  },
  cancelled: {
    title: "Payment cancelled",
    description:
      "Your checkout session was cancelled before completion. Your items are still safe in your cart whenever you are ready to finish.",
    badge: "Cancelled",
    iconBg: "bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
    Icon: AlertTriangle,
  },
};

export function PaymentStatusView({ variant }: PaymentStatusViewProps) {
  const searchParams = useSearchParams();
  const { user, isLoading: isAuthLoading } = useAuth();
  const orderId =
    searchParams.get("orderId")?.trim() ||
    searchParams.get("order_id")?.trim() ||
    "";
  const transactionId =
    searchParams.get("tran_id")?.trim() ||
    searchParams.get("tranId")?.trim() ||
    searchParams.get("transactionId")?.trim() ||
    "";
  const reason =
    searchParams.get("message")?.trim() ||
    searchParams.get("reason")?.trim() ||
    "";

  const [resolvedOrder, setResolvedOrder] =
    useState<ResolvedOrderSummary | null>(null);

  useEffect(() => {
    if (variant !== "success" || isAuthLoading || !user) return;
    if (!orderId && !transactionId) return;

    let active = true;
    let retryTimer: number | undefined;

    async function fetchResolvedOrder(): Promise<ResolvedOrderSummary | null> {
      if (orderId) {
        try {
          const res = await apiFetch<ResolvedOrderSummary>(
            `/api/orders/${encodeURIComponent(orderId)}`
          );
          if (res?.data?._id) {
            return res.data;
          }
        } catch (err) {
          if (!isApiNotFoundError(err)) {
            return null;
          }
        }
      }

      try {
        const listRes = await apiFetch<unknown>("/api/orders/mine");
        if (!active) return null;
        const orders = extractOrders(listRes?.data);
        const match = orders.find((o) => {
          if (orderId && (o._id === orderId || o.orderNumber === orderId)) {
            return true;
          }
          if (transactionId && o.paymentReference === transactionId) {
            return true;
          }
          return false;
        });
        return match ?? null;
      } catch {
        // Leave resolvedOrder null and show query metadata safely.
        return null;
      }
    }

    async function lookupOrder(isRetry: boolean) {
      const found = await fetchResolvedOrder();
      if (!active) return;

      if (found) {
        setResolvedOrder(found);
      }

      // SSLCommerz callbacks can race the redirect; re-fetch once after a
      // brief delay so a still-pending order can settle to paid.
      if (
        !isRetry &&
        found?.paymentStatus?.toLowerCase() === "pending"
      ) {
        retryTimer = window.setTimeout(() => {
          if (active) void lookupOrder(true);
        }, 2000);
      }
    }

    void lookupOrder(false);
    return () => {
      active = false;
      if (retryTimer !== undefined) {
        window.clearTimeout(retryTimer);
      }
    };
  }, [variant, isAuthLoading, user, orderId, transactionId]);

  const effectiveOrderId = resolvedOrder?._id || orderId;
  const effectiveTranId = resolvedOrder?.paymentReference || transactionId;

  const config = VARIANT_CONFIG[variant];
  const Icon = config.Icon;

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16 sm:px-6">
      <Card className="w-full p-6 sm:p-10 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${config.iconBg}`}
          >
            <Icon className={`h-7 w-7 ${config.iconColor}`} />
          </div>

          <span
            className={`mt-5 inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wider ${config.badgeClass}`}
          >
            {config.badge}
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl">
            {config.title}
          </h1>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {reason || config.description}
          </p>

          {(effectiveOrderId || effectiveTranId) && (
            <dl className="mt-6 w-full space-y-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left text-sm dark:border-zinc-800 dark:bg-zinc-900/60">
              {effectiveOrderId && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-zinc-500 dark:text-zinc-400">Order ID</dt>
                  <dd className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {resolvedOrder?.orderNumber || effectiveOrderId}
                  </dd>
                </div>
              )}
              {effectiveTranId && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    Transaction ID
                  </dt>
                  <dd className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {effectiveTranId}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            {variant === "success" ? (
              <Link
                href={
                  effectiveOrderId
                    ? `/dashboard/orders/${encodeURIComponent(effectiveOrderId)}`
                    : "/dashboard/orders"
                }
                className="w-full sm:w-auto"
              >
                <Button className="w-full sm:w-auto">
                  <Package className="h-4 w-4" />
                  {effectiveOrderId ? "View Order Receipt" : "Go to My Orders"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/cart" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto">
                  <ShoppingCart className="h-4 w-4" />
                  Return to Cart
                </Button>
              </Link>
            )}

            <Link href="/dashboard/orders" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto">
                <Package className="h-4 w-4" />
                My Orders
              </Button>
            </Link>

            <Link href="/explore" className="w-full sm:w-auto">
              <Button variant="ghost" className="w-full sm:w-auto">
                <Compass className="h-4 w-4" />
                Explore
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
}

export function PaymentStatusFallback() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16 sm:px-6">
      <div className="h-80 w-full animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
    </section>
  );
}
