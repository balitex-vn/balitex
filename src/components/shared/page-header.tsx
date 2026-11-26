import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  className,
  eyebrow,
  showTitle = false,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  eyebrow?: string;
  /** Visible page title. Off by default because the office shell header already shows it. */
  showTitle?: boolean;
}) {
  const hasChrome = Boolean(actions || description || showTitle || eyebrow);

  if (!hasChrome) {
    return <h2 className="sr-only">{title}</h2>;
  }

  if (actions && !description && !showTitle && !eyebrow) {
    return (
      <div className={cn("mb-1 flex shrink-0 justify-end", className)}>
        <h2 className="sr-only">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
    );
  }

  return (
    <div className={cn("mb-1 flex shrink-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="mb-0.5 text-[11px] font-medium text-muted-foreground">{eyebrow}</p> : null}
        {showTitle ? <h2 className="text-sm font-semibold tracking-tight">{title}</h2> : <h2 className="sr-only">{title}</h2>}
        {description ? (
          <p className={cn("max-w-3xl text-sm leading-relaxed text-muted-foreground", showTitle && "mt-0.5")}>
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}