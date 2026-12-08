"use client";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { DialogFieldGrid } from "@/components/shared/app-dialog";
import { FormFieldShell } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  draftToCreateBody,
  draftToPersistBody,
  emptyEmployeeDraft,
  employeeToDraft,
  orgPlacementLabels,
  type EmployeeCreateDraft,
  type PendingEmployeeDocument,
} from "@/lib/hr/employee-profile";
import type { Employee, EmployeeDocument, JobGrade } from "@/lib/hr/types";
import { orgUnitSelectOptions } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";
import type { Position } from "@/lib/mock/seed";
import { createApi, updateApi } from "@/services/api";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { cn } from "@/lib/utils";

const STEPS = ["identity", "contact", "placement", "labor", "payroll", "documents"] as const;
type StepId = (typeof STEPS)[number];

function WizardSteps({
  current,
  onStepClick,
}: {
  current: StepId;
  onStepClick: (step: StepId) => void;
}) {
  const { t } = useI18n();
  const index = STEPS.indexOf(current);
  return (
    <nav
      className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5"
      aria-label={t("hr.wizard.stepsLabel")}
    >
      {STEPS.map((step, i) => (
        <button
          key={step}
          type="button"
          onClick={() => onStepClick(step)}
          className={cn(
            "shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
            "hover:border-primary/25 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none",
            i === index
              ? "border-primary/30 bg-primary/5 text-foreground"
              : i < index
                ? "border-border bg-muted/40 text-muted-foreground"
                : "border-border/70 text-faint",
          )}
        >
          {i + 1} · {t(`hr.wizard.step.${step}`)}
        </button>
      ))}
    </nav>
  );
}

function SelectField({
  id,
  label,
  required,
  value,
  onChange,
  options,
  layout = "half",
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  layout?: "half" | "third" | "wide" | "full";
}) {
  return (
    <FormFieldShell id={id} label={label} required={required} layout={layout}>
      <Select value={value || undefined} onValueChange={(v) => onChange(v ?? "")}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="—" />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value || "__empty"} value={opt.value || " "}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormFieldShell>
  );
}

