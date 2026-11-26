"use client";

import { AppDialog } from "@/components/shared/app-dialog";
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
    <AppDialog open={open} onOpenChange={onOpenChange} size="sm">
      <DialogFormShell
        title={t("crud.deleteTitle")}
        description={t("crud.deletePrompt", { label })}
        destructive
        icon={<Trash2 aria-hidden />}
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
      />
    </AppDialog>
  );
}