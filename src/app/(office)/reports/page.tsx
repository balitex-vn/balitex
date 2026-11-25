"use client";

import { FileSpreadsheet, TrendingDown, Truck, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const reports = [
  { title: "Nhập — Xuất — Tồn NPL", icon: FileSpreadsheet, desc: "Tồn kho theo kho & lô vải" },
  { title: "Tiến độ đơn hàng (OTD)", icon: Truck, desc: "On-time delivery theo khách" },
  { title: "Hao hụt vải vs định mức", icon: TrendingDown, desc: "So sánh BOM và thực tế xuất" },
  { title: "Tỷ lệ lỗi QC theo chuyền", icon: Users, desc: "Pareto & trend theo tuần" },
];

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Báo cáo & phân tích"
        description="Xuất Excel/PDF — trong demo hiển thị thông báo và log giống hệ thống thật."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <Card key={r.title} className="border-0 shadow-md ring-1 ring-border/60 transition hover:shadow-lg">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0">
              <div className="rounded-xl bg-primary/10 p-3">
                <r.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{r.title}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{r.desc}</p>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                type="button"
                onClick={() => toast.success(`Đang chuẩn bị file: ${r.title}`, { description: "Mock export — sprint tích hợp sau" })}
              >
                Xuất Excel
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}