export function EmployeeCreateWizard({
  mode = "create",
  editingEmployee,
  orgUnits,
  positions,
  jobGrades,
  employees,
}: {
  mode?: "create" | "edit";
  editingEmployee?: Employee | null;
  orgUnits: OrgUnit[];
  positions: Position[];
  jobGrades: JobGrade[];
  employees: Employee[];
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const isEdit = mode === "edit" && editingEmployee != null;
  const editingId = isEdit ? editingEmployee.id : "";
  const [step, setStep] = useState<StepId>("identity");
  const [draft, setDraft] = useState<EmployeeCreateDraft>(() => {
    if (isEdit && editingEmployee) return employeeToDraft(editingEmployee);
    return {
      ...emptyEmployeeDraft(),
      orgUnitId: orgUnits.find((u) => u.active !== false && u.type === "team")?.id ?? "",
    };
  });
  const [pendingDocs, setPendingDocs] = useState<PendingEmployeeDocument[]>([]);
  const [saving, setSaving] = useState(false);

  const orgOptions = useMemo(() => orgUnitSelectOptions(orgUnits.filter((u) => u.active !== false)), [orgUnits]);

  const positionOptions = useMemo(
    () =>
      positions
        .filter((p) => p.active !== false)
        .filter((p) => !draft.orgUnitId || p.orgUnitId === draft.orgUnitId)
        .map((p) => ({ value: p.id, label: p.name })),
    [draft.orgUnitId, positions],
  );

  const gradeOptions = useMemo(
    () =>
      jobGrades
        .filter((g) => g.active !== false)
        .map((g) => ({ value: g.id, label: `${g.code} — ${g.name}` })),
    [jobGrades],
  );

  const managerOptions = useMemo(
    () =>
      employees
        .filter(
          (e) =>
            e.isActive &&
            e.id !== editingId &&
            e.id !== draft.managerEmployeeId &&
            e.id !== draft.dottedManagerEmployeeId,
        )
        .map((e) => ({ value: e.id, label: `${e.code} — ${e.name}` })),
    [draft.dottedManagerEmployeeId, draft.managerEmployeeId, editingId, employees],
  );

  const dottedManagerOptions = useMemo(
    () =>
      employees
        .filter(
          (e) =>
            e.isActive &&
            e.id !== editingId &&
            e.id !== draft.dottedManagerEmployeeId &&
            e.id !== draft.managerEmployeeId,
        )
        .map((e) => ({ value: e.id, label: `${e.code} — ${e.name}` })),
    [draft.dottedManagerEmployeeId, draft.managerEmployeeId, editingId, employees],
  );

  const placement = draft.orgUnitId ? orgPlacementLabels(orgUnits, draft.orgUnitId) : null;

  function patch(values: Partial<EmployeeCreateDraft>) {
    setDraft((prev) => ({ ...prev, ...values }));
  }

  function validateStep(current: StepId): boolean {
    if (current === "identity") {
      if (!draft.name.trim() || !draft.birthDate) {
        toast.error(t("hr.wizard.error.identity"));
        return false;
      }
    }
    if (current === "contact") {
      if (!draft.phone.trim() || !draft.nationalId.trim()) {
        toast.error(t("hr.wizard.error.contact"));
        return false;
      }
    }
    if (current === "placement") {
      if (!draft.orgUnitId || !draft.positionId || !draft.workLocation.trim()) {
        toast.error(t("hr.wizard.error.placement"));
        return false;
      }
    }
    if (current === "labor") {
      if (!draft.hireDate || !draft.shiftPolicy.trim()) {
        toast.error(t("hr.wizard.error.labor"));
        return false;
      }
    }
    if (current === "payroll") {
      if (!draft.bankAccountNo.trim() || !draft.bankName.trim() || draft.baseSalaryGross <= 0) {
        toast.error(t("hr.wizard.error.payroll"));
        return false;
      }
    }
    return true;
  }

  function validateAll(): boolean {
    for (const stepId of STEPS) {
      if (stepId === "documents") continue;
      if (!validateStep(stepId)) return false;
    }
    return true;
  }

  function next() {
    if (!validateStep(step)) return;
    const i = STEPS.indexOf(step);
    if (i < STEPS.length - 1) setStep(STEPS[i + 1]);
  }

  function back() {
    const i = STEPS.indexOf(step);
    if (i > 0) setStep(STEPS[i - 1]);
  }

  async function submit() {
    if (!validateAll()) return;
    setSaving(true);
    try {
      if (isEdit && editingEmployee) {
        const updated = await updateApi<Employee>(
          "employees",
          editingEmployee.id,
          draftToPersistBody(draft),
        );
        for (const doc of pendingDocs) {
          await createApi<EmployeeDocument>("employee-documents", {
            employeeId: updated.id,
            ...doc,
          });
        }
        notifyApiResourceChanged("employees");
        notifyApiResourceChanged("employee-documents");
        toast.success(t("hr.wizard.updated", { code: updated.code }));
        navigate(`/hr/${updated.id}`);
        return;
      }
      const created = await createApi<Employee>("employees", draftToCreateBody(draft));
      for (const doc of pendingDocs) {
        await createApi<EmployeeDocument>("employee-documents", {
          employeeId: created.id,
          ...doc,
        });
      }
      notifyApiResourceChanged("employees");
      notifyApiResourceChanged("employee-documents");
      toast.success(t("hr.wizard.created", { code: created.code }));
      navigate(`/hr/${created.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hr.saveError"));
    } finally {
      setSaving(false);
    }
  }

  function addFileInput(documentType: PendingEmployeeDocument["documentType"], title: string, file?: File | null) {
    if (!file) return;
    setPendingDocs((prev) => [...prev, { documentType, title, fileName: file.name }]);
  }

  const stepIndex = STEPS.indexOf(step);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 rounded-xl border border-border/70 bg-card p-4 shadow-soft">
      <WizardSteps current={step} onStepClick={setStep} />
      {!isEdit && step === "identity" ? (
        <p className="text-xs text-muted-foreground">{t("hr.wizard.codeHint")}</p>
      ) : null}
      {isEdit && editingEmployee ? (
        <p className="text-xs text-muted-foreground">
          {t("hr.wizard.editingCode", { code: editingEmployee.code })}
        </p>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {step === "identity" ? (
          <DialogFieldGrid>
            <FormFieldShell id="name" label={t("field.name")} required layout="full">
              <Input id="name" value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="preferredName" label={t("field.preferredName")} layout="half">
              <Input
                id="preferredName"
                value={draft.preferredName}
                onChange={(e) => patch({ preferredName: e.target.value })}
              />
            </FormFieldShell>
            <SelectField
              id="gender"
              label={t("field.gender")}
              required
              value={draft.gender}
              onChange={(v) => patch({ gender: v as EmployeeCreateDraft["gender"] })}
              options={[
                { value: "female", label: enumLabel(t, "gender", "female") },
                { value: "male", label: enumLabel(t, "gender", "male") },
              ]}
              layout="half"
            />
            <FormFieldShell id="birthDate" label={t("field.birthDate")} required layout="third">
              <Input
                id="birthDate"
                type="date"
                value={draft.birthDate}
                onChange={(e) => patch({ birthDate: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="birthPlace" label={t("field.birthPlace")} layout="third">
              <Input
                id="birthPlace"
                value={draft.birthPlace}
                onChange={(e) => patch({ birthPlace: e.target.value })}
              />
            </FormFieldShell>
            <SelectField
              id="maritalStatus"
              label={t("field.maritalStatus")}
              value={draft.maritalStatus}
              onChange={(v) => patch({ maritalStatus: v as EmployeeCreateDraft["maritalStatus"] })}
              options={[
                { value: "single", label: enumLabel(t, "marital", "single") },
                { value: "married", label: enumLabel(t, "marital", "married") },
              ]}
              layout="third"
            />
            <FormFieldShell id="nationality" label={t("field.nationality")} layout="half">
              <Input
                id="nationality"
                value={draft.nationality}
                onChange={(e) => patch({ nationality: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="ethnicity" label={t("field.ethnicity")} layout="half">
              <Input id="ethnicity" value={draft.ethnicity} onChange={(e) => patch({ ethnicity: e.target.value })} />
            </FormFieldShell>
          </DialogFieldGrid>
        ) : null}

        {step === "contact" ? (
          <DialogFieldGrid>
            <FormFieldShell id="nationalId" label={t("field.nationalId")} required layout="half">
              <Input id="nationalId" value={draft.nationalId} onChange={(e) => patch({ nationalId: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="nationalIdIssuedOn" label={t("field.nationalIdIssuedOn")} layout="half">
              <Input
                id="nationalIdIssuedOn"
                type="date"
                value={draft.nationalIdIssuedOn}
                onChange={(e) => patch({ nationalIdIssuedOn: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="nationalIdIssuedAt" label={t("field.nationalIdIssuedAt")} layout="full">
              <Input
                id="nationalIdIssuedAt"
                value={draft.nationalIdIssuedAt}
                onChange={(e) => patch({ nationalIdIssuedAt: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="phone" label={t("field.phone")} required layout="half">
              <Input id="phone" value={draft.phone} onChange={(e) => patch({ phone: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="workEmail" label={t("field.workEmail")} layout="half">
              <Input id="workEmail" value={draft.workEmail} onChange={(e) => patch({ workEmail: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="personalEmail" label={t("field.personalEmail")} layout="half">
              <Input
                id="personalEmail"
                type="email"
                value={draft.personalEmail}
                onChange={(e) => patch({ personalEmail: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="permanentAddress" label={t("field.permanentAddress")} layout="full">
              <Input
                id="permanentAddress"
                value={draft.permanentAddress}
                onChange={(e) => patch({ permanentAddress: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="address" label={t("field.address")} layout="full">
              <Input id="address" value={draft.address} onChange={(e) => patch({ address: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="hometown" label={t("field.hometown")} layout="half">
              <Input id="hometown" value={draft.hometown} onChange={(e) => patch({ hometown: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="emergencyContact" label={t("field.emergencyContact")} layout="half">
              <Input
                id="emergencyContact"
                value={draft.emergencyContact}
                onChange={(e) => patch({ emergencyContact: e.target.value })}
              />
            </FormFieldShell>
          </DialogFieldGrid>
        ) : null}

        {step === "placement" ? (
          <DialogFieldGrid>
            <SelectField
              id="orgUnitId"
              label={t("field.orgUnitId")}
              required
              value={draft.orgUnitId}
              onChange={(v) => patch({ orgUnitId: v, positionId: "" })}
              options={orgOptions.map((o) => ({ value: o.value, label: o.label }))}
              layout="full"
            />
            {placement ? (
              <div className={cn("sm:col-span-12 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm")}>
                <p className="mb-2 text-xs font-medium text-muted-foreground">{t("hr.wizard.placementReadonly")}</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  <div>
                    <span className="text-muted-foreground">{t("hr.wizard.placementDivision")}</span>
                    <p>{placement.divisionLabel}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("hr.wizard.placementUnit")}</span>
                    <p>{placement.unitLabel}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("hr.wizard.placementDept")}</span>
                    <p>{placement.departmentLabel}</p>
                  </div>
                </div>
              </div>
            ) : null}
            <SelectField
              id="positionId"
              label={t("field.positionId")}
              required
              value={draft.positionId}
              onChange={(v) => patch({ positionId: v })}
              options={positionOptions.length ? positionOptions : [{ value: "", label: "—" }]}
              layout="half"
            />
            <SelectField
              id="jobGradeId"
              label={t("field.jobGradeId")}
              value={draft.jobGradeId}
              onChange={(v) => patch({ jobGradeId: v })}
              options={gradeOptions.length ? gradeOptions : [{ value: "", label: "—" }]}
              layout="half"
            />
            <FormFieldShell id="managementTitle" label={t("field.managementTitle")} layout="half">
              <Input
                id="managementTitle"
                value={draft.managementTitle}
                onChange={(e) => patch({ managementTitle: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="workLocation" label={t("field.workLocation")} required layout="half">
              <Input
                id="workLocation"
                value={draft.workLocation}
                onChange={(e) => patch({ workLocation: e.target.value })}
              />
            </FormFieldShell>
          </DialogFieldGrid>
        ) : null}

        {step === "labor" ? (
          <DialogFieldGrid>
            <SelectField
              id="employmentType"
              label={t("field.employmentType")}
              required
              value={draft.employmentType}
              onChange={(v) => patch({ employmentType: v as EmployeeCreateDraft["employmentType"] })}
              options={[
                { value: "fullTime", label: enumLabel(t, "employmentType", "fullTime") },
                { value: "partTime", label: enumLabel(t, "employmentType", "partTime") },
              ]}
              layout="half"
            />
            <SelectField
              id="status"
              label={t("field.status")}
              required
              value={draft.status}
              onChange={(v) => patch({ status: v as EmployeeCreateDraft["status"] })}
              options={[
                { value: "active", label: enumLabel(t, "employment", "active") },
                { value: "probation", label: enumLabel(t, "employment", "probation") },
                { value: "resigned", label: enumLabel(t, "employment", "resigned") },
              ]}
              layout="half"
            />
            <FormFieldShell id="hireDate" label={t("field.hireDate")} required layout="third">
              <Input
                id="hireDate"
                type="date"
                value={draft.hireDate}
                onChange={(e) => patch({ hireDate: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="probationEndDate" label={t("field.probationEndDate")} layout="third">
              <Input
                id="probationEndDate"
                type="date"
                value={draft.probationEndDate}
                onChange={(e) => patch({ probationEndDate: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="officialDate" label={t("field.officialDate")} layout="third">
              <Input
                id="officialDate"
                type="date"
                value={draft.officialDate}
                onChange={(e) => patch({ officialDate: e.target.value })}
              />
            </FormFieldShell>
            <SelectField
              id="managerEmployeeId"
              label={t("field.managerEmployeeId")}
              value={draft.managerEmployeeId}
              onChange={(v) => patch({ managerEmployeeId: v })}
              options={[{ value: "", label: "—" }, ...managerOptions]}
              layout="half"
            />
            <SelectField
              id="dottedManagerEmployeeId"
              label={t("field.dottedManagerEmployeeId")}
              value={draft.dottedManagerEmployeeId}
              onChange={(v) => patch({ dottedManagerEmployeeId: v })}
              options={[{ value: "", label: "—" }, ...dottedManagerOptions]}
              layout="half"
            />
            <FormFieldShell id="timekeeperId" label={t("field.timekeeperId")} layout="half">
              <Input
                id="timekeeperId"
                value={draft.timekeeperId}
                onChange={(e) => patch({ timekeeperId: e.target.value })}
              />
            </FormFieldShell>
            <SelectField
              id="shiftPolicy"
              label={t("field.shiftPolicy")}
              required
              value={draft.shiftPolicy}
              onChange={(v) => patch({ shiftPolicy: v })}
              options={[
                { value: "", label: "—" },
                { value: "adminOffice", label: enumLabel(t, "shiftPolicy", "adminOffice") },
                { value: "productionDay", label: enumLabel(t, "shiftPolicy", "productionDay") },
              ]}
              layout="half"
            />
            <FormFieldShell id="annualLeaveQuota" label={t("field.annualLeaveQuota")} required layout="half">
              <Input
                id="annualLeaveQuota"
                type="number"
                min={0}
                value={draft.annualLeaveQuota || ""}
                onChange={(e) => patch({ annualLeaveQuota: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="carryOverLeave" label={t("field.carryOverLeave")} layout="half">
              <Input
                id="carryOverLeave"
                type="number"
                min={0}
                value={draft.carryOverLeave || ""}
                onChange={(e) => patch({ carryOverLeave: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            {draft.status === "resigned" ? (
              <>
                <FormFieldShell id="lastWorkingDate" label={t("field.lastWorkingDate")} layout="half">
                  <Input
                    id="lastWorkingDate"
                    type="date"
                    value={draft.lastWorkingDate}
                    onChange={(e) => patch({ lastWorkingDate: e.target.value })}
                  />
                </FormFieldShell>
                <FormFieldShell id="terminationReason" label={t("field.terminationReason")} layout="half">
                  <Input
                    id="terminationReason"
                    value={draft.terminationReason}
                    onChange={(e) => patch({ terminationReason: e.target.value })}
                  />
                </FormFieldShell>
              </>
            ) : null}
          </DialogFieldGrid>
        ) : null}

        {step === "payroll" ? (
          <DialogFieldGrid>
            <SelectField
              id="salaryType"
              label={t("field.salaryType")}
              required
              value={draft.salaryType}
              onChange={(v) => patch({ salaryType: v as EmployeeCreateDraft["salaryType"] })}
              options={[
                { value: "monthly", label: enumLabel(t, "salaryType", "monthly") },
                { value: "pieceRate", label: enumLabel(t, "salaryType", "pieceRate") },
              ]}
              layout="half"
            />
            <SelectField
              id="socialInsuranceMode"
              label={t("field.socialInsuranceMode")}
              value={draft.socialInsuranceMode}
              onChange={(v) => patch({ socialInsuranceMode: v as EmployeeCreateDraft["socialInsuranceMode"] })}
              options={[
                { value: "full", label: enumLabel(t, "socialInsuranceMode", "full") },
                { value: "partial", label: enumLabel(t, "socialInsuranceMode", "partial") },
              ]}
              layout="half"
            />
            <FormFieldShell id="baseSalaryGross" label={t("field.baseSalaryGross")} required layout="half">
              <Input
                id="baseSalaryGross"
                type="number"
                min={0}
                value={draft.baseSalaryGross || ""}
                onChange={(e) => patch({ baseSalaryGross: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="socialInsuranceSalary" label={t("field.socialInsuranceSalary")} layout="half">
              <Input
                id="socialInsuranceSalary"
                type="number"
                min={0}
                value={draft.socialInsuranceSalary || ""}
                onChange={(e) => patch({ socialInsuranceSalary: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="allowanceLunch" label={t("field.allowanceLunch")} layout="half">
              <Input
                id="allowanceLunch"
                type="number"
                min={0}
                value={draft.allowanceLunch || ""}
                onChange={(e) => patch({ allowanceLunch: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="allowanceTransport" label={t("field.allowanceTransport")} layout="half">
              <Input
                id="allowanceTransport"
                type="number"
                min={0}
                value={draft.allowanceTransport || ""}
                onChange={(e) => patch({ allowanceTransport: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="allowancePhone" label={t("field.allowancePhone")} layout="half">
              <Input
                id="allowancePhone"
                type="number"
                min={0}
                value={draft.allowancePhone || ""}
                onChange={(e) => patch({ allowancePhone: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="allowanceOther" label={t("field.allowanceOther")} layout="half">
              <Input
                id="allowanceOther"
                type="number"
                min={0}
                value={draft.allowanceOther || ""}
                onChange={(e) => patch({ allowanceOther: Number(e.target.value) || 0 })}
              />
            </FormFieldShell>
            <FormFieldShell id="bankName" label={t("field.bankName")} required layout="half">
              <Input id="bankName" value={draft.bankName} onChange={(e) => patch({ bankName: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="bankBranch" label={t("field.bankBranch")} layout="half">
              <Input id="bankBranch" value={draft.bankBranch} onChange={(e) => patch({ bankBranch: e.target.value })} />
            </FormFieldShell>
            <FormFieldShell id="bankAccountNo" label={t("field.bankAccountNo")} required layout="full">
              <Input
                id="bankAccountNo"
                value={draft.bankAccountNo}
                onChange={(e) => patch({ bankAccountNo: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="personalTaxCode" label={t("field.personalTaxCode")} layout="half">
              <Input
                id="personalTaxCode"
                value={draft.personalTaxCode}
                onChange={(e) => patch({ personalTaxCode: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="socialInsuranceNumber" label={t("field.socialInsuranceNumber")} layout="half">
              <Input
                id="socialInsuranceNumber"
                value={draft.socialInsuranceNumber}
                onChange={(e) => patch({ socialInsuranceNumber: e.target.value })}
              />
            </FormFieldShell>
            <FormFieldShell id="hospitalRegCode" label={t("field.hospitalRegCode")} layout="half">
              <Input
                id="hospitalRegCode"
                value={draft.hospitalRegCode}
                onChange={(e) => patch({ hospitalRegCode: e.target.value })}
              />
            </FormFieldShell>
          </DialogFieldGrid>
        ) : null}

        {step === "documents" ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t("hr.wizard.documentsHint")}</p>
            <DialogFieldGrid>
              <FormFieldShell id="cccdFront" label={t("hr.wizard.docFront")} layout="half">
                <Input
                  id="cccdFront"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => addFileInput("national_id_scan", t("hr.wizard.docFront"), e.target.files?.[0])}
                />
              </FormFieldShell>
              <FormFieldShell id="cccdBack" label={t("hr.wizard.docBack")} layout="half">
                <Input
                  id="cccdBack"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => addFileInput("national_id_scan", t("hr.wizard.docBack"), e.target.files?.[0])}
                />
              </FormFieldShell>
              <FormFieldShell id="laborContract" label={t("hr.wizard.docContract")} layout="full">
                <Input
                  id="laborContract"
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => addFileInput("labor_contract", t("hr.wizard.docContract"), e.target.files?.[0])}
                />
              </FormFieldShell>
            </DialogFieldGrid>
            {pendingDocs.length ? (
              <ul className="text-sm text-muted-foreground">
                {pendingDocs.map((doc, i) => (
                  <li key={`${doc.fileName}-${i}`}>
                    {doc.title}: {doc.fileName}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-between gap-2 border-t border-border/60 pt-3">
        <Button type="button" variant="outline" onClick={() => navigate("/hr")}>
          {t("common.cancel")}
        </Button>
        <div className="flex flex-wrap gap-2">
          {stepIndex > 0 ? (
            <Button type="button" variant="outline" onClick={back} disabled={saving}>
              {t("hr.wizard.back")}
            </Button>
          ) : null}
          {step !== "documents" ? (
            <Button type="button" onClick={next} disabled={saving}>
              {t("hr.wizard.next")}
            </Button>
          ) : (
            <Button type="button" onClick={submit} disabled={saving}>
              {saving ? t("hr.saving") : isEdit ? t("hr.wizard.saveChanges") : t("hr.wizard.submit")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}