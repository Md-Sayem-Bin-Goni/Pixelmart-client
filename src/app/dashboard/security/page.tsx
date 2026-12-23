"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  KeyRound,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Laptop,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SessionPayload {
  user?: {
    id?: string;
    email?: string;
    name?: string;
    role?: string;
    emailVerified?: boolean;
  };
  session?: {
    id?: string;
    expiresAt?: string;
    ipAddress?: string;
    userAgent?: string;
  };
}

export default function SecurityPage() {
  const router = useRouter();
  const { user, signOut, clearUser } = useAuth();
  const { clearCart } = useCart();

  const [sessionInfo, setSessionInfo] = useState<SessionPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<SessionPayload>("/api/auth/get-session");
      setSessionInfo(res.data || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not inspect active session."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadSession();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadSession]);

  const handleSignOut = async () => {
    setSigningOut(true);
    setError(null);
    clearCart();
    try {
      if (typeof signOut === "function") {
        await signOut();
      } else {
        await apiFetch("/api/auth/sign-out", { method: "POST" });
        clearUser();
      }
      clearCart();
      router.replace("/login");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not sign out. Please try again."
      );
    } finally {
      setSigningOut(false);
    }
  };

  const expiresAt = sessionInfo?.session?.expiresAt
    ? new Date(sessionInfo.session.expiresAt).toLocaleString()
    : "Managed by cookie policy";

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Security & Sessions"
      subtitle="Review your active Better Auth session, role permissions, and sign-out controls."
    >
      {error && (
        <Card className="mb-6 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Account Posture
              </h2>
            </div>
            <Badge variant="success">Active</Badge>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Email</dt>
              <dd className="font-medium text-zinc-950 dark:text-zinc-50">
                {user?.email || sessionInfo?.user?.email || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Role</dt>
              <dd>
                <Badge variant="default">
                  {(user?.role || sessionInfo?.user?.role || "buyer").toUpperCase()}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Verification</dt>
              <dd className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {sessionInfo?.user?.emailVerified ? "Verified" : "Session Auth"}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Laptop className="h-5 w-5 text-[#4F46E5] dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Current Session
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadSession()}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Cookie Mode</dt>
              <dd className="font-medium text-zinc-950 dark:text-zinc-50">
                HttpOnly / SameSite
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Expires</dt>
              <dd className="text-right text-xs text-zinc-700 dark:text-zinc-300">
                {loading ? "Checking..." : expiresAt}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Device</dt>
              <dd className="max-w-[220px] truncate text-xs text-zinc-600 dark:text-zinc-400">
                {sessionInfo?.session?.userAgent || "Current browser"}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              End Current Session
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Signs out of PixelMart and clears your active auth cookie on this
              device.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => void handleSignOut()}
          isLoading={signingOut}
          className="w-full sm:w-auto"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </Card>
    </DashboardShell>
  );
}