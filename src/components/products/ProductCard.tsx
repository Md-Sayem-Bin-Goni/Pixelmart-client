"use client";

import React from "react";
import Link from "next/link";
import { Star, ShoppingBag, ArrowUpRight } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? product.discountPrice! : product.price;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600">
      <Link
        href={`/products/${product.slug || product._id}`}
        className="relative block aspect-[4/3] overflow-hidden border-b border-zinc-100 bg-zinc-100 dark:border-zinc-800/80 dark:bg-zinc-900"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-md border border-zinc-200/80 bg-white/95 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-900 backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100">
            {product.fileType}
          </span>
          {hasDiscount && (
            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              Sale
            </span>
          )}
        </div>
        <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white/95 text-zinc-900 opacity-0 transition-opacity group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span className="truncate">{product.category}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-zinc-700 dark:text-zinc-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : "New"}
            </span>
          </div>

          <Link
            href={`/products/${product.slug || product._id}`}
            className="mt-1.5 block line-clamp-1 text-[15px] font-semibold tracking-tight text-zinc-950 transition-colors hover:text-[#4F46E5] dark:text-zinc-50 dark:hover:text-indigo-400"
          >
            {product.name}
          </Link>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              ${displayPrice}
            </span>
            {hasDiscount && (
              <span className="text-xs tabular-nums text-zinc-400 line-through">
                ${product.price}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:border-[#4F46E5] hover:bg-[#4F46E5] hover:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-indigo-500 dark:hover:bg-indigo-500"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}