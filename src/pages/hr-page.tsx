"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";
import type { DataTableRowAction } from "@/components/data-table";
import { EmployeeDetailDialog } from "@/components/hr/employee-detail-dialog";
import { EmployeeFormDialog } from "@/components/hr/employee-form-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { useApiResource } from "@/hooks/use-api-resource";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useScopedRowFilter } from "@/hooks/use-scoped-row-filter";
import { can } from "@/lib/auth/permissions";
import type {
  ContractType,
  EducationLevel,
  Employee,
  EmployeeDocument,
  JobGrade,
  JobTitle,
} from "@/lib/hr/types";
import type { Position, Shift } from "@/lib/mock/seed";
import type { OrgUnit } from "@/lib/org/types";
import { useAuthStore } from "@/stores/auth-store";

type EmployeeFormNavState =
  | { mode: "create" }
  | { mode: "edit"; id: string };

type EmployeeDetailNavState = { id: string };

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
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const { data: orgUnits, loading: loadingOrg } = useApiResource<OrgUnit[]>("org-units");
  const { data: positions, loading: loadingPositions } = useApiResource<Position[]>("positions");
  const { data: jobGrades, loading: loadingGrades } = useApiResource<JobGrade[]>("job-grades");
  const { data: jobTitles, loading: loadingTitles } = useApiResource<JobTitle[]>("job-titles");
  const { data: shifts, loading: loadingShifts } = useApiResource<Shift[]>("shifts");
  const { data: contractTypes, loading: loadingContractTypes } =
    useApiResource<ContractType[]>("contract-types");
  const { data: educationLevels, loading: loadingEducationLevels } =
    useApiResource<EducationLevel[]>("education-levels");
  const { data: employees, loading: loadingEmployees } = useApiResource<Employee[]>("employees");
  const { data: employeeDocuments } = useApiResource<EmployeeDocument[]>("employee-documents");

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

  const openDetail = useCallback((id: string) => {
    setDetailId(id);
    setDetailOpen(true);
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
    const nav = (location.state as { employeeDetail?: EmployeeDetailNavState } | null)?.employeeDetail;
    if (!nav?.id) return;
    openDetail(nav.id);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, openDetail]);

  useEffect(() => {
    if (!formOpen || formMode !== "edit" || !editingId || loadingEmployees) return;
    const list = employees ?? [];
    if (!list.find((row) => row.id === editingId)) {
      setFormOpen(false);
      setEditingId(null);
    }
  }, [editingId, employees, formMode, formOpen, loadingEmployees]);

  useEffect(() => {
    if (!detailOpen || !detailId || loadingEmployees) return;
    const list = employees ?? [];
    if (!list.find((row) => row.id === detailId)) {
      setDetailOpen(false);
      setDetailId(null);
    }
  }, [detailId, detailOpen, employees, loadingEmployees]);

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

  const catalogsLoading =
    loadingOrg ||
    loadingPositions ||
    loadingGrades ||
    loadingTitles ||
    loadingShifts ||
    loadingContractTypes ||
    loadingEducationLevels ||
    loadingEmployees;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("hr.title")} />
      <CrudDataTable
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={scopedFilter}
        crudMode="view"
        omitColumns={["avatarFileName", "avatarDataUrl"]}
        onRecordOpen={(row) => openDetail(String(row.id))}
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
          jobTitles={jobTitles ?? []}
          shifts={shifts ?? []}
          contractTypes={contractTypes ?? []}
          educationLevels={educationLevels ?? []}
          employees={employees ?? []}
          onSaved={(employee) => openDetail(employee.id)}
        />
      ) : null}
      <EmployeeDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        employeeId={detailId}
        loading={loadingEmployees}
        employees={employees ?? []}
        documents={employeeDocuments ?? []}
        orgUnits={orgUnits ?? []}
        onEdit={canManage ? openEditForm : undefined}
      />
    </div>
  );
}