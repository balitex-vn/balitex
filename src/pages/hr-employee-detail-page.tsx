"use client";

import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DialogDetailField, DialogDetailGrid } from "@/components/shared/app-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { orgPlacementLabels } from "@/lib/hr/employee-profile";
import type { Employee, EmployeeDocument } from "@/lib/hr/types";
import type { OrgUnit } from "@/lib/org/types";
import { formatCellValue } from "@/lib/ui/format-cell";
import { formatNumber } from "@/lib/utils";

type TabId = "identity" | "contact" | "placement" | "labor" | "payroll" | "documents";

export default function HrEmployeeDetailPage() {
  const { t } = useI18n();
  const params = useParams();
  const employeeId = params.id ?? "";
  const [tab, setTab] = useState<TabId>("identity");
  const { data: employees, loading } = useApiResource<Employee[]>("employees");
  const { data: documents } = useApiResource<EmployeeDocument[]>("employee-documents");
  const { data: orgUnits } = useApiResource<OrgUnit[]>("org-units");

  const employee = useMemo(
    () => (employees ?? []).find((row) => row.id === employeeId),
    [employeeId, employees],
  );

  const employeeDocs = useMemo(
    () => (documents ?? []).filter((doc) => doc.employeeId === employeeId),
    [documents, employeeId],
  );

  const placement = employee && orgUnits ? orgPlacementLabels(orgUnits, employee.orgUnitId) : null;

  function managerLabel(id: string) {
    if (!id) return "—";
    const mgr = (employees ?? []).find((row) => row.id === id);
    return mgr ? `${mgr.code} — ${mgr.name}` : id;
  }

  if (!loading && !employee) {
    return <Navigate to="/hr" replace />;
  }

  function detailValue(key: keyof Employee, value: unknown) {
    if (key === "gender" || key === "maritalStatus" || key === "status" || key === "employmentType") {
      if (typeof value !== "string") return "—";
      if (key === "gender") return enumLabel(t, "gender", value);
      if (key === "maritalStatus") return enumLabel(t, "marital", value);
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
    if (key === "shiftPolicy" && typeof value === "string") return enumLabel(t, "shiftPolicy", value);
    return formatCellValue(key, value, t);
  }

  function maskNationalId(id: string) {
    if (id.length < 8) return id;
    return `${id.slice(0, 6)}••••${id.slice(-2)}`;
  }

  const title = employee ? `${employee.name} (${employee.code})` : t("common.loading");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to="/hr"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium shadow-e1 hover:bg-sunk"
        >
          <ArrowLeft className="size-4" />
          {t("hr.detail.back")}
        </Link>
        <PageHeader title={title} className="min-w-0 flex-1" showTitle />
      </div>

      {employee ? (
        <Tabs className="flex min-h-0 flex-1 flex-col gap-2" value={tab} onValueChange={(v) => setTab(v as TabId)}>
          <TabsList variant="segmented" className="grid w-full max-w-3xl shrink-0 grid-cols-3 lg:grid-cols-6">
            <TabsIndicator />
            {(
              ["identity", "contact", "placement", "labor", "payroll", "documents"] as const
            ).map((id) => (
              <TabsTrigger key={id} value={id} className="text-xs sm:text-sm">
                {t(`hr.detail.tab.${id}`)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="identity" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
            <DialogDetailGrid variant="cards">
              <DialogDetailField label={t("field.name")} layout="wide" value={employee.name} />
              <DialogDetailField label={t("field.preferredName")} value={employee.preferredName || "—"} />
              <DialogDetailField label={t("field.gender")} value={detailValue("gender", employee.gender)} />
              <DialogDetailField label={t("field.birthDate")} value={detailValue("birthDate", employee.birthDate)} />
              <DialogDetailField label={t("field.birthPlace")} value={employee.birthPlace || "—"} />
              <DialogDetailField
                label={t("field.maritalStatus")}
                value={detailValue("maritalStatus", employee.maritalStatus)}
              />
              <DialogDetailField label={t("field.nationality")} value={employee.nationality} />
              <DialogDetailField label={t("field.ethnicity")} value={employee.ethnicity} />
            </DialogDetailGrid>
          </TabsContent>

          <TabsContent value="contact" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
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
              <DialogDetailField label={t("field.hometown")} value={employee.hometown} />
              <DialogDetailField
                label={t("field.emergencyContact")}
                layout="wide"
                value={employee.emergencyContact || "—"}
              />
            </DialogDetailGrid>
          </TabsContent>

          <TabsContent value="placement" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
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

          <TabsContent value="labor" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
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
              <DialogDetailField label={t("field.officialDate")} value={detailValue("officialDate", employee.officialDate)} />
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
                label={t("field.shiftPolicy")}
                value={employee.shiftPolicy ? detailValue("shiftPolicy", employee.shiftPolicy) : "—"}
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

          <TabsContent value="payroll" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
            <DialogDetailGrid variant="cards">
              <DialogDetailField label={t("field.salaryType")} value={detailValue("salaryType", employee.salaryType)} />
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

          <TabsContent value="documents" className="rounded-xl border border-border/70 bg-card p-4 shadow-soft">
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
        </Tabs>
      ) : null}
    </div>
  );
}