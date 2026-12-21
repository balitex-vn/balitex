"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { can } from "@/lib/auth/permissions";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";
import { isRealApiAuth } from "@/lib/auth/real-api";

export default function UsersPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const canManage = Boolean(user && can(user.role, "users.manage"));
  const canView = Boolean(user && can(user.role, "users.view"));

  const { data: employees } = useApiResource<
    { id: string; name: string; status: string; orgUnitId: string; department: string }[]
  >("employees");
  const employeeOptions = (employees ?? [])
    .filter((row) => row.status !== "resigned")
    .map((row) => ({ label: row.name, value: isRealApiAuth() ? row.id : row.name }));

  const fieldOverrides: Record<string, { label: string; value: string }[]> = isRealApiAuth()
    ? { employeeId: employeeOptions }
    : { employeeName: employeeOptions };

  if (!canView) {
    return (
      <div className="flex min-h-48 flex-col justify-center gap-2">
        <p className="text-sm font-medium">{t("users.forbiddenTitle")}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("users.title")} />
      <CrudDataTable
        apiPath="system-users"
        entityLabel={t("entity.systemUser")}
        fieldOverrides={fieldOverrides}
        crudMode={canManage ? "full" : "view"}
        emptyMessage={t("users.empty")}
      />
    </div>
  );
}