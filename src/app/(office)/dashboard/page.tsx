"use client";

import { CalendarOff, Clock3, TrendingDown, TrendingUp, UserCheck, Users } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DashboardPayload } from "@/lib/mock/seed";
import { cn, formatNumber } from "@/lib/utils";

const chartColor = "var(--primary)";

function trendLabel(current: number, prior: number) {
  if (!prior) return null;
  const delta = ((current - prior) / prior) * 100;
  const value = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`;
  return { value, positive: delta >= 0 };
}

export default function DashboardPage() {
  const { t } = useI18n();
  const { data, loading } = useApiResource<DashboardPayload>("dashboard");

  const series = data?.attendanceSeries ?? [];
  const latest = series.at(-1)?.present ?? data?.presentToday ?? 0;
  const prior = series.at(-2)?.present ?? latest;
  const presentTrend = data ? trendLabel(latest, prior) : null;
  const weekTotal = series.reduce((sum, point) => sum + point.present, 0);
  const maxReview = Math.max(...(data?.topReviews.map((row) => row.total) ?? [1]), 1);

  const metrics = data
    ? [
        {
          icon: Users,
          label: t("dashboard.headcount"),
          hint: t("dashboard.headcountHint"),
          value: formatNumber(data.headcount),
          trend: null as ReturnType<typeof trendLabel>,
        },
        {
          icon: UserCheck,
          label: t("dashboard.present"),
          hint: t("dashboard.presentHint"),
          value: formatNumber(data.presentToday),
          trend: presentTrend,
        },
        {
          icon: CalendarOff,
          label: t("dashboard.onLeave"),
          hint: t("dashboard.onLeaveHint"),
          value: formatNumber(data.onLeaveToday),
          trend: null,
        },
        {
          icon: Clock3,
          label: t("dashboard.pending"),
          hint: t("dashboard.pendingHint"),
          value: formatNumber(data.pendingLeave),
          trend: null,
        },
      ]
    : [];

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
      {loading || !data ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : (
        <Card>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className={cn(
                  "px-5 py-4",
                  index > 0 && "border-t sm:border-t-0",
                  index % 2 === 1 && "sm:border-l",
                  index > 1 && "lg:border-t-0 lg:border-l",
                )}
              >
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <metric.icon className="size-4" strokeWidth={1.75} />
                  {metric.label}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{metric.hint}</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{metric.value}</p>
                {metric.trend ? (
                  <p
                    className={cn(
                      "mt-3 flex items-center gap-1 text-xs font-medium",
                      metric.trend.positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {metric.trend.positive ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                    {t("dashboard.trend", { value: metric.trend.value })}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">&nbsp;</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <UserCheck className="size-4" strokeWidth={1.75} />
              </div>
              <CardTitle>{t("dashboard.weekly")}</CardTitle>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" />
              {t("dashboard.legendWeek")}
            </div>
          </CardHeader>
          <CardContent>
            {loading || !data ? (
              <Skeleton className="h-64 w-full rounded-lg" />
            ) : (
              <>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatNumber(weekTotal)}</p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {t("dashboard.seriesCaption")}
                </p>
                <div className="mt-4 h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.attendanceSeries} margin={{ left: 0, right: 8, top: 8 }}>
                      <defs>
                        <linearGradient id="fillPresent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={chartColor} stopOpacity={0.18} />
                          <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} width={28} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                      />
                      <Area type="monotone" dataKey="present" stroke={chartColor} strokeWidth={2} fill="url(#fillPresent)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("dashboard.top")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading || !data
              ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-10 rounded-md" />)
              : data.topReviews.map((row) => (
                  <div key={row.employeeName} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{row.employeeName}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {t("dashboard.rankLine", { department: row.department, rank: row.rank })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold tabular-nums">{row.total}</p>
                        <Badge variant={row.recommendation === "maintain" ? "secondary" : "success"} className="mt-1">
                          {enumLabel(t, "recommendation", row.recommendation)}
                        </Badge>
                      </div>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(row.total / maxReview) * 100}%` }} />
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.activity")}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable rows={data?.recentActivity ?? []} loading={loading} searchable={false} pageSize={5} variant="embedded" />
        </CardContent>
      </Card>
    </div>
  );
}
