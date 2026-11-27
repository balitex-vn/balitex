"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { matchesScope } from "@/lib/auth/scope";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";

export default function HrPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);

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

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("hr.title")} />
      <CrudDataTable
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={(row) => matchesScope(user, row)}
        fieldOverrides={employeeFieldOverrides}
      />
    </div>
  );
}