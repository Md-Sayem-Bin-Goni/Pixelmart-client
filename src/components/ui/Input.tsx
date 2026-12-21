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
          className="block text-[13px] font-medium text-[#09090B] dark:text-zinc-200"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 flex items-center text-zinc-400 dark:text-zinc-500">
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId ?? hintId}
          className={`h-10 w-full rounded-lg border bg-white text-sm text-[#09090B] transition-colors duration-150 placeholder:text-zinc-400 hover:border-zinc-300 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#0E0E11] dark:text-[#F4F4F5] dark:placeholder:text-zinc-500 dark:hover:border-zinc-700 dark:focus:border-[#6366F1] dark:focus:ring-[#6366F1]/20 ${
            leftIcon ? "pl-9" : "pl-3"
          } ${rightElement ? "pr-10" : "pr-3"} ${
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/70"
              : "border-zinc-200 dark:border-zinc-800"
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error ? (
        <p id={errorId} className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-zinc-500 dark:text-zinc-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
