import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightElement,
  id,
  className = "",
  ...props
}: InputProps) {
  const errorId = id && error ? `${id}-error` : undefined;
  const hintId = id && hint && !error ? `${id}-hint` : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 flex items-center text-slate-400 dark:text-slate-500">
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId ?? hintId}
          className={`w-full rounded-xl border bg-white py-2.5 text-sm text-[#0F172A] shadow-xs transition-all duration-150 placeholder:text-[#94A3B8] hover:border-slate-300 focus:border-[#4F46E5] focus:outline-none focus:ring-3 focus:ring-[#4F46E5]/15 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900/75 dark:text-[#F1F5F9] dark:shadow-none dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-[#6366F1] dark:focus:ring-[#6366F1]/20 ${
            leftIcon ? "pl-10" : "pl-3.5"
          } ${rightElement ? "pr-10" : "pr-3.5"} ${
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/80 dark:focus:border-rose-500 dark:focus:ring-rose-500/20"
              : "border-slate-200/90 dark:border-slate-700/80"
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2.5 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error ? (
        <p id={errorId} className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[#64748B] dark:text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
