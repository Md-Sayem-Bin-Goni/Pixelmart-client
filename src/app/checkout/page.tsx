"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
  Lock,
  ShoppingBag,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { initializeSslcommerzPayment } from "@/lib/order-payment";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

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
  const { user, isBlocked } = useAuth();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user && user.role !== "buyer") {
    const dashboardHref =
      user.role === "admin" ? "/dashboard/admin" : "/dashboard/seller";

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Buyer Account Required
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Your current role (
            <span className="font-semibold uppercase">{user.role}</span>) cannot
            initiate purchases or complete checkout on PixelMart. Please sign in
            with a buyer account to purchase digital assets.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={dashboardHref}>
              <Button variant="primary">Go to My Dashboard</Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline">Browse Marketplace</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (isBlocked) {
      setError(
        "Your account is suspended. Checkout and purchases are currently disabled."
      );
      return;
    }

    if (!user || user.role !== "buyer") {
      setError("Only buyer accounts can initiate checkout.");
      return;
    }

    setError(null);
    setIsProcessing(true);

    try {
      const orderItems = items.map((item) => {
        const fields = getCartItemFields(item);
        return {
          productId: fields.productId,
          quantity: fields.quantity,
        };
      });

      const { gatewayPageURL } = await initializeSslcommerzPayment({
        items: orderItems,
        currency: "BDT",
      });

      clearCart();
      window.location.href = gatewayPageURL;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not start SSLCommerz checkout. Please try again."
      );
      setIsProcessing(false);
    }
  };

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
              Secure checkout powered exclusively by SSLCommerz.
            </p>

            <div className="mt-4">
              <div className="flex w-full items-start justify-between rounded-xl border border-[#4F46E5] bg-indigo-50/50 p-4 text-left dark:border-indigo-500 dark:bg-indigo-500/10">
                <div className="pr-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      SSLCommerz Secure Checkout
                    </span>
                    <Badge variant="brand">Only Method</Badge>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Pay with Visa, Mastercard, bKash, Nagad, Rocket, or local
                    net banking via SSLCommerz hosted checkout.
                  </p>
                </div>
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5] dark:text-indigo-400" />
              </div>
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
                  "Redirecting to SSLCommerz..."
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Buy Now — Instant License (${subtotal.toFixed(2)})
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