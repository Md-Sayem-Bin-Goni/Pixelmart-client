import Link from "next/link";
import {
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

interface AuthShowcaseProps {
  badgeText: string;
  headline: string;
  description: string;
}

const highlights = [
  {
    icon: ShieldCheck,
    title: "Curated & verified assets",
    description:
      "Every UI kit, code template, and icon pack is reviewed before listing.",
    accent: "text-emerald-300 bg-emerald-500/15 ring-emerald-400/25",
  },
  {
    icon: Zap,
    title: "Instant digital delivery",
    description:
      "Download your purchases immediately after checkout with lifetime access.",
    accent: "text-indigo-200 bg-indigo-500/20 ring-indigo-400/25",
  },
  {
    icon: Sparkles,
    title: "Built for independent creators",
    description:
      "Apply for Seller Studio anytime and reach teams shipping modern products.",
    accent: "text-sky-200 bg-sky-500/15 ring-sky-400/25",
  },
];

export function AuthShowcase({
  badgeText,
  headline,
  description,
}: AuthShowcaseProps) {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-[#0F172A] via-[#131C38] to-[#1E1B4B] p-10 text-white shadow-2xl shadow-indigo-950/25 lg:col-span-5 lg:flex">
      {/* Decorative glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgb(255_255_255/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:28px_28px]"
      />

      {/* Top brand */}
      <div className="relative z-10 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-sm">
            <Layers className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Pixel<span className="text-indigo-300">Mart</span>
          </span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/25">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {badgeText}
        </span>
      </div>

      {/* Main copy */}
      <div className="relative z-10 my-12 space-y-8">
        <div className="space-y-4">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
            {headline}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {description}
          </p>
        </div>

        <ul className="space-y-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors hover:bg-white/[0.07]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-300/90">
                    {item.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom strip */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-300">
        <span>UI Kits • Icons • Templates • 3D • Fonts</span>
        <span className="font-medium text-emerald-300">Better Auth</span>
      </div>
    </div>
  );
}
