"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Download,
  Package,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  Receipt,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  apiFetch,
  apiFetchWithFallback,
  isApiNotFoundError,
  isApiRouteNotFoundError,
} from "@/lib/api-client";
import { confirmOrderPayment } from "@/lib/order-payment";
import { clientEnv } from "@/lib/env";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

function makeSimulatedTransactionId(): string {
  return `SIMULATED-${Date.now().toString(36).toUpperCase()}`;
}

interface OrderItem {
  productId: string;
  name?: string;
  title?: string;
  productName?: string;
  fileType?: string;
  quantity: number;
  price?: number;
  unitPrice?: number;
  lineTotal?: number;
  thumbnailUrl?: string;
}

interface OrderRecord {
  _id: string;
  orderNumber?: string;
  totalAmount?: number;
  subtotal?: number;
  paymentMethod?: string;
  paymentGateway?: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded" | string;
  status?: string;
  createdAt: string;
  items: OrderItem[];
}

interface DownloadResponse {
  downloadUrl?: string;
  url?: string;
  fileName?: string;
}

// The current API exposes /mine; the rest are legacy/alternate routes kept
// as safe fallbacks so order history still loads across deployments.
const ORDER_ENDPOINTS = [
  "/api/orders/mine",
  "/api/orders/my-orders",
  "/api/orders/me",
  "/api/orders",
];

