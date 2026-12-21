import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
}

export function Card({
  children,
  interactive = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.04] transition-all duration-200 dark:border-slate-800/90 dark:bg-[#0F172A] dark:shadow-black/25 ${
        interactive
          ? "hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md hover:shadow-slate-900/[0.06] dark:hover:border-slate-700 dark:hover:shadow-black/40"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
