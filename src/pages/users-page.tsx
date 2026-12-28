"use client";

import { useCallback, useMemo, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { DataTableRowAction } from "@/components/data-table";
import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { PageHeader } from "@/components/shared/page-header";
import { dialogFieldControlClass, FormFieldShell } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { useOptions } from "@/hooks/use-options";
import { can, roles } from "@/lib/auth/permissions";
import { useI18n } from "@/lib/i18n/use-i18n";
import { ApiClientError, apiPost } from "@/services/api";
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

type PasswordTarget = { id: string; username: string; name: string };

export default function UsersPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const canManage = Boolean(user && can(user.role, "users.manage"));
  const canView = Boolean(user && can(user.role, "users.view"));

  const [passwordTarget, setPasswordTarget] = useState<PasswordTarget | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({});
  const [savingPassword, setSavingPassword] = useState(false);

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
    setPasswordTarget({
      id: String(row.id ?? ""),
      username: String(row.username ?? ""),
      name: String(row.name ?? ""),
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordFieldErrors({});
  }, []);

  function clearPasswordFieldError(key: string) {
    setPasswordFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const getExtraRowActions = useCallback(
    (row: Record<string, unknown>): DataTableRowAction[] => {
      const id = String(row.id ?? "");
      if (!id) return [];
      const isSelf = user?.id === id;
      if (!canManage && !isSelf) return [];
      return [
        {
          key: "changePassword",
          label: t("users.changePassword.action"),
          icon: KeyRound,
          onClick: () => openPasswordDialog(row),
        },
      ];
    },
    [canManage, openPasswordDialog, t, user?.id],
  );

  const isSelfTarget = Boolean(passwordTarget && user?.id === passwordTarget.id);

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordTarget) return;

    const nextErrors: Record<string, string> = {};
    const newTrim = newPassword.trim();
    const confirmTrim = confirmPassword.trim();
    if (isSelfTarget && !currentPassword.trim()) {
      nextErrors.currentPassword = t("form.required");
    }
    if (!newTrim) {
      nextErrors.newPassword = t("form.required");
    } else if (newTrim.length < 8) {
      nextErrors.newPassword = t("form.passwordMinLength");
    }
    if (!confirmTrim) {
      nextErrors.confirmPassword = t("form.required");
    } else if (newTrim.length >= 8 && newTrim !== confirmTrim) {
      nextErrors.confirmPassword = t("form.passwordConfirmMismatch");
    }
    setPasswordFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingPassword(true);
    try {
      await apiPost(`system-users/${encodeURIComponent(passwordTarget.id)}/password`, {
        ...(isSelfTarget ? { currentPassword: currentPassword.trim() } : {}),
        newPassword: newTrim,
      });
      toast.success(t("users.changePassword.success"));
      setPasswordTarget(null);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : t("users.changePassword.failed");
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  }

  const passwordAccountLabel = passwordTarget
    ? `${passwordTarget.username}${passwordTarget.name ? ` (${passwordTarget.name})` : ""}`
    : "";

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

      <AppDialog
        open={Boolean(passwordTarget)}
        onOpenChange={(open) => {
          if (!open && !savingPassword) setPasswordTarget(null);
        }}
        size="sm"
        className="sm:min-h-0"
      >
        <form
          onSubmit={handlePasswordSubmit}
          className="flex min-h-0 min-w-0 flex-1 flex-col max-sm:min-h-0 max-sm:flex-1"
          noValidate
        >
          <DialogFormShell
            title={t("users.changePassword.title")}
            description={
              passwordTarget
                ? t("users.changePassword.account", { account: passwordAccountLabel })
                : undefined
            }
            icon={<KeyRound className="text-cham" aria-hidden />}
            footer={
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingPassword}
                  onClick={() => setPasswordTarget(null)}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={savingPassword} className="min-w-[6.75rem]">
                  {savingPassword ? <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden /> : null}
                  {savingPassword ? t("common.saving") : t("users.changePassword.submit")}
                </Button>
              </>
            }
          >
            <DialogFormBody className="space-y-4">
              {isSelfTarget ? (
                <FormFieldShell
                  id="currentPassword"
                  label={t("users.changePassword.currentPassword")}
                  required
                  error={passwordFieldErrors.currentPassword}
                >
                  <PasswordInput
                    id="currentPassword"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      clearPasswordFieldError("currentPassword");
                    }}
                    className={dialogFieldControlClass}
                    aria-invalid={passwordFieldErrors.currentPassword ? true : undefined}
                  />
                </FormFieldShell>
              ) : null}
              <FormFieldShell
                id="newPassword"
                label={t("users.changePassword.newPassword")}
                required
                error={passwordFieldErrors.newPassword}
              >
                <PasswordInput
                  id="newPassword"
                  autoComplete="new-password"
                  placeholder={t("placeholder.password")}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    clearPasswordFieldError("newPassword");
                  }}
                  minLength={8}
                  className={dialogFieldControlClass}
                  aria-invalid={passwordFieldErrors.newPassword ? true : undefined}
                />
              </FormFieldShell>
              <FormFieldShell
                id="confirmPassword"
                label={t("users.changePassword.confirmPassword")}
                required
                error={passwordFieldErrors.confirmPassword}
              >
                <PasswordInput
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder={t("placeholder.password")}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearPasswordFieldError("confirmPassword");
                  }}
                  minLength={8}
                  className={dialogFieldControlClass}
                  aria-invalid={passwordFieldErrors.confirmPassword ? true : undefined}
                />
              </FormFieldShell>
            </DialogFormBody>
          </DialogFormShell>
        </form>
      </AppDialog>
    </div>
  );
}
