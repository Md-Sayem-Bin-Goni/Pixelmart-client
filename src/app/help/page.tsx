"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ShieldCheck,
  Store,
  Download,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AiRecommendationsSection } from "@/components/products/AiRecommendationsSection";

interface FaqItem {
  id: string;
  category: "Buyers" | "Creators" | "Licensing & Payouts";
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "dl-1",
    category: "Buyers",
    question: "How do I access my purchased digital assets after checkout?",
    answer:
      "Once payment succeeds, go to Dashboard → Orders (/dashboard/orders) or open the Order Receipt (/dashboard/orders/[id]) to download your files and inspect license details.",
  },
  {
    id: "dl-2",
    category: "Buyers",
    question: "Can I leave a rating and review on an asset I explored?",
    answer:
      "Yes. Sign in and open any product page (/products/[slug]) to submit a 1–5 star rating and feedback in the Buyer Reviews section.",
  },
  {
    id: "sl-1",
    category: "Creators",
    question: "How do I become a verified PixelMart seller?",
    answer:
      "Navigate to Become a Seller (/dashboard/become-seller), submit your studio details and portfolio link, and wait for admin approval in the Seller Applications review queue.",
  },
  {
    id: "sl-2",
    category: "Creators",
    question: "Why is my newly created asset not visible on /explore yet?",
    answer:
      "New submissions go through moderation first. Once an admin approves the asset in the moderation queue, it becomes publicly listed on /explore and your storefront.",
  },
  {
    id: "py-1",
    category: "Licensing & Payouts",
    question: "What is the platform revenue split for creators?",
    answer:
      "PixelMart retains a 10% platform fee on completed sales, and 90% is attributed to the creator ledger under Dashboard → Payouts (/dashboard/seller/payouts).",
  },
  {
    id: "py-2",
    category: "Licensing & Payouts",
    question: "Where can I update my storefront branding and payout account?",
    answer:
      "Open Store Settings (/dashboard/seller/settings) from the seller dashboard sidebar to update your store name, tagline, bio, and preferred payout channel.",
  },
];

const CATEGORIES: Array<"All" | FaqItem["category"]> = [
  "All",
  "Buyers",
  "Creators",
  "Licensing & Payouts",
];

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<"All" | FaqItem["category"]>("All");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <HelpCircle className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
          PixelMart Help Center
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Frequently Asked Questions
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Quick answers for digital asset downloads, creator moderation,
          licensing, and payouts.
        </p>
      </div>

      {/* AI Asset Finder */}
      <section className="mb-8" aria-label="AI Asset Finder">
        <AiRecommendationsSection compact />
      </section>

      {/* Search & Category Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950 sm:w-80">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help topics..."
            className="w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#4F46E5] text-white"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <Card className="p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            No matching questions found. Try clearing your search filter.
          </Card>
        ) : (
          filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <Card
                key={item.id}
                className="overflow-hidden dark:border-zinc-800 dark:bg-zinc-950"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="space-y-1">
                    <Badge variant="default">{item.category}</Badge>
                    <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {item.question}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-zinc-200 px-5 py-3.5 text-sm leading-relaxed text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                    {item.answer}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Quick Action Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link href="/explore">
          <Card className="flex h-full flex-col justify-between p-4 transition-colors hover:border-[#4F46E5]/50 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              <Download className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              Explore Assets
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              Browse catalog <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Card>
        </Link>

        <Link href="/dashboard/become-seller">
          <Card className="flex h-full flex-col justify-between p-4 transition-colors hover:border-[#4F46E5]/50 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Open a Store
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              Apply as creator <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Card>
        </Link>

        <Link href="/dashboard/security">
          <Card className="flex h-full flex-col justify-between p-4 transition-colors hover:border-[#4F46E5]/50 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              <ShieldCheck className="h-4 w-4 text-amber-500" />
              Account Security
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              Check session <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Card>
        </Link>
      </div>
    </main>
  );
}