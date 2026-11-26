"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DialogFormShell, DialogSectionHint } from "@/components/shared/dialog-form-shell";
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
      <CrudDataTable
        apiPath="punches"
        entityLabel={t("entity.punch")}
        rowFilter={(row) => matchesScope(user, row)}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[min(92dvh,40rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
          <DialogFormShell
            title={t("attendance.importTitle")}
            description={t("attendance.importDescription")}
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
            <div className="space-y-3 px-4 py-3">
              <DialogSectionHint>{t("attendance.importDescription")}</DialogSectionHint>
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
            </div>
          </DialogFormShell>
        </DialogContent>
      </Dialog>
    </>
  );
}
