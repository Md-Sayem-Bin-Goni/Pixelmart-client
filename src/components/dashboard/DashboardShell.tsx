"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronsLeft,
  ChevronsRight,
  DollarSign,
  FileCheck,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { UserRole } from "@/types";
import { RoleGuard, AccountBlockedScreen } from "@/components/auth/RoleGuard";

type NavIcon = React.ComponentType<{ className?: string }>;

interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
}

interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS_BY_ROLE: Record<UserRole, NavSection[]> = {
  buyer: [
    {
      id: "overview",
      label: "Overview",
      items: [
        {
          label: "Orders & Downloads",
          href: "/dashboard/orders",
          icon: ShoppingBag,
        },
        { label: "Profile Settings", href: "/dashboard/profile", icon: User },
        { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
      ],
    },
    {
      id: "marketplace",
      label: "Marketplace",
      items: [
        {
          label: "My Reviews",
          href: "/dashboard/reviews",
          icon: MessageSquare,
        },
        { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
        {
          label: "Become a Seller",
          href: "/dashboard/become-seller",
          icon: Store,
        },
      ],
    },
  ],
  seller: [
    {
      id: "overview",
      label: "Overview",
      items: [
        {
          label: "Seller Overview",
          href: "/dashboard/seller",
          icon: LayoutDashboard,
        },
        { label: "Profile Settings", href: "/dashboard/profile", icon: User },
        { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
      ],
    },
    {
      id: "marketplace",
      label: "Marketplace",
      items: [
        { label: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
        {
          label: "Product Reviews",
          href: "/dashboard/reviews",
          icon: MessageSquare,
        },
        { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
      ],
    },
    {
      id: "seller",
      label: "Seller",
      items: [
        {
          label: "My Products",
          href: "/dashboard/seller/products",
          icon: Package,
        },
        {
          label: "Add New Product",
          href: "/dashboard/seller/products/new",
          icon: PlusCircle,
        },
        {
          label: "Sales & Earnings",
          href: "/dashboard/seller/sales",
          icon: DollarSign,
        },
        {
          label: "Payouts",
          href: "/dashboard/seller/payouts",
          icon: Wallet,
        },
        {
          label: "Store Settings",
          href: "/dashboard/seller/settings",
          icon: Settings,
        },
      ],
    },
  ],
  admin: [
    {
      id: "overview",
      label: "Overview",
      items: [
        {
          label: "Admin Overview",
          href: "/dashboard/admin",
          icon: LayoutDashboard,
        },
        { label: "Profile Settings", href: "/dashboard/profile", icon: User },
        { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
      ],
    },
    {
      id: "marketplace",
      label: "Marketplace",
      items: [
        {
          label: "Orders & Downloads",
          href: "/dashboard/orders",
          icon: ShoppingBag,
        },
        { label: "Saved Assets", href: "/dashboard/wishlist", icon: Heart },
      ],
    },
    {
      id: "seller",
      label: "Seller",
      items: [
        {
          label: "Seller Studio",
          href: "/dashboard/seller",
          icon: TrendingUp,
        },
        {
          label: "My Products",
          href: "/dashboard/seller/products",
          icon: Package,
        },
        {
          label: "Sales & Earnings",
          href: "/dashboard/seller/sales",
          icon: DollarSign,
        },
        {
          label: "Payouts",
          href: "/dashboard/seller/payouts",
          icon: Wallet,
        },
        {
          label: "Store Settings",
          href: "/dashboard/seller/settings",
          icon: Settings,
        },
      ],
    },
    {
      id: "admin",
      label: "Admin",
      items: [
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
        {
          label: "Review Moderation",
          href: "/dashboard/reviews",
          icon: MessageSquare,
        },
      ],
    },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

function normalizePathname(value: string | null): string {
  if (!value) return "/";
  const path = value.split(/[?#]/)[0] || "/";
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path;
}

function isItemActive(pathname: string | null, href: string): boolean {
  const current = normalizePathname(pathname);
  const target = normalizePathname(href);
  return current === target || current.startsWith(`${target}/`);
}

function getActiveHref(
  pathname: string | null,
  sections: NavSection[]
): string | null {
  const matches = sections
    .flatMap((section) => section.items)
    .filter((item) => isItemActive(pathname, item.href));

  if (matches.length === 0) return null;

  return matches.reduce((best, item) =>
    item.href.length > best.href.length ? item : best
  ).href;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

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

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  const sections = user ? NAV_SECTIONS_BY_ROLE[user.role] : [];
  const activeHref = getActiveHref(pathname, sections);
  const roleLabel = user ? ROLE_LABELS[user.role] : "";
  const initials = getInitials(user?.name);
  const showAvatar = Boolean(
    user?.image && failedImageUrl !== user.image
  );

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    mobileToggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileCloseRef.current?.focus();

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    mediaQuery.addEventListener("change", handleViewportChange);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      mediaQuery.removeEventListener("change", handleViewportChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    clearCart();
    try {
      await signOut();
    } finally {
      clearUser();
      setIsSigningOut(false);
      router.push("/login");
    }
  };

  const renderAvatar = (sizeClass: string) => (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/60 bg-zinc-100 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ${sizeClass}`}
    >
      {showAvatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
        <img
          src={user?.image ?? undefined}
          alt=""
          onError={() => setFailedImageUrl(user?.image ?? null)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );

  const renderSidebarContent = (
    isCollapsed: boolean,
    variant: "desktop" | "mobile"
  ) => (
    <>
      <div
        className={`flex h-11 shrink-0 items-center border-b border-border/60 ${
          isCollapsed ? "justify-center px-2" : "justify-between px-3"
        }`}
      >
        {!isCollapsed && (
          <span className="truncate px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
            Dashboard
          </span>
        )}

        {variant === "desktop" ? (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            aria-controls="dashboard-sidebar-desktop"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-[#6366F1]/60"
          >
            {isCollapsed ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <ChevronsLeft className="h-4 w-4" />
            )}
          </button>
        ) : (
          <button
            ref={mobileCloseRef}
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close dashboard menu"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-[#6366F1]/60"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav
        aria-label="Dashboard navigation"
        className={`min-h-0 flex-1 overflow-y-auto py-3 ${
          isCollapsed ? "px-2" : "px-2.5"
        }`}
      >
        <div className={isCollapsed ? "space-y-3" : "space-y-5"}>
          {sections.map((section, sectionIndex) => (
            <div
              key={section.id}
              role="group"
              aria-labelledby={
                isCollapsed
                  ? undefined
                  : `dashboard-nav-${variant}-${section.id}`
              }
              className={
                isCollapsed && sectionIndex > 0
                  ? "border-t border-border/60 pt-3"
                  : undefined
              }
            >
              {!isCollapsed && (
                <h2
                  id={`dashboard-nav-${variant}-${section.id}`}
                  className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500"
                >
                  {section.label}
                </h2>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeHref === item.href;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        aria-label={isCollapsed ? item.label : undefined}
                        title={isCollapsed ? item.label : undefined}
                        className={`group relative flex items-center rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/50 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-[#6366F1]/60 dark:focus-visible:ring-offset-[#121215] ${
                          isCollapsed
                            ? "justify-center px-0 py-2.5"
                            : "gap-2.5 px-3.5 py-2"
                        } ${
                          active
                            ? "bg-indigo-50/80 text-[#4338CA] dark:bg-indigo-500/10 dark:text-indigo-300"
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-r-full bg-[#4F46E5] dark:bg-[#818CF8]"
                          />
                        )}
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active
                              ? "text-[#4F46E5] dark:text-indigo-300"
                              : "text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                          }`}
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div
        className={`shrink-0 border-t border-border/60 ${
          isCollapsed ? "p-2" : "p-2.5"
        }`}
      >
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
            {renderAvatar("h-8 w-8")}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-4 text-zinc-900 dark:text-zinc-100">
                {user?.name || "Account"}
              </p>
              <p className="mt-0.5 truncate text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">
                {roleLabel}
                {user?.email ? ` · ${user.email}` : ""}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1.5">
            <span
              title={`${user?.name || "Account"} · ${roleLabel}`}
              className="inline-flex"
            >
              {renderAvatar("h-8 w-8")}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isSigningOut}
          aria-label={isCollapsed ? "Sign Out" : undefined}
          title={isCollapsed ? "Sign Out" : undefined}
          className={`mt-1 flex w-full cursor-pointer items-center rounded-lg text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10 ${
            isCollapsed
              ? "justify-center px-0 py-2.5"
              : "gap-2.5 px-3.5 py-2"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && (
            <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
          )}
        </button>
      </div>
    </>
  );

  if (isBlocked) {
    return <AccountBlockedScreen />;
  }

  return (
    <RoleGuard allowedRoles={allowedRoles}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          {/* Mobile Header */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-white px-3 py-2.5 lg:hidden dark:bg-[#121215]">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                Dashboard
              </p>
              <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {user?.name || "Account"}
              </p>
            </div>
            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => {
                if (mobileOpen) {
                  closeMobileMenu();
                } else {
                  setMobileOpen(true);
                }
              }}
              aria-label={
                mobileOpen ? "Close dashboard menu" : "Open dashboard menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="dashboard-sidebar-mobile"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border/60 text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-[#6366F1]/60"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Desktop Sidebar */}
          <aside
            id="dashboard-sidebar-desktop"
            aria-label="Dashboard sidebar"
            className={`sticky top-24 hidden max-h-[calc(100vh-7rem)] shrink-0 self-start lg:flex lg:flex-col ${
              collapsed ? "lg:w-[4.25rem]" : "lg:w-64"
            }`}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/60 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)] dark:bg-[#121215] dark:shadow-none">
              {renderSidebarContent(collapsed, "desktop")}
            </div>
          </aside>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={closeMobileMenu}
                className="fixed inset-0 cursor-default bg-zinc-950/35 dark:bg-black/60"
              />
              <aside
                id="dashboard-sidebar-mobile"
                role="dialog"
                aria-modal="true"
                aria-label="Dashboard menu"
                className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border/60 bg-white shadow-[0_8px_24px_rgba(9,9,11,0.12)] dark:bg-[#121215] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
              >
                {renderSidebarContent(false, "mobile")}
              </aside>
            </div>
          )}

          {/* Main Content */}
          <div className="min-w-0 flex-1">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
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
