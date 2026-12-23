import type { Metadata } from "next";
import Link from "next/link";
import { Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — PixelMart",
  description:
    "How PixelMart collects, uses, and protects your account, order, and storefront data.",
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you create an account, sign in with Google, purchase a digital product, or apply to become a seller, we collect your name, email address, role, optional profile photo, and transaction metadata necessary to deliver licensed downloads and receipts.",
  },
  {
    title: "2. How We Use Information",
    body: "We use your information to authenticate your session, verify order totals, deliver digital asset downloads, moderate seller listings, prevent abuse, and respond to support inquiries.",
  },
  {
    title: "3. Cookies & Local Storage",
    body: "PixelMart uses secure session cookies for authentication (including cross-origin API credentials) and browser local storage to persist non-sensitive preferences such as your cart, wishlist, and theme. Signing out clears account-specific local storage keys.",
  },
  {
    title: "4. Payments & Third-Party Services",
    body: "Hosted payments are processed via SSLCommerz. PixelMart does not store raw card numbers or banking PINs on our servers.",
  },
  {
    title: "5. Contact & Data Requests",
    body: "If you have questions about your data or would like to request account assistance, contact us at hello@pixelmart.example.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <Shield className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
          Legal
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Privacy Policy
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.title} className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {section.title}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        See also our{" "}
        <Link
          href="/terms"
          className="font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
        >
          Terms of Service
        </Link>{" "}
        or{" "}
        <Link
          href="/contact"
          className="font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
        >
          Contact Support
        </Link>
        .
      </div>
    </main>
  );
}
