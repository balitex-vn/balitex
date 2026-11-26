"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { AppDialog, DialogDetailField, DialogDetailGrid, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell, DialogSectionHint } from "@/components/shared/dialog-form-shell";
import { ScanLine } from "lucide-react";
import { postApi } from "@/services/api";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";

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

  const { data: orgUnits } = useApiResource<{ name: string; active?: boolean }[]>("org-units");
  const { data: positions } = useApiResource<{ name: string; active?: boolean }[]>("positions");

  const employeeFieldOverrides = {
    department: (orgUnits ?? [])
      .filter((u) => u.active !== false)
      .map((u) => ({ label: u.name, value: u.name })),
    position: (positions ?? [])
      .filter((p) => p.active !== false)
      .map((p) => ({ label: p.name, value: p.name })),
  };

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
        fieldOverrides={employeeFieldOverrides}
      />

      <AppDialog open={scanOpen} onOpenChange={setScanOpen} size="lg">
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
            <DialogFormBody>
              <DialogSectionHint>{t("hr.scanDescription")}</DialogSectionHint>
              <DialogDetailGrid variant="compact" columns={3} className="mt-2">
                <DialogDetailField label={t("field.code")} value="—" />
                <DialogDetailField label={t("field.name")} value={scannedProfile.name} layout="wide" />
                <DialogDetailField label={t("field.gender")} value={enumLabel(t, "gender", scannedProfile.gender)} />
                <DialogDetailField
                  label={t("field.maritalStatus")}
                  value={enumLabel(t, "marital", scannedProfile.maritalStatus)}
                />
                <DialogDetailField label={t("field.phone")} value={scannedProfile.phone} />
                <DialogDetailField label={t("field.hireDate")} value={scannedProfile.hireDate} />
                <DialogDetailField label={t("field.hometown")} value={scannedProfile.hometown} />
                <DialogDetailField label={t("field.address")} value={scannedProfile.address} layout="wide" />
                <DialogDetailField label={t("field.department")} value={scannedProfile.department} />
                <DialogDetailField label={t("field.position")} value={scannedProfile.position} />
                <DialogDetailField
                  label={t("field.status")}
                  value={enumLabel(t, "employment", scannedProfile.status)}
                />
              </DialogDetailGrid>
            </DialogFormBody>
          </DialogFormShell>
      </AppDialog>
    </>
  );
}

