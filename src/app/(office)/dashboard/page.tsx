"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardCheck,
  Package,
  Shirt,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/hooks/use-api-resource";
import { formatNumber } from "@/lib/utils";

type Dashboard = {
  productionToday: number;
  lateOrders: number;
  lowStock: number;
  overduePo: number;
  defectRate: number;
  productionSeries: { day: string; qty: number }[];
  moList: { code: string; progress: number; dueDate: string; lineId: string }[];
  recentActivity: Record<string, unknown>[];
};

export default function DashboardPage() {
  const { data: d, loading } = useApiResource<Dashboard>("dashboard");

  return (
    <>
      <PageHeader
        eyebrow="Điều hành nhà máy"
        title="Tổng quan điều hành"
        description="Theo dõi sản lượng, đơn hàng, kho và chất lượng — cập nhật theo thao tác trong hệ thống demo."
        actions={
          <Button asChild size="lg">
            <Link href="/orders">
              Xem đơn & MO
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      {loading || !d ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          <StatCard
            icon={Shirt}
            label="Sản lượng hôm nay"
            value={formatNumber(d.productionToday)}
            hint="pcs hoàn thành ca"
            trend={{ text: "+8.4% so với hôm qua", positive: true }}
            tone="blue"
          />
          <StatCard
            icon={AlertTriangle}
            label="Đơn trễ hạn"
            value={String(d.lateOrders)}
            hint="cần điều phối"
            tone="amber"
          />
          <StatCard
            icon={Package}
            label="Dưới tồn tối thiểu"
            value={String(d.lowStock)}
            hint="mặt hàng NPL"
            tone="rose"
          />
          <StatCard
            icon={ClipboardCheck}
            label="PO quá hạn"
            value={String(d.overduePo)}
            hint="chờ NCC giao"
            tone="violet"
          />
          <StatCard
            icon={TrendingUp}
            label="Tỷ lệ lỗi QC"
            value={`${d.defectRate}%`}
            hint="7 ngày gần nhất"
            trend={{ text: "Dưới ngưỡng 2%", positive: true }}
            tone="emerald"
          />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Sản lượng theo ngày (pcs)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading || !d ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={d.productionSeries}>
                  <defs>
                    <linearGradient id="fillProd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="qty" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#fillProd)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Tiến độ lệnh SX</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {loading || !d
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)
              : d.moList.map((mo) => (
                  <div key={mo.code}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium text-primary">{mo.code}</span>
                      <span className="text-muted-foreground">Hạn {mo.dueDate}</span>
                    </div>
                    <Progress value={mo.progress} />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Chuyền {mo.lineId} · {mo.progress}% hoàn thành
                    </p>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Hoạt động gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            rows={d?.recentActivity ?? []}
            loading={loading}
            searchable={false}
            pageSize={5}
          />
        </CardContent>
      </Card>
    </>
  );
}