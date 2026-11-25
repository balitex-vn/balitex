"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { postApi } from "@/services/api";

export function DocumentUpload({
  refType,
  refId,
}: {
  refType: string;
  refId: string;
}) {
  const onFakeUpload = async () => {
    await postApi("documents", {
      name: `scan-${Date.now()}.pdf`,
      refType,
      refId,
    });
    toast.success("Đã lưu tệp (mock)");
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={onFakeUpload}>
      Đính kèm tài liệu (mock)
    </Button>
  );
}