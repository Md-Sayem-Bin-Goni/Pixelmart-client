import Link from "next/link";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/layout/LogoMark";

interface AuthShowcaseProps {
  badgeText: string;
  headline: string;
  description: string;
}

const highlights = [
  "Curated catalog reviewed before publishing",
  "Instant file access with commercial licensing",
  "Integrated Seller Studio and order management",
];

export function AuthShowcase({
  badgeText,
  headline,
  description,
}: AuthShowcaseProps) {
  return (
    <div className="hidden flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-8 lg:col-span-5 lg:flex dark:border-zinc-800 dark:bg-[#121215]">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#09090B] dark:text-[#F4F4F5]"
        >
          <LogoMark className="h-[18px] w-[18px]" />
          <span className="font-display text-[15px] font-bold tracking-[-0.03em]">
            PixelMart
          </span>
        </Link>
        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {badgeText}
        </span>
      </div>

      <div className="my-10 space-y-6">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#09090B] dark:text-[#F4F4F5]">
            {headline}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        </div>

        {/* Minimal wireframe asset preview card */}
        <div className="rounded-lg border border-zinc-200/80 bg-[#FAFAFA] p-4 dark:border-zinc-800 dark:bg-[#0E0E11]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">
              Recent Release
            </span>
            <span className="font-mono text-zinc-400">FIG • ZIP</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="h-14 rounded-md border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-[#16161A]" />
            <div className="h-14 rounded-md border border-zinc-200/80 bg-white p-2 dark:border-zinc-800 dark:bg-[#16161A]">
              <div className="h-1.5 w-8 rounded bg-zinc-300 dark:bg-zinc-700" />
              <div className="mt-2 h-1.5 w-full rounded bg-zinc-100 dark:bg-zinc-800" />
              <div className="mt-1 h-1.5 w-2/3 rounded bg-[#4F46E5]/70" />
            </div>
            <div className="h-14 rounded-md border border-zinc-200/80 bg-[#09090B] p-2 dark:border-zinc-700 dark:bg-zinc-900">
              <div className="h-1.5 w-6 rounded bg-zinc-600" />
              <div className="mt-3 h-4 w-full rounded bg-white/10" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-200/70 pt-2.5 text-xs dark:border-zinc-800">
            <span className="font-medium text-[#09090B] dark:text-zinc-200">
              Monolith UI Kit
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#09090B] dark:text-zinc-100">
              $49
            </span>
          </div>
        </div>

        <ul className="space-y-2.5">
          {highlights.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 text-[13px] text-zinc-600 dark:text-zinc-400"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-100 pt-4 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-500">
        <span>UI Kits • Templates • Icons • Fonts</span>
        <span>Better Auth</span>
      </div>
    </div>
  );
}
