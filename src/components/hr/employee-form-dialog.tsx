"use client";

import { useMemo, useRef, useState } from "react";
import { Loader2, NotebookPen, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AppDialog,
  DialogFieldGrid,
  DialogFormBody,
  DialogFormSection,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { FormFieldShell, FormSelectField } from "@/components/shared/form-field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import {
  draftToCreateBody,
  draftToPersistBody,
  emptyEmployeeDraft,
  employeeToDraft,
  type EmployeeCreateDraft,
  type PendingEmployeeDocument,
} from "@/lib/hr/employee-profile";
import {
  uploadAndCreateEmployeeDocument,
  uploadAndSetEmployeeAvatar,
  validateUploadFile,
} from "@/lib/files/upload";
import type { ContractType, Employee, EmployeeDocumentType } from "@/types/employees";
import type { JobGrade, JobTitle, Position, Shift } from "@/types/org";
import { OrgUnitCascadeSelect, isOrgUnitLeaf } from "@/components/org/org-unit-cascade-select";
import { getUnitPath } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";
import { apiPatch, apiPost } from "@/services/api";

const SECTIONS = [
  "identity",
  "contact",
  "placement",
  "labor",
  "payroll",
  "diplomas",
  "contracts",
  "documents",
] as const;

type PendingUploadDoc = PendingEmployeeDocument & { contractTypeId?: string | null; file?: File };
type DiplomaFormRow = { rowId: string; title: string; fileName: string; file?: File };
type ContractFormRow = { rowId: string; contractTypeId: string; fileName: string; file?: File };

function createFormRowId() {
  return `row-${Math.random().toString(36).slice(2, 11)}`;
}

function emptyDiplomaRow(): DiplomaFormRow {
  return { rowId: createFormRowId(), title: "", fileName: "" };
}

function emptyContractRow(): ContractFormRow {
  return { rowId: createFormRowId(), contractTypeId: "", fileName: "" };
}

const rowFieldSpanClass = "sm:col-span-5";
const rowActionsSpanClass = "flex justify-end gap-1 sm:col-span-2 sm:items-end sm:pb-0.5";

export function EmployeeFormDialog({
  open,
  onOpenChange,
  mode = "create",
  editingEmployee,
  catalogsLoading = false,
  orgUnits,
  positions,
  jobGrades,
  jobTitles,
  shifts,
  contractTypes,
  employees,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "create" | "edit";
  editingEmployee?: Employee | null;
  catalogsLoading?: boolean;
  orgUnits: OrgUnit[];
  positions: Position[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  shifts: Shift[];
  contractTypes: ContractType[];
  employees: Employee[];
  onSaved?: (employee: Employee) => void;
}) {
  const { t } = useI18n();
  const isEdit = mode === "edit";
  const editReady = !isEdit || editingEmployee != null;
  const editingId = editingEmployee?.id ?? "";

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      className="sm:w-[min(52rem,calc(100%-2rem))] sm:min-h-[20rem]"
    >
      {open && catalogsLoading ? (
        <DialogFormShell
          title={isEdit ? t("hr.wizard.editTitle") : t("hr.wizard.title")}
          footer={
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
          }
        >
          <DialogFormBody className="flex min-h-[12rem] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
            <span className="sr-only">{t("common.loading")}</span>
          </DialogFormBody>
        </DialogFormShell>
      ) : null}
      {open && !catalogsLoading && editReady ? (
        <EmployeeFormDialogInner
          key={`${mode}:${editingId || "new"}`}
          isEdit={isEdit}
          editingEmployee={editingEmployee ?? null}
          editingId={editingId}
          orgUnits={orgUnits}
          positions={positions}
          jobGrades={jobGrades}
          jobTitles={jobTitles}
          shifts={shifts}
          contractTypes={contractTypes}
          employees={employees}
          onOpenChange={onOpenChange}
          onSaved={onSaved}
        />
      ) : null}
      {open && !catalogsLoading && isEdit && !editReady ? (
        <DialogFormShell
          title={t("hr.wizard.editTitle")}
          footer={
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
          }
        >
          <DialogFormBody className="flex min-h-[12rem] items-center justify-center text-sm text-muted-foreground">
            {t("common.loading")}
          </DialogFormBody>
        </DialogFormShell>
      ) : null}
    </AppDialog>
  );
}

