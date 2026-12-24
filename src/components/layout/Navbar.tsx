"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DollarSign,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { UserProfile, UserRole } from "@/types";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogoMark } from "./LogoMark";

interface NavbarProps {
  user?: UserProfile | null;
  userRole?: UserRole | null;
  onClearUser?: () => void;
}

const baseNavLinks = [
  { href: "/explore", label: "Explore", match: "/explore" },
  { href: "/explore?category=UI%20Kits", label: "UI Kits", match: null },
  { href: "/explore?category=Code%20Templates", label: "Templates", match: null },
  { href: "/help", label: "Help", match: "/help" },
];

function getInitials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Navbar({
  user = null,
  userRole = null,
  onClearUser,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const { itemCount, clearCart } = useCart();
  const cartCount = user ? itemCount : 0;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const avatarTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const effectiveRole = user?.role ?? userRole;
  const dashboardHref =
    effectiveRole === "admin"
      ? "/dashboard/admin"
      : effectiveRole === "seller"
      ? "/dashboard/seller"
      : effectiveRole === "buyer"
      ? "/dashboard/orders"
      : "/dashboard";

  const roleLabel: Record<UserRole, string> = {
    buyer: "Buyer",
    seller: "Seller",
    admin: "Admin",
  };

  const roleQuickLinks: Array<{
    href: string;
    label: string;
    icon: React.ReactNode;
  }> =
    effectiveRole === "admin"
      ? [
          {
            href: "/dashboard/admin",
            label: "Admin Panel",
            icon: <ShieldCheck className="h-4 w-4 text-muted-foreground" />,
          },
          {
            href: "/dashboard/admin/products",
            label: "Products",
            icon: <Package className="h-4 w-4 text-muted-foreground" />,
          },
          {
            href: "/dashboard/admin/users",
            label: "Users",
            icon: <Users className="h-4 w-4 text-muted-foreground" />,
          },
        ]
      : effectiveRole === "seller"
      ? [
          {
            href: "/dashboard/seller/products",
            label: "My Products",
            icon: <Package className="h-4 w-4 text-muted-foreground" />,
          },
          {
            href: "/dashboard/seller/sales",
            label: "Sales & Earnings",
            icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
          },
        ]
      : [
          {
            href: "/dashboard/orders",
            label: "Orders",
            icon: <ShoppingBag className="h-4 w-4 text-muted-foreground" />,
          },
          {
            href: "/dashboard/wishlist",
            label: "Saved Assets",
            icon: <Heart className="h-4 w-4 text-muted-foreground" />,
          },
        ];

  const showBecomeSellerLink = !effectiveRole || effectiveRole === "buyer";
  const navLinks = [
    ...baseNavLinks,
    ...(showBecomeSellerLink
      ? [
          {
            href: "/dashboard/become-seller",
            label: "Become a Seller",
            match: "/dashboard/become-seller",
          },
        ]
      : [
          {
            href: dashboardHref,
            label:
              effectiveRole === "admin" ? "Admin Console" : "Seller Studio",
            match:
              effectiveRole === "admin"
                ? "/dashboard/admin"
                : "/dashboard/seller",
          },
        ]),
  ];

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  // Keyboard shortcuts: Escape closes menus; Cmd/Ctrl+K or '/' focuses search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (dropdownOpen) {
          avatarTriggerRef.current?.focus();
        }
        setDropdownOpen(false);
        setMobileMenuOpen(false);
        searchInputRef.current?.blur();
        return;
      }

      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (
        (event.key === "k" && (event.metaKey || event.ctrlKey)) ||
        (event.key === "/" && !isEditable)
      ) {
        event.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        } else {
          router.push("/explore");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router, dropdownOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/explore?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/explore");
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    clearCart();
    try {
      await signOut();
    } finally {
      clearCart();
      setDropdownOpen(false);
      setMobileMenuOpen(false);
      setIsSigningOut(false);
      onClearUser?.();
      router.push("/login");
      router.refresh();
    }
  };

  const showAvatarImage = Boolean(
    user?.image && user.image !== failedImageUrl
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/85 backdrop-blur-md transition-colors dark:border-zinc-800/80 dark:bg-[#0A0A0C]/85">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Editorial Nav */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            onClick={() => {
              setMobileMenuOpen(false);
              setDropdownOpen(false);
            }}
            className="flex shrink-0 items-center gap-2 text-[#09090B] focus-visible:outline-none dark:text-[#F4F4F5]"
          >
            <LogoMark className="h-[18px] w-[18px]" />
            <span className="font-display text-[15px] font-bold tracking-[-0.03em]">
              PixelMart
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {navLinks.map((link) => {
              const isActive =
                link.match !== null && pathname?.startsWith(link.match);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setDropdownOpen(false)}
                  className={`rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-zinc-200/60 text-[#09090B] dark:bg-zinc-800/80 dark:text-[#F4F4F5]"
                      : "text-zinc-500 hover:bg-zinc-100 hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-[#F4F4F5]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center/Right: Inline Search + Actions */}
        <div className="flex items-center gap-2">
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden items-center lg:flex"
            role="search"
          >
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets..."
              aria-label="Search assets"
              className="h-8 w-52 rounded-lg border border-zinc-200/90 bg-white pl-8 pr-11 text-[13px] text-[#09090B] transition-all duration-150 placeholder:text-zinc-400 focus:w-64 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-[#F4F4F5] dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
            />
            <kbd className="pointer-events-none absolute right-2 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-400">
              ⌘K
            </kbd>
          </form>

          <Link
            href="/explore"
            aria-label="Search assets"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-[#09090B] lg:hidden dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-[#F4F4F5]"
          >
            <Search className="h-3.5 w-3.5" />
          </Link>

          <ThemeToggle />

          <Link
            href="/cart"
            onClick={() => setDropdownOpen(false)}
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white px-2.5 text-[13px] font-medium text-[#09090B] transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-[#121215] dark:text-[#F4F4F5] dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="inline-flex min-w-[18px] items-center justify-center rounded bg-[#4F46E5] px-1 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Divider */}
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-zinc-200 sm:block dark:bg-zinc-800"
          />

          {/* Auth / User Avatar Dropdown */}
          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                ref={avatarTriggerRef}
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                aria-controls="user-menu"
                aria-label="Account menu"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-1 ring-border/60 transition-shadow hover:ring-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {showAvatarImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
                  <img
                    src={user.image ?? undefined}
                    alt={user.name || "User avatar"}
                    onError={() => setFailedImageUrl(user.image ?? null)}
                    className="h-8 w-8 rounded-full object-cover object-top"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                    {getInitials(user.name)}
                  </span>
                )}
              </button>

              {dropdownOpen && (
                <div
                  id="user-menu"
                  role="menu"
                  aria-label="Account menu"
                  className="absolute -right-10 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] origin-top-right overflow-hidden rounded-xl border border-border/60 bg-popover text-foreground shadow-lg shadow-black/5 dark:shadow-black/40 md:right-0"
                >
                  {/* User summary */}
                  <div className="flex items-center gap-3 px-3.5 py-3">
                    {showAvatarImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- dynamic user avatar URL
                      <img
                        src={user.image ?? undefined}
                        alt={user.name || "User avatar"}
                        onError={() => setFailedImageUrl(user.image ?? null)}
                        className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-1 ring-border/60"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground ring-1 ring-border/60">
                        {getInitials(user.name)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-[13px] font-semibold text-foreground">
                          {user.name}
                        </p>
                        <span className="shrink-0 rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                          {roleLabel[effectiveRole ?? "buyer"]}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Primary navigation */}
                  <div className="border-t border-border/60 p-1.5">
                    <Link
                      href={dashboardHref}
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/70 focus-visible:bg-muted/70 focus-visible:outline-none"
                    >
                      <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                      Dashboard
                    </Link>
                    {roleQuickLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/70 focus-visible:bg-muted/70 focus-visible:outline-none"
                      >
                        {link.icon}
                        {link.label}
                      </Link>
                    ))}
                  </div>

                  {/* Account settings */}
                  <div className="border-t border-border/60 p-1.5">
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/70 focus-visible:bg-muted/70 focus-visible:outline-none"
                    >
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      Profile Settings
                    </Link>
                  </div>

                  {/* Sign out */}
                  <div className="border-t border-border/60 p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isSigningOut}
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:bg-destructive/10 focus-visible:text-destructive focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4" />
                      {isSigningOut ? "Signing out..." : "Sign Out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : effectiveRole ? (
            <Link href={dashboardHref} className="hidden sm:inline-flex">
              <Button size="sm" variant="outline">
                Dashboard
              </Button>
            </Link>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link href="/login">
                <Button size="sm" variant="ghost">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" variant="ink">
                  Get started
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-[#09090B] md:hidden dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-[#F4F4F5]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav"
          className="border-t border-zinc-200/80 bg-[#FAFAFA] px-4 pb-5 pt-3 md:hidden dark:border-zinc-800 dark:bg-[#0A0A0C]"
        >
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets..."
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-[#F4F4F5] dark:placeholder:text-zinc-500"
            />
          </form>

          <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const isActive =
                link.match !== null && pathname?.startsWith(link.match);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-zinc-200/70 text-[#09090B] dark:bg-zinc-800 dark:text-[#F4F4F5]"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-[#F4F4F5]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full justify-start">
                    <LayoutDashboard className="h-4 w-4" />
                    My Dashboard
                  </Button>
                </Link>
                <Link
                  href="/dashboard/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full justify-start">
                    <Heart className="h-4 w-4" />
                    Saved Assets
                  </Button>
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="h-4 w-4" />
                    Profile Settings
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ink" className="w-full">
                    Get started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
