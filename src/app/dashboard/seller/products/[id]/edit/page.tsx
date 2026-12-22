"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Image as ImageIcon,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api-client";
import { Product } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const CATEGORIES = [
  "UI Kits",
  "Code Templates",
  "Icon Packs",
  "Fonts",
  "3D Assets",
];

const FILE_TYPES = ["FIG", "ZIP", "SVG", "PDF", "PSD", "BLEND"];

interface SellerProductRecord
  extends Omit<Product, "fullDescription" | "status"> {
  fullDescription?: string;
  fileStorageKey?: string;
  status?: Product["status"] | "archived";
  rejectionReason?: string;
}

function EditSellerProductSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-[#121215]">
            <div className="h-5 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
                </div>
              ))}
              <div className="grid gap-4 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-[#121215]">
            <div className="h-5 w-44 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="space-y-4 rounded-xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-[#121215]">
            <div className="h-5 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              </div>
            ))}
            <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EditSellerProductPage() {
  return (
    <Suspense fallback={<EditSellerProductSkeleton />}>
      <EditSellerProductContent />
    </Suspense>
  );
}

function EditSellerProductContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [currentStatus, setCurrentStatus] = useState<string>("pending");
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [fileType, setFileType] = useState(FILE_TYPES[0]);
  const [fileSize, setFileSize] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewImagesText, setPreviewImagesText] = useState("");
  const [fileStorageKey, setFileStorageKey] = useState("");
  const [tagsText, setTagsText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    let active = true;
    const loadAsset = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const res = await apiFetch<SellerProductRecord[]>(
          "/api/products/seller/mine"
        );
        const list = Array.isArray(res.data) ? res.data : [];
        const target = list.find((item) => item._id === productId);

        if (!target) {
          if (active) setNotFound(true);
          return;
        }

        if (!active) return;
        setCurrentStatus(target.status || "pending");
        setRejectionReason(target.rejectionReason || "");
        setName(target.name || "");
        setShortDescription(target.shortDescription || "");
        setFullDescription(target.fullDescription || target.description || "");
        setCategory(target.category || CATEGORIES[0]);
        setFileType((target.fileType || FILE_TYPES[0]).toUpperCase());
        setFileSize(target.fileSize || "");
        setPrice(String(target.price ?? 0));
        setDiscountPrice(
          target.discountPrice !== undefined && target.discountPrice !== null
            ? String(target.discountPrice)
            : ""
        );
        setThumbnailUrl(target.thumbnailUrl || "");
        setPreviewImagesText(
          Array.isArray(target.previewImages)
            ? target.previewImages.join("\n")
            : ""
        );
        setFileStorageKey(target.fileStorageKey || "");
        setTagsText(Array.isArray(target.tags) ? target.tags.join(", ") : "");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load asset details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAsset();
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;

    setError(null);
    setSuccessNotice(null);

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Please enter a valid price.");
      return;
    }

    let parsedDiscount: number | null = null;
    if (discountPrice.trim() !== "") {
      const val = Number(discountPrice);
      if (Number.isNaN(val) || val < 0) {
        setError("Discount price must be a non-negative number.");
        return;
      }
      if (val >= parsedPrice) {
        setError("Discount price must be lower than the regular price.");
        return;
      }
      parsedDiscount = val;
    }

    const previewImages = previewImagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    const tags = tagsText
      .split(/[\n,]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 15);

    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        category: category.trim(),
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        previewImages,
        fileType: fileType.trim().toUpperCase(),
        price: parsedPrice,
        discountPrice: parsedDiscount,
        tags,
      };

      if (fileSize.trim()) {
        payload.fileSize = fileSize.trim();
      }
      if (fileStorageKey.trim()) {
        payload.fileStorageKey = fileStorageKey.trim();
      }

      await apiFetch(`/api/products/seller/${productId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      setSuccessNotice(
        "Asset updated. Note: changing title, price, file key, or full description on an approved asset resets status to pending."
      );
      setTimeout(() => {
        router.push("/dashboard/seller/products");
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update asset."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Edit Asset"
      subtitle="Update metadata, pricing, gallery previews, or deliverable key."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Assets
        </Link>

        {!loading && !notFound && (
          <Badge
            variant={
              currentStatus === "approved"
                ? "success"
                : currentStatus === "rejected"
                ? "danger"
                : "warning"
            }
          >
            {currentStatus}
          </Badge>
        )}
      </div>

      {currentStatus === "rejected" && rejectionReason && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <p className="font-semibold">Admin Rejection Reason</p>
          <p className="mt-1">{rejectionReason}</p>
        </div>
      )}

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
        <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
      ) : notFound ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Asset not found in your catalog
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            You can only edit digital products owned by your seller account.
          </p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card className="space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Asset Details
              </h2>

              <Input
                id="edit-name"
                label="Title"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                id="edit-short-desc"
                label="Short Summary"
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="edit-full-desc"
                  className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                >
                  Full Description
                </label>
                <textarea
                  id="edit-full-desc"
                  rows={5}
                  required
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-category"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                  >
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-filetype"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                  >
                    File Type
                  </label>
                  <select
                    id="edit-filetype"
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {FILE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  id="edit-filesize"
                  label="File Size"
                  required
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="48 MB"
                />
              </div>

              <Input
                id="edit-tags"
                label="Tags (comma separated, max 15)"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </Card>

            <Card className="space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Media & Storage Key
                </h2>
              </div>

              <Input
                id="edit-thumbnail"
                label="Thumbnail URL"
                type="url"
                required
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="edit-previews"
                  className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                >
                  Preview Image URLs (max 6)
                </label>
                <textarea
                  id="edit-previews"
                  rows={3}
                  value={previewImagesText}
                  onChange={(e) => setPreviewImagesText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <Input
                id="edit-storage-key"
                label="File Storage Key / Deliverable Path"
                required
                value={fileStorageKey}
                onChange={(e) => setFileStorageKey(e.target.value)}
                placeholder="releases/saas-kit-v2.zip"
              />
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Card className="sticky top-20 space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center gap-2">
                <FileArchive className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Pricing & Save
                </h2>
              </div>

              <Input
                id="edit-price"
                label="Price (USD)"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />

              <Input
                id="edit-discount"
                label="Discount Price (Optional)"
                type="number"
                min="0"
                step="0.01"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
              />

              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                Updating `name`, `price`, `fileStorageKey`, or `fullDescription`
                on an approved asset moves it back to `pending` review.
              </div>

              <Button type="submit" isLoading={submitting} className="w-full">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </Card>
          </div>
        </form>
      )}
    </DashboardShell>
  );
}