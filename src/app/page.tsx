import Link from "next/link";
import {
  ArrowRight,
  Box,
  Code2,
  Palette,
  ShieldCheck,
  Sparkles,
  Type,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const categories = [
  {
    name: "UI Kits",
    description: "Figma systems, dashboard shells, and responsive component sets.",
    href: "/explore?category=UI%20Kits",
    icon: Palette,
    tint: "bg-indigo-50 text-[#4F46E5] ring-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
  },
  {
    name: "Code Templates",
    description: "Production-ready Next.js, Tailwind, and full-stack starters.",
    href: "/explore?category=Code%20Templates",
    icon: Code2,
    tint: "bg-emerald-50 text-emerald-700 ring-emerald-200/60 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  },
  {
    name: "3D Assets",
    description: "Clean renders, Blender scenes, and interactive web-ready packs.",
    href: "/explore?category=3D%20Assets",
    icon: Box,
    tint: "bg-amber-50 text-amber-700 ring-amber-200/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
  },
  {
    name: "Fonts & Icons",
    description: "Crisp display typefaces and scalable vector icon libraries.",
    href: "/explore?category=Fonts",
    icon: Type,
    tint: "bg-sky-50 text-sky-700 ring-sky-200/60 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Reviewed for quality",
    description:
      "Every submission goes through moderation before reaching the storefront.",
  },
  {
    icon: Zap,
    title: "Instant downloads",
    description:
      "Access your licensed files right from your buyer dashboard after checkout.",
  },
  {
    icon: Sparkles,
    title: "Built for creators",
    description:
      "Apply for Seller Studio to publish assets and track orders in one place.",
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Subtle hero backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-grid-pattern [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-6rem] h-[24rem] w-[52rem] -translate-x-1/2 rounded-full bg-indigo-500/12 blur-3xl dark:bg-indigo-500/20"
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="brand" className="mb-6 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Curated multi-vendor digital marketplace
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl dark:text-[#F1F5F9]">
            Ship sharper products with{" "}
            <span className="bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#10B981] bg-clip-text text-transparent">
              verified digital assets
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg dark:text-slate-400">
            Discover UI kits, code templates, icon packs, 3D scenes, and fonts
            crafted by independent creators — ready for your next launch.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/explore">
              <Button size="lg" className="w-full sm:w-auto">
                Explore Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto"
              >
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>

        {/* Category cards */}
        <div className="mt-20 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={category.href}
                className="group focus-visible:outline-none"
              >
                <Card
                  interactive
                  className="flex h-full flex-col justify-between p-6"
                >
                  <div>
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${category.tint}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {category.name}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] transition-colors group-hover:text-[#4338CA] dark:text-[#818CF8] dark:group-hover:text-indigo-300">
                    Browse {category.name}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="flex items-start gap-4 bg-white/70 p-6 backdrop-blur-sm dark:bg-[#0F172A]/70"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981] ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
