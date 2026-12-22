import { Suspense } from "react";
import { ProductDetailsClient } from "@/components/products/ProductDetailsClient";
import { ProductReviewsSection } from "@/components/products/ProductReviewsSection";
import { clientEnv } from "@/lib/env";
import type { Product } from "@/types";

function ProductDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7" />
        <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5" />
      </div>
    </div>
  );
}

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(
      `${clientEnv.apiUrl}/api/products/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!res.ok) return null;

    const payload = (await res.json()) as { data?: Product } | null;
    return payload?.data ?? null;
  } catch {
    return null;
  }
}

async function ProductDetailsLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  const productId = product?._id;
  const hasValidProductId =
    typeof productId === "string" && productId.trim().length > 0;

  return (
    <>
      <ProductDetailsClient
        slug={slug}
        initialProduct={product ?? undefined}
      />
      {hasValidProductId && productId && (
        <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <ProductReviewsSection productId={productId} />
        </div>
      )}
    </>
  );
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsLoader params={params} />
    </Suspense>
  );
}
