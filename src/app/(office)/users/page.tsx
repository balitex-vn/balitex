"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { can } from "@/lib/auth/permissions";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";
import { useSystemUsersResource } from "@/hooks/use-system-users-resource";

export default function UsersPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const canManage = Boolean(user && can(user.role, "users.manage"));
  const canView = Boolean(user && can(user.role, "users.view"));

  const { data: employees } = useApiResource<
    { id: string; name: string; status: string; orgUnitId: string; department: string }[]
  >("employees");
  const systemUsers = useSystemUsersResource(employees ?? undefined);
  const employeeOptions = (employees ?? [])
    .filter((row) => row.status !== "resigned")
    .map((row) => ({ label: row.name, value: row.name }));

  const fieldOverrides = {
    employeeName: employeeOptions,
  };

  if (!canView) {
    return (
      <div className="flex min-h-48 flex-col justify-center gap-2">
        <p className="text-sm font-medium">{t("users.forbiddenTitle")}</p>
        <p className="text-sm text-muted-foreground">{t("users.forbiddenDescription")}</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={t("users.title")} description={t("users.description")} />
      <CrudDataTable
        apiPath="system-users"
        resource={systemUsers}
        entityLabel={t("entity.systemUser")}
        fieldOverrides={fieldOverrides}
        crudMode={canManage ? "full" : "view"}
        emptyMessage={t("users.empty")}
      />
    </>
  );
}