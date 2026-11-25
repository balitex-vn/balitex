"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";
export default function AccountingPage() {
  return (
    <>
      <PageHeader
        title="Kế toán & chi phí"
        description="Hóa đơn mua hàng và ước tính chi phí theo đơn sản xuất."
        actions={
          <Button
            variant="outline"
            type="button"
            onClick={() => toast.success("Đã tạo file CSV mẫu MISA (mock)")}
          >
            Xuất MISA
          </Button>
        }
      />
      <Card className="mb-4 border-0 bg-gradient-to-r from-primary/10 to-transparent shadow-md ring-1 ring-border/60">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <p className="text-sm text-muted-foreground">Chi phí ước tính MO-2025-0001</p>
            <p className="text-2xl font-bold tabular-nums">{formatNumber(144000000)} VND</p>
          </div>
        </CardContent>
      </Card>
      <Card className="border-0 shadow-md ring-1 ring-border/60">
        <CardHeader>
          <CardTitle className="text-base">Hóa đơn mua</CardTitle>
        </CardHeader>
        <CardContent>
          <CrudDataTable apiPath="invoices" entityLabel="hóa đơn" />
        </CardContent>
      </Card>
    </>
  );
}