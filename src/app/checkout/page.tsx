"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  Lock,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api-client";
import { confirmOrderPayment } from "@/lib/order-payment";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

type PaymentMethod = "demo" | "stripe" | "sslcommerz";

interface OrderResponse {
  _id: string;
  orderNumber?: string;
  totalAmount?: number;
  paymentStatus?: string;
  status?: string;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    id: "demo",
    title: "Instant Demo Pay",
    subtitle: "Simulate an approved payment immediately for testing.",
    badge: "Recommended",
  },
  {
    id: "stripe",
    title: "Stripe (Simulated)",
    subtitle: "Card checkout flow (Visa, Mastercard, Amex).",
    badge: "Global",
  },
  {
    id: "sslcommerz",
    title: "SSLCommerz (Simulated)",
    subtitle: "Local mobile banking & cards (bKash, Nagad, DBBL).",
    badge: "BD Local",
  },
];

function getCartItemFields(item: unknown) {
  const raw = item as Record<string, unknown>;
  const nested =
    raw.product && typeof raw.product === "object"
      ? (raw.product as Record<string, unknown>)
      : raw;

  const productId = String(
    nested._id || raw.productId || raw.id || nested.id || ""
  );
  const name = String(nested.name || raw.name || "Digital Asset");
  const thumbnailUrl = String(nested.thumbnailUrl || raw.thumbnailUrl || "");
  const fileType = String(nested.fileType || raw.fileType || "ZIP");
  const price = Number(nested.price ?? raw.price ?? 0);
  const discountPrice =
    nested.discountPrice !== undefined && nested.discountPrice !== null
      ? Number(nested.discountPrice)
      : raw.discountPrice !== undefined && raw.discountPrice !== null
      ? Number(raw.discountPrice)
      : undefined;
  const quantity = Number(raw.quantity ?? 1);

  const hasDiscount =
    discountPrice !== undefined &&
    discountPrice >= 0 &&
    discountPrice < price;

  const unitPrice = hasDiscount ? discountPrice : price;

  return {
    productId,
    name,
    thumbnailUrl,
    fileType,
    unitPrice,
    quantity,
    lineTotal: unitPrice * quantity,
  };
}

