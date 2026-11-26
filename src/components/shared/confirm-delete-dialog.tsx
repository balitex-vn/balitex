"use client";

import { AppDialog } from "@/components/shared/app-dialog";
import { DialogFormShell, DialogSectionHint } from "@/components/shared/dialog-form-shell";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/use-i18n";
import { Trash2 } from "lucide-react";

export function ConfirmDeleteDialog({
  open,
  label,
  deleting,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  label: string;
  deleting?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  const description = `${t("crud.deleteLead")} ${label}. ${t("crud.deleteTail")}`;

  return (
    <AppDialog open={open} onOpenChange={onOpenChange} size="sm">
        <DialogFormShell
          title={t("crud.deleteTitle")}
          description={description}
          icon={<Trash2 className="text-destructive" aria-hidden />}
          footer={
            <>
              <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)} disabled={deleting}>
                {t("common.cancel")}
              </Button>
              <Button type="button" variant="destructive" size="sm" onClick={onConfirm} disabled={deleting}>
                {deleting ? t("crud.deleting") : t("crud.deleteAction")}
              </Button>
            </>
          }
        >
          <div className="px-5 py-4 sm:px-6">
            <DialogSectionHint>
              {t("crud.deleteLead")}{" "}
              <span className="font-medium text-foreground">{label}</span>. {t("crud.deleteTail")}
            </DialogSectionHint>
          </div>
        </DialogFormShell>
    </AppDialog>
  );
}