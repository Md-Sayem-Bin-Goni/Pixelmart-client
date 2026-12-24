import { Suspense } from "react";
import { ProductDetailsClient } from "@/components/products/ProductDetailsClient";
import { ProductReviewsSection } from "@/components/products/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/products/RelatedProductsSection";
import { clientEnv } from "@/lib/env";
import type { Product } from "@/types";

function ProductDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mb-6 h-4 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-12">
        <div className="space-y-4">
          <div className="aspect-[16/10] w-full animate-pulse rounded-xl border border-border/60 bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted/60" />
        </div>
        <div className="h-[28rem] animate-pulse rounded-xl border border-border/60 bg-muted/60" />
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

async function fetchRelatedProducts(product: Product): Promise<Product[]> {
  if (!product.category) return [];

  const isCurrentProduct = (candidate: Product) =>
    candidate._id === product._id || candidate.slug === product.slug;

  try {
    const query = new URLSearchParams({
      category: product.category,
      sort: "popular",
      limit: "5",
    });
    const res = await fetch(
      `${clientEnv.apiUrl}/api/products?${query.toString()}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (res.ok) {
      const payload = (await res.json()) as { data?: Product[] } | null;
      const list = Array.isArray(payload?.data) ? payload.data : [];
      const related = list.filter((item) => !isCurrentProduct(item)).slice(0, 4);
      if (related.length > 0) return related;
    }

    const featuredRes = await fetch(`${clientEnv.apiUrl}/api/products/featured`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!featuredRes.ok) return [];
    const featuredPayload = (await featuredRes.json()) as {
      data?: Product[];
    } | null;
    const featured = Array.isArray(featuredPayload?.data)
      ? featuredPayload.data
      : [];
    return featured.filter((item) => !isCurrentProduct(item)).slice(0, 4);
  } catch {
    return [];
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
  const relatedProducts = product ? await fetchRelatedProducts(product) : [];

  return (
    <>
      <ProductDetailsClient
        slug={slug}
        initialProduct={product ?? undefined}
      />
      {hasValidProductId && productId && (
        <div className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
          <ProductReviewsSection productId={productId} />
        </div>
      )}
      {relatedProducts.length > 0 && product && (
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <RelatedProductsSection
            products={relatedProducts}
            category={product.category}
          />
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
