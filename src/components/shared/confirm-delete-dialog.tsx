"use client";

import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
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

  return (
    <AppDialog open={open} onOpenChange={onOpenChange} size="sm" className="sm:min-h-0">
      <DialogFormShell
        title={t("crud.deleteTitle")}
        destructive
        icon={<Trash2 aria-hidden />}
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleting}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="destructive" size="sm" onClick={onConfirm} disabled={deleting}>
              {deleting ? t("crud.deleting") : t("crud.deleteAction")}
            </Button>
          </>
        }
      >
        <DialogFormBody className="flex-none gap-2 space-y-0 py-3.5 sm:py-4">
          <p className="text-sm leading-snug text-foreground">
            {t("crud.deleteLead")}{" "}
            <span className="font-mono font-medium">{label}</span>?
          </p>
          <p className="text-[13px] leading-snug text-muted-foreground">{t("crud.deleteTail")}</p>
        </DialogFormBody>
      </DialogFormShell>
    </AppDialog>
  );
}