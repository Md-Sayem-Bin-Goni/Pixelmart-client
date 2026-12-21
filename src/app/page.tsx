import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

const quickCategories = [
  { label: "Figma", href: "/explore?category=UI%20Kits" },
  { label: "Next.js", href: "/explore?category=Code%20Templates" },
  { label: "Icons", href: "/explore?category=Icons" },
  { label: "3D", href: "/explore?category=3D%20Assets" },
  { label: "Fonts", href: "/explore?category=Fonts" },
];

const formatIndex = [
  {
    index: "01",
    title: "UI Kits & Systems",
    format: "FIG • SKETCH",
    description: "Tokenized design systems, dashboards, and mobile flows.",
    href: "/explore?category=UI%20Kits",
  },
  {
    index: "02",
    title: "Code Templates",
    format: "NEXT • TSX",
    description: "Clean App Router starters, SaaS shells, and marketing sites.",
    href: "/explore?category=Code%20Templates",
  },
  {
    index: "03",
    title: "Icons & Vectors",
    format: "SVG • FIG",
    description: "Pixel-snapped stroke and solid libraries ready for production.",
    href: "/explore?category=Icons",
  },
  {
    index: "04",
    title: "3D & Typefaces",
    format: "GLB • OTF",
    description: "Web-ready renders, Blender packs, and editorial fonts.",
    href: "/explore?category=Fonts",
  },
];

