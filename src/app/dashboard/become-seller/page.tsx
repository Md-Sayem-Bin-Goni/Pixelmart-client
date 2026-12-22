"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface SellerApplicationRecord {
  _id?: string;
  storeName: string;
  storeDescription: string;
  portfolioUrl?: string;
  specialty?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function BecomeSellerPage() {
  const [application, setApplication] = useState<SellerApplicationRecord | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [specialty, setSpecialty] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const loadApplication = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<
        SellerApplicationRecord | SellerApplicationRecord[] | null
      >("/api/seller-applications/me");

      const data = res.data;
      const record = Array.isArray(data) ? data[0] ?? null : data ?? null;

      setApplication(record);
      if (record) {
        setStoreName(record.storeName || "");
        setStoreDescription(record.storeDescription || "");
        setPortfolioUrl(record.portfolioUrl || "");
        setSpecialty(record.specialty || "");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not check application status.";
      if (!message.toLowerCase().includes("not found")) {
        setError(message);
      }
      setApplication(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch<SellerApplicationRecord | SellerApplicationRecord[] | null>(
      "/api/seller-applications/me"
    )
      .then((res) => {
        if (!active) return;
        const data = res.data;
        const record = Array.isArray(data) ? data[0] ?? null : data ?? null;
        setApplication(record);
        if (record) {
          setStoreName(record.storeName || "");
          setStoreDescription(record.storeDescription || "");
          setPortfolioUrl(record.portfolioUrl || "");
          setSpecialty(record.specialty || "");
        }
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not check application status.";
        if (!message.toLowerCase().includes("not found")) {
          setError(message);
        }
        setApplication(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    const trimmedName = storeName.trim();
    const trimmedDesc = storeDescription.trim();
    const trimmedPortfolio = portfolioUrl.trim();
    const trimmedSpecialty = specialty.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError("Store name must be between 2 and 80 characters.");
      return;
    }

    if (trimmedDesc.length < 15 || trimmedDesc.length > 600) {
      setError("Store description must be between 15 and 600 characters.");
      return;
    }

    if (trimmedSpecialty.length > 100) {
      setError("Specialty must be 100 characters or fewer.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<SellerApplicationRecord>(
        "/api/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            storeName: trimmedName,
            storeDescription: trimmedDesc,
            portfolioUrl: trimmedPortfolio,
            specialty: trimmedSpecialty,
          }),
        }
      );

      if (res.data) {
        setApplication(res.data);
      } else {
        await loadApplication();
      }
      setSuccessNotice(
        "Your seller application has been submitted for admin review."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit seller application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canResubmit = !application || application.status === "rejected";

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller"]}
      title="Become a Seller"
      subtitle="Apply to open your PixelMart storefront and publish digital assets."
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/dashboard/seller"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
        >
          Go to Seller Studio
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadApplication()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh Status
        </Button>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successNotice && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Current Status Card */}
          <div className="space-y-6 lg:col-span-5">
            <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
                  <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    Application Status
                  </h2>
                </div>
                {application && (
                  <Badge
                    variant={
                      application.status === "approved"
                        ? "success"
                        : application.status === "rejected"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {application.status}
                  </Badge>
                )}
              </div>

              {!application ? (
                <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                  You have not submitted a seller application yet. Complete the
                  form to request creator access.
                </p>
              ) : (
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Storefront
                    </p>
                    <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                      {application.storeName}
                    </p>
                  </div>

                  {application.specialty && (
                    <div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Specialty
                      </p>
                      <p className="text-zinc-800 dark:text-zinc-200">
                        {application.specialty}
                      </p>
                    </div>
                  )}

                  {application.reviewNote && (
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                      <span className="font-semibold">Admin Note: </span>
                      {application.reviewNote}
                    </div>
                  )}

                  {application.status === "pending" && (
                    <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>
                        Under review. You will gain Seller Studio access once
                        approved.
                      </span>
                    </div>
                  )}

                  {application.status === "approved" && (
                    <div className="pt-1">
                      <Link href="/dashboard/seller">
                        <Button size="sm" className="w-full">
                          Open Seller Studio
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                {application?.status === "rejected"
                  ? "Resubmit Seller Application"
                  : "Storefront Application"}
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Share your studio name, portfolio link, and what kind of
                digital assets you plan to sell.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <Input
                  id="store-name"
                  label="Store Name"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g., Studio Sayem UI"
                  disabled={!canResubmit || submitting}
                />

                <Input
                  id="store-specialty"
                  label="Specialty (Optional)"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="e.g., Figma Design Systems, Next.js Templates"
                  disabled={!canResubmit || submitting}
                />

                <Input
                  id="store-portfolio"
                  label="Portfolio URL (Optional)"
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://dribbble.com/yourhandle"
                  disabled={!canResubmit || submitting}
                />

                <div className="space-y-1.5">
                  <label
                    htmlFor="store-desc"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                  >
                    Store Description
                  </label>
                  <textarea
                    id="store-desc"
                    rows={4}
                    required
                    value={storeDescription}
                    onChange={(e) => setStoreDescription(e.target.value)}
                    placeholder="Describe your experience, asset quality standards, and update cadence (15–600 characters)..."
                    disabled={!canResubmit || submitting}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                {canResubmit && (
                  <Button
                    type="submit"
                    isLoading={submitting}
                    className="w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" />
                    {application?.status === "rejected"
                      ? "Resubmit Application"
                      : "Submit Application"}
                  </Button>
                )}
              </form>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}