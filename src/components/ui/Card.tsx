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
      className={`rounded-xl border border-zinc-200/85 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)] transition-colors duration-150 dark:border-zinc-800/90 dark:bg-[#121215] dark:shadow-none ${
        interactive
          ? "hover:border-zinc-300 dark:hover:border-zinc-700"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
