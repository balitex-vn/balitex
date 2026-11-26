import { useId } from "react";
import { cn } from "@/lib/utils";

export function BrandMark({ className, title = "Balitex" }: { className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      className={cn("size-8 shrink-0", className)}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden={!title}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#0EA5E9" />
          <stop offset="0.55" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" fill={`url(#${uid})`} />
      <path d="M8 20l8-12 8 12H8Z" fill="white" fillOpacity="0.95" />
      <circle cx="16" cy="20" r="3.2" fill="#C4B5FD" />
    </svg>
  );
}
