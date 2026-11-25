"use client";

import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useApiResource } from "@/hooks/use-api-resource";
import { cn, formatNumber } from "@/lib/utils";

type Stock = { id?: string; material: string; qty: number; minQty: number; warehouseId?: string };

export default function WarehousePage() {
  const { data: stock, loading: ls } = useApiResource<Stock[]>("stock");

  return (
    <>
      <PageHeader
        title="Kho nguyên phụ liệu & thành phẩm"
        description="Tồn kho, cảnh báo định mức, phiếu nhập/xuất, BOM và nhập thành phẩm."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(stock ?? []).map((s) => {
          const ratio = Math.min(100, (s.qty / Math.max(s.minQty, 1)) * 50);
          const low = s.qty < s.minQty;
          return (
            <Card
              key={s.id ?? s.material}
              className={cn(
                "border-0 shadow-md ring-1",
                low ? "ring-rose-200/80" : "ring-border/60",
              )}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium leading-snug">{s.material}</p>
                  {low ? (
                    <Badge variant="danger" className="gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Thấp
                    </Badge>
                  ) : (
                    <Badge variant="success">Ổn định</Badge>
                  )}
                </div>
                <p className="mt-3 text-2xl font-bold tabular-nums">{formatNumber(s.qty)}</p>
                <p className="text-xs text-muted-foreground">Tối thiểu {formatNumber(s.minQty)}</p>
                <Progress value={ratio} className="mt-3" />
              </CardContent>
            </Card>
          );
        })}
        {ls ? <Card className="h-36 animate-pulse bg-muted" /> : null}
      </div>

      <Tabs defaultValue="receipts">
        <TabsList>
          <TabsTrigger value="receipts">Phiếu nhập</TabsTrigger>
          <TabsTrigger value="issues">Phiếu xuất</TabsTrigger>
          <TabsTrigger value="bom">BOM</TabsTrigger>
          <TabsTrigger value="fg">Nhập TP</TabsTrigger>
        </TabsList>
        <TabsContent value="receipts">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Nhập NPL (GRN)</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="receipts" entityLabel="phiếu nhập" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="issues">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Xuất NPL theo MO</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="issues" entityLabel="phiếu xuất" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bom">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Định mức BOM</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="bom" entityLabel="dòng BOM" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="fg">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Nhập thành phẩm</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="fg-receipts" entityLabel="phiếu nhập TP" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
