"use client";

import { PackageSearch } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiResource } from "@/hooks/use-api-resource";

export default function ExportPage() {
  const { data: trace } = useApiResource<Record<string, unknown>>("traceability");

  return (
    <>
      <PageHeader
        title="Xuất khẩu & tuân thủ"
        description="Packing list, CAPA audit và truy xuất lô vải → MO → thùng."
      />
      <Tabs defaultValue="shipments">
        <TabsList>
          <TabsTrigger value="shipments">Lô xuất</TabsTrigger>
          <TabsTrigger value="capa">CAPA</TabsTrigger>
          <TabsTrigger value="trace">Truy xuất</TabsTrigger>
        </TabsList>
        <TabsContent value="shipments">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardContent className="pt-6">
              <CrudDataTable apiPath="shipments" entityLabel="lô xuất" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="capa">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardContent className="pt-6">
              <CrudDataTable apiPath="capa" entityLabel="CAPA" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="trace">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PackageSearch className="h-4 w-4" />
                Chuỗi truy xuất
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-3">
                {trace
                  ? Object.entries(trace).map(([k, v]) => (
                      <div key={k} className="rounded-xl border bg-muted/30 p-4">
                        <dt className="text-xs font-medium uppercase text-muted-foreground">{k}</dt>
                        <dd className="mt-1 font-medium">
                          {Array.isArray(v) ? v.join(", ") : String(v)}
                        </dd>
                      </div>
                    ))
                  : null}
              </dl>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}