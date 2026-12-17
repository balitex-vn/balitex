"use client";

import { useCallback, useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { OrgSelectionProvider, useOrgSelection } from "@/components/org/org-selection-context";
import { OrgUnitTree } from "@/components/org/org-unit-tree";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useApiResource } from "@/hooks/use-api-resource";
import { useCrudResource } from "@/hooks/use-crud-resource";
import type { ContractCategory, Employee } from "@/lib/hr/types";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { getDescendantIds, getOrgRootUnit, hasOrgRoot, orgUnitParentSelectOptions } from "@/lib/org/tree";
import type { OrgUnit, OrgUnitType } from "@/lib/org/types";
import type { FieldSelectOption } from "@/components/shared/record-form-dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { Award, Briefcase, Clock, FileText, GitBranch, GraduationCap, Layers, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTRACT_CATEGORIES: ContractCategory[] = ["probation", "official"];

type CatalogTab =
  | "structure"
  | "grades"
  | "jobTitles"
  | "positions"
  | "contracts"
  | "education"
  | "shifts";

function CatalogPageInner() {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<CatalogTab>("structure");
  const [openEditSignal, setOpenEditSignal] = useState(0);
  const [openDeleteSignal, setOpenDeleteSignal] = useState(0);
  const [treeActionRow, setTreeActionRow] = useState<Record<string, unknown> | null>(null);
  const orgUnitsCrud = useCrudResource("org-units");
  const jobGradesCrud = useCrudResource("job-grades");
  const { data: employees } = useApiResource<Employee[]>("employees");
  const units = useMemo(() => orgUnitsCrud.rows as unknown as OrgUnit[], [orgUnitsCrud.rows]);
  const { selectedUnitId, setSelectedUnitId } = useOrgSelection();
  /** Single state keeps create defaults aligned with the open signal (avoids stale parentId). */
  const [treeCreateOpen, setTreeCreateOpen] = useState<{ signal: number; defaults: Record<string, unknown> }>({
    signal: 0,
    defaults: {},
  });

  const orgRootExists = useMemo(() => hasOrgRoot(units), [units]);
  const orgRootId = useMemo(() => getOrgRootUnit(units)?.id ?? "", [units]);

  const resolveOrgUnitForm = useCallback(
    ({
      mode,
      initial,
    }: {
      mode: "create" | "edit";
      initial: Record<string, unknown> | null;
    }): { overrides: Record<string, FieldSelectOption[]>; omit: string[] } => {
      const parentIdOptions = orgUnitParentSelectOptions(units);
      const editableTypes: OrgUnitType[] = ["company", "division", "factory", "department", "team"];
      const isRootGroupEdit =
        mode === "edit" &&
        initial?.type === "group" &&
        !(typeof initial.parentId === "string" && initial.parentId);
      const typeOptions: FieldSelectOption[] = (() => {
        if (isRootGroupEdit) {
          return [{ value: "group", label: enumLabel(t, "org", "group") }];
        }
        if (orgRootExists) {
          return editableTypes.map((value) => ({
            value,
            label: enumLabel(t, "org", value),
          }));
        }
        return (["group", ...editableTypes] as OrgUnitType[]).map((value) => ({
          value,
          label: enumLabel(t, "org", value),
        }));
      })();
      const managerOptions: FieldSelectOption[] = [
        { label: "—", value: "" },
        ...(employees ?? [])
          .filter((e) => e.isActive)
          .map((e) => ({ label: `${e.code} — ${e.name}`, value: e.id })),
      ];
      const omit = isRootGroupEdit ? ["parentId"] : [];
      return {
        overrides: { parentId: parentIdOptions, type: typeOptions, managerEmployeeId: managerOptions },
        omit,
      };
    },
    [employees, orgRootExists, t, units],
  );

  const jobGradeOptions = useMemo(
    () =>
      jobGradesCrud.rows
        .filter((row) => row.active !== false)
        .map((row) => ({
          label: String(row.name ?? ""),
          value: String(row.id ?? ""),
        })),
    [jobGradesCrud.rows],
  );

  const contractCategoryOptions = useMemo(
    () =>
      CONTRACT_CATEGORIES.map((value) => ({
        label: enumLabel(t, "contractCategory", value),
        value,
      })),
    [t],
  );

  const orgUnitDepartmentOptions = useMemo(
    () =>
      units
        .filter((u) => u.active !== false)
        .map((u) => ({ label: u.name, value: u.name })),
    [units],
  );

  const filterBySelectedUnit = useCallback(
    (row: Record<string, unknown>) => {
      if (!selectedUnitId) return true;
      const rowId = String(row.id ?? "");
      return getDescendantIds(units, selectedUnitId).has(rowId);
    },
    [selectedUnitId, units],
  );

  const filterPositionsByUnit = useCallback(
    (row: Record<string, unknown>) => {
      if (!selectedUnitId) return true;
      const orgUnitId = typeof row.orgUnitId === "string" ? row.orgUnitId : "";
      if (!orgUnitId) return false;
      return getDescendantIds(units, selectedUnitId).has(orgUnitId);
    },
    [selectedUnitId, units],
  );

  function openTreeEdit(row: Record<string, unknown>) {
    setTreeActionRow(row);
    setOpenEditSignal((n) => n + 1);
  }

  function openTreeDelete(row: Record<string, unknown>) {
    setTreeActionRow(row);
    setOpenDeleteSignal((n) => n + 1);
  }

  const treePanel = (
    <OrgUnitTree
      units={units}
      selectedId={selectedUnitId}
      onSelect={setSelectedUnitId}
      onAddChild={(parentId) => {
        setTab("structure");
        setTreeCreateOpen((prev) => ({
          signal: prev.signal + 1,
          defaults: { parentId, type: "department" },
        }));
      }}
      onEdit={(id) => {
        const row = orgUnitsCrud.rows.find((r) => r.id === id);
        if (row) openTreeEdit(row);
      }}
      onDelete={(id) => {
        const row = orgUnitsCrud.rows.find((r) => r.id === id);
        if (row) openTreeDelete(row);
      }}
      className={cn("min-h-[280px]", !isMobile && "h-full min-h-0")}
    />
  );

  const tabTriggerClass = "[&_svg]:opacity-65 data-active:[&_svg]:opacity-100";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("catalog.title")} description={t("catalog.description")} />
      <Tabs className="flex min-h-0 flex-1 flex-col gap-2" value={tab} onValueChange={(v) => setTab(v as CatalogTab)}>
        <TabsList
          variant="segmented"
          className="grid w-full max-w-5xl shrink-0 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
        >
          <TabsIndicator />
          <TabsTrigger value="structure" className={tabTriggerClass}>
            <GitBranch />
            <span className="truncate">{t("catalog.structure")}</span>
          </TabsTrigger>
          <TabsTrigger value="grades" className={tabTriggerClass}>
            <Layers />
            <span className="truncate">{t("catalog.grades")}</span>
          </TabsTrigger>
          <TabsTrigger value="jobTitles" className={tabTriggerClass}>
            <Award />
            <span className="truncate">{t("catalog.jobTitles")}</span>
          </TabsTrigger>
          <TabsTrigger value="positions" className={tabTriggerClass}>
            <Briefcase />
            <span className="truncate">{t("org.positions")}</span>
          </TabsTrigger>
          <TabsTrigger value="contracts" className={tabTriggerClass}>
            <FileText />
            <span className="truncate">{t("catalog.contractTypes")}</span>
          </TabsTrigger>
          <TabsTrigger value="education" className={tabTriggerClass}>
            <GraduationCap />
            <span className="truncate">{t("catalog.educationLevels")}</span>
          </TabsTrigger>
          <TabsTrigger value="shifts" className={tabTriggerClass}>
            <Clock />
            <span className="truncate">{t("org.shifts")}</span>
          </TabsTrigger>
        </TabsList>

        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1">
          <TabsContent
            keepMounted
            animated={false}
            value="structure"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col gap-2 data-[hidden]:hidden",
              tab !== "structure" && "hidden",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
              {isMobile ? (
                <Sheet>
                  <SheetTrigger className="inline-flex h-9 w-fit items-center gap-2 rounded-md border bg-card px-3 text-sm">
                    <Menu className="size-4" />
                    {t("catalog.structure")}
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[min(100%,320px)] p-3">
                    <SheetHeader>
                      <SheetTitle>{t("catalog.structure")}</SheetTitle>
                    </SheetHeader>
                    <div className="mt-2 min-h-0 flex-1 overflow-hidden">{treePanel}</div>
                  </SheetContent>
                </Sheet>
              ) : (
                <aside className="w-full max-w-sm shrink-0">{treePanel}</aside>
              )}
              <CrudDataTable
                className="min-h-[360px] min-w-0 flex-1"
                apiPath="org-units"
                entityLabel={t("entity.unit")}
                resource={orgUnitsCrud}
                rowFilter={filterBySelectedUnit}
                defaultCreateValues={treeCreateOpen.defaults}
                openCreateSignal={treeCreateOpen.signal}
                openEditSignal={openEditSignal}
                editTarget={treeActionRow}
                openDeleteSignal={openDeleteSignal}
                deleteTarget={treeActionRow}
                onBeforeCreate={() =>
                  setTreeCreateOpen((prev) => ({
                    ...prev,
                    defaults:
                      orgRootExists && orgRootId ? { parentId: orgRootId, type: "department" } : {},
                  }))
                }
                onFormOpenChange={(open) => {
                  if (!open) setTreeCreateOpen({ signal: 0, defaults: {} });
                }}
                fieldOverridesResolver={({ mode, initial }) => resolveOrgUnitForm({ mode, initial }).overrides}
                omitFormFieldsResolver={({ mode, initial }) => resolveOrgUnitForm({ mode, initial }).omit}
              />
            </div>
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="grades"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "grades" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="job-grades"
              entityLabel={t("entity.jobGrade")}
              resource={jobGradesCrud}
            />
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="jobTitles"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "jobTitles" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="job-titles"
              entityLabel={t("entity.jobTitle")}
              fieldOverrides={{
                jobGradeId: jobGradeOptions.length ? jobGradeOptions : [{ label: "—", value: "" }],
              }}
            />
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="positions"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "positions" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="positions"
              entityLabel={t("entity.position")}
              rowFilter={filterPositionsByUnit}
              fieldOverrides={{
                department: orgUnitDepartmentOptions,
                jobGradeId: jobGradeOptions.length ? jobGradeOptions : [{ label: "—", value: "" }],
              }}
            />
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="contracts"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "contracts" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="contract-types"
              entityLabel={t("entity.contractType")}
              fieldOverrides={{
                type: contractCategoryOptions,
              }}
            />
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="education"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "education" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="education-levels"
              entityLabel={t("entity.educationLevel")}
              omitColumns={["rankOrder"]}
            />
          </TabsContent>

          <TabsContent
            keepMounted
            animated={false}
            value="shifts"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "shifts" && "hidden",
            )}
          >
            <CrudDataTable apiPath="shifts" entityLabel={t("entity.shift")} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <OrgSelectionProvider>
      <CatalogPageInner />
    </OrgSelectionProvider>
  );
}
