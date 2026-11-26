"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DialogFormShell, DialogSectionHint } from "@/components/shared/dialog-form-shell";
import { ScanLine } from "lucide-react";
import { postApi } from "@/services/api";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

const scannedProfile = {
  name: "Phạm Thị Hồng",
  gender: "female",
  maritalStatus: "married",
  hireDate: "2026-11-25",
  hometown: "Hà Tĩnh",
  address: "18 Nguyễn Văn Tiết, Thuận An, Bình Dương",
  phone: "0912345678",
  department: "Chuyền may 02",
  position: "Công nhân may",
  orgUnitId: "ou-l2",
  positionId: "p-cn",
  status: "probation",
};

export default function HrPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const [refreshKey, setRefreshKey] = useState(0);
  const [scanOpen, setScanOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function confirmScan() {
    setSaving(true);
    try {
      await postApi("employees", scannedProfile);
      toast.success(t("hr.saved"));
      setScanOpen(false);
      setRefreshKey((key) => key + 1);
    } catch {
      toast.error(t("hr.saveError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("hr.title")}
        description={t("hr.description")}
        actions={
          <Button type="button" variant="outline" onClick={() => setScanOpen(true)}>
            {t("hr.scan")}
          </Button>
        }
      />
      <CrudDataTable
        key={refreshKey}
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={(row) => matchesScope(user, row)}
      />

      <Dialog open={scanOpen} onOpenChange={setScanOpen}>
        <DialogContent className="flex max-h-[min(92dvh,40rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
          <DialogFormShell
            title={t("hr.scanTitle")}
            description={t("hr.scanDescription")}
            icon={<ScanLine aria-hidden />}
            footer={
              <>
                <Button type="button" variant="ghost" size="sm" onClick={() => setScanOpen(false)} disabled={saving}>
                  {t("common.cancel")}
                </Button>
                <Button type="button" size="sm" onClick={confirmScan} disabled={saving}>
                  {saving ? t("hr.saving") : t("hr.confirm")}
                </Button>
              </>
            }
          >
            <div className="space-y-3 px-4 py-3">
              <DialogSectionHint>{t("hr.scanDescription")}</DialogSectionHint>
              <dl className="grid gap-2.5 sm:grid-cols-2">
                <Field label={t("field.name")} value={scannedProfile.name} />
                <Field label={t("field.gender")} value={enumLabel(t, "gender", scannedProfile.gender)} />
                <Field label={t("field.maritalStatus")} value={enumLabel(t, "marital", scannedProfile.maritalStatus)} />
                <Field label={t("field.hometown")} value={scannedProfile.hometown} />
                <Field label={t("field.address")} value={scannedProfile.address} />
                <Field label={t("hr.suggestedDepartment")} value={scannedProfile.department} />
              </dl>
            </div>
          </DialogFormShell>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
      <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm leading-snug">{value}</dd>
    </div>
  );
}
