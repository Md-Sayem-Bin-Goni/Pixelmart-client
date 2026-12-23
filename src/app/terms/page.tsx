import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service — PixelMart",
  description:
    "Terms governing accounts, digital asset purchases, licenses, and creator storefronts on PixelMart.",
};

const SECTIONS = [
  {
    title: "1. Accounts & Roles",
    body: "You are responsible for maintaining the confidentiality of your account credentials. Buyer accounts may purchase licensed digital products; approved Seller accounts may publish assets; Admin accounts moderate content and users. Accounts suspended for policy violations lose access to protected actions.",
  },
  {
    title: "2. Purchases & Digital Licenses",
    body: "All prices and discounts are validated server-side. Upon confirmed payment, buyers receive access to download the purchased digital files and license receipts for personal or commercial use in accordance with the listing terms. Redistribution or resale of raw source files is prohibited.",
  },
  {
    title: "3. Creator Submissions & Moderation",
    body: "Sellers retain ownership of original work they publish on PixelMart and grant the platform permission to display previews and deliver purchased files. Submissions are subject to admin review before public listing. Completed sales follow a 90% creator / 10% platform fee split.",
  },
  {
    title: "4. Prohibited Conduct",
    body: "You may not upload malware, infringe third-party intellectual property, manipulate reviews, or attempt to bypass authentication, role guards, or payment verification.",
  },
  {
    title: "5. Updates to These Terms",
    body: "We may update these terms from time to time as PixelMart evolves. Continued use of the marketplace indicates acceptance of the revised terms.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <FileText className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
          Legal
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Terms of Service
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
          href="/privacy-policy"
          className="font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
        >
          Privacy Policy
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
