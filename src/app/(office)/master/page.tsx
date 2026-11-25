"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const sections = [
  { title: "Khách hàng", path: "customers", label: "khách hàng" },
  { title: "Nhà cung cấp", path: "suppliers", label: "NCC" },
  { title: "Mã hàng / Style", path: "styles", label: "mã hàng" },
  { title: "Kho", path: "warehouses", label: "kho" },
  { title: "Chuyền / Xí nghiệp", path: "lines", label: "chuyền" },
  { title: "Lỗi QC", path: "qc-defects", label: "mã lỗi" },
] as const;

export default function MasterPage() {
  return (
    <>
      <PageHeader
        title="Danh mục dùng chung"
        description="Master data — thêm, sửa, xóa trực tiếp trên giao diện (dữ liệu mock trong phiên, không đồng bộ ERP thật)."
        eyebrow="Master data"
      />

      <Card className="border-0 shadow-md ring-1 ring-border/60">
        <CardContent className="pt-6">
          <Tabs defaultValue="customers">
            <TabsList className="mb-4 flex h-auto flex-wrap justify-start gap-1">
              {sections.map((s) => (
                <TabsTrigger key={s.path} value={s.path} className="text-xs sm:text-sm">
                  {s.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {sections.map((s) => (
              <TabsContent key={s.path} value={s.path} className="mt-0">
                <CrudDataTable apiPath={s.path} entityLabel={s.label} />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </>
  );
}