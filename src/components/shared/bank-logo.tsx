"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** VietQR logos are wide wordmarks (~831×311), not square icons. */
const BANK_LOGO_FRAME_CLASS =
  "flex h-6 w-14 shrink-0 items-center justify-center rounded border border-border/60 bg-white px-1 py-0.5 dark:bg-white";

export function BankLogo({
  src,
  alt = "",
  className,
  frameClassName,
}: {
  src: string;
  alt?: string;
  className?: string;
  frameClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  return (
    <span className={cn(BANK_LOGO_FRAME_CLASS, frameClassName)}>
      <img
        src={src}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        className={cn("max-h-full max-w-full object-contain object-center", className)}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export function BankLogoLabel({
  logoUrl,
  label,
  className,
  labelClassName,
  title,
  /** When set, shown next to the logo instead of the full `label` (e.g. bank brand only). */
  displayLabel,
}: {
  logoUrl: string | null;
  label: string;
  className?: string;
  labelClassName?: string;
  title?: string;
  displayLabel?: string;
}) {
  const shown = displayLabel ?? label;
  return (
    <span
      className={cn("flex min-w-0 items-center gap-2", className)}
      title={title ?? (displayLabel && displayLabel !== label ? label : undefined)}
    >
      {logoUrl ? <BankLogo src={logoUrl} alt={shown} /> : null}
      <span className={cn("min-w-0", labelClassName ?? "truncate")}>{shown}</span>
    </span>
  );
}