import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20 hover:bg-[#4338CA] hover:shadow-md hover:shadow-indigo-500/25 focus-visible:ring-[#4F46E5] dark:bg-[#6366F1] dark:shadow-indigo-950/50 dark:hover:bg-[#4F46E5] dark:focus-visible:ring-[#6366F1]",
  secondary:
    "bg-[#10B981] text-white shadow-sm shadow-emerald-500/20 hover:bg-[#059669] hover:shadow-md hover:shadow-emerald-500/25 focus-visible:ring-[#10B981] dark:bg-emerald-600 dark:shadow-emerald-950/50 dark:hover:bg-emerald-500",
  outline:
    "border border-slate-200/90 bg-white text-[#0F172A] shadow-xs hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-400 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-[#F1F5F9] dark:hover:border-slate-600 dark:hover:bg-slate-800/90 dark:focus-visible:ring-slate-500",
  ghost:
    "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] focus-visible:ring-slate-400 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-[#F1F5F9]",
  danger:
    "bg-rose-600 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-700 focus-visible:ring-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8.5 rounded-lg px-3 text-xs",
  md: "h-10 rounded-lg px-4 text-sm",
  lg: "h-11 rounded-xl px-6 text-sm font-semibold",
  icon: "h-9 w-9 rounded-lg p-0",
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
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-[#090D16] ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
