"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";
import type { DataTableRowAction } from "@/components/data-table";
import { EmployeeDetailDialog } from "@/components/hr/employee-detail-dialog";
import { EmployeeFormDialog } from "@/components/hr/employee-form-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { OrgTreeFilter } from "@/components/hr/org-tree-filter";
import { HrOrgUnitCell } from "@/components/hr/hr-org-cells";
import {
  HR_ORG_UNIT_COLUMN,
  HR_ORG_PLACEMENT_FIELD,
  compactOrgSelection,
  employeeOrgPlacement,
  type EmployeeOrgPlacement,
} from "@/lib/hr/org-placement";
import { useEmployee } from "@/hooks/use-employee";
import { DIALOG_EXIT_MS } from "@/hooks/use-dialog-exit-phase";
import { useOrgUnitTree } from "@/hooks/use-org-unit-tree";
import { useOptions } from "@/hooks/use-options";
import { useI18n } from "@/lib/i18n/use-i18n";
import { can } from "@/lib/auth/permissions";
import type { ContractType, EducationLevel, Employee } from "@/types/employees";
import { enrichCatalogRows } from "@/lib/catalog/catalog-row";
import { mapShiftRows } from "@/lib/catalog/shift-options";
import type { JobGrade, JobTitle } from "@/types/org";
import type { OrgUnit } from "@/lib/org/types";
import { useAuthStore } from "@/stores/auth-store";
import { employmentStatusBadge } from "@/lib/ui/format-cell";

const HR_COLUMN_ORDER = [
  "code",
  "name",
  "gender",
  "status",
  HR_ORG_UNIT_COLUMN,
  "department",
  "hireDate",
  "phone",
  "jobTitleName",
] as const;

const HR_SUPPRESS_FACETS = ["department"] as const;

const EMPLOYEE_SORTABLE_COLUMNS = [
  "code",
  "name",
  "gender",
  "status",
  "employmentType",
  "hireDate",
  "isActive",
  "createdAt",
  "updatedAt",
] as const;

type EmployeeFormNavState =
  | { mode: "create" }
  | { mode: "edit"; id: string };

type EmployeeDetailNavState = { id: string };

function mapOptions<T>(items: Record<string, unknown>[]): T[] {
  return items as unknown as T[];
}

