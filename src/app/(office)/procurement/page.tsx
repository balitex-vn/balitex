"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ApprovalTimeline } from "@/components/shared/approval-timeline";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import type { DocumentStatus } from "@/lib/schemas/common";
import type { ApprovalStep } from "@/lib/schemas/common";
import { useApiResource } from "@/hooks/use-api-resource";
import { postApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

type Doc = { id: string; code: string; status: DocumentStatus; approvals: ApprovalStep[] };

export default function ProcurementPage() {
  const user = useAuthStore((s) => s.user);
  const { data: pr, refresh: refreshPr } = useApiResource<Doc[]>("pr");
  const { refresh: refreshPo } = useApiResource<Doc[]>("po");

  const pending = pr?.find((p) => p.status === "submitted") ?? pr?.[1] ?? pr?.[0];

  const approve = async (entity: "pr" | "po", id: string, code: string) => {
    try {
      await postApi("workflow", {
        entity,
        id,
        action: "approve",
        userName: user?.name ?? "Người dùng",
      });
      toast.success(`Đã duyệt ${code}`);
      await Promise.all([refreshPr(), refreshPo()]);
    } catch {
      toast.error("Không thể duyệt chứng từ");
    }
  };

  return (
    <>
      <PageHeader
        title="Mua hàng"
        description="Đề xuất mua (PR) và đơn đặt hàng (PO) — workflow duyệt nhiều cấp."
        actions={
          pending?.status === "submitted" ? (
            <Button type="button" onClick={() => approve("pr", pending.id, pending.code)}>
              Duyệt {pending.code}
            </Button>
          ) : null
        }
      />

      <Tabs defaultValue="pr" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pr">Đề xuất mua (PR)</TabsTrigger>
          <TabsTrigger value="po">Đơn mua (PO)</TabsTrigger>
          <TabsTrigger value="flow">Workflow</TabsTrigger>
        </TabsList>

        <TabsContent value="pr">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Danh sách PR</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="pr" entityLabel="PR" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="po">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">Danh sách PO</CardTitle>
            </CardHeader>
            <CardContent>
              <CrudDataTable apiPath="po" entityLabel="PO" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flow">
          <Card className="border-0 shadow-md ring-1 ring-border/60">
            <CardHeader>
              <CardTitle className="text-base">
                Luồng phê duyệt {pending ? `— ${pending.code}` : ""}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pending ? (
                <>
                  <StatusBadge status={pending.status} />
                  <ApprovalTimeline steps={pending.approvals} />
                  {pending.status === "submitted" ? (
                    <Button type="button" onClick={() => approve("pr", pending.id, pending.code)}>
                      Phê duyệt bước hiện tại
                    </Button>
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Không có phiếu đang chờ duyệt.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}