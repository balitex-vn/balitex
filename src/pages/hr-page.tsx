"use client";

import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";
import type { DataTableRowAction } from "@/components/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useScopedRowFilter } from "@/hooks/use-scoped-row-filter";
import { can } from "@/lib/auth/permissions";
import { useAuthStore } from "@/stores/auth-store";

export default function HrPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const rowFilter = useScopedRowFilter();
  const canManage = user ? can(user.role, "employees.manage") : false;

  const getExtraRowActions = useCallback(
    (row: Record<string, unknown>): DataTableRowAction[] => {
      if (!canManage) return [];
      const id = String(row.id ?? "");
      if (!id) return [];
      return [
        {
          key: "editProfile",
          label: t("hr.list.action.editProfile"),
          icon: Pencil,
          onClick: () => navigate(`/hr/${id}/edit`),
        },
      ];
    },
    [canManage, navigate, t],
  );

  const scopedFilter = useMemo(() => {
    return (row: Record<string, unknown>) => {
      if (row.isActive === false || row.status === "resigned") return false;
      return rowFilter(row);
    };
  }, [rowFilter]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("hr.title")} />
      <CrudDataTable
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={scopedFilter}
        crudMode="view"
        onRecordOpen={(row) => navigate(`/hr/${String(row.id)}`)}
        onCreateClick={canManage ? () => navigate("/hr/new") : undefined}
        alwaysRowMenu
        getExtraRowActions={getExtraRowActions}
      />
    </div>
  );
}