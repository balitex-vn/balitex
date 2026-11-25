"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export default function OfficeQcPage() {
  const pareto = [{ name: "Đường may xếp", code: "MAY-01", qty: 12 }];

  return (
    <>
      <PageHeader
        title="Kiểm tra chất lượng"
        description="Phiếu QC inline/final, tỷ lệ lỗi và biểu đồ Pareto theo mã lỗi."
      />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-0 shadow-md ring-1 ring-border/60 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Phiếu kiểm tra</CardTitle>
          </CardHeader>
          <CardContent>
            <CrudDataTable apiPath="qc" entityLabel="phiếu QC" />
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md ring-1 ring-border/60 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Pareto lỗi (7 ngày)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pareto} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="qty" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </>
  );
}