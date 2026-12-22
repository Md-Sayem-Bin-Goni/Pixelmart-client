"use client";

import React, { useEffect, useState } from "react";
import {
  Store,
  CreditCard,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type PayoutMethod = "stripe" | "bank" | "bkash" | "nagad";

interface SellerSettingsState {
  storeName: string;
  tagline: string;
  bio: string;
  portfolioUrl: string;
  payoutMethod: PayoutMethod;
  payoutAccount: string;
}

const STORAGE_KEY = "pixelmart_seller_settings_v1";

export default function SellerSettingsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState<SellerSettingsState>({
    storeName: "",
    tagline: "",
    bio: "",
    portfolioUrl: "",
    payoutMethod: "stripe",
    payoutAccount: "",
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SellerSettingsState>;
          setForm((prev) => ({
            ...prev,
            ...parsed,
            storeName: parsed.storeName || user?.name || "",
          }));
          return;
        }
      } catch {
        // ignore storage errors
      }

      if (user?.name) {
        setForm((prev) => ({
          ...prev,
          storeName: prev.storeName || user.name,
        }));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [user]);

  const handleChange = <K extends keyof SellerSettingsState>(
    key: K,
    value: SellerSettingsState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));

      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.storeName.trim() || user?.name,
          bio: form.bio.trim(),
        }),
      }).catch(() => {
        // Keep local settings even if optional fields aren't persisted on backend
      });

      setFeedback({
        type: "success",
        message: "Store settings saved successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not save store settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  const storeSlug = encodeURIComponent(
    (form.storeName || user?.name || "studio")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
  );

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Store Settings"
      subtitle="Configure your creator storefront branding and payout preferences."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Store className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
          <span>Public storefront preview linked to /sellers/{storeSlug}</span>
        </div>

        <Link
          href={`/sellers/${storeSlug}`}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Preview Storefront
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {feedback && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Storefront Profile
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Shown to buyers browsing your digital asset catalog.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Store Name
              </label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => handleChange("storeName", e.target.value)}
                placeholder="e.g. Sayem UI Studio"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => handleChange("tagline", e.target.value)}
                placeholder="Production-ready Figma & Next.js kits"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Store Bio
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              placeholder="Tell buyers about your design systems, code quality, and support..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Portfolio / Website URL
            </label>
            <input
              type="url"
              value={form.portfolioUrl}
              onChange={(e) => handleChange("portfolioUrl", e.target.value)}
              placeholder="https://yourstudio.com"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </Card>

        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Payout Preferences
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            PixelMart retains a 10% platform fee; 90% goes to your creator payout
            account.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Payout Method
              </label>
              <select
                value={form.payoutMethod}
                onChange={(e) =>
                  handleChange("payoutMethod", e.target.value as PayoutMethod)
                }
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="stripe">Stripe Connect</option>
                <option value="bank">Bank Transfer</option>
                <option value="bkash">bKash Merchant</option>
                <option value="nagad">Nagad Merchant</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Account Email / Number
              </label>
              <input
                type="text"
                value={form.payoutAccount}
                onChange={(e) => handleChange("payoutAccount", e.target.value)}
                placeholder="e.g. payout@studio.com or 01XXXXXXXXX"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={saving}>
            <Save className="h-4 w-4" />
            Save Store Settings
          </Button>
        </div>
      </form>
    </DashboardShell>
  );
}