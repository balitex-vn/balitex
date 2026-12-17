"use client";

import { useMemo, useState } from "react";
import { Loader2, Pencil, UserRound } from "lucide-react";
import {
  AppDialog,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { orgPlacementLabels } from "@/lib/hr/employee-profile";
import type { Employee, EmployeeDocument } from "@/lib/hr/types";
import type { OrgUnit } from "@/lib/org/types";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import { formatCellValue } from "@/lib/ui/format-cell";
import { cn, formatNumber } from "@/lib/utils";

type TabId =
  | "identity"
  | "contact"
  | "placement"
  | "labor"
  | "payroll"
  | "diplomas"
  | "contracts"
  | "documents";

const DETAIL_TABS = [
  "identity",
  "contact",
  "placement",
  "labor",
  "payroll",
  "diplomas",
  "contracts",
  "documents",
] as const satisfies readonly TabId[];

const DETAIL_DIALOG_CHROME =
  "sm:w-[min(52rem,calc(100%-2rem))] sm:h-[min(88dvh,42rem)] sm:max-h-[88dvh]";

function detailTabPanelClass(activeTab: TabId, id: TabId) {
  return cn(
    "col-start-1 row-start-1 mt-0 min-h-0 overflow-y-auto overscroll-contain rounded-lg border border-border/70 bg-sunk/40 p-3 sm:p-4 data-[hidden]:hidden",
    activeTab !== id && "hidden",
  );
}

export function EmployeeDetailDialog({
  open,
  onOpenChange,
  employeeId,
  loading = false,
  employees,
  documents,
  orgUnits,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string | null;
  loading?: boolean;
  employees: Employee[];
  documents: EmployeeDocument[];
  orgUnits: OrgUnit[];
  onEdit?: (id: string) => void;
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabId>("identity");

  const employee = useMemo(
    () => (employeeId ? employees.find((row) => row.id === employeeId) : undefined),
    [employeeId, employees],
  );

  const employeeDocs = useMemo(
    () =>
      employeeId
        ? documents.filter(
            (doc) =>
              doc.employeeId === employeeId &&
              doc.documentType !== "diploma" &&
              doc.documentType !== "labor_contract",
          )
        : [],
    [documents, employeeId],
  );

  const employeeDiplomas = useMemo(
    () =>
      employeeId
        ? documents.filter((doc) => doc.employeeId === employeeId && doc.documentType === "diploma")
        : [],
    [documents, employeeId],
  );

  const employeeContracts = useMemo(
    () =>
      employeeId
        ? documents.filter(
            (doc) => doc.employeeId === employeeId && doc.documentType === "labor_contract",
          )
        : [],
    [documents, employeeId],
  );

  const placement = employee ? orgPlacementLabels(orgUnits, employee.orgUnitId) : null;

  function managerLabel(id: string) {
    if (!id) return "—";
    const mgr = employees.find((row) => row.id === id);
    return mgr ? `${mgr.code} — ${mgr.name}` : id;
  }

  function detailValue(key: keyof Employee, value: unknown) {
    if (key === "gender" || key === "status" || key === "employmentType") {
      if (typeof value !== "string") return "—";
      if (key === "gender") return enumLabel(t, "gender", value);
      if (key === "status") return enumLabel(t, "employment", value);
      if (key === "employmentType") return enumLabel(t, "employmentType", value);
    }
    if (key === "salaryType" && typeof value === "string") return enumLabel(t, "salaryType", value);
    if (key === "socialInsuranceMode" && typeof value === "string") {
      return enumLabel(t, "socialInsuranceMode", value);
    }
    if (
      (key === "baseSalaryGross" ||
        key === "socialInsuranceSalary" ||
        key === "allowanceLunch" ||
        key === "allowanceTransport" ||
        key === "allowancePhone" ||
        key === "allowanceOther") &&
      typeof value === "number"
    ) {
      return formatNumber(value);
    }
    return formatCellValue(key, value, t);
  }

  function maskNationalId(id: string) {
    if (id.length < 8) return id;
    return `${id.slice(0, 6)}••••${id.slice(-2)}`;
  }

  const title = employee ? `${employee.name} (${employee.code})` : t("common.loading");

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      className={DETAIL_DIALOG_CHROME}
    >
      {open && loading && !employee ? (
        <DialogFormShell
          title={t("common.loading")}
          icon={<Loader2 className="animate-spin" />}
          iconTone="muted"
          footer={
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.close")}
            </Button>
          }
        >
          <DialogFormBody className="items-center justify-center py-12">
            <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
          </DialogFormBody>
        </DialogFormShell>
      ) : employee ? (
        <DialogFormShell
          title={title}
          icon={<UserRound />}
          footer={
            <>
              {onEdit && employeeId ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit(employeeId);
                  }}
                >
                  <Pencil className="size-4" />
                  {t("hr.list.action.editProfile")}
                </Button>
              ) : null}
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("common.close")}
              </Button>
            </>
          }
        >
          <DialogFormBody className="flex min-h-0 flex-1 flex-col gap-3 pt-2">
            <Tabs
              className="flex min-h-0 flex-1 flex-col gap-3"
              value={tab}
              onValueChange={(v) => setTab(v as TabId)}
            >
              <TabsList
                variant="segmented"
                className="grid w-full shrink-0 grid-cols-3 sm:grid-cols-4 lg:grid-cols-8"
              >
                <TabsIndicator />
                {DETAIL_TABS.map((id) => (
                  <TabsTrigger key={id} value={id} className="text-xs sm:text-sm">
                    {t(`hr.detail.tab.${id}`)}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1">
              <TabsContent
                keepMounted
                animated={false}
                value="identity"
                className={detailTabPanelClass(tab, "identity")}
              >
                <DialogDetailGrid variant="cards">
                  <DialogDetailField label={t("field.name")} layout="wide" value={employee.name} />
                  <DialogDetailField label={t("field.preferredName")} value={employee.preferredName || "—"} />
                  <DialogDetailField
                    label={t("field.avatarFileName")}
                    layout="wide"
                    value={<EmployeeAvatarPreview employee={employee} />}
                  />
                  <DialogDetailField label={t("field.gender")} value={detailValue("gender", employee.gender)} />
                  <DialogDetailField label={t("field.birthDate")} value={detailValue("birthDate", employee.birthDate)} />
                  <DialogDetailField label={t("field.birthPlace")} value={employee.birthPlace || "—"} />
                  <DialogDetailField label={t("field.nationality")} value={employee.nationality} />
                  <DialogDetailField label={t("field.ethnicity")} value={employee.ethnicity} />
                </DialogDetailGrid>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="contact"
                className={detailTabPanelClass(tab, "contact")}
              >
                <DialogDetailGrid variant="cards">
                  <DialogDetailField
                    label={t("field.nationalId")}
                    value={employee.nationalId ? maskNationalId(employee.nationalId) : "—"}
                  />
                  <DialogDetailField
                    label={t("field.nationalIdIssuedOn")}
                    value={detailValue("nationalIdIssuedOn", employee.nationalIdIssuedOn)}
                  />
                  <DialogDetailField
                    label={t("field.nationalIdIssuedAt")}
                    layout="wide"
                    value={employee.nationalIdIssuedAt || "—"}
                  />
                  <DialogDetailField label={t("field.phone")} value={employee.phone} />
                  <DialogDetailField label={t("field.workEmail")} value={employee.workEmail || "—"} />
                  <DialogDetailField label={t("field.personalEmail")} value={employee.personalEmail || "—"} />
                  <DialogDetailField
                    label={t("field.permanentAddress")}
                    layout="full"
                    value={employee.permanentAddress || "—"}
                  />
                  <DialogDetailField label={t("field.address")} layout="full" value={employee.address} />
                  <DialogDetailField
                    label={t("field.emergencyContact")}
                    layout="wide"
                    value={employee.emergencyContact || "—"}
                  />
                </DialogDetailGrid>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="placement"
                className={detailTabPanelClass(tab, "placement")}
              >
                <DialogDetailGrid variant="cards">
                  <DialogDetailField label={t("field.department")} layout="wide" value={employee.department} />
                  <DialogDetailField label={t("field.position")} value={employee.position} />
                  <DialogDetailField label={t("field.workLocation")} value={employee.workLocation} />
                  <DialogDetailField label={t("field.managementTitle")} value={employee.managementTitle || "—"} />
                  {placement ? (
                    <>
                      <DialogDetailField label={t("hr.wizard.placementDivision")} value={placement.divisionLabel} />
                      <DialogDetailField label={t("hr.wizard.placementUnit")} value={placement.unitLabel} />
                      <DialogDetailField label={t("hr.wizard.placementDept")} value={placement.departmentLabel} />
                    </>
                  ) : null}
                </DialogDetailGrid>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="labor"
                className={detailTabPanelClass(tab, "labor")}
              >
                <DialogDetailGrid variant="cards">
                  <DialogDetailField
                    label={t("field.employmentType")}
                    value={detailValue("employmentType", employee.employmentType)}
                  />
                  <DialogDetailField label={t("field.status")} value={detailValue("status", employee.status)} />
                  <DialogDetailField label={t("field.hireDate")} value={detailValue("hireDate", employee.hireDate)} />
                  <DialogDetailField
                    label={t("field.probationEndDate")}
                    value={detailValue("probationEndDate", employee.probationEndDate)}
                  />
                  <DialogDetailField
                    label={t("field.officialDate")}
                    value={detailValue("officialDate", employee.officialDate)}
                  />
                  <DialogDetailField
                    label={t("field.managerEmployeeId")}
                    value={managerLabel(employee.managerEmployeeId)}
                  />
                  <DialogDetailField
                    label={t("field.dottedManagerEmployeeId")}
                    value={managerLabel(employee.dottedManagerEmployeeId)}
                  />
                  <DialogDetailField label={t("field.timekeeperId")} value={employee.timekeeperId || "—"} />
                  <DialogDetailField
                    label={t("field.shiftId")}
                    value={employee.shiftName || "—"}
                  />
                  <DialogDetailField
                    label={t("field.annualLeaveQuota")}
                    value={String(employee.annualLeaveQuota ?? "—")}
                  />
                  <DialogDetailField label={t("field.carryOverLeave")} value={String(employee.carryOverLeave ?? "—")} />
                  {employee.status === "resigned" ? (
                    <>
                      <DialogDetailField
                        label={t("field.lastWorkingDate")}
                        value={detailValue("lastWorkingDate", employee.lastWorkingDate)}
                      />
                      <DialogDetailField
                        label={t("field.terminationReason")}
                        layout="wide"
                        value={employee.terminationReason || "—"}
                      />
                    </>
                  ) : null}
                </DialogDetailGrid>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="payroll"
                className={detailTabPanelClass(tab, "payroll")}
              >
                <DialogDetailGrid variant="cards">
                  <DialogDetailField
                    label={t("field.salaryType")}
                    value={detailValue("salaryType", employee.salaryType)}
                  />
                  <DialogDetailField
                    label={t("field.baseSalaryGross")}
                    value={detailValue("baseSalaryGross", employee.baseSalaryGross)}
                  />
                  <DialogDetailField
                    label={t("field.socialInsuranceSalary")}
                    value={detailValue("socialInsuranceSalary", employee.socialInsuranceSalary)}
                  />
                  <DialogDetailField
                    label={t("field.socialInsuranceMode")}
                    value={detailValue("socialInsuranceMode", employee.socialInsuranceMode)}
                  />
                  <DialogDetailField
                    label={t("field.allowanceLunch")}
                    value={detailValue("allowanceLunch", employee.allowanceLunch)}
                  />
                  <DialogDetailField
                    label={t("field.allowanceTransport")}
                    value={detailValue("allowanceTransport", employee.allowanceTransport)}
                  />
                  <DialogDetailField
                    label={t("field.allowancePhone")}
                    value={detailValue("allowancePhone", employee.allowancePhone)}
                  />
                  <DialogDetailField
                    label={t("field.allowanceOther")}
                    value={detailValue("allowanceOther", employee.allowanceOther)}
                  />
                  <DialogDetailField label={t("field.bankName")} value={employee.bankName || "—"} />
                  <DialogDetailField label={t("field.bankBranch")} value={employee.bankBranch || "—"} />
                  <DialogDetailField label={t("field.bankAccountNo")} value={employee.bankAccountNo || "—"} />
                  <DialogDetailField label={t("field.bankAccount")} layout="wide" value={employee.bankAccount} />
                  <DialogDetailField label={t("field.personalTaxCode")} value={employee.personalTaxCode || "—"} />
                  <DialogDetailField
                    label={t("field.socialInsuranceNumber")}
                    value={employee.socialInsuranceNumber || "—"}
                  />
                  <DialogDetailField
                    label={t("field.hospitalRegCode")}
                    layout="wide"
                    value={employee.hospitalRegCode || "—"}
                  />
                </DialogDetailGrid>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="diplomas"
                className={detailTabPanelClass(tab, "diplomas")}
              >
                {employeeDiplomas.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[28rem] text-sm">
                      <thead>
                        <tr className="border-b text-left text-xs text-muted-foreground">
                          <th className="pb-2 pr-3">{t("hr.wizard.diplomaName")}</th>
                          <th className="pb-2">{t("field.fileName")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employeeDiplomas.map((doc) => (
                          <tr key={doc.id} className="border-b border-border/50">
                            <td className="py-2 pr-3">{doc.title}</td>
                            <td className="py-2 font-mono text-xs">{doc.fileName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("hr.detail.noDiplomas")}</p>
                )}
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="contracts"
                className={detailTabPanelClass(tab, "contracts")}
              >
                {employeeContracts.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[28rem] text-sm">
                      <thead>
                        <tr className="border-b text-left text-xs text-muted-foreground">
                          <th className="pb-2 pr-3">{t("entity.contractType")}</th>
                          <th className="pb-2">{t("field.fileName")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employeeContracts.map((doc) => (
                          <tr key={doc.id} className="border-b border-border/50">
                            <td className="py-2 pr-3">{doc.title}</td>
                            <td className="py-2 font-mono text-xs">{doc.fileName || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("hr.detail.noContracts")}</p>
                )}
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="documents"
                className={detailTabPanelClass(tab, "documents")}
              >
                {employeeDocs.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[32rem] text-sm">
                      <thead>
                        <tr className="border-b text-left text-xs text-muted-foreground">
                          <th className="pb-2 pr-3">{t("field.documentType")}</th>
                          <th className="pb-2 pr-3">{t("field.title")}</th>
                          <th className="pb-2">{t("field.fileName")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employeeDocs.map((doc) => (
                          <tr key={doc.id} className="border-b border-border/50">
                            <td className="py-2 pr-3">{enumLabel(t, "documentType", doc.documentType)}</td>
                            <td className="py-2 pr-3">{doc.title}</td>
                            <td className="py-2 font-mono text-xs">{doc.fileName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("hr.detail.noDocuments")}</p>
                )}
              </TabsContent>
              </div>
            </Tabs>
          </DialogFormBody>
        </DialogFormShell>
      ) : null}
    </AppDialog>
  );
}

function EmployeeAvatarPreview({ employee }: { employee: Employee }) {
  const colors = avatarStyle(employee.name);
  return (
    <span className="flex items-center gap-3">
      <Avatar className="size-12 shrink-0 after:hidden" style={{ width: 48, height: 48 }}>
        {employee.avatarDataUrl ? (
          <AvatarImage src={employee.avatarDataUrl} alt={employee.name} />
        ) : null}
        <AvatarFallback
          className="rounded-full text-sm font-semibold"
          style={{ background: colors.bg, color: colors.fg }}
        >
          {getInitials(employee.name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate font-mono text-xs text-muted-foreground">
        {employee.avatarFileName || "—"}
      </span>
    </span>
  );
}