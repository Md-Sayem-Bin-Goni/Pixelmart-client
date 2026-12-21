"use client";

import Link from "next/link";
import { ShoppingBag, Layers, LayoutDashboard, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface NavbarProps {
  cartCount?: number;
  userRole?: "buyer" | "seller" | "admin" | null;
}

export function Navbar({ cartCount = 0, userRole = null }: NavbarProps) {
  const dashboardHref =
    userRole === "admin"
      ? "/dashboard/admin"
      : userRole === "seller"
      ? "/dashboard/seller"
      : "/dashboard/buyer";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
            <Layers className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#0F172A]">
            PixelMart
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#64748B] md:flex">
          <Link href="/explore" className="hover:text-[#0F172A]">
            Explore
          </Link>
          <Link href="/explore?category=UI%20Kits" className="hover:text-[#0F172A]">
            UI Kits
          </Link>
          <Link href="/explore?category=Code%20Templates" className="hover:text-[#0F172A]">
            Templates
          </Link>
          <Link href="/dashboard/buyer" className="hover:text-[#0F172A]">
            Sell Assets
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            <ShoppingBag className="h-4 w-4 text-[#4F46E5]" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="ml-0.5 rounded-full bg-[#4F46E5] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {userRole ? (
            <Link href={dashboardHref}>
              <Button size="sm" variant="outline">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button size="sm">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}