"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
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

const UPCOMING_MODULES = [
  {
    label: "User Management",
    description: "Review accounts, adjust roles, and block abusive users.",
    icon: Users,
  },
  {
    label: "Seller Applications",
    description: "Approve or reject storefront applications from creators.",
    icon: FileCheck,
  },
  {
    label: "Product Moderation",
    description: "Inspect pending assets and publish approved products.",
    icon: ShieldCheck,
  },
];

export default function AdminOverviewPage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Admin Overview"
      subtitle="Platform moderation tools are being prepared for launch."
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
            <Badge variant="warning">
              <Clock className="h-3 w-3" />
              Coming soon
            </Badge>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {UPCOMING_MODULES.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.label}
                  className="rounded-xl border border-zinc-200/90 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
                  aria-disabled="true"
                >
                  <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <Icon className="h-4 w-4 shrink-0" />
                    <p className="text-sm font-semibold">{module.label}</p>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {module.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Available Pages
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Until the admin modules ship, you can manage your account and
            inspect the marketplace pages below.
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
