"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiResource } from "@/hooks/use-api-resource";

export default function HrPage() {
  const { data: employees } = useApiResource<Record<string, unknown>[]>("employees");

  return (
    <>
      <PageHeader
        title="Nhân sự & chấm công"
        description="Hồ sơ nhân viên và bảng công — mẫu 24 người, mở rộng quy mô 1.000+."
        actions={
          <Button
            variant="outline"
            type="button"
            onClick={() =>
              toast.message("Import Excel chấm công", {
                description: "Tính năng tích hợp file sẽ bật ở sprint backend.",
              })
            }
          >
            Import chấm công
          </Button>
        }
      />
      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Hồ sơ ({employees?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="attendance">Bảng công</TabsTrigger>
        </TabsList>
        <TabsContent value="employees">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Danh sách nhân viên</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="employees" entityLabel="nhân viên" pageSize={8} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="attendance">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Chấm công 3 ngày gần nhất</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="attendance" entityLabel="dòng chấm công" pageSize={10} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}