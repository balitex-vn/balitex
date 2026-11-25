"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DocumentStatus } from "@/lib/schemas/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";
import { postApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

export default function MobileQcPage() {
  const user = useAuthStore((s) => s.user);
  const { data: rows, refresh } = useApiResource<{ id: string; code: string; status: DocumentStatus; type: string }[]>("qc");
  const qc = rows?.[0] ?? null;
  const [loading, setLoading] = useState(false);

  const approve = async () => {
    if (!qc) return;
    setLoading(true);
    try {
      await postApi("workflow", {
        entity: "qc",
        id: qc.id,
        action: "approve",
        userName: user?.name,
      });
      toast.success("Đã duyệt phiếu QC");
      await refresh();
    } catch {
      toast.error("Thao tác thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold">QC nhanh tại chuyền</h2>
      {qc ? (
        <Card className="border-0 shadow-lg ring-1 ring-border/60">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <div className="flex-1">
                <p className="font-semibold text-primary">{qc.code}</p>
                <p className="text-sm text-muted-foreground">
                  Loại: {qc.type === "inline" ? "Inline" : "Final"}
                </p>
                <div className="mt-3">
                  <StatusBadge status={qc.status} />
                </div>
              </div>
            </div>
            {qc.status === "submitted" ? (
              <Button className="mt-5 w-full" disabled={loading} onClick={approve}>
                Xác nhận đạt (duyệt)
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <p className="text-muted-foreground">Chưa có phiếu QC</p>
      )}
    </div>
  );
}