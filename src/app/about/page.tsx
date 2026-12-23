import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles, Store, ArrowRight, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "About — PixelMart",
  description:
    "Learn about PixelMart, our curated digital product marketplace, quality review standards, and creator revenue split.",
};

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Admin-Vetted Quality",
    description:
      "Every submitted UI kit, template, icon pack, and font is reviewed before it appears on /explore to ensure clean structure and real deliverables.",
  },
  {
    icon: Store,
    title: "Fair 90/10 Creator Split",
    description:
      "Independent studios and solo makers keep 90% of every completed sale, while a flat 10% fee powers hosting, moderation, and payment verification.",
  },
  {
    icon: Download,
    title: "Instant Licensed Access",
    description:
      "Totals and payment statuses are verified server-side, unlocking instant licensed downloads and receipts right inside your orders dashboard.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <div className="space-y-4 border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <Sparkles className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
          About PixelMart
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
          Craft-grade digital assets for builders and independent studios.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
          PixelMart is a curated digital marketplace connecting product designers,
          frontend engineers, and creative studios with buyers who want vetted,
          production-ready tools—without digging through cluttered directories.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <Card
              key={pillar.title}
              className="p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[#4F46E5] dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {pillar.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {pillar.description}
              </p>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8 flex flex-col items-start justify-between gap-4 p-6 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Ready to explore or publish your work?
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Browse our approved catalog or apply to open a creator storefront.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
          >
            Explore Assets
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/become-seller"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Become a Seller
          </Link>
        </div>
      </Card>
    </main>
  );
}
