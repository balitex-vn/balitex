"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/use-i18n";
import { postApi } from "@/services/api";

export function DocumentUpload({
  refType,
  refId,
}: {
  refType: string;
  refId: string;
}) {
  const { t } = useI18n();

  const onFakeUpload = async () => {
    await postApi("documents", {
      name: `scan-${Date.now()}.pdf`,
      refType,
      refId,
    });
    toast.success(t("upload.saved"));
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={onFakeUpload}>
      {t("upload.attach")}
    </Button>
  );
}
