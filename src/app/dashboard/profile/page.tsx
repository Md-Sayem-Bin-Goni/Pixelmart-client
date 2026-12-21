"use client";

import React, { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle, Shield, Mail } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function ProfileSettingsPage() {
  const { user, refreshSession } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });

      await refreshSession();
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

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Profile Settings"
      subtitle="Manage your personal information and account details."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Account Overview Card */}
        <Card className="h-fit p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-bold text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
              {user?.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="brand" className="uppercase">
                <Shield className="mr-1 h-3 w-3" />
                {user?.role}
              </Badge>
              <Badge variant={user?.isBlocked ? "danger" : "success"}>
                {user?.isBlocked ? "Blocked" : "Active"}
              </Badge>
            </div>
          </div>
        </Card>

        {/* Edit Form Card */}
        <Card className="p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Personal Details
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Email and account role are protected and cannot be changed here.
          </p>

          {feedback && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="profile-name"
                label="Full Name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
              <Input
                id="profile-phone"
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>

            <Input
              id="profile-email"
              label="Email Address (Read-only)"
              type="email"
              value={user?.email || ""}
              disabled
              className="opacity-70"
            />

            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell others a bit about yourself..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={isSaving}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardShell>
  );
}