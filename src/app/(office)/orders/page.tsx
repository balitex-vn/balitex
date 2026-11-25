"use client";

import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentUpload } from "@/components/shared/document-upload";
import { Progress } from "@/components/ui/progress";
import { useApiResource } from "@/hooks/use-api-resource";

export default function OrdersPage() {
  const { data: mo } = useApiResource<Record<string, unknown>[]>("mo");

  const moProgress = (mo?.[0] as { progress?: number; code?: string } | undefined)?.progress ?? 0;

  return (
    <>
      <PageHeader
        title="Đơn hàng & lệnh sản xuất"
        description="Quản lý SO, MO và tài liệu kỹ thuật (techpack) — xuyên suốt chuỗi cung ứng."
      />

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4 text-sm shadow-sm">
        <span className="rounded-lg bg-primary/10 px-3 py-1.5 font-medium text-primary">SO</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <span className="rounded-lg bg-primary/10 px-3 py-1.5 font-medium text-primary">MO</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">Sản xuất</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">QC & xuất hàng</span>
        <div className="ml-auto min-w-[200px] flex-1 md:max-w-xs">
          <p className="mb-1 text-xs text-muted-foreground">Tiến độ MO chính</p>
          <Progress value={moProgress} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-0 shadow-md ring-1 ring-border/60">
          <CardHeader>
            <CardTitle className="text-base">Đơn hàng khách (SO)</CardTitle>
          </CardHeader>
          <CardContent>
            <CrudDataTable apiPath="sales-orders" entityLabel="SO" pageSize={5} />
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md ring-1 ring-border/60">
          <CardHeader>
            <CardTitle className="text-base">Lệnh sản xuất (MO)</CardTitle>
          </CardHeader>
          <CardContent>
            <CrudDataTable apiPath="mo" entityLabel="MO" pageSize={5} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-0 shadow-md ring-1 ring-border/60">
        <CardHeader>
          <CardTitle className="text-base">Tài liệu đính kèm (DMS)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DocumentUpload refType="sales_order" refId="so1" />
          <CrudDataTable apiPath="documents" entityLabel="tài liệu" searchable={false} />
        </CardContent>
      </Card>
    </>
  );
}