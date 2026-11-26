"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import {
  AppDialog,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
  DialogFormSection,
  detailLayoutForField,
} from "@/components/shared/app-dialog";
import { layoutForFieldKey } from "@/lib/ui/record-form-fields";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { ScanLine } from "lucide-react";
import { postApi } from "@/services/api";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";
import { formatDate } from "@/lib/utils";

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
            <DialogFormBody className="space-y-6">
              <DialogFormSection title={t("form.section.profile")}>
                <DialogDetailGrid variant="compact">
                  <DialogDetailField
                    label={t("field.code")}
                    value="—"
                    layout={detailLayoutForField(layoutForFieldKey("code"))}
                  />
                  <DialogDetailField
                    label={t("field.name")}
                    value={scannedProfile.name}
                    layout={detailLayoutForField(layoutForFieldKey("name"))}
                  />
                  <DialogDetailField
                    label={t("field.gender")}
                    value={enumLabel(t, "gender", scannedProfile.gender)}
                    layout={detailLayoutForField(layoutForFieldKey("gender"))}
                  />
                  <DialogDetailField
                    label={t("field.maritalStatus")}
                    value={enumLabel(t, "marital", scannedProfile.maritalStatus)}
                    layout={detailLayoutForField(layoutForFieldKey("maritalStatus"))}
                  />
                  <DialogDetailField
                    label={t("field.phone")}
                    value={scannedProfile.phone}
                    layout={detailLayoutForField(layoutForFieldKey("phone"))}
                  />
                </DialogDetailGrid>
              </DialogFormSection>
              <DialogFormSection title={t("form.section.location")}>
                <DialogDetailGrid variant="compact">
                  <DialogDetailField
                    label={t("field.hometown")}
                    value={scannedProfile.hometown}
                    layout={detailLayoutForField(layoutForFieldKey("hometown"))}
                  />
                  <DialogDetailField
                    label={t("field.address")}
                    value={scannedProfile.address}
                    layout={detailLayoutForField(layoutForFieldKey("address"))}
                  />
                </DialogDetailGrid>
              </DialogFormSection>
              <DialogFormSection title={t("form.section.work")}>
                <DialogDetailGrid variant="compact">
                  <DialogDetailField
                    label={t("field.department")}
                    value={scannedProfile.department}
                    layout={detailLayoutForField(layoutForFieldKey("department"))}
                  />
                  <DialogDetailField
                    label={t("field.position")}
                    value={scannedProfile.position}
                    layout={detailLayoutForField(layoutForFieldKey("position"))}
                  />
                  <DialogDetailField
                    label={t("field.hireDate")}
                    value={formatDate(scannedProfile.hireDate)}
                    layout={detailLayoutForField(layoutForFieldKey("hireDate"))}
                  />
                  <DialogDetailField
                    label={t("field.status")}
                    value={enumLabel(t, "employment", scannedProfile.status)}
                    layout={detailLayoutForField(layoutForFieldKey("status"))}
                  />
                </DialogDetailGrid>
              </DialogFormSection>
            </DialogFormBody>
          </DialogFormShell>
      </AppDialog>
    </>
  );
}

