"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(92dvh,24rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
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
          <div className="px-4 py-3">
            <DialogSectionHint>
              {t("crud.deleteLead")}{" "}
              <span className="font-medium text-foreground">{label}</span>. {t("crud.deleteTail")}
            </DialogSectionHint>
          </div>
        </DialogFormShell>
      </DialogContent>
    </Dialog>
  );
}