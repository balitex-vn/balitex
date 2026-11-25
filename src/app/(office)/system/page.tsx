"use client";

import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";

export default function SystemPage() {
  const { data: config, loading: lc } = useApiResource<Record<string, unknown>>("config");
  const { data: logs, loading: ll } = useApiResource<Record<string, unknown>[]>("audit-logs");

  return (
    <>
      <PageHeader
        title="Cấu hình hệ thống"
        description="Tiền tố chứng từ, ngưỡng duyệt và nhật ký thao tác."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-0 shadow-md ring-1 ring-border/60">
          <CardHeader>
            <CardTitle className="text-base">Tham số vận hành</CardTitle>
          </CardHeader>
          <CardContent>
            {lc ? (
              <p className="text-sm text-muted-foreground">Đang tải…</p>
            ) : (
              <pre className="overflow-x-auto rounded-xl bg-muted/40 p-4 text-xs leading-relaxed">
                {JSON.stringify(config, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md ring-1 ring-border/60">
          <CardHeader>
            <CardTitle className="text-base">Nhật ký hệ thống</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable rows={logs ?? []} loading={ll} pageSize={6} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}