function extractOrders(payload: unknown): OrderRecord[] {
  if (Array.isArray(payload)) return payload as OrderRecord[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["orders", "items", "results"]) {
      if (Array.isArray(record[key])) return record[key] as OrderRecord[];
    }
  }
  return [];
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [paymentFeedback, setPaymentFeedback] = useState<{
    orderId: string;
    type: "success" | "error";
    message: string;
  } | null>(null);
  const didFetchOnMount = useRef(false);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await apiFetchWithFallback<unknown>(ORDER_ENDPOINTS);
      setOrders(extractOrders(res.data));
      if (silent) setError(null);
    } catch (err) {
      setError(
        isApiNotFoundError(err)
          ? "Order history is temporarily unavailable. Please try again later."
          : err instanceof Error
            ? err.message
            : "Could not load your orders."
      );
      if (!silent) setOrders([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Guard against React Strict Mode's double-invoked effect in development.
    if (didFetchOnMount.current) return;
    didFetchOnMount.current = true;
    void fetchOrders();
  }, [fetchOrders]);

  const handleCompletePayment = async (orderId: string) => {
    setPayingOrderId(orderId);
    setPaymentFeedback(null);

    try {
      await confirmOrderPayment(
        orderId,
        makeSimulatedTransactionId()
      );
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                paymentStatus: "paid",
                status:
                  order.status === "pending" ? "completed" : order.status,
              }
            : order
        )
      );
      setPaymentFeedback({
        orderId,
        type: "success",
        message: "Payment confirmed. Your downloads are now unlocked.",
      });
      await fetchOrders(true);
    } catch (err) {
      setPaymentFeedback({
        orderId,
        type: "error",
        message: isApiRouteNotFoundError(err)
          ? "Payment confirmation endpoint is unavailable. Please try again later."
          : err instanceof Error
            ? err.message
            : "Could not confirm payment. Please try again.",
      });
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleDownload = async (orderId: string, productId: string) => {
    const key = `${orderId}:${productId}`;
    setDownloadingKey(key);
    setDownloadNotice(null);

    try {
      const res = await apiFetch<DownloadResponse>(
        `/api/orders/${orderId}/download/${productId}`
      );
      const url = res.data?.downloadUrl || res.data?.url;

      if (url) {
        const resolvedUrl = url.startsWith("/")
          ? `${clientEnv.apiUrl}${url}`
          : url;
        window.open(resolvedUrl, "_blank", "noopener,noreferrer");
        setDownloadNotice("Download started in a new tab.");
      } else {
        setDownloadNotice(
          "Download verified by server. Check your licensed file access."
        );
      }
    } catch (err) {
      setDownloadNotice(
        err instanceof Error
          ? err.message
          : "Unable to generate download link right now."
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Orders & Downloads"
      subtitle="View your purchase history and access licensed digital files."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          {loading
            ? "Syncing order history..."
            : `${orders.length} ${orders.length === 1 ? "order" : "orders"} found`}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchOrders()}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {downloadNotice && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          <span>{downloadNotice}</span>
          <button
            type="button"
            onClick={() => setDownloadNotice(null)}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <Card className="flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Once you complete checkout, your receipts and file downloads will
            appear here.
          </p>
          <div className="mt-5">
            <Link href="/explore">
              <Button>Explore Assets</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isPaid = order.paymentStatus === "paid";
            const isPending =
              order.status === "pending" ||
              order.paymentStatus === "pending";
            const isConfirmingPayment = payingOrderId === order._id;
            const orderFeedback =
              paymentFeedback?.orderId === order._id ? paymentFeedback : null;
            const orderHref = `/dashboard/orders/${order._id}`;
            const orderTotal =
              order.totalAmount ??
              order.subtotal ??
              (order.items || []).reduce((sum, item) => {
                const lineTotal =
                  item.lineTotal ??
                  (item.unitPrice ?? item.price ?? 0) * (item.quantity || 1);
                return sum + lineTotal;
              }, 0);
            const paymentLabel = order.paymentMethod || order.paymentGateway;
            const formattedDate = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "";

            return (
              <Card
                key={order._id}
                className="overflow-hidden dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <Link
                    href={orderHref}
                    className="group flex flex-wrap items-center gap-3 text-xs"
                  >
                    <span className="font-mono font-semibold text-zinc-900 underline-offset-2 group-hover:text-[#4F46E5] group-hover:underline dark:text-zinc-100 dark:group-hover:text-indigo-400">
                      #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                    </span>
                    {formattedDate && (
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {formattedDate}
                      </span>
                    )}
                    {paymentLabel && (
                      <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 font-medium uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {paymentLabel}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={isPaid ? "success" : "warning"}>
                      {isPaid ? (
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                      ) : (
                        <Clock className="mr-1 h-3 w-3" />
                      )}
                      {order.paymentStatus}
                    </Badge>
                    <span className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                      ${Number(orderTotal || 0).toFixed(2)}
                    </span>
                    {isPending && (
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={isConfirmingPayment}
                        onClick={() => void handleCompletePayment(order._id)}
                      >
                        {!isConfirmingPayment && (
                          <CreditCard className="h-3.5 w-3.5" />
                        )}
                        Complete Payment
                      </Button>
                    )}
                    <Link
                      href={orderHref}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Receipt
                    </Link>
                  </div>
                </div>

                {orderFeedback && (
                  <div
                    className={`flex items-start gap-2 border-b px-5 py-2.5 text-xs ${
                      orderFeedback.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    }`}
                  >
                    {orderFeedback.type === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{orderFeedback.message}</span>
                  </div>
                )}

                <div className="divide-y divide-zinc-100 px-5 dark:divide-zinc-800/80">
                  {(order.items || []).map((item, idx) => {
                    const itemTitle =
                      item.name ||
                      item.title ||
                      item.productName ||
                      "Licensed Digital Asset";
                    const itemPrice =
                      item.price ?? item.unitPrice ?? item.lineTotal ?? 0;
                    const key = `${order._id}:${item.productId}`;
                    const isDownloading = downloadingKey === key;

                    return (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {itemTitle}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Qty {item.quantity || 1} · $
                            {Number(itemPrice || 0).toFixed(2)}
                            {item.fileType ? ` · ${item.fileType}` : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {isPaid ? (
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={isDownloading}
                              onClick={() =>
                                void handleDownload(order._id, item.productId)
                              }
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                              <ExternalLink className="h-3 w-3 opacity-60" />
                            </Button>
                          ) : (
                            <span className="text-xs text-zinc-400">
                              Pending payment
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}