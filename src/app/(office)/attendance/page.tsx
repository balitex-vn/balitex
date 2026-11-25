"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiResource } from "@/hooks/use-api-resource";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

export default function AttendancePage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const { data } = useApiResource<Record<string, unknown>[]>("punches");
  const imported = (data ?? []).filter((row) => row.source === "import" && matchesScope(user, row)).slice(0, 6);

  return (
    <>
      <PageHeader
        title={t("attendance.title")}
        description={t("attendance.description")}
        actions={
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            {t("attendance.import")}
          </Button>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("attendance.list")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CrudDataTable
            apiPath="punches"
            entityLabel={t("entity.punch")}
            pageSize={10}
            rowFilter={(row) => matchesScope(user, row)}
          />
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("attendance.importTitle")}</DialogTitle>
            <DialogDescription>{t("attendance.importDescription")}</DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {imported.map((row) => (
              <li key={String(row.id)} className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm">
                <span className="font-medium">{String(row.employeeName)}</span>
                <span className="text-muted-foreground">
                  {String(row.punchedAt)} · {enumLabel(t, "direction", String(row.direction))}
                </span>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                toast.success(t("attendance.importDone"));
                setOpen(false);
              }}
            >
              {t("attendance.importConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
