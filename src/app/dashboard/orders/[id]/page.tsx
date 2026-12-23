"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  FileArchive,
  RefreshCw,
  AlertCircle,
  Receipt,
  CreditCard,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  apiFetch,
  apiFetchWithFallback,
  isApiNotFoundError,
} from "@/lib/api-client";
import { confirmOrderPayment } from "@/lib/order-payment";
import {
  downloadFromEndpoint,
  DownloadRequestError,
  type DownloadOutcome,
} from "@/lib/download";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

interface OrderItemRecord {
  productId?: string;
  productSlug?: string;
  name?: string;
  title?: string;
  price?: number;
  quantity?: number;
  fileType?: string;
  downloadUrl?: string;
}

interface OrderDetailRecord {
  _id: string;
  orderNumber?: string;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  totalAmount?: number;
  subtotal?: number;
  createdAt?: string;
  items?: OrderItemRecord[];
}

function OrderReceiptSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
    </div>
  );
}

export default function OrderReceiptPage() {
  return (
    <Suspense fallback={<OrderReceiptSkeleton />}>
      <OrderReceiptContent />
    </Suspense>
  );
}

function OrderReceiptContent() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id || "";

  const [order, setOrder] = useState<OrderDetailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [downloadToast, setDownloadToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<OrderDetailRecord>(`/api/orders/${orderId}`);
      if (res.data && res.data._id) {
        setOrder(res.data);
        return;
      }
      throw new Error("Order details not found.");
    } catch (err) {
      if (isApiNotFoundError(err)) {
        try {
          const listRes = await apiFetchWithFallback<
            OrderDetailRecord[] | { orders?: OrderDetailRecord[] }
          >([
            "/api/orders/mine",
            "/api/orders/my",
            "/api/orders/my-orders",
            "/api/orders/me",
          ]);
          const list = Array.isArray(listRes.data)
            ? listRes.data
            : listRes.data?.orders || [];
          const found = list.find((o) => o._id === orderId);
          if (found) {
            setOrder(found);
            return;
          }
          setError("Order not found in your order history.");
          setOrder(null);
          return;
        } catch {
          // fall through to original error
        }
      }
      setError(
        err instanceof Error ? err.message : "Could not load order receipt."
      );
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!order) return;
    setIsConfirmingPayment(true);
    setFeedback(null);

    try {
      const res = await confirmOrderPayment(
        order._id,
        `SIMULATED-${Date.now().toString(36).toUpperCase()}`
      );
      const confirmed = res.data;
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              ...(confirmed ?? {}),
              paymentStatus: confirmed?.paymentStatus || "paid",
              status:
                prev.status === "pending" ? "completed" : prev.status,
            }
          : prev
      );
      setFeedback({
        type: "success",
        message: "Payment confirmed. Your downloads are now unlocked.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not confirm payment. Please try again.",
      });
    } finally {
      setIsConfirmingPayment(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOrder();
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const handleDownload = async (item: OrderItemRecord, idx: number) => {
    const key = `${item.productId || idx}`;
    const itemTitle = item.name || item.title || "Digital Asset";
    const fallback = {
      productName: itemTitle,
      productId: item.productId,
      fileType: item.fileType,
    };
    setDownloadingKey(key);
    setDownloadToast(null);

    if (isPending) {
      setDownloadToast({
        type: "error",
        message:
          "This order is still pending payment. Complete payment to unlock downloads.",
      });
      setDownloadingKey(null);
      return;
    }

    try {
      let outcome: DownloadOutcome;

      if (item.downloadUrl) {
        outcome = await downloadFromEndpoint(item.downloadUrl, fallback);
      } else {
        const query = item.productId
          ? `?productId=${encodeURIComponent(item.productId)}`
          : "";
        try {
          outcome = await downloadFromEndpoint(
            `/api/orders/${orderId}/download${query}`,
            fallback
          );
        } catch (err) {
          // Legacy fallback only when the orders download route itself is absent.
          if (
            err instanceof DownloadRequestError &&
            err.status === 404 &&
            /route not found/i.test(err.message) &&
            item.productId
          ) {
            outcome = await downloadFromEndpoint(
              `/api/products/${encodeURIComponent(item.productId)}/download`,
              fallback
            );
          } else {
            throw err;
          }
        }
      }

      setDownloadToast({
        type: "success",
        message:
          outcome.kind === "receipt"
            ? `License receipt downloaded for ${itemTitle}.`
            : `Download started for ${itemTitle}.`,
      });
    } catch (err) {
      setDownloadToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not download this file.",
      });
    } finally {
      setDownloadingKey(null);
    }
  };

  const statusLabel = order?.paymentStatus || order?.status || "paid";
  const isPending =
    order?.status === "pending" || order?.paymentStatus === "pending";
  const computedTotal =
    order?.totalAmount ??
    order?.subtotal ??
    (order?.items || []).reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Order Receipt"
      subtitle="Verify payment status, license items, and asset downloads."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadOrder()}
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

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
      ) : error || !order ? (
        <Card className="p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Unable to load order
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {error || "Order not found."}
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-[#4F46E5] dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
                  <Receipt className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      Order #{order.orderNumber || order._id.slice(-8)}
                    </h2>
                    <Badge
                      variant={
                        statusLabel === "paid" || statusLabel === "completed"
                          ? "success"
                          : "warning"
                      }
                    >
                      {statusLabel}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    ID: {order._id}
                    {order.paymentMethod
                      ? ` · Method: ${order.paymentMethod}`
                      : ""}
                    {order.createdAt
                      ? ` · ${new Date(order.createdAt).toLocaleString()}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Total</p>
                <p className="text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  ${Number(computedTotal).toFixed(2)}
                </p>
              </div>
            </div>

            {isPending && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                <span>
                  This order is still awaiting payment confirmation. Complete
                  payment to unlock downloads.
                </span>
                <Button
                  size="sm"
                  variant="primary"
                  isLoading={isConfirmingPayment}
                  onClick={() => void handleConfirmPayment()}
                >
                  {!isConfirmingPayment && (
                    <CreditCard className="h-3.5 w-3.5" />
                  )}
                  Complete Payment
                </Button>
              </div>
            )}
          </Card>

          <Card className="overflow-hidden dark:border-zinc-800 dark:bg-zinc-950">
            <div className="border-b border-zinc-200 px-5 py-3.5 text-sm font-semibold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50">
              Purchased Assets ({order.items?.length || 0})
            </div>

            {!order.items || order.items.length === 0 ? (
              <div className="p-6 text-sm text-zinc-500 dark:text-zinc-400">
                No line items attached to this order.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {order.items.map((item, idx) => {
                  const key = `${item.productId || idx}`;
                  const title = item.name || item.title || "Digital Asset";
                  return (
                    <div
                      key={key}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <FileArchive className="h-5 w-5 shrink-0 text-zinc-400" />
                        <div>
                          <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                            {title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Qty: {item.quantity || 1} · $
                            {Number(item.price || 0).toFixed(2)}
                            {item.fileType ? ` · ${item.fileType}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.productSlug && (
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          >
                            View Asset
                          </Link>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={downloadingKey === key}
                          onClick={() => void handleDownload(item, idx)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingKey === key
                            ? "Downloading..."
                            : "Download"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {downloadToast && (
        <Toast
          message={downloadToast.message}
          variant={downloadToast.type}
          onDismiss={() => setDownloadToast(null)}
        />
      )}
    </DashboardShell>
  );
}