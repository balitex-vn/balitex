"use client";

import { CalendarOff, Clock3, UserCheck, Users } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DashboardPayload } from "@/lib/mock/seed";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import { formatNumber } from "@/lib/utils";

const chartColor = "var(--primary)";

function trendLabel(current: number, prior: number) {
  if (!prior) return null;
  const delta = ((current - prior) / prior) * 100;
  const value = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`;
  return { value, positive: delta >= 0 };
}

function Initials({ name }: { name: string }) {
  const { bg, fg } = avatarStyle(name);
  return (
    <span
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
      style={{ background: bg, color: fg }}
    >
      {getInitials(name)}
    </span>
  );
}

export default function DashboardPage() {
  const { t, locale } = useI18n();
  const { data, loading } = useApiResource<DashboardPayload>("dashboard");

  const series = data?.attendanceSeries ?? [];
  const latest = series.at(-1)?.present ?? data?.presentToday ?? 0;
  const prior = series.at(-2)?.present ?? latest;
  const presentTrend = data ? trendLabel(latest, prior) : null;
  const weekTotal = series.reduce((sum, point) => sum + point.present, 0);

  const metrics = data
    ? [
        {
          icon: Users,
          tone: "blue" as const,
          label: t("dashboard.headcount"),
          hint: t("dashboard.headcountHint"),
          value: formatNumber(data.headcount, locale),
          trend: null as ReturnType<typeof trendLabel>,
        },
        {
          icon: UserCheck,
          tone: "emerald" as const,
          label: t("dashboard.present"),
          hint: t("dashboard.presentHint"),
          value: formatNumber(data.presentToday, locale),
          trend: presentTrend,
        },
        {
          icon: CalendarOff,
          tone: "amber" as const,
          label: t("dashboard.onLeave"),
          hint: t("dashboard.onLeaveHint"),
          value: formatNumber(data.onLeaveToday, locale),
          trend: null,
        },
        {
          icon: Clock3,
          tone: "violet" as const,
          label: t("dashboard.pending"),
          hint: t("dashboard.pendingHint"),
          value: formatNumber(data.pendingLeave, locale),
          trend: null,
        },
      ]
    : [];

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading || !data
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-[7.5rem] rounded-xl" />)
          : metrics.map((metric) => (
              <StatCard
                key={metric.label}
                icon={metric.icon}
                tone={metric.tone}
                label={metric.label}
                hint={metric.hint}
                value={metric.value}
                trend={
                  metric.trend
                    ? { text: t("dashboard.trend", { value: metric.trend.value }), positive: metric.trend.positive }
                    : undefined
                }
              />
            ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <p className="text-[13px] font-medium text-muted-foreground">{t("dashboard.weekly")}</p>
              <p className="mt-1 text-[28px] font-semibold tracking-tight tabular-nums">
                {loading || !data ? "—" : formatNumber(weekTotal, locale)}
              </p>
              <p className="mt-1 text-[12px] font-medium text-muted-foreground">{t("dashboard.seriesCaption")}</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" />
              {t("dashboard.legendWeek")}
            </div>
          </CardHeader>
          <CardContent>
            {loading || !data ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : (
              <div className="mt-1 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.attendanceSeries} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fillPresent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColor} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} width={28} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: 12,
                        fontSize: 13,
                        boxShadow: "var(--shadow-soft)",
                      }}
                      formatter={(value) => [
                        formatNumber(Number(value), locale),
                        t("dashboard.chartPresent"),
                      ]}
                    />
                    <Area type="monotone" dataKey="present" stroke={chartColor} strokeWidth={2.5} fill="url(#fillPresent)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[15px]">{t("dashboard.top")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {loading || !data
              ? Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-12 rounded-md" />)
              : data.topReviews.map((row) => (
                  <div key={row.employeeName} className="flex items-center gap-3 rounded-xl px-1 py-2 hover:bg-muted/60">
                    <Initials name={row.employeeName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold leading-tight">{row.employeeName}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {t("dashboard.rankLine", { department: row.department, rank: row.rank })}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[14px] font-semibold tabular-nums leading-tight">{row.total}</p>
                      <Badge variant={row.recommendation === "maintain" ? "secondary" : "success"} className="mt-1 whitespace-nowrap">
                        {enumLabel(t, "recommendation", row.recommendation)}
                      </Badge>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-[15px]">{t("dashboard.activity")}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable rows={data?.recentActivity ?? []} loading={loading} searchable={false} pageSize={5} variant="embedded" />
        </CardContent>
      </Card>
    </div>
  );
}
