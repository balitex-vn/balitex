"use client";

import Link from "next/link";
import { ArrowRight, CalendarOff, Clock3, UserCheck, Users } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DashboardPayload } from "@/lib/mock/seed";
import { formatNumber } from "@/lib/utils";

const chartColor = "#16324f";

export default function DashboardPage() {
  const { t } = useI18n();
  const { data, loading } = useApiResource<DashboardPayload>("dashboard");
  const asOf = data ? data.asOf.split("-").reverse().join("/") : "";

  return (
    <>
      <PageHeader
        eyebrow={t("dashboard.eyebrow")}
        title={t("dashboard.title")}
        description={data ? t("dashboard.descriptionDated", { date: asOf }) : t("dashboard.description")}
        actions={
          <Button asChild>
            <Link href="/hr">
              {t("dashboard.openEmployees")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      {loading || !data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Users} label={t("dashboard.headcount")} value={formatNumber(data.headcount)} hint={t("dashboard.headcountHint")} />
          <StatCard
            icon={UserCheck}
            label={t("dashboard.present")}
            value={formatNumber(data.presentToday)}
            hint={t("dashboard.presentHint")}
            tone="emerald"
          />
          <StatCard
            icon={CalendarOff}
            label={t("dashboard.onLeave")}
            value={String(data.onLeaveToday)}
            hint={t("dashboard.onLeaveHint")}
            tone="amber"
          />
          <StatCard
            icon={Clock3}
            label={t("dashboard.pending")}
            value={String(data.pendingLeave)}
            hint={t("dashboard.pendingHint")}
            tone="violet"
          />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-0">
            <CardTitle className="text-base font-semibold">{t("dashboard.weekly")}</CardTitle>
          </CardHeader>
          <CardContent className="h-72 pt-4">
            {loading || !data ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.attendanceSeries} margin={{ left: 0, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="fillPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColor} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#e4e7ec" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} width={28} tick={{ fill: "#667085", fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="present" stroke={chartColor} strokeWidth={2} fill="url(#fillPresent)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("dashboard.top")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {loading || !data
              ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-14 rounded-xl" />)
              : data.topReviews.map((row, index) => (
                  <div key={row.employeeName} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{row.employeeName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {t("dashboard.rankLine", { department: row.department, rank: row.rank })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums">{row.total}</p>
                      <Badge variant={row.recommendation === "maintain" ? "secondary" : "success"} className="mt-1">
                        {enumLabel(t, "recommendation", row.recommendation)}
                      </Badge>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("dashboard.activity")}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable rows={data?.recentActivity ?? []} loading={loading} searchable={false} pageSize={5} variant="embedded" />
        </CardContent>
      </Card>
    </>
  );
}
