"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";
import type { DataTableRowAction } from "@/components/data-table";
import { EmployeeFormDialog } from "@/components/hr/employee-form-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { useApiResource } from "@/hooks/use-api-resource";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useScopedRowFilter } from "@/hooks/use-scoped-row-filter";
import { can } from "@/lib/auth/permissions";
import type { Employee, JobGrade } from "@/lib/hr/types";
import type { Position } from "@/lib/mock/seed";
import type { OrgUnit } from "@/lib/org/types";
import { useAuthStore } from "@/stores/auth-store";

type EmployeeFormNavState =
  | { mode: "create" }
  | { mode: "edit"; id: string };

export default function HrPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const rowFilter = useScopedRowFilter();
  const canManage = user ? can(user.role, "employees.manage") : false;

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: orgUnits, loading: loadingOrg } = useApiResource<OrgUnit[]>("org-units");
  const { data: positions, loading: loadingPositions } = useApiResource<Position[]>("positions");
  const { data: jobGrades, loading: loadingGrades } = useApiResource<JobGrade[]>("job-grades");
  const { data: employees, loading: loadingEmployees } = useApiResource<Employee[]>("employees");

  const editingEmployee = useMemo(
    () => (editingId ? (employees ?? []).find((row) => row.id === editingId) : null),
    [editingId, employees],
  );

  const openCreateForm = useCallback(() => {
    setFormMode("create");
    setEditingId(null);
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((id: string) => {
    setFormMode("edit");
    setEditingId(id);
    setFormOpen(true);
  }, []);

  useEffect(() => {
    const nav = (location.state as { employeeForm?: EmployeeFormNavState } | null)?.employeeForm;
    if (!nav) return;
    if (nav.mode === "create") {
      openCreateForm();
    } else {
      openEditForm(nav.id);
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, openCreateForm, openEditForm]);

  useEffect(() => {
    if (!formOpen || formMode !== "edit" || !editingId || loadingEmployees) return;
    const list = employees ?? [];
    if (!list.find((row) => row.id === editingId)) {
      setFormOpen(false);
      setEditingId(null);
    }
  }, [editingId, employees, formMode, formOpen, loadingEmployees]);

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
          onClick: () => openEditForm(id),
        },
      ];
    },
    [canManage, openEditForm, t],
  );

  const scopedFilter = useMemo(() => {
    return (row: Record<string, unknown>) => {
      if (row.isActive === false || row.status === "resigned") return false;
      return rowFilter(row);
    };
  }, [rowFilter]);

  const catalogsLoading = loadingOrg || loadingPositions || loadingGrades || loadingEmployees;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("hr.title")} />
      <CrudDataTable
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={scopedFilter}
        crudMode="view"
        onRecordOpen={(row) => navigate(`/hr/${String(row.id)}`)}
        onCreateClick={canManage ? openCreateForm : undefined}
        alwaysRowMenu
        getExtraRowActions={getExtraRowActions}
      />
      {canManage ? (
        <EmployeeFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          mode={formMode}
          editingEmployee={formMode === "edit" ? (editingEmployee ?? null) : null}
          catalogsLoading={catalogsLoading}
          orgUnits={orgUnits ?? []}
          positions={positions ?? []}
          jobGrades={jobGrades ?? []}
          employees={employees ?? []}
          onSaved={(employee) => navigate(`/hr/${employee.id}`)}
        />
      ) : null}
    </div>
  );
}