import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

const toneStyles: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  blue: "bg-primary/10 text-primary",
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-800 dark:text-amber-400",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  violet: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  className,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  trend?: { text: string; positive?: boolean };
  className?: string;
  tone?: keyof typeof toneStyles;
}) {
  return (
    <Card className={className}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">{value}</p>
            {hint ? <p className="pt-1 text-xs leading-snug text-muted-foreground">{hint}</p> : null}
            {trend ? (
              <p
                className={cn(
                  "inline-flex items-center gap-1 pt-2 text-xs font-medium",
                  trend.positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
                )}
              >
                {trend.positive ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                {trend.text}
              </p>
            ) : null}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              toneStyles[tone] ?? toneStyles.primary,
            )}
          >
            <Icon className="size-[18px]" strokeWidth={1.75} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}