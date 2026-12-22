"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileCheck,
  LayoutDashboard,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface AdminModule {
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
}

const ADMIN_MODULES: AdminModule[] = [
  {
    label: "User Management",
    description: "Review accounts, adjust roles, and block abusive users.",
    icon: Users,
  },
  {
    label: "Seller Applications",
    description: "Approve or reject storefront applications from creators.",
    icon: FileCheck,
    href: "/dashboard/admin/seller-applications",
  },
  {
    label: "Product Moderation",
    description: "Inspect pending assets and publish approved products.",
    icon: ShieldCheck,
    href: "/dashboard/admin/products",
  },
];

export default function AdminOverviewPage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Admin Overview"
      subtitle="Moderate sellers, products, and platform activity from one place."
    >
      <div className="space-y-6">
        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <LayoutDashboard className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Admin Modules
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {ADMIN_MODULES.map((module) => {
              const Icon = module.icon;

              if (!module.href) {
                return (
                  <div
                    key={module.label}
                    className="rounded-xl border border-zinc-200/90 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
                    aria-disabled="true"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                        <Icon className="h-4 w-4 shrink-0" />
                        <p className="text-sm font-semibold">{module.label}</p>
                      </div>
                      <Badge
                        variant="warning"
                        className="shrink-0 px-1.5 py-0 text-[10px]"
                      >
                        Coming soon
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {module.description}
                    </p>
                  </div>
                );
              }

              return (
                <Link
                  key={module.label}
                  href={module.href}
                  className="group rounded-xl border border-zinc-200/90 bg-zinc-50/60 p-4 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                      <Icon className="h-4 w-4 shrink-0" />
                      <p className="text-sm font-semibold">{module.label}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 dark:text-zinc-500" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {module.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Available Pages
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Jump into the live admin tools above, or manage your account and
            inspect the marketplace from the pages below.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/dashboard/profile">
              <Button variant="outline" size="sm">
                <User className="h-3.5 w-3.5" />
                Profile Settings
              </Button>
            </Link>
            <Link href="/dashboard/seller">
              <Button variant="outline" size="sm">
                Seller Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/dashboard/orders">
              <Button variant="outline" size="sm">
                Orders
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
