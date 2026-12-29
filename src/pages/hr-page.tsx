"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Download, Loader2, Pencil, Upload } from "lucide-react";
import { toast } from "sonner";
import type { DataTableRowAction } from "@/components/data-table";
import { EmployeeDetailDialog } from "@/components/hr/employee-detail-dialog";
import { EmployeeFormDialog } from "@/components/hr/employee-form-dialog";
import { EmployeeImportDialog } from "@/components/hr/employee-import-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { IMPORT_FILE_ACCEPT, downloadEmployeeImportTemplate } from "@/lib/hr/employee-import";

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
  const importInputRef = useRef<HTMLInputElement>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importPickSeq, setImportPickSeq] = useState(0);
  const [importBusy, setImportBusy] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  const openImportPicker = useCallback(() => {
    importInputRef.current?.click();
  }, []);

  const handleImportFilePicked = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    // Reset so picking the same file again still fires onChange.
    event.target.value = "";
    if (!picked) return;
    setImportFile(picked);
    setImportPickSeq((n) => n + 1);
    setImportOpen(true);
  }, []);

  const handleDownloadTemplate = useCallback(async () => {
    setDownloadingTemplate(true);
    try {
      await downloadEmployeeImportTemplate();
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Không tải được file mẫu");
    } finally {
      setDownloadingTemplate(false);
    }
  }, []);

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
        toolbarActions={
          canManage ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="sm" className="h-8" disabled={importBusy}>
                    {importBusy ? (
                      <Loader2 className="animate-spin" aria-hidden />
                    ) : (
                      <Upload aria-hidden />
                    )}
                    Import Excel
                    <ChevronDown className="size-3 opacity-60" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={6}
                  className="w-auto min-w-[180px] rounded-[10px] border border-border bg-card p-[5px] shadow-e2 ring-0 backdrop-blur-none"
                >
                  <DropdownMenuItem
                    className="h-9 min-h-9 gap-2.5 rounded-[7px] px-2.5 py-0 text-[13px] leading-none font-medium whitespace-nowrap hover:bg-slate-200/75 focus-visible:bg-slate-200/75 data-highlighted:bg-slate-200/75 dark:hover:bg-slate-700/70 dark:focus-visible:bg-slate-700/70 dark:data-highlighted:bg-slate-700/70"
                    disabled={importBusy}
                    onClick={openImportPicker}
                  >
                    {importBusy ? (
                      <Loader2 className="size-[15px] shrink-0 animate-spin text-muted-foreground" aria-hidden />
                    ) : (
                      <Upload className="size-[15px] shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
                    )}
                    <span className="whitespace-nowrap">Import file Excel</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="h-9 min-h-9 gap-2.5 rounded-[7px] px-2.5 py-0 text-[13px] leading-none font-medium whitespace-nowrap hover:bg-slate-200/75 focus-visible:bg-slate-200/75 data-highlighted:bg-slate-200/75 dark:hover:bg-slate-700/70 dark:focus-visible:bg-slate-700/70 dark:data-highlighted:bg-slate-700/70"
                    disabled={downloadingTemplate}
                    onClick={() => void handleDownloadTemplate()}
                  >
                    <Download className="size-[15px] shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
                    <span className="whitespace-nowrap">Tải file mẫu</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <input
                ref={importInputRef}
                type="file"
                accept={IMPORT_FILE_ACCEPT}
                className="hidden"
                tabIndex={-1}
                aria-hidden
                onChange={handleImportFilePicked}
              />
            </>
          ) : undefined
        }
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
        jobGrades={jobGrades}
        jobTitles={jobTitles}
        contractTypes={contractTypes}
        educationLevels={educationLevels}
        canManage={canManage}
        onEdit={canManage ? openEditForm : undefined}
      />
      {canManage ? (
        <EmployeeImportDialog
          open={importOpen}
          onOpenChange={setImportOpen}
          file={importFile}
          pickSeq={importPickSeq}
          onPickOther={openImportPicker}
          onBusyChange={setImportBusy}
        />
      ) : null}
    </div>
  );
}