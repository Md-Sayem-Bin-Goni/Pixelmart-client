import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-3.5 text-sm font-medium text-zinc-600 shadow-xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
        <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5] dark:text-indigo-400" />
        <span>Loading PixelMart...</span>
      </div>
    </div>
  );
}
