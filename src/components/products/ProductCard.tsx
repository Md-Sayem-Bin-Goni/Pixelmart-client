"use client";

import React from "react";
import Link from "next/link";
import { Star, ShoppingBag } from "lucide-react";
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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_8px_24px_rgba(9,9,11,0.05)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.28)]">
      <Link
        href={`/products/${product.slug || product._id}`}
        className="relative block aspect-[16/10] overflow-hidden border-b border-border/60 bg-muted"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic external thumbnail URL */}
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          loading="lazy"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-md bg-foreground px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-background">
            Sale
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
          <span className="truncate font-medium uppercase tracking-[0.08em]">
            {product.category}
            {product.fileType ? (
              <span className="text-muted-foreground/60"> · {product.fileType}</span>
            ) : null}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Star className="h-3 w-3 fill-current text-muted-foreground" />
            {product.averageRating > 0
              ? product.averageRating.toFixed(1)
              : "New"}
          </span>
        </div>

        <Link
          href={`/products/${product.slug || product._id}`}
          className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-[-0.01em] text-foreground underline-offset-4 transition-colors hover:underline hover:decoration-border"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
          by {product.sellerName || "PixelMart creator"}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="text-[15px] font-semibold tabular-nums text-foreground">
              ${displayPrice}
            </span>
            {hasDiscount && (
              <span className="text-xs tabular-nums text-muted-foreground line-through">
                ${product.price}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border/60 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
