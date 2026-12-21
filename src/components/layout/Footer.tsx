import Link from "next/link";
import { Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <Layers className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-[#0F172A]">PixelMart</span>
          </Link>
          <p className="text-sm text-[#64748B]">
            Curated digital assets, templates, icons, and fonts from independent creators.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-[#0F172A]">Marketplace</h3>
          <ul className="space-y-2 text-[#64748B]">
            <li><Link href="/explore" className="hover:text-[#0F172A]">All Products</Link></li>
            <li><Link href="/explore?sort=popular" className="hover:text-[#0F172A]">Trending</Link></li>
            <li><Link href="/explore?sort=newest" className="hover:text-[#0F172A]">New Releases</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-[#0F172A]">Creators</h3>
          <ul className="space-y-2 text-[#64748B]">
            <li><Link href="/dashboard/buyer" className="hover:text-[#0F172A]">Become a Seller</Link></li>
            <li><Link href="/dashboard/seller" className="hover:text-[#0F172A]">Seller Studio</Link></li>
            <li><Link href="/dashboard/admin" className="hover:text-[#0F172A]">Admin Console</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-[#0F172A]">Account</h3>
          <ul className="space-y-2 text-[#64748B]">
            <li><Link href="/login" className="hover:text-[#0F172A]">Sign In</Link></li>
            <li><Link href="/register" className="hover:text-[#0F172A]">Create Account</Link></li>
            <li><Link href="/cart" className="hover:text-[#0F172A]">Shopping Cart</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 text-center text-xs text-[#64748B]">
        © {new Date().getFullYear()} PixelMart. Built with Next.js App Router.
      </div>
    </footer>
  );
}