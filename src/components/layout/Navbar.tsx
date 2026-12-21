"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Layers,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";

interface NavbarProps {
  cartCount?: number;
  userRole?: "buyer" | "seller" | "admin" | null;
}

const navLinks = [
  { href: "/explore", label: "Explore", match: "/explore" },
  { href: "/explore?category=UI%20Kits", label: "UI Kits", match: null },
  { href: "/explore?category=Code%20Templates", label: "Templates", match: null },
  { href: "/dashboard/buyer", label: "Sell Assets", match: "/dashboard" },
];

export function Navbar({ cartCount = 0, userRole = null }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardHref =
    userRole === "admin"
      ? "/dashboard/admin"
      : userRole === "seller"
      ? "/dashboard/seller"
      : "/dashboard/buyer";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/75 bg-white/80 backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-[#090D16]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex shrink-0 items-center gap-2.5 focus-visible:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#6366F1] text-white shadow-sm shadow-indigo-500/30 transition-transform duration-200 group-hover:scale-105">
            <Layers className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Pixel<span className="text-[#4F46E5] dark:text-[#818CF8]">Mart</span>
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
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "text-[#64748B] hover:bg-slate-100/80 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-[#F1F5F9]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/cart"
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/80 px-3 text-sm font-medium text-[#0F172A] shadow-xs backdrop-blur-sm transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900/80 dark:text-[#F1F5F9] dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:focus-visible:ring-[#6366F1] dark:focus-visible:ring-offset-[#090D16]"
          >
            <ShoppingBag className="h-4 w-4 text-[#4F46E5] dark:text-[#818CF8]" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[#4F46E5] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white dark:bg-[#6366F1]">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            {userRole ? (
              <Link href={dashboardHref}>
                <Button size="sm" variant="outline" className="h-9">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="sm" className="h-9 px-3.5">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white/80 text-slate-600 shadow-xs transition-colors hover:bg-slate-50 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] md:hidden dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#F1F5F9]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav"
          className="border-t border-slate-200/80 bg-white/95 px-4 pb-5 pt-3 shadow-lg backdrop-blur-xl md:hidden dark:border-slate-800/80 dark:bg-[#0B1120]/95 dark:shadow-black/40"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const isActive =
                link.match !== null && pathname?.startsWith(link.match);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-[#F1F5F9]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
            {userRole ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button variant="outline" className="w-full">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full">
                    Create Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
