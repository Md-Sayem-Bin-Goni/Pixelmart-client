"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { clientEnv } from "@/lib/env";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthShowcase } from "@/components/auth/AuthShowcase";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Lock,
  Mail,
  Trash2,
  Upload,
  User,
} from "lucide-react";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  image?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getPasswordRules(value: string) {
  return {
    minLength: value.length >= 6,
    hasUppercase: /[A-Z]/.test(value),
    hasLowercase: /[a-z]/.test(value),
  };
}

function getPasswordStrength(value: string) {
  const rules = getPasswordRules(value);
  let score = 0;
  if (rules.minLength) score += 1;
  if (rules.hasUppercase) score += 1;
  if (rules.hasLowercase) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

  if (!value)
    return { score: 0, label: "", color: "bg-zinc-200 dark:bg-zinc-800" };
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-[#4F46E5]" };
  return { score: 4, label: "Strong", color: "bg-[#10B981]" };
}

function extractUploadedUrl(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const record = payload as Record<string, unknown>;
  const nested =
    record.data && typeof record.data === "object"
      ? (record.data as Record<string, unknown>)
      : record;

  for (const key of ["url", "imageUrl", "displayUrl", "secure_url"]) {
    const val = nested[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function extractUploadErrorMessage(payload: unknown, status: number): string {
  const readMessage = (value: unknown): string => {
    if (typeof value === "string") return value.trim();
    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      if (typeof record.message === "string") return record.message.trim();
      if (typeof record.error === "string") return record.error.trim();
    }
    return "";
  };

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const data =
      record.data && typeof record.data === "object"
        ? (record.data as Record<string, unknown>)
        : null;

    const candidates = [
      record.message,
      data?.message,
      record.error,
      data?.error,
      record.detail,
      data?.detail,
    ];

    for (const candidate of candidates) {
      const message = readMessage(candidate);
      if (message) return message;
    }
  }

  return `Image upload failed (status ${status}). Try pasting a direct image URL instead.`;
}

export default function RegisterPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [photoMode, setPhotoMode] = useState<"upload" | "url">("upload");
  const [photoUrl, setPhotoUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const passwordRules = useMemo(() => getPasswordRules(password), [password]);
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const trimmedPhotoUrl = photoUrl.trim();
  const showPreviewImage =
    Boolean(trimmedPhotoUrl) &&
    isValidHttpUrl(trimmedPhotoUrl) &&
    !previewFailed;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoNotice(null);
    setFieldErrors((prev) => ({ ...prev, image: undefined }));

    if (!file.type.startsWith("image/")) {
      setPhotoNotice({
        type: "error",
        message: "Please select a valid image file (PNG, JPG, WebP, or GIF).",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoNotice({
        type: "error",
        message: "Image size must be 5 MB or smaller.",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${clientEnv.apiUrl}/api/uploads/image`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const rawBody = await response.text().catch(() => "");
      let payload: unknown = null;
      if (rawBody) {
        try {
          payload = JSON.parse(rawBody) as unknown;
        } catch {
          payload = null;
        }
      }

      if (!response.ok) {
        throw new Error(
          extractUploadErrorMessage(payload, response.status)
        );
      }

      const uploadedUrl = extractUploadedUrl(payload);
      if (!uploadedUrl || !isValidHttpUrl(uploadedUrl)) {
        throw new Error("Upload succeeded, but no valid image URL was returned.");
      }

      setPhotoUrl(uploadedUrl);
      setPreviewFailed(false);
      setPhotoNotice({
        type: "success",
        message: "Profile photo uploaded and ready.",
      });
    } catch (err) {
      // Reveal the direct URL input immediately as a fallback when upload
      // fails, while keeping registration submit available.
      setPhotoMode("url");
      setFieldErrors((prev) => ({ ...prev, image: undefined }));
      setPhotoNotice({
        type: "error",
        message:
          err instanceof Error && err.message
            ? err.message
            : "Could not upload image. Try pasting a direct image URL instead.",
      });
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleClearPhoto = () => {
    setPhotoUrl("");
    setPreviewFailed(false);
    setPhotoNotice(null);
    setFieldErrors((prev) => ({ ...prev, image: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    } else if (name.trim().length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!emailPattern.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (
      !passwordRules.minLength ||
      !passwordRules.hasUppercase ||
      !passwordRules.hasLowercase
    ) {
      nextErrors.password =
        "Password must be at least 6 characters and include both uppercase and lowercase letters.";
    }

    if (trimmedPhotoUrl && !isValidHttpUrl(trimmedPhotoUrl)) {
      nextErrors.image = "Please enter a valid http:// or https:// image URL.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isUploadingPhoto) {
      setError("Please wait for your profile photo upload to finish.");
      return;
    }

    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(trimmedPhotoUrl ? { image: trimmedPhotoUrl } : {}),
      });

      if (result.error) {
        setError(result.error.message || "Could not create account.");
        return;
      }

      await refreshSession();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to register right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl items-stretch gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <AuthShowcase
          badgeText="Free Account"
          headline="One account to buy and publish digital assets."
          description="Collect verified kits and templates for your projects, or apply to Seller Studio to launch your own storefront."
        />

        <div className="flex items-center justify-center lg:col-span-7">
          <Card className="w-full max-w-md p-7 sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-[#F4F4F5]">
                Create your account
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Start downloading vetted assets or apply to sell.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/80 px-3 py-2.5 text-[13px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <GoogleOAuthButton
              disabled={isLoading || isUploadingPhoto}
              onError={setError}
            />

            <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              <span>or continue with</span>
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            </div>

            <form onSubmit={handleRegister} noValidate className="space-y-4">
              {/* Profile Photo Section */}
              <div className="space-y-2.5 rounded-xl border border-zinc-200/90 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Profile Photo{" "}
                    <span className="font-normal text-zinc-400">(optional)</span>
                  </span>

                  <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 text-[11px] font-medium dark:border-zinc-800 dark:bg-zinc-950">
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMode("upload");
                        setPhotoNotice(null);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 transition-colors ${
                        photoMode === "upload"
                          ? "bg-[#4F46E5] text-white"
                          : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                      }`}
                    >
                      <Upload className="h-3 w-3" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMode("url");
                        setPhotoNotice(null);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 transition-colors ${
                        photoMode === "url"
                          ? "bg-[#4F46E5] text-white"
                          : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                      }`}
                    >
                      <Link2 className="h-3 w-3" />
                      URL
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                    {isUploadingPhoto ? (
                      <div className="flex h-full w-full items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin text-[#4F46E5] dark:text-indigo-400" />
                      </div>
                    ) : showPreviewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
                      <img
                        src={trimmedPhotoUrl}
                        alt="Profile preview"
                        onError={() => setPreviewFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#09090B] text-sm font-semibold text-white dark:bg-zinc-100 dark:text-[#09090B]">
                        {getInitials(name)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    {photoMode === "upload" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handleFileUpload(e)}
                          className="hidden"
                          id="profile-photo-file"
                        />
                        <label
                          htmlFor="profile-photo-file"
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800 ${
                            isUploadingPhoto
                              ? "pointer-events-none opacity-60"
                              : ""
                          }`}
                        >
                          {isUploadingPhoto ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          {isUploadingPhoto ? "Uploading..." : "Choose Image"}
                        </label>

                        {trimmedPhotoUrl && !isUploadingPhoto && (
                          <button
                            type="button"
                            onClick={handleClearPhoto}
                            aria-label="Remove profile photo"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-rose-400 dark:hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <input
                          type="url"
                          value={photoUrl ?? ""}
                          onChange={(e) => {
                            setPhotoUrl(e.target.value);
                            setPreviewFailed(false);
                            setPhotoNotice(null);
                            if (fieldErrors.image) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                image: undefined,
                              }));
                            }
                          }}
                          placeholder="https://i.ibb.co/your-avatar.png"
                          aria-label="Profile photo URL"
                          className="h-8 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                        />
                        {fieldErrors.image && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400">
                            {fieldErrors.image}
                          </p>
                        )}
                      </div>
                    )}

                    {photoNotice && (
                      <div
                        role={photoNotice.type === "error" ? "alert" : "status"}
                        className={`flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-medium ${
                          photoNotice.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                        }`}
                      >
                        {photoNotice.type === "success" ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="min-w-0 break-words leading-snug">
                          {photoNotice.message}
                        </span>
                      </div>
                    )}

                    {!photoNotice && previewFailed && trimmedPhotoUrl && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        Could not preview this image URL.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <Input
                id="name"
                label="Full name"
                type="text"
                autoComplete="name"
                required
                placeholder="Sayem Bin Goni"
                value={name ?? ""}
                error={fieldErrors.name}
                leftIcon={<User className="h-4 w-4" />}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
              />

              <Input
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@studio.com"
                value={email ?? ""}
                error={fieldErrors.email}
                leftIcon={<Mail className="h-4 w-4" />}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
              />

              <div className="space-y-2">
                <Input
                  id="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password ?? ""}
                  error={fieldErrors.password}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="cursor-pointer rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                />

                {/* Password Rule Checklist */}
                <div className="space-y-1.5 pt-0.5">
                  {password.length > 0 && (
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-colors ${
                            step <= strength.score
                              ? strength.color
                              : "bg-zinc-200 dark:bg-zinc-800"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <ul className="grid grid-cols-1 gap-1 text-xs text-zinc-500 dark:text-zinc-400 sm:grid-cols-3">
                    <li
                      className={`inline-flex items-center gap-1 ${
                        passwordRules.minLength
                          ? "font-medium text-emerald-600 dark:text-emerald-400"
                          : ""
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          passwordRules.minLength
                            ? "opacity-100"
                            : "opacity-30"
                        }`}
                      />
                      Min 6 chars
                    </li>
                    <li
                      className={`inline-flex items-center gap-1 ${
                        passwordRules.hasUppercase
                          ? "font-medium text-emerald-600 dark:text-emerald-400"
                          : ""
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          passwordRules.hasUppercase
                            ? "opacity-100"
                            : "opacity-30"
                        }`}
                      />
                      Uppercase (A–Z)
                    </li>
                    <li
                      className={`inline-flex items-center gap-1 ${
                        passwordRules.hasLowercase
                          ? "font-medium text-emerald-600 dark:text-emerald-400"
                          : ""
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          passwordRules.hasLowercase
                            ? "opacity-100"
                            : "opacity-30"
                        }`}
                      />
                      Lowercase (a–z)
                    </li>
                  </ul>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full"
                isLoading={isLoading}
                disabled={isUploadingPhoto}
              >
                {isLoading ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#09090B] underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-[#09090B] dark:text-[#F4F4F5] dark:decoration-zinc-700 dark:hover:decoration-zinc-300"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
