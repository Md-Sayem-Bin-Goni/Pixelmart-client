"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AccountBlockedScreen } from "@/components/auth/RoleGuard";
import { UserRole } from "@/types";

const ROLE_DASHBOARD_HOME: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/orders",
};

export default function DashboardPage() {
  const { user, isLoading, isBlocked } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || isBlocked) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    router.replace(ROLE_DASHBOARD_HOME[user.role] ?? "/dashboard/profile");
  }, [isLoading, isBlocked, user, router]);

  if (isBlocked) {
    return <AccountBlockedScreen />;
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin text-[#4F46E5] dark:text-indigo-400" />
        <span>Redirecting to your dashboard...</span>
      </div>
    </div>
  );
}
