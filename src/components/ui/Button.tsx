import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ink" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#4F46E5] text-white border border-transparent hover:bg-[#4338CA] focus-visible:ring-[#4F46E5] dark:bg-[#4F46E5] dark:hover:bg-[#5B52F0] dark:focus-visible:ring-[#6366F1]",
  ink:
    "bg-[#09090B] text-white border border-transparent hover:bg-zinc-800 focus-visible:ring-zinc-900 dark:bg-[#F4F4F5] dark:text-[#09090B] dark:hover:bg-white dark:focus-visible:ring-zinc-300",
  secondary:
    "bg-zinc-100 text-[#09090B] border border-zinc-200/80 hover:bg-zinc-200/70 focus-visible:ring-zinc-400 dark:bg-zinc-800 dark:text-[#F4F4F5] dark:border-zinc-700/80 dark:hover:bg-zinc-700/80",
  outline:
    "border border-zinc-200 bg-white text-[#09090B] hover:border-zinc-300 hover:bg-zinc-50 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:text-[#F4F4F5] dark:hover:border-zinc-700 dark:hover:bg-zinc-900",
  ghost:
    "border border-transparent bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-[#09090B] focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-[#F4F4F5]",
  danger:
    "bg-rose-600 text-white border border-transparent hover:bg-rose-700 focus-visible:ring-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 rounded-lg px-3 text-xs",
  md: "h-9 rounded-lg px-3.5 text-sm",
  lg: "h-10 rounded-lg px-4.5 text-sm font-medium",
  icon: "h-8 w-8 rounded-lg p-0",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA] active:scale-[0.99] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-[#0A0A0C] ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}