function EmployeeFormDialogInner({
  isEdit,
  editingEmployee,
  editingId,
  orgUnits,
  positions,
  jobGrades,
  jobTitles,
  shifts,
  contractTypes,
  employees,
  onOpenChange,
  onSaved,
}: {
  isEdit: boolean;
  editingEmployee: Employee | null;
  editingId: string;
  orgUnits: OrgUnit[];
  positions: Position[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  shifts: Shift[];
  contractTypes: ContractType[];
  employees: Employee[];
  onOpenChange: (open: boolean) => void;
  onSaved?: (employee: Employee) => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<EmployeeCreateDraft>(() => {
    if (isEdit && editingEmployee) return employeeToDraft(editingEmployee as unknown as Parameters<typeof employeeToDraft>[0]);
    return emptyEmployeeDraft();
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [pendingDocs, setPendingDocs] = useState<PendingUploadDoc[]>([]);
  const [diplomaRows, setDiplomaRows] = useState<DiplomaFormRow[]>(() => [emptyDiplomaRow()]);
  const [contractRows, setContractRows] = useState<ContractFormRow[]>(() => [emptyContractRow()]);
  const [saving, setSaving] = useState(false);
  const [invalidFieldId, setInvalidFieldId] = useState<string | null>(null);

  const pendingAttachments = useMemo(
    () =>
      pendingDocs.filter(
        (doc) => doc.documentType !== "diploma" && doc.documentType !== "labor_contract",
      ),
    [pendingDocs],
  );

  const contractTypeOptions = useMemo(
    () => {
      const codeOrder = ["probation", "under_12", "fixed_12_to_36", "indefinite"] as const;
      const sortIndex = (code: string) => {
        const i = codeOrder.indexOf(code as (typeof codeOrder)[number]);
        return i === -1 ? codeOrder.length : i;
      };
      return contractTypes
        .filter((ct) => ct.active !== false)
        .slice()
        .sort((a, b) => sortIndex(a.code) - sortIndex(b.code))
        .map((ct) => ({ value: ct.id, label: ct.name }));
    },
    [contractTypes],
  );

  const gradeOptions = useMemo(
    () =>
      jobGrades
        .filter((g) => g.active !== false)
        .slice()
        .sort((a, b) => a.rankOrder - b.rankOrder)
        .map((g) => ({
          value: g.id,
          label: g.name,
        })),
    [jobGrades],
  );

  const jobTitleOptions = useMemo(() => {
    if (!draft.jobGradeId) return [{ value: "", label: "—" }];
    return [
      { value: "", label: "—" },
      ...jobTitles
        .filter((title) => title.active !== false && title.jobGradeId === draft.jobGradeId)
        .map((title) => ({ value: title.id, label: title.name })),
    ];
  }, [draft.jobGradeId, jobTitles]);

  const positionOptions = useMemo(
    () =>
      positions
        .filter((p) => p.active !== false)
        .filter((p) => !draft.orgUnitId || p.orgUnitId === draft.orgUnitId)
        .filter((p) => !draft.jobGradeId || p.jobGradeId === draft.jobGradeId)
        .map((p) => ({ value: p.id, label: p.name })),
    [draft.jobGradeId, draft.orgUnitId, positions],
  );

  const shiftOptions = useMemo(
    () =>
      shifts
        .filter((s) => s.active !== false || s.id === draft.shiftId)
        .map((s) => ({
          value: s.id,
          label: `${s.name} (${s.startTime}–${s.endTime})`,
        })),
    [draft.shiftId, shifts],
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

  const placementPath = useMemo(
    () => (draft.orgUnitId ? getUnitPath(orgUnits, draft.orgUnitId) : []),
    [draft.orgUnitId, orgUnits],
  );

  function patch(values: Partial<EmployeeCreateDraft>) {
    setDraft((prev) => ({ ...prev, ...values }));
    if (invalidFieldId && invalidFieldId in values) {
      setInvalidFieldId(null);
    }
  }

  function fieldInvalid(fieldId: string) {
    return invalidFieldId === fieldId;
  }

  /** First missing required field id in form order, or null when the section is valid. */
  function firstInvalidFieldId(section: (typeof SECTIONS)[number]): string | null {
    if (section === "identity") {
      if (!draft.name.trim()) return "name";
      if (!draft.birthDate) return "birthDate";
    }
    if (section === "contact") {
      if (!draft.nationalId.trim()) return "nationalId";
      if (!draft.phone.trim()) return "phone";
    }
    if (section === "placement") {
      if (!draft.orgUnitId || !isOrgUnitLeaf(orgUnits, draft.orgUnitId)) return "orgUnitId";
      if (!draft.jobGradeId) return "jobGradeId";
      if (!draft.jobTitleId) return "jobTitleId";
      if (!draft.positionId) return "positionId";
      if (!draft.workLocation.trim()) return "workLocation";
    }
    if (section === "labor") {
      if (!draft.hireDate) return "hireDate";
      if (!draft.shiftId.trim()) return "shiftId";
    }
    if (section === "payroll") {
      if (draft.baseSalaryGross <= 0) return "baseSalaryGross";
      if (!draft.bankName.trim()) return "bankName";
      if (!draft.bankAccountNo.trim()) return "bankAccountNo";
    }
    return null;
  }

  function focusField(fieldId: string) {
    const el = document.getElementById(fieldId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    window.setTimeout(() => {
      el.focus({ preventScroll: true });
    }, 280);
  }

  function validateSection(section: (typeof SECTIONS)[number]): string | null {
    const fieldId = firstInvalidFieldId(section);
    if (!fieldId) return null;
    if (section === "identity") toast.error(t("hr.wizard.error.identity"));
    else if (section === "contact") toast.error(t("hr.wizard.error.contact"));
    else if (section === "placement") toast.error(t("hr.wizard.error.placement"));
    else if (section === "labor") toast.error(t("hr.wizard.error.labor"));
    else if (section === "payroll") toast.error(t("hr.wizard.error.payroll"));
    return fieldId;
  }

  function validateAll(): string | null {
    for (const section of SECTIONS) {
      if (section === "documents" || section === "diplomas" || section === "contracts") continue;
      const fieldId = validateSection(section);
      if (fieldId) return fieldId;
    }
    return null;
  }

  async function submit() {
    const nextInvalid = validateAll();
    if (nextInvalid) {
      setInvalidFieldId(nextInvalid);
      focusField(nextInvalid);
      return;
    }
    setInvalidFieldId(null);
    setSaving(true);
    const docsForSave = docsToPersist().filter((doc): doc is PendingUploadDoc & { file: File } => Boolean(doc.file));
    try {
      let saved: Employee;
      if (isEdit && editingEmployee) {
        saved = await apiPatch<Employee>(
          `employees/${encodeURIComponent(editingEmployee.id)}`,
          draftToPersistBody(draft),
        );
      } else {
        saved = await apiPost<Employee>("employees", draftToCreateBody(draft));
      }

      const uploadErrors: string[] = [];
      if (avatarFile) {
        try {
          saved = await uploadAndSetEmployeeAvatar(saved.id, avatarFile);
        } catch (err) {
          uploadErrors.push(err instanceof Error ? err.message : "Tải ảnh đại diện thất bại");
        }
      }
      for (const doc of docsForSave) {
        try {
          await uploadAndCreateEmployeeDocument({
            employeeId: saved.id,
            documentType: doc.documentType,
            title: doc.title || null,
            contractTypeId: doc.contractTypeId ?? null,
            file: doc.file,
          });
        } catch (err) {
          uploadErrors.push(
            `${doc.fileName}: ${err instanceof Error ? err.message : "Tải file thất bại"}`,
          );
        }
      }

      notifyApiResourceChanged("employees");
      notifyApiResourceChanged(`employees/${saved.id}/documents`);
      if (uploadErrors.length) {
        toast.error(`Đã lưu hồ sơ, nhưng tải file lỗi: ${uploadErrors[0]}`);
      } else {
        toast.success(
          isEdit
            ? t("hr.wizard.updated", { code: saved.code })
            : t("hr.wizard.created", { code: saved.code }),
        );
      }
      onOpenChange(false);
      onSaved?.(saved);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hr.saveError"));
    } finally {
      setSaving(false);
    }
  }

  function addFileInput(documentType: EmployeeDocumentType, title: string, file?: File | null) {
    if (!file) return;
    const err = validateUploadFile(file, "employee_document");
    if (err) {
      toast.error(err);
      return;
    }
    setPendingDocs((prev) => [...prev, { documentType, title, fileName: file.name, file }]);
  }

  function contractTypeName(id: string) {
    return contractTypes.find((ct) => ct.id === id)?.name ?? "";
  }

  function diplomaRowsToDocs(rows: DiplomaFormRow[]): PendingUploadDoc[] {
    return rows
      .filter((row) => row.file)
      .map((row) => ({
        documentType: "diploma" as const,
        title: row.title.trim() || row.fileName,
        fileName: row.fileName,
        file: row.file,
      }));
  }

  function contractRowsToDocs(rows: ContractFormRow[]): PendingUploadDoc[] {
    return rows
      .filter((row) => row.file)
      .map((row) => {
        const title = row.contractTypeId ? contractTypeName(row.contractTypeId) : "";
        return {
          documentType: "labor_contract" as const,
          title: title || row.fileName,
          contractTypeId: row.contractTypeId || null,
          fileName: row.fileName,
          file: row.file,
        };
      });
  }

  function docsToPersist(): PendingUploadDoc[] {
    return [...pendingDocs, ...diplomaRowsToDocs(diplomaRows), ...contractRowsToDocs(contractRows)];
  }

  function insertDiplomaRowAfter(rowId: string) {
    setDiplomaRows((rows) => {
      const index = rows.findIndex((row) => row.rowId === rowId);
      const next = emptyDiplomaRow();
      if (index === -1) return [...rows, next];
      return [...rows.slice(0, index + 1), next, ...rows.slice(index + 1)];
    });
  }

  function removeDiplomaRow(rowId: string) {
    setDiplomaRows((rows) => {
      const next = rows.filter((row) => row.rowId !== rowId);
      return next.length ? next : [emptyDiplomaRow()];
    });
  }

  function patchDiplomaRow(rowId: string, patch: Partial<Pick<DiplomaFormRow, "title" | "fileName" | "file">>) {
    setDiplomaRows((rows) => rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function insertContractRowAfter(rowId: string) {
    setContractRows((rows) => {
      const index = rows.findIndex((row) => row.rowId === rowId);
      const next = emptyContractRow();
      if (index === -1) return [...rows, next];
      return [...rows.slice(0, index + 1), next, ...rows.slice(index + 1)];
    });
  }

  function removeContractRow(rowId: string) {
    setContractRows((rows) => {
      const next = rows.filter((row) => row.rowId !== rowId);
      return next.length ? next : [emptyContractRow()];
    });
  }

  function patchContractRow(
    rowId: string,
    patch: Partial<Pick<ContractFormRow, "contractTypeId" | "fileName" | "file">>,
  ) {
    setContractRows((rows) => rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  const title = isEdit ? t("hr.wizard.editTitle") : t("hr.wizard.title");
  const description = isEdit
    ? editingEmployee
      ? t("hr.wizard.editingCode", { code: editingEmployee.code })
      : t("hr.wizard.editDescription")
    : t("hr.wizard.dialogDescription");

  return (
    <form
      className="flex min-h-0 flex-1 flex-col max-sm:min-h-0 max-sm:flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <DialogFormShell
        title={title}
        description={description}
        icon={
          isEdit ? (
            <Pencil className="text-amber-600 dark:text-amber-400" aria-hidden />
          ) : (
            <NotebookPen className="text-cham" aria-hidden />
          )
        }
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving} className="min-w-[7.5rem]">
              {saving && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
              {saving ? t("hr.saving") : isEdit ? t("hr.wizard.saveChanges") : t("hr.wizard.submit")}
            </Button>
          </>
        }
      >
        <DialogFormBody className="space-y-5">
          {!isEdit ? <p className="text-xs text-muted-foreground">{t("hr.wizard.codeHint")}</p> : null}

          <EmployeeAvatarField
            name={draft.name}
            preferredName={draft.preferredName}
            dataUrl={draft.avatarDataUrl || editingEmployee?.avatarUrl || ""}
            label={t("field.avatarFileName")}
            onPicked={(file, dataUrl) => {
              const err = validateUploadFile(file, "employee_avatar");
              if (err) {
                toast.error(err);
                return;
              }
              setAvatarFile(file);
              patch({ avatarFileName: file.name, avatarDataUrl: dataUrl });
            }}
          />

          <DialogFormSection title={t("hr.wizard.step.identity")}>
            <DialogFieldGrid>
              <FormFieldShell id="name" label={t("field.name")} required layout="half">
                <Input
                  id="name"
                  value={draft.name}
                  aria-invalid={fieldInvalid("name") || undefined}
                  onChange={(e) => patch({ name: e.target.value })}
                />
              </FormFieldShell>
              <FormFieldShell id="preferredName" label={t("field.preferredName")} layout="half">
                <Input
                  id="preferredName"
                  value={draft.preferredName}
                  onChange={(e) => patch({ preferredName: e.target.value })}
                />
              </FormFieldShell>
              <FormSelectField
                id="gender"
                label={t("field.gender")}
                required
                value={draft.gender}
                onValueChange={(v) => patch({ gender: v as EmployeeCreateDraft["gender"] })}
                options={[
                  { value: "female", label: enumLabel(t, "gender", "female") },
                  { value: "male", label: enumLabel(t, "gender", "male") },
                ]}
                layout="third"
              />
              <FormFieldShell id="birthDate" label={t("field.birthDate")} required layout="third">
                <DatePicker
                  id="birthDate"
                  value={draft.birthDate}
                  aria-invalid={fieldInvalid("birthDate") || undefined}
                  onChange={(birthDate) => patch({ birthDate })}
                />
              </FormFieldShell>
              <FormFieldShell id="birthPlace" label={t("field.birthPlace")} layout="third">
                <Input
                  id="birthPlace"
                  value={draft.birthPlace}
                  onChange={(e) => patch({ birthPlace: e.target.value })}
                />
              </FormFieldShell>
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
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.contact")}>
            <DialogFieldGrid>
              <FormFieldShell id="nationalId" label={t("field.nationalId")} required layout="half">
                <Input
                  id="nationalId"
                  value={draft.nationalId}
                  aria-invalid={fieldInvalid("nationalId") || undefined}
                  onChange={(e) => patch({ nationalId: e.target.value })}
                />
              </FormFieldShell>
              <FormFieldShell id="nationalIdIssuedOn" label={t("field.nationalIdIssuedOn")} layout="half">
                <DatePicker
                  id="nationalIdIssuedOn"
                  value={draft.nationalIdIssuedOn}
                  onChange={(nationalIdIssuedOn) => patch({ nationalIdIssuedOn })}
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
                <Input
                  id="phone"
                  value={draft.phone}
                  aria-invalid={fieldInvalid("phone") || undefined}
                  onChange={(e) => patch({ phone: e.target.value })}
                />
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
              <FormFieldShell id="emergencyContact" label={t("field.emergencyContact")} layout="full">
                <Input
                  id="emergencyContact"
                  value={draft.emergencyContact}
                  onChange={(e) => patch({ emergencyContact: e.target.value })}
                />
              </FormFieldShell>
            </DialogFieldGrid>
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.placement")}>
            <DialogFieldGrid>
              <div className="sm:col-span-12 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm">
                <p className="mb-2 text-xs font-medium text-muted-foreground">{t("hr.wizard.placementReadonly")}</p>
                {placementPath.length > 0 ? (
                  <div className="grid gap-2 sm:grid-cols-3">
                    {placementPath.map((unit) => (
                      <div key={unit.id}>
                        <span className="text-muted-foreground">{enumLabel(t, "org", unit.type)}</span>
                        <p>{unit.name}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">—</p>
                )}
              </div>
              <OrgUnitCascadeSelect
                units={orgUnits}
                value={draft.orgUnitId}
                required
                invalid={fieldInvalid("orgUnitId")}
                onValueChange={(v) => patch({ orgUnitId: v, positionId: "" })}
              />
              <FormSelectField
                id="jobGradeId"
                label={t("field.jobGradeId")}
                required
                value={draft.jobGradeId}
                invalid={fieldInvalid("jobGradeId")}
                onValueChange={(v) =>
                  patch({
                    jobGradeId: v,
                    jobTitleId: "",
                    positionId: "",
                    managementTitle: "",
                  })
                }
                options={gradeOptions.length ? gradeOptions : [{ value: "", label: "—" }]}
                layout="half"
              />
              <FormSelectField
                id="jobTitleId"
                label={t("field.jobTitleId")}
                required
                value={draft.jobTitleId}
                invalid={fieldInvalid("jobTitleId")}
                onValueChange={(v) => {
                  const title = jobTitles.find((item) => item.id === v);
                  const matchedPosition =
                    title && draft.orgUnitId
                      ? positions.find(
                          (p) =>
                            p.active !== false &&
                            p.orgUnitId === draft.orgUnitId &&
                            p.jobGradeId === draft.jobGradeId &&
                            p.name === title.name,
                        )
                      : undefined;
                  patch({
                    jobTitleId: v,
                    managementTitle: title?.name ?? "",
                    positionId: matchedPosition?.id ?? "",
                  });
                }}
                options={jobTitleOptions}
                layout="half"
              />
              <FormSelectField
                id="positionId"
                label={t("org.positions")}
                required
                value={draft.positionId}
                invalid={fieldInvalid("positionId")}
                onValueChange={(v) => patch({ positionId: v })}
                options={positionOptions.length ? positionOptions : [{ value: "", label: "—" }]}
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
                  aria-invalid={fieldInvalid("workLocation") || undefined}
                  onChange={(e) => patch({ workLocation: e.target.value })}
                />
              </FormFieldShell>
            </DialogFieldGrid>
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.labor")}>
            <DialogFieldGrid>
              <FormSelectField
                id="employmentType"
                label={t("field.employmentType")}
                required
                value={draft.employmentType}
                onValueChange={(v) => patch({ employmentType: v as EmployeeCreateDraft["employmentType"] })}
                options={[
                  { value: "fullTime", label: enumLabel(t, "employmentType", "fullTime") },
                  { value: "partTime", label: enumLabel(t, "employmentType", "partTime") },
                ]}
                layout="half"
              />
              <FormSelectField
                id="status"
                label={t("field.status")}
                required
                value={draft.status}
                onValueChange={(v) => patch({ status: v as EmployeeCreateDraft["status"] })}
                options={[
                  { value: "active", label: enumLabel(t, "employment", "active") },
                  { value: "probation", label: enumLabel(t, "employment", "probation") },
                  { value: "resigned", label: enumLabel(t, "employment", "resigned") },
                ]}
                layout="half"
              />
              <FormFieldShell id="hireDate" label={t("field.hireDate")} required layout="third">
                <DatePicker
                  id="hireDate"
                  value={draft.hireDate}
                  aria-invalid={fieldInvalid("hireDate") || undefined}
                  onChange={(hireDate) => patch({ hireDate })}
                />
              </FormFieldShell>
              <FormFieldShell id="probationEndDate" label={t("field.probationEndDate")} layout="third">
                <DatePicker
                  id="probationEndDate"
                  value={draft.probationEndDate}
                  onChange={(probationEndDate) => patch({ probationEndDate })}
                />
              </FormFieldShell>
              <FormFieldShell id="officialDate" label={t("field.officialDate")} layout="third">
                <DatePicker
                  id="officialDate"
                  value={draft.officialDate}
                  onChange={(officialDate) => patch({ officialDate })}
                />
              </FormFieldShell>
              <FormSelectField
                id="managerEmployeeId"
                label={t("field.managerEmployeeId")}
                value={draft.managerEmployeeId}
                onValueChange={(v) => patch({ managerEmployeeId: v })}
                options={[{ value: "", label: "—" }, ...managerOptions]}
                layout="half"
              />
              <FormSelectField
                id="dottedManagerEmployeeId"
                label={t("field.dottedManagerEmployeeId")}
                value={draft.dottedManagerEmployeeId}
                onValueChange={(v) => patch({ dottedManagerEmployeeId: v })}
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
              <FormSelectField
                id="shiftId"
                label={t("field.shiftId")}
                required
                value={draft.shiftId}
                invalid={fieldInvalid("shiftId")}
                onValueChange={(v) => patch({ shiftId: v })}
                options={[{ value: "", label: "—" }, ...shiftOptions]}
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
                    <DatePicker
                      id="lastWorkingDate"
                      value={draft.lastWorkingDate}
                      onChange={(lastWorkingDate) => patch({ lastWorkingDate })}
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
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.payroll")}>
            <DialogFieldGrid>
              <FormSelectField
                id="salaryType"
                label={t("field.salaryType")}
                required
                value={draft.salaryType}
                onValueChange={(v) => patch({ salaryType: v as EmployeeCreateDraft["salaryType"] })}
                options={[
                  { value: "daily", label: enumLabel(t, "salaryType", "daily") },
                  { value: "pieceProduct", label: enumLabel(t, "salaryType", "pieceProduct") },
                  { value: "piecePerformance", label: enumLabel(t, "salaryType", "piecePerformance") },
                  { value: "hybrid", label: enumLabel(t, "salaryType", "hybrid") },
                ]}
                layout="half"
              />
              <FormSelectField
                id="socialInsuranceMode"
                label={t("field.socialInsuranceMode")}
                value={draft.socialInsuranceMode}
                onValueChange={(v) => patch({ socialInsuranceMode: v as EmployeeCreateDraft["socialInsuranceMode"] })}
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
                  aria-invalid={fieldInvalid("baseSalaryGross") || undefined}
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
                <Input
                  id="bankName"
                  value={draft.bankName}
                  aria-invalid={fieldInvalid("bankName") || undefined}
                  onChange={(e) => patch({ bankName: e.target.value })}
                />
              </FormFieldShell>
              <FormFieldShell id="bankBranch" label={t("field.bankBranch")} layout="half">
                <Input
                  id="bankBranch"
                  value={draft.bankBranch}
                  onChange={(e) => patch({ bankBranch: e.target.value })}
                />
              </FormFieldShell>
              <FormFieldShell id="bankAccountNo" label={t("field.bankAccountNo")} required layout="full">
                <Input
                  id="bankAccountNo"
                  value={draft.bankAccountNo}
                  aria-invalid={fieldInvalid("bankAccountNo") || undefined}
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
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.diplomas")}>
            <div className="space-y-4">
              {diplomaRows.map((row) => (
                <DialogFieldGrid key={row.rowId}>
                  <FormFieldShell
                    id={`diplomaName-${row.rowId}`}
                    label={t("hr.wizard.diplomaName")}
                    className={rowFieldSpanClass}
                  >
                    <Input
                      id={`diplomaName-${row.rowId}`}
                      value={row.title}
                      onChange={(e) => patchDiplomaRow(row.rowId, { title: e.target.value })}
                    />
                  </FormFieldShell>
                  <FormFieldShell
                    id={`diplomaFile-${row.rowId}`}
                    label={t("hr.wizard.diplomaFile")}
                    className={rowFieldSpanClass}
                  >
                    <Input
                      id={`diplomaFile-${row.rowId}`}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const err = validateUploadFile(file, "employee_document");
                          if (err) {
                            toast.error(err);
                            e.target.value = "";
                            return;
                          }
                          patchDiplomaRow(row.rowId, { fileName: file.name, file });
                        } else {
                          patchDiplomaRow(row.rowId, { fileName: "", file: undefined });
                        }
                      }}
                    />
                  </FormFieldShell>
                  <div className={rowActionsSpanClass}>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t("hr.wizard.diplomaAdd")}
                      onClick={() => insertDiplomaRowAfter(row.rowId)}
                    >
                      <Plus className="size-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t("common.delete")}
                      onClick={() => removeDiplomaRow(row.rowId)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </DialogFieldGrid>
              ))}
            </div>
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.contracts")}>
            <div className="space-y-4">
              {contractRows.map((row) => (
                <DialogFieldGrid key={row.rowId}>
                  <FormSelectField
                    id={`contractTypeId-${row.rowId}`}
                    label={t("entity.contractType")}
                    value={row.contractTypeId}
                    onValueChange={(value) => patchContractRow(row.rowId, { contractTypeId: value })}
                    options={[{ value: "", label: "—" }, ...contractTypeOptions]}
                    className={rowFieldSpanClass}
                  />
                  <FormFieldShell
                    id={`contractFile-${row.rowId}`}
                    label={t("hr.wizard.contractFile")}
                    className={rowFieldSpanClass}
                  >
                    <Input
                      id={`contractFile-${row.rowId}`}
                      type="file"
                      accept=".pdf,image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const err = validateUploadFile(file, "employee_document");
                          if (err) {
                            toast.error(err);
                            e.target.value = "";
                            return;
                          }
                          patchContractRow(row.rowId, { fileName: file.name, file });
                        } else {
                          patchContractRow(row.rowId, { fileName: "", file: undefined });
                        }
                      }}
                    />
                  </FormFieldShell>
                  <div className={rowActionsSpanClass}>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t("hr.wizard.contractAdd")}
                      onClick={() => insertContractRowAfter(row.rowId)}
                    >
                      <Plus className="size-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t("common.delete")}
                      onClick={() => removeContractRow(row.rowId)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </DialogFieldGrid>
              ))}
            </div>
          </DialogFormSection>

          <DialogFormSection title={t("hr.wizard.step.documents")}>
            <div className="space-y-4">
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
              </DialogFieldGrid>
              {pendingAttachments.length ? (
                <ul className="text-sm text-muted-foreground">
                  {pendingAttachments.map((doc, i) => (
                    <li key={`${doc.fileName}-${i}`}>
                      {doc.title}: {doc.fileName}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </DialogFormSection>
        </DialogFormBody>
      </DialogFormShell>
    </form>
  );
}

function EmployeeAvatarField({
  name,
  preferredName,
  dataUrl,
  label,
  onPicked,
}: {
  name: string;
  preferredName: string;
  dataUrl: string;
  label: string;
  onPicked: (file: File, dataUrl: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewName = name.trim() || preferredName.trim() || "?";
  const colors = avatarStyle(previewName);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <button
        type="button"
        className="rounded-full outline-none ring-offset-background transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={label}
        onClick={() => inputRef.current?.click()}
      >
        <Avatar className="size-20 after:hidden" style={{ width: 80, height: 80 }}>
          {dataUrl ? <AvatarImage src={dataUrl} alt={previewName} /> : null}
          <AvatarFallback
            className="rounded-full text-lg font-semibold"
            style={{ background: colors.bg, color: colors.fg }}
          >
            {getInitials(previewName)}
          </AvatarFallback>
        </Avatar>
      </button>
      <input
        ref={inputRef}
        id="avatarFileName"
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const nextUrl = typeof reader.result === "string" ? reader.result : "";
            onPicked(file, nextUrl);
          };
          reader.readAsDataURL(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}