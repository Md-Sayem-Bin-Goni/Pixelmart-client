"use client";

import React, { useRef, useState } from "react";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Lock,
  Upload,
  Trash2,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api-client";
import { clientEnv } from "@/lib/env";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const readOnlyFieldClass =
  "h-10 w-full cursor-default rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-zinc-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

interface ProfileDraft {
  name: string;
  phone: string;
  bio: string;
  image: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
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
      data?.message,
      record.message,
      data?.error,
      record.error,
      data?.detail,
      record.detail,
    ];

    for (const candidate of candidates) {
      const message = readMessage(candidate);
      if (message) return message;
    }
  }

  return `Image upload failed (status ${status}). Try pasting a direct image URL instead.`;
}

export default function ProfileSettingsPage() {
  const { user, refreshSession } = useAuth();
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [avatarNotice, setAvatarNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const baselineName = user?.name || "";
  const baselinePhone = user?.phone || "";
  const baselineBio = user?.bio || "";
  const baselineImage = user?.image || "";

  const name = draft?.name ?? baselineName;
  const phone = draft?.phone ?? baselinePhone;
  const bio = draft?.bio ?? baselineBio;
  const avatarUrl = draft?.image ?? baselineImage;

  const trimmedAvatarUrl = avatarUrl.trim();
  const showAvatarPreview =
    Boolean(trimmedAvatarUrl) &&
    isValidHttpUrl(trimmedAvatarUrl) &&
    failedAvatarUrl !== trimmedAvatarUrl;

  const isDirty =
    draft !== null &&
    (name !== baselineName ||
      phone !== baselinePhone ||
      bio !== baselineBio ||
      avatarUrl !== baselineImage);

  const updateDraft = (patch: Partial<ProfileDraft>) => {
    setDraft({ name, phone, bio, image: avatarUrl, ...patch });
    setFeedback(null);
  };

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarNotice(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarNotice({
        type: "error",
        message: "Please select a JPEG, PNG, or WebP image.",
      });
      if (avatarFileInputRef.current) avatarFileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarNotice({
        type: "error",
        message: "Image size must be 5 MB or smaller.",
      });
      if (avatarFileInputRef.current) avatarFileInputRef.current.value = "";
      return;
    }

    setIsUploadingAvatar(true);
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
        throw new Error(extractUploadErrorMessage(payload, response.status));
      }

      const uploadedUrl = extractUploadedUrl(payload);
      if (!uploadedUrl || !isValidHttpUrl(uploadedUrl)) {
        throw new Error(
          "Upload succeeded, but no valid image URL was returned."
        );
      }

      updateDraft({ image: uploadedUrl });
      setFailedAvatarUrl(null);
      setAvatarNotice({
        type: "success",
        message: "Profile picture uploaded. Save changes to apply it.",
      });
    } catch (err) {
      setAvatarNotice({
        type: "error",
        message:
          err instanceof Error && err.message
            ? err.message
            : "Could not upload image. Try pasting a direct image URL instead.",
      });
    } finally {
      setIsUploadingAvatar(false);
      if (avatarFileInputRef.current) avatarFileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = () => {
    updateDraft({ image: "" });
    setFailedAvatarUrl(null);
    setAvatarNotice({
      type: "success",
      message: "Profile picture removed from preview. Save changes to apply it.",
    });
  };

  const isBlocked = Boolean(user?.isBlocked);

  const initials =
    (user?.name || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "—";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (trimmedAvatarUrl && !isValidHttpUrl(trimmedAvatarUrl)) {
      setFeedback({
        type: "error",
        message: "Profile picture must be a valid http(s) URL.",
      });
      return;
    }

    setIsSaving(true);

    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          image: trimmedAvatarUrl,
        }),
      });

      await refreshSession();
      setDraft(null);
      setAvatarNotice(null);
      setFailedAvatarUrl(null);
      setFeedback({
        type: "success",
        message: "Your profile has been updated successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not update profile. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setDraft(null);
    setFeedback(null);
    setAvatarNotice(null);
    setFailedAvatarUrl(null);
    if (avatarFileInputRef.current) avatarFileInputRef.current.value = "";
  };

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Profile Settings"
      subtitle="Manage your personal information and account details."
    >
      <div className="space-y-6">
        {/* Profile Header Banner */}
        <section className="rounded-xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)] dark:border-zinc-800 dark:bg-[#121215] dark:shadow-none">
          <div className="relative h-24 overflow-hidden rounded-t-xl border-b border-zinc-200/90 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 sm:h-28">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:16px_16px] dark:hidden"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] dark:block"
            />
          </div>

          <div className="px-5 pb-5 sm:px-6 sm:pb-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:gap-5">
                <div className="relative z-20 -mt-12 h-24 w-24 shrink-0 rounded-full border border-zinc-200 bg-zinc-50 ring-4 ring-white dark:border-zinc-700 dark:bg-zinc-800 dark:ring-[#121215] sm:-mt-16 sm:h-28 sm:w-28">
                  {showAvatarPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
                    <img
                      src={trimmedAvatarUrl}
                      alt={user?.name || "Profile avatar"}
                      onError={() => setFailedAvatarUrl(trimmedAvatarUrl)}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                      {initials}
                    </div>
                  )}
                </div>

                <div className="min-w-0 pb-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {user?.name || "Unnamed account"}
                    </h2>
                    {user?.role && (
                      <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300">
                        {user.role}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-zinc-500 dark:text-zinc-400">
                    {user?.email}
                  </p>
                  <p
                    className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${
                      isBlocked
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isBlocked ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                    />
                    {isBlocked ? "Blocked" : "Active"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5 border-t border-zinc-200/90 pt-4 dark:border-zinc-800 sm:flex sm:items-center sm:gap-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Member Role
                  </p>
                  <p className="mt-1 text-sm font-medium capitalize text-zinc-950 dark:text-zinc-100">
                    {user?.role || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Account Status
                  </p>
                  <p
                    className={`mt-1 flex items-center gap-1.5 text-sm font-medium ${
                      isBlocked
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-zinc-950 dark:text-zinc-100"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isBlocked ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                    />
                    {isBlocked ? "Blocked" : "Active"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
            {/* Public Identity */}
            <section className="grid gap-4 py-7 first:pt-0 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Public Identity
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  How you appear across PixelMart. Your name and bio are visible
                  to buyers and sellers.
                </p>
              </div>
              <div className="md:col-span-8">
                <div className="space-y-5 rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(9,9,11,0.03)] dark:border-zinc-800 dark:bg-[#121215] dark:shadow-none sm:p-6">
                  <div className="space-y-3">
                    <label
                      htmlFor="profile-avatar-url"
                      className="block text-[13px] font-medium text-[#09090B] dark:text-zinc-200"
                    >
                      Profile Picture
                    </label>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
                        {showAvatarPreview ? (
                          // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
                          <img
                            src={trimmedAvatarUrl}
                            alt={user?.name || "Profile picture preview"}
                            onError={() => setFailedAvatarUrl(trimmedAvatarUrl)}
                            className="h-full w-full rounded-full object-cover object-top"
                          />
                        ) : (
                          <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                            {initials}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={avatarFileInputRef}
                          id="profile-avatar-upload"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={handleAvatarFileChange}
                          disabled={isUploadingAvatar || isSaving}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => avatarFileInputRef.current?.click()}
                          isLoading={isUploadingAvatar}
                          disabled={isSaving}
                        >
                          {!isUploadingAvatar && (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          {isUploadingAvatar ? "Uploading..." : "Upload Image"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleRemoveAvatar}
                          disabled={
                            !avatarUrl || isUploadingAvatar || isSaving
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove / Reset
                        </Button>
                      </div>
                    </div>

                    <Input
                      id="profile-avatar-url"
                      type="text"
                      inputMode="url"
                      autoComplete="url"
                      value={avatarUrl}
                      onChange={(e) => {
                        updateDraft({ image: e.target.value });
                        setAvatarNotice(null);
                        setFailedAvatarUrl(null);
                      }}
                      placeholder="https://example.com/avatar.jpg"
                      hint="Upload a JPEG, PNG, or WebP image (max 5 MB), or paste a direct image URL."
                    />

                    {avatarNotice && (
                      <div
                        role={
                          avatarNotice.type === "error" ? "alert" : "status"
                        }
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                          avatarNotice.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                        }`}
                      >
                        {avatarNotice.type === "success" ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        )}
                        <div className="min-w-0 space-y-1">
                          <p className="break-words leading-snug">
                            {avatarNotice.message}
                          </p>
                          {avatarNotice.type === "error" && (
                            <p className="font-normal leading-snug opacity-90">
                              You can still paste a direct image URL above and
                              save your profile without uploading.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <Input
                    id="profile-name"
                    label="Full Name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => updateDraft({ name: e.target.value })}
                    placeholder="Your full name"
                    autoComplete="name"
                  />

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="profile-bio"
                        className="block text-[13px] font-medium text-[#09090B] dark:text-zinc-200"
                      >
                        Bio
                      </label>
                      <span className="text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                        {bio.length} characters
                      </span>
                    </div>
                    <textarea
                      id="profile-bio"
                      rows={4}
                      value={bio}
                      onChange={(e) => updateDraft({ bio: e.target.value })}
                      placeholder="Tell buyers and sellers a bit about yourself..."
                      className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-[#09090B] transition-colors duration-150 placeholder:text-zinc-400 hover:border-zinc-300 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:border-zinc-800 dark:bg-[#0E0E11] dark:text-[#F4F4F5] dark:placeholder:text-zinc-500 dark:hover:border-zinc-700 dark:focus:border-[#6366F1] dark:focus:ring-[#6366F1]/20"
                    />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Optional. Keep it concise—shown on your public profile.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact Details */}
            <section className="grid gap-4 py-7 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Contact Details
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Reachability details used for order updates and account
                  communication.
                </p>
              </div>
              <div className="md:col-span-8">
                <div className="space-y-5 rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(9,9,11,0.03)] dark:border-zinc-800 dark:bg-[#121215] dark:shadow-none sm:p-6">
                  <Input
                    id="profile-phone"
                    label="Phone Number"
                    type="tel"
                    value={phone}
                    onChange={(e) => updateDraft({ phone: e.target.value })}
                    placeholder="+880 1XXX-XXXXXX"
                    autoComplete="tel"
                    hint="Optional. Used only for order-related contact."
                  />

                  <div className="w-full space-y-1.5">
                    <label
                      htmlFor="profile-email"
                      className="block text-[13px] font-medium text-[#09090B] dark:text-zinc-200"
                    >
                      Email Address
                    </label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-3 flex items-center text-zinc-400 dark:text-zinc-500">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                      <input
                        id="profile-email"
                        type="email"
                        value={user?.email || ""}
                        readOnly
                        aria-readonly="true"
                        aria-describedby="profile-email-hint"
                        className={readOnlyFieldClass}
                      />
                    </div>
                    <p
                      id="profile-email-hint"
                      className="text-xs text-zinc-500 dark:text-zinc-400"
                    >
                      Used for sign-in and order notifications. Email changes
                      require support.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Account Security */}
            <section className="grid gap-4 py-7 last:pb-0 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Account Security
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Your sign-in identity and permissions are managed centrally by
                  PixelMart.
                </p>
              </div>
              <div className="md:col-span-8">
                <div className="space-y-5 rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(9,9,11,0.03)] dark:border-zinc-800 dark:bg-[#121215] dark:shadow-none sm:p-6">
                  <div className="w-full space-y-1.5">
                    <label
                      htmlFor="profile-role"
                      className="block text-[13px] font-medium text-[#09090B] dark:text-zinc-200"
                    >
                      Account Role
                    </label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-3 flex items-center text-zinc-400 dark:text-zinc-500">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                      <input
                        id="profile-role"
                        type="text"
                        value={roleLabel}
                        readOnly
                        aria-readonly="true"
                        aria-describedby="profile-role-hint"
                        className={readOnlyFieldClass}
                      />
                    </div>
                    <p
                      id="profile-role-hint"
                      className="text-xs text-zinc-500 dark:text-zinc-400"
                    >
                      Roles are assigned by PixelMart and cannot be modified from
                      profile settings.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200/90 bg-zinc-50/70 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#09090B] dark:text-zinc-200">
                        Account Status
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {isBlocked
                          ? "Marketplace actions are currently restricted."
                          : "Your account is in good standing."}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        isBlocked
                          ? "border-rose-200/80 bg-rose-50/80 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                          : "border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isBlocked ? "bg-rose-500" : "bg-emerald-500"
                        }`}
                      />
                      {isBlocked ? "Blocked" : "Active"}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Action Bar */}
          <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-xl border border-zinc-200/90 bg-white/95 p-3.5 shadow-[0_1px_2px_rgba(9,9,11,0.03)] backdrop-blur-md dark:border-zinc-800 dark:bg-[#121215]/95 dark:shadow-none sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div
              aria-live="polite"
              className="flex min-h-8 min-w-0 flex-1 items-center"
            >
              {feedback ? (
                <div
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="leading-snug">{feedback.message}</span>
                </div>
              ) : isDirty ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Unsaved changes
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={!isDirty || isSaving || isUploadingAvatar}
              >
                Discard Changes
              </Button>
              <Button
                type="submit"
                isLoading={isSaving}
                disabled={isUploadingAvatar}
                className="min-w-[132px]"
              >
                {!isSaving && <Save className="h-3.5 w-3.5" />}
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
