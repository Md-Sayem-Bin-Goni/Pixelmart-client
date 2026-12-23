import Link from "next/link";
import { Mail } from "lucide-react";
import { LogoMark } from "./LogoMark";

const footerColumns = [
  {
    title: "Marketplace",
    links: [
      { label: "All Products", href: "/explore" },
      { label: "Trending", href: "/explore?sort=popular" },
      { label: "New Releases", href: "/explore?sort=newest" },
      { label: "Help", href: "/help" },
    ],
  },
  {
    title: "Formats",
    links: [
      { label: "UI Kits", href: "/explore?category=UI%20Kits" },
      { label: "Code Templates", href: "/explore?category=Code%20Templates" },
      { label: "Icons & Fonts", href: "/explore?category=Fonts" },
    ],
  },
  {
    title: "Creators",
    links: [
      { label: "Apply to Sell", href: "/dashboard/become-seller" },
      { label: "Seller Studio", href: "/dashboard/seller" },
      { label: "Admin Console", href: "/dashboard/admin" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "Profile Settings", href: "/dashboard/profile" },
      { label: "Shopping Cart", href: "/cart" },
    ],
  },
];

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com",
    icon: (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
  {
    label: "X (Twitter)",
    href: "https://x.com",
    icon: (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: "mailto:hello@pixelmart.example",
    icon: <Mail className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/80 bg-white transition-colors dark:border-zinc-800/80 dark:bg-[#0A0A0C]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#09090B] dark:text-[#F4F4F5]"
            >
              <LogoMark className="h-[18px] w-[18px]" />
              <span className="font-display text-[15px] font-bold tracking-[-0.03em]">
                PixelMart
              </span>
            </Link>

            <p className="max-w-xs text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Curated digital products — UI kits, code templates, icons, 3D
              assets, and fonts — crafted by independent studios.
            </p>

            <div className="flex items-center gap-1.5 pt-1">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    item.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  aria-label={item.label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/90 bg-[#FAFAFA] text-zinc-500 transition-colors hover:border-zinc-300 hover:text-[#09090B] dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-[#F4F4F5]"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-5">
            {footerColumns.map((column) => (
              <div key={column.title} className="space-y-3">
                <h3 className="text-xs font-semibold text-[#09090B] dark:text-zinc-200">
                  {column.title}
                </h3>
                <ul className="space-y-2 text-[13px]">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-zinc-500 transition-colors hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-[#F4F4F5]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800/80 dark:text-zinc-500">
          <p>© 2026 PixelMart. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span>All systems operational</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
