"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { FileUp } from "lucide-react";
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
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("attendance.title")} />
      <CrudDataTable
        apiPath="punches"
        entityLabel={t("entity.punch")}
        rowFilter={(row) => matchesScope(user, row)}
        toolbarActions={
          <Button type="button" variant="outline" size="sm" className="h-8" onClick={() => setOpen(true)}>
            {t("attendance.import")}
          </Button>
        }
      />
      

      <AppDialog open={open} onOpenChange={setOpen} size="md">
          <DialogFormShell
            title={t("attendance.importTitle")}
            icon={<FileUp aria-hidden />}
            footer={
              <Button
                type="button"
                size="sm"
                className="w-full sm:w-auto"
                onClick={() => {
                  toast.success(t("attendance.importDone"));
                  setOpen(false);
                }}
              >
                {t("attendance.importConfirm")}
              </Button>
            }
          >
            <DialogFormBody className="space-y-3">
              <ul className="space-y-1.5">
                {imported.map((row) => (
                  <li
                    key={String(row.id)}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2 text-sm"
                  >
                    <span className="font-medium">{String(row.employeeName)}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {String(row.punchedAt)} · {enumLabel(t, "direction", String(row.direction))}
                    </span>
                  </li>
                ))}
              </ul>
            </DialogFormBody>
          </DialogFormShell>
      </AppDialog>
    </div>
  );
}
