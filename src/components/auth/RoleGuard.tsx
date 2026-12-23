"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldAlert,
  Loader2,
  ArrowLeft,
  Ban,
  LogOut,
  Mail,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { signOut } from "@/lib/auth-client";
import { UserRole } from "@/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function AccountBlockedScreen() {
  const { accountError, clearUser } = useAuth();
  const { clearCart } = useCart();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    clearCart();
    try {
      await signOut();
    } catch {
      // Clear local state even if the server session already expired.
    } finally {
      clearUser();
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <section className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20">
      <Card className="w-full p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          <Ban className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-[#0F172A] dark:text-slate-100">
          Account Suspended
        </h1>
        <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
          Your PixelMart account has been blocked by an administrator, so
          dashboard and marketplace actions are currently unavailable.
        </p>

        {accountError && (
          <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {accountError}
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          If you believe this was a mistake, contact{" "}
          <a
            href="mailto:hello@pixelmart.example"
            className="inline-flex items-center gap-1 font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            <Mail className="h-3 w-3" />
            hello@pixelmart.example
          </a>{" "}
          with the email address on your account.
        </p>

        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            onClick={() => void handleSignOut()}
            isLoading={isSigningOut}
          >
            <LogOut className="h-4 w-4" />
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </Button>
        </div>
      </Card>
    </section>
  );
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isLoading, isBlocked } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isBlocked && !user) {
      router.replace("/login");
    }
  }, [isLoading, isBlocked, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#4F46E5] dark:text-indigo-400" />
          <span>Verifying your session...</span>
        </div>
      </div>
    );
  }

  if (isBlocked) {
    return <AccountBlockedScreen />;
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#4F46E5] dark:text-indigo-400" />
          <span>Verifying your session...</span>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const fallbackHref =
      user.role === "admin"
        ? "/dashboard/admin"
        : user.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/orders";

    return (
      <section className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20">
        <Card className="w-full p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-slate-100">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
            Your current role (<span className="font-semibold uppercase">{user.role}</span>) does not have permission to view this page.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href={fallbackHref}>
              <Button variant="primary">
                <ArrowLeft className="h-4 w-4" />
                Go to My Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    );
  }

  return <>{children}</>;
}
