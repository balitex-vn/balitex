import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

const tones: Record<string, string> = {
  blue: "bg-sky-50 text-sky-800",
  amber: "bg-amber-50 text-amber-800",
  rose: "bg-rose-50 text-rose-800",
  violet: "bg-violet-50 text-violet-800",
  emerald: "bg-emerald-50 text-emerald-800",
  primary: "bg-accent text-accent-foreground",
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
  tone?: keyof typeof tones;
}) {
  return (
    <Card className={cn("shadow-none", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-[1.85rem] font-semibold leading-none tracking-tight tabular-nums text-foreground">
              {value}
            </p>
            {hint ? <p className="mt-2 text-xs leading-5 text-muted-foreground">{hint}</p> : null}
            {trend ? (
              <p
                className={cn(
                  "mt-3 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  trend.positive ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800",
                )}
              >
                {trend.text}
              </p>
            ) : null}
          </div>
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tones[tone] ?? tones.primary)}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
