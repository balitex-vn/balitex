import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

const accentStyles: Record<string, { ring: string; icon: string; bar: string }> = {
  blue: { ring: "ring-blue-500/15", icon: "bg-blue-50 text-blue-600", bar: "bg-blue-500" },
  amber: { ring: "ring-amber-500/15", icon: "bg-amber-50 text-amber-600", bar: "bg-amber-500" },
  rose: { ring: "ring-rose-500/15", icon: "bg-rose-50 text-rose-600", bar: "bg-rose-500" },
  violet: { ring: "ring-violet-500/15", icon: "bg-violet-50 text-violet-600", bar: "bg-violet-500" },
  emerald: { ring: "ring-emerald-500/15", icon: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
  primary: { ring: "ring-primary/15", icon: "bg-primary/10 text-primary", bar: "bg-primary" },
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
  tone?: keyof typeof accentStyles;
}) {
  const accent = accentStyles[tone] ?? accentStyles.primary;

  return (
    <Card className={cn("overflow-hidden ring-1", accent.ring, className)}>
      <div className={cn("h-1 w-full", accent.bar)} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-foreground">{value}</p>
            {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
            {trend ? (
              <p
                className={cn(
                  "mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  trend.positive ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700",
                )}
              >
                {trend.text}
              </p>
            ) : null}
          </div>
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", accent.icon)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}