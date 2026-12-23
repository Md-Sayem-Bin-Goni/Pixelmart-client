"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { getItemKey, useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function CartPage() {
  const { user, isLoading } = useAuth();
  const { items, totalItems, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {isLoading ? "Loading your cart" : "Sign in to view your cart"}
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {isLoading
              ? "Checking your session..."
              : "Sign in to see items saved in your cart and continue to checkout."}
          </p>
          {!isLoading && (
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Create account
              </Link>
            </div>
          )}
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Explore vetted UI kits, Next.js starters, icons, and digital assets
            to build your order.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
            >
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 border-b border-zinc-200 pb-5 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue shopping
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {totalItems} {totalItems === 1 ? "item" : "items"} ready for
            checkout
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 sm:self-auto"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-8">
          {items.map((item) => {
            const itemKey = getItemKey(item);
            const unitPrice = item.unitPrice;
            const lineTotal = unitPrice * item.quantity;

            return (
              <Card
                key={itemKey}
                className="flex flex-col gap-4 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.slug || item.productId}`}
                  className="h-24 w-full shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 sm:w-32"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
                  <img
                    src={item.thumbnailUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.fileType && (
                      <Badge variant="default">{item.fileType}</Badge>
                    )}
                  </div>
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    className="mt-1.5 block truncate text-base font-semibold text-zinc-950 hover:text-[#4F46E5] dark:text-zinc-50 dark:hover:text-indigo-400"
                  >
                    {item.name}
                  </Link>
                  {item.sellerName && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                      by {item.sellerName}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800/80 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-right">
                    <p className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                      ${lineTotal.toFixed(2)}
                    </p>
                    <p className="text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      ${unitPrice.toFixed(2)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(itemKey, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 items-center justify-center text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(itemKey, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 items-center justify-center text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(itemKey)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-800 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <Card className="sticky top-20 p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              Order Summary
            </h2>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                <dt>Items ({totalItems})</dt>
                <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                <dt>Delivery</dt>
                <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                  Instant Digital
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50">
                <dt>Estimated Total</dt>
                <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <Link href="/checkout" className="block">
                <Button className="w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                Final pricing, discounts, and revenue split are verified
                authoritatively by the PixelMart server at checkout.
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}