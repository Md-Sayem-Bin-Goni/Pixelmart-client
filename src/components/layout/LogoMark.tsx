interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = "h-5 w-5" }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="9"
        height="9"
        rx="2"
        className="fill-current"
      />
      <rect
        x="13"
        y="2"
        width="9"
        height="9"
        rx="2"
        className="fill-[#4F46E5] dark:fill-[#6366F1]"
      />
      <rect
        x="2"
        y="13"
        width="9"
        height="9"
        rx="2"
        className="fill-current opacity-35"
      />
      <rect
        x="13"
        y="13"
        width="9"
        height="9"
        rx="2"
        className="fill-current opacity-70"
      />
    </svg>
  );
}
