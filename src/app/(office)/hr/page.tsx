"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("hr.list")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CrudDataTable
            key={refreshKey}
            apiPath="employees"
            entityLabel={t("entity.employee")}
            pageSize={8}
            rowFilter={(row) => matchesScope(user, row)}
          />
        </CardContent>
      </Card>

      <Dialog open={scanOpen} onOpenChange={setScanOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("hr.scanTitle")}</DialogTitle>
            <DialogDescription>{t("hr.scanDescription")}</DialogDescription>
          </DialogHeader>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label={t("field.name")} value={scannedProfile.name} />
            <Field label={t("field.gender")} value={enumLabel(t, "gender", scannedProfile.gender)} />
            <Field label={t("field.maritalStatus")} value={enumLabel(t, "marital", scannedProfile.maritalStatus)} />
            <Field label={t("field.hometown")} value={scannedProfile.hometown} />
            <Field label={t("field.address")} value={scannedProfile.address} />
            <Field label={t("hr.suggestedDepartment")} value={scannedProfile.department} />
          </dl>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setScanOpen(false)} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={confirmScan} disabled={saving}>
              {saving ? t("hr.saving") : t("hr.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2.5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}
