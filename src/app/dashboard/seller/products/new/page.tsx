"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Image as ImageIcon,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  ApiClientError,
  apiFetchWithFallback,
  type ApiValidationError,
} from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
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

const CREATE_PRODUCT_ENDPOINTS = [
  "/api/products/seller",
  "/api/seller/products",
];

interface CreateProductPayload {
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  fileType: string;
  fileStorageKey: string;
  thumbnailUrl: string;
  price: number;
  fileSize?: string;
  version?: string;
  discountPrice?: number;
  previewImages?: string[];
  tags?: string[];
}

interface FormErrorState {
  message: string;
  details: ApiValidationError[];
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function NewSellerProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [fileType, setFileType] = useState(FILE_TYPES[0]);
  const [fileSize, setFileSize] = useState("");
  const [version, setVersion] = useState("1.0.0");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewImagesText, setPreviewImagesText] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [tagsText, setTagsText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<FormErrorState | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    const trimmedPrice = price.trim();
    const parsedPrice = Number(trimmedPrice);
    if (!trimmedPrice || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError({
        message: "Please enter a valid price.",
        details: [
          {
            field: "price",
            message:
              "Price must be a finite number greater than or equal to 0.",
          },
        ],
      });
      return;
    }

    let parsedDiscount: number | undefined;
    if (discountPrice.trim() !== "") {
      parsedDiscount = Number(discountPrice.trim());
      if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
        setError({
          message: "Discount price must be a valid non-negative number.",
          details: [
            {
              field: "discountPrice",
              message:
                "Discount price must be a finite number greater than or equal to 0.",
            },
          ],
        });
        return;
      }
      if (parsedDiscount >= parsedPrice) {
        setError({
          message: "Discount price must be lower than the regular price.",
          details: [
            {
              field: "discountPrice",
              message: "Discount price must be lower than price.",
            },
          ],
        });
        return;
      }
    }

    const trimmedThumbnailUrl = thumbnailUrl.trim();
    if (!trimmedThumbnailUrl || !isValidHttpUrl(trimmedThumbnailUrl)) {
      setError({
        message: "Please enter a valid thumbnail URL.",
        details: [
          {
            field: "thumbnailUrl",
            message: "Thumbnail URL must be a valid http(s) URL.",
          },
        ],
      });
      return;
    }

    const previewImages = previewImagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const invalidPreviewUrl = previewImages.find(
      (url) => !isValidHttpUrl(url)
    );
    if (invalidPreviewUrl) {
      setError({
        message: "Preview gallery contains an invalid URL.",
        details: [
          {
            field: "previewImages",
            message: `"${invalidPreviewUrl}" must be a valid http(s) URL.`,
          },
        ],
      });
      return;
    }

    const tags = tagsText
      .split(/[\n,]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    // The current server schema expects fileStorageKey (not downloadUrl/fileUrl).
    const trimmedFileStorageKey = downloadUrl.trim();
    if (trimmedFileStorageKey.length < 3) {
      setError({
        message: "Please enter the protected deliverable URL or key.",
        details: [
          {
            field: "fileStorageKey",
            message:
              "Deliverable URL/key is required and must be at least 3 characters.",
          },
        ],
      });
      return;
    }

    const trimmedFileSize = fileSize.trim();
    const trimmedVersion = version.trim();

    const payload: CreateProductPayload = {
      name: name.trim(),
      shortDescription: shortDescription.trim(),
      fullDescription: description.trim(),
      category,
      fileType,
      fileStorageKey: trimmedFileStorageKey,
      thumbnailUrl: trimmedThumbnailUrl,
      price: parsedPrice,
    };

    if (trimmedFileSize) payload.fileSize = trimmedFileSize;
    if (trimmedVersion) payload.version = trimmedVersion;
    if (parsedDiscount !== undefined) payload.discountPrice = parsedDiscount;
    if (previewImages.length > 0) payload.previewImages = previewImages;
    if (tags.length > 0) payload.tags = tags;

    setSubmitting(true);

    try {
      await apiFetchWithFallback(CREATE_PRODUCT_ENDPOINTS, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccessNotice(
        "Asset submitted for admin review. Redirecting to your catalog..."
      );
      setTimeout(() => {
        router.push("/dashboard/seller/products");
      }, 900);
    } catch (err) {
      if (err instanceof ApiClientError) {
        const details =
          err.errors.length > 0
            ? err.errors
            : err.issues.length > 0
              ? err.issues
              : err.details;
        setError({
          message: `HTTP ${err.statusCode}: ${err.baseMessage}`,
          details,
        });
      } else if (err instanceof Error) {
        setError({ message: err.message, details: [] });
      } else {
        setError({
          message: "Could not create asset. Check all required fields.",
          details: [],
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Publish New Asset"
      subtitle="Submit a digital product for review and marketplace listing."
    >
      <div className="mb-6">
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Assets
        </Link>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="min-w-0 space-y-1.5">
            <p className="break-words font-medium">{error.message}</p>
            {error.details.length > 0 && (
              <ul className="list-disc space-y-1 pl-4 text-xs">
                {error.details.map((detail, index) => (
                  <li
                    key={`${detail.field ?? "error"}-${index}`}
                    className="break-words"
                  >
                    {detail.field && (
                      <span className="font-mono font-semibold">
                        {detail.field}:{" "}
                      </span>
                    )}
                    {detail.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {successNotice && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Left: Core Details */}
        <div className="space-y-6 lg:col-span-8">
          <Card className="space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Asset Details
            </h2>

            <Input
              id="asset-name"
              label="Title"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Editorial SaaS Design System v2"
            />

            <Input
              id="asset-short-desc"
              label="Short Summary"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line pitch shown on cards and search results"
            />

            <div className="space-y-1.5">
              <label
                htmlFor="asset-desc"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
              >
                Full Description
              </label>
              <textarea
                id="asset-desc"
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include components, file structure, licensing notes, and requirements..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="asset-category"
                  className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                >
                  Category
                </label>
                <select
                  id="asset-category"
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
                  htmlFor="asset-filetype"
                  className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                >
                  Primary Format
                </label>
                <select
                  id="asset-filetype"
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
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="asset-version"
                label="Version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0.0"
              />
              <Input
                id="asset-filesize"
                label="Package Size"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="e.g., 48 MB"
              />
            </div>

            <Input
              id="asset-tags"
              label="Tags (comma separated)"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="figma, design-system, dark-mode, components"
            />
          </Card>

          <Card className="space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Media & Delivery
              </h2>
            </div>

            <Input
              id="asset-thumbnail"
              label="Thumbnail URL"
              type="url"
              required
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://..."
            />

            <div className="space-y-1.5">
              <label
                htmlFor="asset-previews"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
              >
                Preview Gallery URLs (one per line or comma separated)
              </label>
              <textarea
                id="asset-previews"
                rows={3}
                value={previewImagesText}
                onChange={(e) => setPreviewImagesText(e.target.value)}
                placeholder="https://.../preview-1.png&#10;https://.../preview-2.png"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <Input
              id="asset-download"
              label="Protected Deliverable / Download URL"
              type="url"
              required
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="https://drive.google.com/... or release archive URL"
            />
          </Card>
        </div>

        {/* Right: Pricing & Submit */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="sticky top-20 space-y-4 p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2">
              <FileArchive className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Pricing & Review
              </h2>
            </div>

            <Input
              id="asset-price"
              label="Price (USD)"
              type="number"
              min="0"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="29.00"
            />

            <Input
              id="asset-discount"
              label="Discount Price (Optional)"
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="19.00"
            />

            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
              New listings start as{" "}
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                pending
              </span>{" "}
              until an admin approves them for public search.
            </div>

            <Button type="submit" isLoading={submitting} className="w-full">
              <Upload className="h-4 w-4" />
              Publish Asset
            </Button>
          </Card>
        </div>
      </form>
    </DashboardShell>
  );
}