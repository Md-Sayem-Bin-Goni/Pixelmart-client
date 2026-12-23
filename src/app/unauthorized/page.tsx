import Link from "next/link";
import { ShieldAlert, Home, Compass, LogIn } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
        <ShieldAlert className="h-7 w-7" />
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
        403 — Access Restricted
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
        You don&apos;t have permission to view this page
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
        This section is restricted to a different account role or requires an
        active, unblocked PixelMart session.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <Compass className="h-4 w-4" />
          Explore Assets
        </Link>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <LogIn className="h-4 w-4" />
          Sign In
        </Link>
      </div>
    </main>
  );
}
