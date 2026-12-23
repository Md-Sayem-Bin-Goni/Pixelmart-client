"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Store,
  ShieldCheck,
  User,
  Package,
  PlusCircle,
  TrendingUp,
  Users,
  FileCheck,
  LayoutDashboard,
  DollarSign,
  Menu,
  X,
  LogOut,
  Heart,
  MessageSquare,
  Settings,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { UserRole } from "@/types";
import { RoleGuard, AccountBlockedScreen } from "@/components/auth/RoleGuard";
import { Badge } from "@/components/ui/Badge";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  buyer: [
    { label: "My Orders & Downloads", href: "/dashboard/orders", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/reviews", icon: MessageSquare },
    { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
    { label: "Become a Seller", href: "/dashboard/become-seller", icon: Store },
    { label: "Profile Settings", href: "/dashboard/profile", icon: User },
    { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
  ],
  seller: [
    { label: "Seller Overview", href: "/dashboard/seller", icon: TrendingUp },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Add New Product", href: "/dashboard/seller/products/new", icon: PlusCircle },
    { label: "Sales & Earnings", href: "/dashboard/seller/sales", icon: DollarSign },
    { label: "Product Reviews", href: "/dashboard/reviews", icon: MessageSquare },
    { label: "Store Settings", href: "/dashboard/seller/settings", icon: Settings },
    { label: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
    { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
    { label: "Profile Settings", href: "/dashboard/profile", icon: User },
    { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
  ],
  admin: [
    { label: "Admin Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    {
      label: "User Management",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: "Seller Applications",
      href: "/dashboard/admin/seller-applications",
      icon: FileCheck,
    },
    {
      label: "Product Moderation",
      href: "/dashboard/admin/products",
      icon: ShieldCheck,
    },
    { label: "Review Moderation", href: "/dashboard/reviews", icon: MessageSquare },
    {
      label: "Store Settings",
      href: "/dashboard/seller/settings",
      icon: Settings,
    },
    { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
    { label: "Profile Settings", href: "/dashboard/profile", icon: User },
    { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
  ],
};

interface DashboardShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const { user, clearUser, signOut, isBlocked } = useAuth();
  const { clearCart } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user ? NAV_BY_ROLE[user.role] : [];

  const handleLogout = async () => {
    clearCart();
    try {
      await signOut();
    } finally {
      clearUser();
      router.push("/login");
    }
  };

  if (isBlocked) {
    return <AccountBlockedScreen />;
  }

  return (
    <RoleGuard allowedRoles={allowedRoles}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Mobile Header */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user?.name}
              </p>
              <Badge variant="brand" className="mt-1 uppercase">
                {user?.role}
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle dashboard menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Sidebar */}
          <aside
            className={`${
              mobileOpen ? "block" : "hidden"
            } w-full shrink-0 lg:block lg:w-64`}
          >
            <div className="sticky top-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
                <Badge variant="brand" className="mt-2 uppercase">
                  {user?.role}
                </Badge>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="min-w-0 flex-1">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}