function CheckoutContent() {
  const { items, subtotal, totalItems, clearCart } = useCart();
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("demo");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderResponse | null>(
    null
  );
  const [confirmationWarning, setConfirmationWarning] = useState<
    string | null
  >(null);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setError(null);
    setConfirmationWarning(null);
    setIsProcessing(true);

    try {
      const orderItems = items.map((item) => {
        const fields = getCartItemFields(item);
        return {
          productId: fields.productId,
          quantity: fields.quantity,
        };
      });

      const res = await apiFetch<OrderResponse>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: orderItems,
          currency: "USD",
          paymentGateway: paymentMethod,
        }),
      });

      const createdOrder = res.data;
      if (!createdOrder?._id) {
        throw new Error(
          "The server did not return an order reference. Please try again."
        );
      }

      let finalOrder: OrderResponse = createdOrder;

      if (createdOrder.paymentStatus !== "paid") {
        try {
          const confirmation = await confirmOrderPayment(
            createdOrder._id,
            `SIM-${paymentMethod.toUpperCase()}-${Date.now()}`
          );
          const confirmed = confirmation.data;
          finalOrder = {
            ...createdOrder,
            ...(confirmed ?? {}),
            paymentStatus: confirmed?.paymentStatus || "paid",
          };
        } catch (confirmErr) {
          setConfirmationWarning(
            `Order ${
              createdOrder.orderNumber || createdOrder._id
            } was created, but payment confirmation failed: ${
              confirmErr instanceof Error
                ? confirmErr.message
                : "unknown error"
            }. Use Complete Payment from My Orders to finish payment.`
          );
          finalOrder = {
            ...createdOrder,
            paymentStatus: createdOrder.paymentStatus || "pending",
          };
        }
      }

      setCompletedOrder(finalOrder);
      clearCart();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Checkout failed. Please verify your cart and try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (completedOrder) {
    const orderStatus = completedOrder.paymentStatus || "paid";
    const isOrderPaid = orderStatus === "paid";
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
              isOrderPaid
                ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                : "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
            }`}
          >
            {isOrderPaid ? (
              <CheckCircle2 className="h-7 w-7" />
            ) : (
              <AlertCircle className="h-7 w-7" />
            )}
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {isOrderPaid ? "Order Confirmed" : "Order Created — Payment Pending"}
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {isOrderPaid ? (
              <>
                Your payment via{" "}
                <span className="font-semibold uppercase text-zinc-900 dark:text-zinc-100">
                  {paymentMethod}
                </span>{" "}
                has been processed. Your digital assets are now ready.
              </>
            ) : (
              <>
                Your order was created, but the{" "}
                <span className="font-semibold uppercase text-zinc-900 dark:text-zinc-100">
                  {paymentMethod}
                </span>{" "}
                payment has not been confirmed yet.
              </>
            )}
          </p>

          {confirmationWarning && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{confirmationWarning}</span>
            </div>
          )}

          <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left text-sm dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center justify-between py-1">
              <span className="text-zinc-500 dark:text-zinc-400">
                Order Reference
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {completedOrder.orderNumber || completedOrder._id}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-zinc-500 dark:text-zinc-400">Status</span>
              <Badge variant={isOrderPaid ? "success" : "warning"}>
                {orderStatus}
              </Badge>
            </div>
            <div className="flex items-center justify-between border-t border-zinc-200 pt-2.5 mt-2 dark:border-zinc-800">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Total Charged
              </span>
              <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                ${Number(completedOrder.totalAmount ?? subtotal).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/orders">
              <Button className="w-full sm:w-auto">
                {isOrderPaid ? "View My Orders" : "Complete Payment in My Orders"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline" className="w-full sm:w-auto">
                Continue Exploring
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Nothing to check out
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Add at least one digital asset to your cart before proceeding to
            checkout.
          </p>
          <div className="mt-6">
            <Link href="/explore">
              <Button>Browse Marketplace</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cart
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Complete your order as{" "}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {user?.email}
          </span>
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Payment Selection */}
        <div className="space-y-6 lg:col-span-7">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Payment Method
              </h2>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Select a payment gateway. All transactions are simulated safely in
              this environment.
            </p>

            <div className="mt-4 space-y-3">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPaymentMethod(option.id)}
                    className={`flex w-full items-start justify-between rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[#4F46E5] bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-500/10"
                        : "border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div className="pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {option.title}
                        </span>
                        <Badge variant={selected ? "brand" : "default"}>
                          {option.badge}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {option.subtitle}
                      </p>
                    </div>
                    <span
                      className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-[#4F46E5] bg-[#4F46E5]"
                          : "border-zinc-300 dark:border-zinc-700"
                      }`}
                    >
                      {selected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              Prices, discounts, and 90/10 seller revenue splits are calculated
              authoritatively on the PixelMart server.
            </span>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <Card className="sticky top-20 p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Order Summary ({totalItems})
            </h2>

            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {items.map((item, idx) => {
                const f = getCartItemFields(item);
                return (
                  <li
                    key={`${f.productId}-${idx}`}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {f.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL
                        <img
                          src={f.thumbnailUrl}
                          alt={f.name}
                          className="h-11 w-14 shrink-0 rounded-md border border-zinc-200 object-cover dark:border-zinc-800"
                        />
                      ) : (
                        <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-[10px] font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                          {f.fileType}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {f.name}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Qty {f.quantity} · {f.fileType}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      ${f.lineTotal.toFixed(2)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                <dt>Platform Fee</dt>
                <dd className="text-emerald-600 dark:text-emerald-400">
                  Included
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50">
                <dt>Total Due</dt>
                <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <Button
                type="submit"
                isLoading={isProcessing}
                className="w-full"
              >
                {isProcessing ? (
                  "Processing Payment..."
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Pay ${subtotal.toFixed(2)} Now
                  </>
                )}
              </Button>
            </div>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <Sparkles className="h-3 w-3" />
              Instant access unlocked immediately after confirmation
            </p>
          </Card>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RoleGuard allowedRoles={["buyer", "seller", "admin"]}>
      <CheckoutContent />
    </RoleGuard>
  );
}