export default function HrPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const canManage = user ? can(user.role, "employees.manage") : false;

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [handledNavKey, setHandledNavKey] = useState<string | null>(null);

  const navState = location.state as {
    employeeForm?: EmployeeFormNavState;
    employeeDetail?: EmployeeDetailNavState;
  } | null;
  const hasNavPayload = Boolean(navState?.employeeForm || navState?.employeeDetail?.id);

  if (hasNavPayload && handledNavKey !== location.key) {
    setHandledNavKey(location.key);
    if (navState?.employeeForm) {
      if (navState.employeeForm.mode === "create") {
        setFormMode("create");
        setEditingId(null);
        setFormOpen(true);
      } else {
        setFormMode("edit");
        setEditingId(navState.employeeForm.id);
        setFormOpen(true);
      }
    }
    if (navState?.employeeDetail?.id) {
      setDetailId(navState.employeeDetail.id);
      setDetailOpen(true);
    }
  }

  useEffect(() => {
    if (!hasNavPayload) return;
    navigate(location.pathname, { replace: true, state: null });
  }, [hasNavPayload, location.pathname, navigate]);

  const { flat: orgFlat, loading: loadingOrg } = useOrgUnitTree();
  const orgUnits = useMemo(() => orgFlat as unknown as OrgUnit[], [orgFlat]);

  /** Org-tree filter: explicitly checked node ids (the API expands each to its subtree). */
  const [orgFilterIds, setOrgFilterIds] = useState<string[]>([]);
  const serverQuery = useMemo(() => {
    const ids = compactOrgSelection(orgUnits, orgFilterIds);
    return ids.length ? { orgUnitId: ids.join(",") } : undefined;
  }, [orgFilterIds, orgUnits]);

  const mapRows = useCallback(
    (rows: Record<string, unknown>[]) =>
      rows.map((row) => {
        const placement = employeeOrgPlacement(
          orgUnits,
          typeof row.orgUnitId === "string" ? row.orgUnitId : null,
          typeof row.department === "string" ? row.department : "",
        );
        return {
          ...row,
          [HR_ORG_PLACEMENT_FIELD]: placement,
          [HR_ORG_UNIT_COLUMN]: placement.unitName,
          department: placement.departmentName,
        };
      }),
    [orgUnits],
  );

  const columnLabelsOverride = useMemo(
    () => ({
      [HR_ORG_UNIT_COLUMN]: t("hr.column.orgUnit"),
      department: t("hr.column.department"),
    }),
    [t],
  );

  const columnCells = useMemo(
    () => ({
      [HR_ORG_UNIT_COLUMN]: (row: Record<string, unknown>) => (
        <HrOrgUnitCell placement={row[HR_ORG_PLACEMENT_FIELD] as EmployeeOrgPlacement | undefined} />
      ),
      department: (row: Record<string, unknown>) => {
        const value = typeof row.department === "string" ? row.department : "";
        return value ? value : <span className="text-muted-foreground/70">—</span>;
      },
      status: (row: Record<string, unknown>) => {
        const value = typeof row.status === "string" ? row.status : "";
        if (!value) return <span className="text-muted-foreground/70">—</span>;
        return employmentStatusBadge(value, t) ?? value;
      },
    }),
    [t],
  );

  const resetOrgFilter = useCallback(() => setOrgFilterIds([]), []);

  const { items: jobGradeRows, loading: loadingGrades } = useOptions("job-grades", { activeOnly: true });
  const { items: jobTitleRows, loading: loadingTitles } = useOptions("job-titles", { activeOnly: true });
  const { items: shiftRows, loading: loadingShifts } = useOptions("shifts", { activeOnly: true });
  const { items: contractTypeRows, loading: loadingContractTypes } = useOptions("contract-types", {
    activeOnly: true,
  });
  const { items: educationLevelRows, loading: loadingEducationLevels } = useOptions("education-levels", {
    activeOnly: true,
  });
  const { items: employeeRows, loading: loadingEmployees } = useOptions("employees");

  const jobGrades = useMemo(
    () => mapOptions<JobGrade>(enrichCatalogRows(jobGradeRows)),
    [jobGradeRows],
  );
  const jobTitles = useMemo(
    () => mapOptions<JobTitle>(enrichCatalogRows(jobTitleRows)),
    [jobTitleRows],
  );
  const shifts = useMemo(() => mapShiftRows(shiftRows), [shiftRows]);
  const contractTypes = useMemo(
    () => mapOptions<ContractType>(enrichCatalogRows(contractTypeRows)),
    [contractTypeRows],
  );
  const educationLevels = useMemo(
    () => mapOptions<EducationLevel>(enrichCatalogRows(educationLevelRows)),
    [educationLevelRows],
  );
  const employees = useMemo(() => mapOptions<Employee>(employeeRows), [employeeRows]);

  const { employee: editingEmployee, loading: loadingEditEmployee } = useEmployee(
    editingId,
    formOpen && formMode === "edit",
  );

  const effectiveFormOpen =
    formOpen && !(formMode === "edit" && editingId && !loadingEditEmployee && !editingEmployee);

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

  const catalogsLoading =
    loadingOrg ||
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
        serverPagination
        defaultServerSort="-createdAt"
        sortableColumns={EMPLOYEE_SORTABLE_COLUMNS}
        crudMode="view"
        omitColumns={["avatarFileName", "avatarDataUrl", "avatarUrl", "avatarStorageKey"]}
        serverQuery={serverQuery}
        mapRows={mapRows}
        columnOrder={HR_COLUMN_ORDER}
        columnLabelsOverride={columnLabelsOverride}
        columnCells={columnCells}
        suppressFacetColumns={HR_SUPPRESS_FACETS}
        toolbarFilters={<OrgTreeFilter units={orgUnits} value={orgFilterIds} onChange={setOrgFilterIds} />}
        extraFiltersActive={orgFilterIds.length > 0}
        onResetExtraFilters={resetOrgFilter}
        onRecordOpen={(row) => openDetail(String(row.id))}
        onCreateClick={canManage ? openCreateForm : undefined}
        alwaysRowMenu
        getExtraRowActions={getExtraRowActions}
      />
      {canManage ? (
        <EmployeeFormDialog
          open={effectiveFormOpen}
          onOpenChange={(next) => {
            setFormOpen(next);
            if (!next) {
              window.setTimeout(() => setEditingId(null), DIALOG_EXIT_MS);
            }
          }}
          mode={formMode}
          editingEmployee={formMode === "edit" ? (editingEmployee ?? null) : null}
          catalogsLoading={catalogsLoading || (formMode === "edit" && loadingEditEmployee)}
          orgUnits={orgUnits}
          jobGrades={jobGrades}
          jobTitles={jobTitles}
          shifts={shifts}
          contractTypes={contractTypes}
          educationLevels={educationLevels}
          employees={employees}
          onSaved={(employee) => openDetail(employee.id)}
        />
      ) : null}
      <EmployeeDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        employeeId={detailId}
        orgUnits={orgUnits}
        contractTypes={contractTypes}
        educationLevels={educationLevels}
        canManage={canManage}
        onEdit={canManage ? openEditForm : undefined}
      />
    </div>
  );
}