export default function Home() {
  return (
    <div className="bg-[#FAFAFA] dark:bg-[#0A0A0C]">
      {/* Asymmetric Editorial Hero */}
      <section className="border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          {/* Left Column */}
          <div className="lg:col-span-6 lg:pr-4">
            <div className="mb-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              <span>Digital Product Marketplace</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-[#09090B] sm:text-5xl lg:text-[3.4rem] dark:text-[#F4F4F5]">
              Precision assets for teams that ship.
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Curated UI kits, Next.js templates, icon sets, 3D renders, and
              typefaces built by independent designers and engineers.
            </p>

            {/* Inline Marketplace Search */}
            <form
              action="/explore"
              method="GET"
              className="mt-8 flex max-w-md items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  type="search"
                  name="search"
                  placeholder="Search Figma kits, SaaS templates..."
                  aria-label="Search marketplace assets"
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-[#09090B] transition-colors placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:border-zinc-800 dark:bg-[#121215] dark:text-[#F4F4F5] dark:placeholder:text-zinc-500 dark:focus:border-[#6366F1]"
                />
              </div>
              <Button type="submit" size="lg">
                Search
              </Button>
            </form>

            {/* Category Quick Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-zinc-500 dark:text-zinc-500">
                Popular:
              </span>
              {quickCategories.map((cat) => (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-[#09090B] dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-[#F4F4F5]"
                >
                  {cat.label}
                </Link>
              ))}
            </div>

            {/* Minimal Trust Row */}
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
                  Curation
                </dt>
                <dd className="mt-1 font-display text-sm font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                  Vetted creators
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
                  Delivery
                </dt>
                <dd className="mt-1 font-display text-sm font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                  Instant files
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
                  Licensing
                </dt>
                <dd className="mt-1 font-display text-sm font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                  Commercial use
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Curated Bento Product Preview Showcase */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              {/* Featured Large Card — UI Kit */}
              <Link
                href="/explore?category=UI%20Kits"
                className="group overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-300 sm:col-span-7 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
              >
                <div className="relative h-44 overflow-hidden border-b border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/80 dark:bg-[#0E0E11]">
                  {/* Crisp mini UI wireframe preview */}
                  <div className="flex h-full flex-col gap-2.5 rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-[#16161A]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                        <span className="h-2 w-12 rounded bg-zinc-200 dark:bg-zinc-700" />
                      </div>
                      <span className="rounded bg-[#4F46E5]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300">
                        v2.4
                      </span>
                    </div>
                    <div className="grid flex-1 grid-cols-3 gap-2">
                      <div className="rounded-md border border-zinc-100 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-[#101014]">
                        <div className="h-1.5 w-8 rounded bg-zinc-200 dark:bg-zinc-700" />
                        <div className="mt-2 h-3 w-10 rounded bg-zinc-900 dark:bg-zinc-200" />
                      </div>
                      <div className="rounded-md border border-zinc-100 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-[#101014]">
                        <div className="h-1.5 w-8 rounded bg-zinc-200 dark:bg-zinc-700" />
                        <div className="mt-2 h-3 w-12 rounded bg-[#4F46E5]" />
                      </div>
                      <div className="rounded-md border border-zinc-100 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-[#101014]">
                        <div className="h-1.5 w-8 rounded bg-zinc-200 dark:bg-zinc-700" />
                        <div className="mt-2 h-3 w-9 rounded bg-emerald-500" />
                      </div>
                    </div>
                    <div className="flex items-end gap-1.5 pt-1">
                      <span className="h-4 flex-1 rounded-sm bg-zinc-100 dark:bg-zinc-800" />
                      <span className="h-7 flex-1 rounded-sm bg-zinc-200 dark:bg-zinc-700" />
                      <span className="h-5 flex-1 rounded-sm bg-zinc-100 dark:bg-zinc-800" />
                      <span className="h-9 flex-1 rounded-sm bg-[#4F46E5]/85" />
                      <span className="h-6 flex-1 rounded-sm bg-zinc-200 dark:bg-zinc-700" />
                      <span className="h-8 flex-1 rounded-sm bg-zinc-900 dark:bg-zinc-300" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#09090B] group-hover:text-[#4F46E5] dark:text-[#F4F4F5] dark:group-hover:text-indigo-400">
                        Slate Design System
                      </p>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                        FIG
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      by Northgrid Studio
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#09090B] dark:text-[#F4F4F5]">
                    $49
                  </span>
                </div>
              </Link>

              {/* Stacked Card — Code Template */}
              <Link
                href="/explore?category=Code%20Templates"
                className="group overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-300 sm:col-span-5 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
              >
                <div className="relative flex h-44 flex-col justify-between overflow-hidden border-b border-zinc-100 bg-[#0F1014] p-4 font-mono text-[10px] text-zinc-300 dark:border-zinc-800/80">
                  <div className="flex items-center justify-between text-zinc-500">
                    <span>app/page.tsx</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="space-y-1.5 leading-relaxed">
                    <p>
                      <span className="text-indigo-400">export</span>{" "}
                      <span className="text-zinc-400">function</span>{" "}
                      <span className="text-white">Launch</span>() {"{"}
                    </p>
                    <p className="pl-3 text-zinc-400">
                      return <span className="text-emerald-400">&lt;App /&gt;</span>
                    </p>
                    <p>{"}"}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-zinc-200">
                      Next.js 16
                    </span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-zinc-200">
                      TW v4
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#09090B] group-hover:text-[#4F46E5] dark:text-[#F4F4F5] dark:group-hover:text-indigo-400">
                        Linearity Starter
                      </p>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                        ZIP
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      by Kova Labs
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#09090B] dark:text-[#F4F4F5]">
                    $59
                  </span>
                </div>
              </Link>

              {/* Bottom Left — Icon Pack */}
              <Link
                href="/explore?category=Icons"
                className="group overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-300 sm:col-span-5 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
              >
                <div className="flex h-28 items-center justify-center border-b border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/80 dark:bg-[#0E0E11]">
                  <div className="grid grid-cols-5 gap-2.5">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                          idx === 3
                            ? "border-[#4F46E5]/40 bg-[#4F46E5]/10"
                            : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]"
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 ${
                            idx % 3 === 0
                              ? "rounded-full"
                              : idx % 3 === 1
                              ? "rounded-[2px]"
                              : "rotate-45 rounded-[1px]"
                          } ${
                            idx === 3
                              ? "bg-[#4F46E5]"
                              : "border border-zinc-500 dark:border-zinc-400"
                          }`}
                        />
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#09090B] group-hover:text-[#4F46E5] dark:text-[#F4F4F5] dark:group-hover:text-indigo-400">
                        Mono 600 Icons
                      </p>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                        SVG
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      by Glyphwork
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#09090B] dark:text-[#F4F4F5]">
                    $24
                  </span>
                </div>
              </Link>

              {/* Bottom Right — Type Specimen */}
              <Link
                href="/explore?category=Fonts"
                className="group overflow-hidden rounded-xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-300 sm:col-span-7 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
              >
                <div className="flex h-28 items-end justify-between border-b border-zinc-100 bg-zinc-50 px-5 pb-4 pt-3 dark:border-zinc-800/80 dark:bg-[#0E0E11]">
                  <span className="font-display text-5xl font-bold leading-none tracking-[-0.05em] text-[#09090B] dark:text-[#F4F4F5]">
                    Aa
                  </span>
                  <div className="text-right font-mono text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    <p>9 weights • Variable</p>
                    <p>Latin Extended + Ligatures</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#09090B] group-hover:text-[#4F46E5] dark:text-[#F4F4F5] dark:group-hover:text-indigo-400">
                        Atelier Grotesk
                      </p>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                        OTF
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      by Foundry 09
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#09090B] dark:text-[#F4F4F5]">
                    $39
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline-Divided Format Index */}
      <section className="border-b border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#0E0E11]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                Catalog Index
              </p>
              <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.025em] text-[#09090B] sm:text-2xl dark:text-[#F4F4F5]">
                Browse by discipline
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-600 transition-colors hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-[#F4F4F5]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 divide-y divide-zinc-200/80 overflow-hidden rounded-xl border border-zinc-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-zinc-800 dark:border-zinc-800">
            {formatIndex.map((item) => (
              <Link
                key={item.index}
                href={item.href}
                className="group flex flex-col justify-between bg-[#FAFAFA] p-6 transition-colors hover:bg-white dark:bg-[#121215] dark:hover:bg-[#16161A]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                      {item.index}
                    </span>
                    <span className="font-mono text-[10px] font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
                      {item.format}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold tracking-tight text-[#09090B] dark:text-[#F4F4F5]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.description}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-[#09090B] dark:text-zinc-200">
                  Browse
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#4F46E5]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Creator Split Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-xl border border-zinc-200/85 bg-white p-8 sm:p-10 lg:grid-cols-12 dark:border-zinc-800 dark:bg-[#121215]">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              For Independent Creators
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#09090B] sm:text-3xl dark:text-[#F4F4F5]">
              Publish your work directly to builders and product teams.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Open a creator storefront inside PixelMart Seller Studio. Upload
              assets, manage pricing and previews, and track every order from
              one focused dashboard.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/dashboard/buyer/apply-seller">
                <Button variant="ink" size="lg">
                  Apply to sell
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button variant="outline" size="lg">
                  Explore catalog
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ul className="divide-y divide-zinc-200/80 rounded-lg border border-zinc-200/80 bg-[#FAFAFA] dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#0E0E11]">
              {[
                "Human-reviewed listings keep catalog quality high",
                "Real-time sales, order, and payout tracking",
                "Built-in licensing and buyer download delivery",
              ].map((line) => (
                <li
                  key={line}
                  className="flex items-center gap-3 px-4 py-3.5 text-[13px] text-zinc-700 dark:text-zinc-300"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
