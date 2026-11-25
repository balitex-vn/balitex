"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminPage() {
  return (
    <>
      <PageHeader
        title="Hành chính & tài sản"
        description="Hợp đồng khách/NCC, danh mục máy và phiếu bảo trì."
      />
      <Card className="border-0 shadow-md ring-1 ring-border/60">
        <CardContent className="pt-6">
          <Tabs defaultValue="contracts">
            <TabsList>
              <TabsTrigger value="contracts">Hợp đồng</TabsTrigger>
              <TabsTrigger value="machines">Máy móc</TabsTrigger>
              <TabsTrigger value="maintenance">Bảo trì</TabsTrigger>
            </TabsList>
            <TabsContent value="contracts">
              <CrudDataTable apiPath="contracts" entityLabel="hợp đồng" />
            </TabsContent>
            <TabsContent value="machines">
              <CrudDataTable apiPath="machines" entityLabel="máy" />
            </TabsContent>
            <TabsContent value="maintenance">
              <CrudDataTable apiPath="maintenance" entityLabel="phiếu bảo trì" />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </>
  );
}