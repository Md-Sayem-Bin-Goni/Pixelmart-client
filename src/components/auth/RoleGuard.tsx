"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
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