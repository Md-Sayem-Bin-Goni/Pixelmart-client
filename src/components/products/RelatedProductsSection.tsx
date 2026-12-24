import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "@/components/products/ProductCard";

interface RelatedProductsSectionProps {
  products: Product[];
  category?: string;
}

export function RelatedProductsSection({
  products,
  category,
}: RelatedProductsSectionProps) {
  if (products.length === 0) return null;

  const exploreHref = category
    ? `/explore?category=${encodeURIComponent(category)}`
    : "/explore";

  return (
    <section
      aria-labelledby="related-assets-heading"
      className="border-t border-border/60 py-12 sm:py-14"
    >
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {category ? `More in ${category}` : "More from the marketplace"}
          </p>
          <h2
            id="related-assets-heading"
            className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl"
          >
            Related assets
          </h2>
        </div>
        <Link
          href={exploreHref}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse all
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
