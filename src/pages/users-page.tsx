"use client";

import { useCallback, useMemo, useState } from "react";
import { KeyRound } from "lucide-react";
import { ChangePasswordDialog, type PasswordTarget } from "@/components/auth/change-password-dialog";
import type { DataTableRowAction } from "@/components/data-table";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { PageHeader } from "@/components/shared/page-header";
import { useOptions } from "@/hooks/use-options";
import { can, roles } from "@/lib/auth/permissions";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

const SYSTEM_USER_SORTABLE_COLUMNS = [
  "username",
  "name",
  "email",
  "role",
  "accountStatus",
  "lastLoginAt",
  "createdAt",
  "updatedAt",
] as const;

export default function UsersPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const canManage = Boolean(user && can(user.role, "users.manage"));
  const canView = Boolean(user && can(user.role, "users.view"));

  const [passwordTarget, setPasswordTarget] = useState<PasswordTarget | null>(null);
  const { items: employees } = useOptions("employees");
  const employeeOptions = useMemo(
    () =>
      employees
        .filter((row) => row.status !== "resigned")
        .map((row) => ({ label: String(row.name ?? row.code ?? row.id), value: String(row.id) })),
    [employees],
  );

  const fieldOverrides = useMemo(
    () => ({
      employeeId: employeeOptions,
      role: roles.map((role) => ({ label: t(`role.${role}`), value: role })),
      accountStatus: [
        { label: t("enum.account.active"), value: "active" },
        { label: t("enum.account.locked"), value: "locked" },
      ],
    }),
    [employeeOptions, t],
  );

  const openPasswordDialog = useCallback((row: Record<string, unknown>) => {
    const id = String(row.id ?? "");
    if (!id || user?.role !== "admin") return;
    setPasswordTarget({
      id: String(row.id ?? ""),
      username: String(row.username ?? ""),
      name: String(row.name ?? ""),
    });
  }, [user?.role]);

  const getExtraRowActions = useCallback(
    (row: Record<string, unknown>): DataTableRowAction[] => {
      const id = String(row.id ?? "");
      if (!id || user?.role !== "admin") return [];
      return [
        {
          key: "changePassword",
          label: t("users.changePassword.resetTitle"),
          icon: KeyRound,
          onClick: () => openPasswordDialog(row),
        },
      ];
    },
    [openPasswordDialog, t, user?.role],
  );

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
        serverPagination
        sortableColumns={SYSTEM_USER_SORTABLE_COLUMNS}
        entityLabel={t("entity.systemUser")}
        fieldOverrides={fieldOverrides}
        omitColumns={["password", "passwordHash", "passwordSalt", "failedAttemptCount", "lockedAt", "passwordChangedAt"]}
        omitFormFieldsResolver={({ mode }) => (mode === "edit" ? ["password"] : [])}
        crudMode={canManage ? "full" : "view"}
        alwaysRowMenu
        getExtraRowActions={getExtraRowActions}
        emptyMessage={t("users.empty")}
      />

      <ChangePasswordDialog
        mode="reset"
        open={Boolean(passwordTarget)}
        target={passwordTarget}
        onOpenChange={(open) => {
          if (!open) setPasswordTarget(null);
        }}
      />
    </div>
  );
}
