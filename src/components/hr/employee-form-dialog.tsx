"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Banknote,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarDays,
  File,
  FileText,
  GraduationCap,
  IdCard,
  ImagePlus,
  Landmark,
  Loader2,
  MapPin,
  NotebookPen,
  Paperclip,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppDialog, DialogFieldGrid, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { CreatableCombobox } from "@/components/shared/creatable-combobox";
import { FormFieldShell, FormSelectField, formFieldLabelClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { isCatalogRecordActive } from "@/lib/catalog/record-status";
import { compareContractTypeCodes } from "@/lib/catalog/reference-codes";
import { enumLabel } from "@/lib/i18n";
import { translateApiError } from "@/lib/i18n/api-errors";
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
  createEmployeeDocumentMetadata,
  isMetadataFileUploadMode,
  persistEmployeeAvatarFromDraft,
  uploadAndCreateEmployeeDocument,
  uploadAndSetEmployeeAvatar,
  uploadErrorMessage,
  validateUploadFile,
} from "@/lib/files/upload";
import { mergePrototypeDocuments } from "@/lib/files/prototype-storage";
import type {
  ContractType,
  EducationLevel,
  Employee,
  EmployeeDocument,
  LaborContractType,
} from "@/types/employees";
import type { JobGrade, JobTitle, Shift } from "@/types/org";
import { OrgUnitCascadeSelect, isOrgUnitLeaf } from "@/components/org/org-unit-cascade-select";
import type { OrgUnit } from "@/lib/org/types";
import { apiListAll, apiPatch, apiPost } from "@/services/api";
import { cn } from "@/lib/utils";

const WIZARD_TABS = ["profile", "placement", "employment", "payroll", "attachments"] as const;

type WizardTabId = (typeof WIZARD_TABS)[number];

const WIZARD_TAB_ICON: Record<WizardTabId, ReactNode> = {
  profile: <UserRound strokeWidth={1.75} className="size-3.5 shrink-0" aria-hidden />,
  placement: <Building2 strokeWidth={1.75} className="size-3.5 shrink-0" aria-hidden />,
  employment: <Briefcase strokeWidth={1.75} className="size-3.5 shrink-0" aria-hidden />,
  payroll: <Banknote strokeWidth={1.75} className="size-3.5 shrink-0" aria-hidden />,
  attachments: <Paperclip strokeWidth={1.75} className="size-3.5 shrink-0" aria-hidden />,
};

type ValidationBlock = "identity" | "contact" | "placement" | "labor" | "payroll";

const FORM_DIALOG_CHROME =
  "sm:w-[min(52rem,calc(100%-2rem))] sm:h-[min(88dvh,42rem)] sm:max-h-[88dvh] sm:min-h-[20rem]";

function formTabPanelClass(activeTab: WizardTabId, id: WizardTabId) {
  return cn(
    "col-start-1 row-start-1 mt-0 min-h-0 overflow-y-auto overscroll-contain rounded-lg border border-border bg-card p-3.5 shadow-e1 sm:p-4 data-[hidden]:hidden",
    activeTab !== id && "hidden",
  );
}

type PendingUploadDoc = PendingEmployeeDocument & { contractType?: LaborContractType | null; file?: File };
type DiplomaFormRow = {
  rowId: string;
  title: string;
  fileNames: string[];
  files: File[];
  /** Files already saved on the server (edit mode) — display only. */
  existingFileNames: string[];
};
type ContractFormRow = {
  rowId: string;
  contractType: string;
  fileNames: string[];
  files: File[];
  existingFileNames: string[];
  /** Labor contract row already stored without a file (edit / reload). */
  persistedMetadata?: boolean;
};
type StagedEmployeeDocument = PendingEmployeeDocument & { id: string; file?: File };

const WIZARD_DOC_ACCEPT = "image/*,.pdf";

function filesFromInput(files: FileList | null | undefined): File[] {
  if (!files?.length) return [];
  return Array.from(files);
}

function createFormRowId() {
  return `row-${Math.random().toString(36).slice(2, 11)}`;
}

function emptyDiplomaRow(): DiplomaFormRow {
  return { rowId: createFormRowId(), title: "", fileNames: [], files: [], existingFileNames: [] };
}

function normalizeDiplomaTitle(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase();
}

/** Edit mode: one row per linked education level, merged with already uploaded diploma documents (grouped by title). */
function diplomaRowsFromExisting(employee: Employee | null, documents: EmployeeDocument[]): DiplomaFormRow[] {
  const rows: DiplomaFormRow[] = [];
  const byTitle = new Map<string, DiplomaFormRow>();
  const addRow = (title: string) => {
    const key = normalizeDiplomaTitle(title);
    let row = byTitle.get(key);
    if (!row) {
      row = { ...emptyDiplomaRow(), title: title.trim() };
      byTitle.set(key, row);
      rows.push(row);
    }
    return row;
  };
  for (const level of employee?.educationLevels ?? []) {
    if (level.name.trim()) addRow(level.name);
  }
  for (const doc of documents) {
    if (doc.documentType !== "diploma") continue;
    const title = (doc.title ?? "").trim() || doc.fileName;
    addRow(title).existingFileNames.push(doc.fileName);
  }
  return rows.length ? rows : [emptyDiplomaRow()];
}

function emptyContractRow(): ContractFormRow {
  return { rowId: createFormRowId(), contractType: "", fileNames: [], files: [], existingFileNames: [] };
}

function isMetadataLaborContractDoc(doc: EmployeeDocument): boolean {
  return doc.byteSize == null && doc.downloadUrl == null;
}

function compareLaborContractDocs(a: EmployeeDocument, b: EmployeeDocument): number {
  const at = Date.parse(a.uploadedAt ?? "");
  const bt = Date.parse(b.uploadedAt ?? "");
  const aMs = Number.isFinite(at) ? at : 0;
  const bMs = Number.isFinite(bt) ? bt : 0;
  if (aMs !== bMs) return aMs - bMs;
  return a.id.localeCompare(b.id);
}

/** Edit mode: rows in creation order (each metadata-only doc = one row; files attach to the preceding same-type row). */
function contractRowsFromExisting(documents: EmployeeDocument[]): ContractFormRow[] {
  const rows: ContractFormRow[] = [];
  const laborDocs = documents
    .filter((doc) => doc.documentType === "labor_contract")
    .slice()
    .sort(compareLaborContractDocs);
  for (const doc of laborDocs) {
    const code = doc.contractType ?? "";
    if (isMetadataLaborContractDoc(doc)) {
      rows.push({ ...emptyContractRow(), contractType: code, persistedMetadata: true });
      continue;
    }
    const last = rows[rows.length - 1];
    if (last && last.contractType === code) {
      last.existingFileNames.push(doc.fileName);
    } else {
      rows.push({ ...emptyContractRow(), contractType: code, existingFileNames: [doc.fileName] });
    }
  }
  return rows.length ? rows : [emptyContractRow()];
}

function stagedDocsFromExisting(
  documents: EmployeeDocument[],
  docFrontTitle: string,
  docBackTitle: string,
): StagedEmployeeDocument[] {
  const staged: StagedEmployeeDocument[] = [];
  for (const doc of documents) {
    if (doc.documentType === "national_id_scan") {
      const title = (doc.title ?? "").trim();
      if (title === docFrontTitle || title === docBackTitle) {
        staged.push({
          id: doc.id,
          documentType: "national_id_scan",
          title,
          fileName: doc.fileName,
        });
      }
      continue;
    }
    if (doc.documentType === "other") {
      staged.push({
        id: doc.id,
        documentType: "other",
        title: (doc.title ?? "").trim() || doc.fileName,
        fileName: doc.fileName,
      });
    }
  }
  return staged;
}

function hydrateWizardDocumentState(
  editingEmployee: Employee | null,
  editingId: string,
  documents: EmployeeDocument[],
  docFrontTitle: string,
  docBackTitle: string,
  flags: {
    diplomaRowsTouched: boolean;
    contractRowsTouched: boolean;
    pendingDocsTouched: boolean;
  },
  setters: {
    setDiplomaRows: (rows: DiplomaFormRow[]) => void;
    setContractRows: (rows: ContractFormRow[]) => void;
    setPendingDocs: (docs: StagedEmployeeDocument[]) => void;
  },
) {
  const merged = mergePrototypeDocuments(editingId, documents);
  if (!flags.diplomaRowsTouched) {
    setters.setDiplomaRows(diplomaRowsFromExisting(editingEmployee, merged));
  }
  if (!flags.contractRowsTouched) {
    setters.setContractRows(contractRowsFromExisting(merged));
  }
  if (!flags.pendingDocsTouched) {
    setters.setPendingDocs(stagedDocsFromExisting(merged, docFrontTitle, docBackTitle));
  }
}

export function EmployeeFormDialog({
  open,
  onOpenChange,
  mode = "create",
  editingEmployee,
  catalogsLoading = false,
  orgUnits,
  jobGrades,
  jobTitles,
  shifts,
  contractTypes,
  educationLevels,
  employees,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "create" | "edit";
  editingEmployee?: Employee | null;
  catalogsLoading?: boolean;
  orgUnits: OrgUnit[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  shifts: Shift[];
  contractTypes: ContractType[];
  educationLevels: EducationLevel[];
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
      className={FORM_DIALOG_CHROME}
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
          jobGrades={jobGrades}
          jobTitles={jobTitles}
          shifts={shifts}
          contractTypes={contractTypes}
          educationLevels={educationLevels}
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
  jobGrades,
  jobTitles,
  shifts,
  contractTypes,
  educationLevels,
  employees,
  onOpenChange,
  onSaved,
}: {
  isEdit: boolean;
  editingEmployee: Employee | null;
  editingId: string;
  orgUnits: OrgUnit[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  shifts: Shift[];
  contractTypes: ContractType[];
  educationLevels: EducationLevel[];
  employees: Employee[];
  onOpenChange: (open: boolean) => void;
  onSaved?: (employee: Employee) => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<EmployeeCreateDraft>(() => {
    if (isEdit && editingEmployee) {
      return employeeToDraft(editingEmployee as Parameters<typeof employeeToDraft>[0]);
    }
    return emptyEmployeeDraft();
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [pendingDocs, setPendingDocs] = useState<StagedEmployeeDocument[]>(() => {
    if (!isEdit || !editingEmployee) return [];
    const front = t("hr.wizard.docFront");
    const back = t("hr.wizard.docBack");
    return stagedDocsFromExisting(mergePrototypeDocuments(editingEmployee.id, []), front, back);
  });
  const [diplomaRows, setDiplomaRows] = useState<DiplomaFormRow[]>(() => {
    if (!isEdit || !editingEmployee) return [emptyDiplomaRow()];
    const proto = mergePrototypeDocuments(editingEmployee.id, []);
    return diplomaRowsFromExisting(editingEmployee, proto);
  });
  const diplomaRowsTouchedRef = useRef(false);
  const contractRowsTouchedRef = useRef(false);
  const pendingDocsTouchedRef = useRef(false);
  const [contractRows, setContractRows] = useState<ContractFormRow[]>(() => {
    if (!isEdit || !editingEmployee) return [emptyContractRow()];
    return contractRowsFromExisting(mergePrototypeDocuments(editingEmployee.id, []));
  });
  const [saving, setSaving] = useState(false);
  const [invalidFieldId, setInvalidFieldId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WizardTabId>("profile");
  const focusAfterTabRef = useRef<string | null>(null);
  const activeTabIndex = WIZARD_TABS.indexOf(activeTab);

  useEffect(() => {
    const fieldId = focusAfterTabRef.current;
    if (!fieldId) return;
    focusAfterTabRef.current = null;
    const timer = window.setTimeout(() => focusField(fieldId), 120);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  const docFrontTitle = t("hr.wizard.docFront");
  const docBackTitle = t("hr.wizard.docBack");
  const noneOption = useMemo(() => ({ value: "", label: t("common.none") }), [t]);

  const idFrontFileName = useMemo(
    () => pendingDocs.find((doc) => doc.title === docFrontTitle)?.fileName ?? "",
    [pendingDocs, docFrontTitle],
  );
  const idBackFileName = useMemo(
    () => pendingDocs.find((doc) => doc.title === docBackTitle)?.fileName ?? "",
    [pendingDocs, docBackTitle],
  );
  const otherPendingDocs = useMemo(
    () => pendingDocs.filter((doc) => doc.documentType === "other"),
    [pendingDocs],
  );

  const contractTypeOptions = useMemo(
    () =>
      contractTypes
        .filter((ct) => isCatalogRecordActive(ct.status))
        .slice()
        .sort((a, b) => compareContractTypeCodes(a.code, b.code))
        .map((ct) => ({ value: ct.code, label: ct.name })),
    [contractTypes],
  );

  const diplomaNameOptions = useMemo(
    () =>
      educationLevels
        .filter((level) => isCatalogRecordActive(level.status))
        .slice()
        .sort((a, b) => b.rankOrder - a.rankOrder)
        .map((level) => level.name),
    [educationLevels],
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
    if (!draft.jobGradeId) return [noneOption];
    return [
      noneOption,
      ...jobTitles
        .filter((title) => title.active !== false && title.jobGradeId === draft.jobGradeId)
        .map((title) => ({ value: title.id, label: title.name })),
    ];
  }, [draft.jobGradeId, jobTitles, noneOption]);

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

  useEffect(() => {
    if (!isEdit || !editingId) return;
    hydrateWizardDocumentState(
      editingEmployee,
      editingId,
      [],
      docFrontTitle,
      docBackTitle,
      {
        diplomaRowsTouched: diplomaRowsTouchedRef.current,
        contractRowsTouched: contractRowsTouchedRef.current,
        pendingDocsTouched: pendingDocsTouchedRef.current,
      },
      { setDiplomaRows, setContractRows, setPendingDocs },
    );
    let cancelled = false;
    apiListAll<EmployeeDocument>(`employees/${encodeURIComponent(editingId)}/documents`)
      .then((documents) => {
        if (cancelled) return;
        hydrateWizardDocumentState(
          editingEmployee,
          editingId,
          documents,
          docFrontTitle,
          docBackTitle,
          {
            diplomaRowsTouched: diplomaRowsTouchedRef.current,
            contractRowsTouched: contractRowsTouchedRef.current,
            pendingDocsTouched: pendingDocsTouchedRef.current,
          },
          { setDiplomaRows, setContractRows, setPendingDocs },
        );
      })
      .catch(() => {
        /* keep prototype + education-level rows */
      });
    return () => {
      cancelled = true;
    };
  }, [isEdit, editingId, editingEmployee, docFrontTitle, docBackTitle]);

  /** educationLevelIds = catalog levels whose name matches a diploma row title. */
  function educationLevelIdsFromDiplomaRows(): string[] {
    const catalog = [...educationLevels, ...(editingEmployee?.educationLevels ?? [])];
    const ids = new Set<string>();
    for (const row of diplomaRows) {
      const key = normalizeDiplomaTitle(row.title);
      if (!key) continue;
      // Exact catalog name, or a custom title that starts with a catalog name (e.g. "Cao đẳng may công nghiệp" -> "Cao đẳng").
      let level = catalog.find((item) => normalizeDiplomaTitle(item.name) === key);
      if (!level) {
        for (const item of catalog) {
          const name = normalizeDiplomaTitle(item.name);
          if (!name || !key.startsWith(name)) continue;
          const next = key.charAt(name.length);
          if (/[\p{L}\p{N}]/u.test(next)) continue;
          if (!level || name.length > normalizeDiplomaTitle(level.name).length) level = item;
        }
      }
      if (level) ids.add(level.id);
    }
    const ordered: string[] = [];
    for (const item of catalog.slice().sort((a, b) => a.rankOrder - b.rankOrder)) {
      if (ids.has(item.id) && !ordered.includes(item.id)) ordered.push(item.id);
    }
    return ordered;
  }

  function patch(values: Partial<EmployeeCreateDraft>) {
    setDraft((prev) => ({ ...prev, ...values }));
    if (invalidFieldId && invalidFieldId in values) {
      setInvalidFieldId(null);
    }
  }

  function fieldInvalid(fieldId: string) {
    return invalidFieldId === fieldId;
  }

  /** First missing required field id in form order, or null when the block is valid. */
  function firstInvalidInBlock(block: ValidationBlock): string | null {
    if (block === "identity") {
      if (!draft.name.trim()) return "name";
      if (!draft.birthDate) return "birthDate";
    }
    if (block === "contact") {
      if (!draft.nationalId.trim()) return "nationalId";
      if (!draft.phone.trim()) return "phone";
    }
    if (block === "placement") {
      if (!draft.orgUnitId || !isOrgUnitLeaf(orgUnits, draft.orgUnitId)) return "orgUnitId";
      if (!draft.jobGradeId) return "jobGradeId";
      if (!draft.jobTitleId) return "jobTitleId";
      if (!draft.workLocation.trim()) return "workLocation";
    }
    if (block === "labor") {
      if (!draft.hireDate) return "hireDate";
      if (!draft.shiftId.trim()) return "shiftId";
    }
    if (block === "payroll") {
      if (draft.baseSalaryGross <= 0) return "baseSalaryGross";
      if (!draft.bankName.trim()) return "bankName";
      if (!draft.bankAccountNo.trim()) return "bankAccountNo";
    }
    return null;
  }

  function focusField(fieldId: string) {
    const el =
      document.getElementById(fieldId) ??
      document.querySelector<HTMLElement>(`[id="${fieldId}"] button,[id="${fieldId}"] input,[id="${fieldId}"] select`);
    if (!el) return;
    const focusTarget =
      el instanceof HTMLInputElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLButtonElement
        ? el
        : el.querySelector<HTMLElement>("input,select,textarea,button,[tabindex]:not([tabindex='-1'])");
    const node = focusTarget ?? el;
    node.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    window.setTimeout(() => {
      node.focus({ preventScroll: true });
    }, 200);
  }

  /** Jumps to the first missing required field in wizard order; returns true when redirecting. */
  function redirectToFirstInvalid(): boolean {
    const hit = firstInvalidInWizard();
    if (!hit) return false;
    validateTab(hit.section);
    setInvalidFieldId(hit.fieldId);
    if (hit.section === activeTab) {
      window.setTimeout(() => focusField(hit.fieldId), 0);
    } else {
      focusAfterTabRef.current = hit.fieldId;
      setActiveTab(hit.section);
    }
    return true;
  }

  function firstInvalidInTab(tab: WizardTabId): string | null {
    if (tab === "profile") {
      return firstInvalidInBlock("identity") ?? firstInvalidInBlock("contact");
    }
    if (tab === "placement") return firstInvalidInBlock("placement");
    if (tab === "employment") return firstInvalidInBlock("labor");
    if (tab === "payroll") return firstInvalidInBlock("payroll");
    return null;
  }

  function validateTab(tab: WizardTabId): string | null {
    const fieldId = firstInvalidInTab(tab);
    if (!fieldId) return null;
    if (tab === "profile") {
      toast.error(
        firstInvalidInBlock("identity")
          ? t("hr.wizard.error.identity")
          : t("hr.wizard.error.contact"),
      );
    } else if (tab === "placement") toast.error(t("hr.wizard.error.placement"));
    else if (tab === "employment") toast.error(t("hr.wizard.error.labor"));
    else if (tab === "payroll") toast.error(t("hr.wizard.error.payroll"));
    return fieldId;
  }

  function firstInvalidInWizard(): { section: WizardTabId; fieldId: string } | null {
    for (const tab of WIZARD_TABS) {
      if (tab === "attachments") continue;
      const fieldId = firstInvalidInTab(tab);
      if (fieldId) return { section: tab, fieldId };
    }
    return null;
  }

  function goBack() {
    if (activeTabIndex <= 0) return;
    setActiveTab(WIZARD_TABS[activeTabIndex - 1]);
  }

  function goNext() {
    setInvalidFieldId(null);
    if (activeTabIndex < WIZARD_TABS.length - 1) {
      setActiveTab(WIZARD_TABS[activeTabIndex + 1]);
    }
  }

  function selectTab(next: WizardTabId) {
    if (next === activeTab) return;
    setInvalidFieldId(null);
    setActiveTab(next);
  }

  async function submit() {
    if (redirectToFirstInvalid()) return;
    setInvalidFieldId(null);
    setSaving(true);
    const docsForSave = docsToPersist().filter((doc): doc is PendingUploadDoc & { file: File } =>
      Boolean(doc.file),
    );
    const contractMetadataRows = contractRows.filter((row) => {
      const code = row.contractType.trim();
      if (!code || row.persistedMetadata || row.files.length > 0 || row.existingFileNames.length > 0) {
        return false;
      }
      return true;
    });
    try {
      let saved: Employee;
      if (isEdit && editingEmployee) {
        saved = await apiPatch<Employee>(
          `employees/${encodeURIComponent(editingEmployee.id)}`,
          { ...draftToPersistBody(draft), educationLevelIds: educationLevelIdsFromDiplomaRows() },
        );
      } else {
        saved = await apiPost<Employee>("employees", {
          ...draftToCreateBody(draft),
          educationLevelIds: educationLevelIdsFromDiplomaRows(),
        });
      }

      const uploadErrors: string[] = [];
      for (const row of contractMetadataRows) {
        const typeTitle = contractTypeName(row.contractType);
        try {
          await createEmployeeDocumentMetadata({
            employeeId: saved.id,
            documentType: "labor_contract",
            title: typeTitle || null,
            contractType: row.contractType as LaborContractType,
          });
        } catch (err) {
          uploadErrors.push(
            `${typeTitle || row.contractType}: ${uploadErrorMessage(err, "L?u lo?i h?p ??ng th?t b?i")}`,
          );
        }
      }
      if (isMetadataFileUploadMode()) {
        if (draft.avatarFileName.trim() || draft.avatarDataUrl.trim()) {
          try {
            saved = await persistEmployeeAvatarFromDraft(
              saved.id,
              draft.avatarFileName,
              draft.avatarDataUrl,
            );
          } catch (err) {
            uploadErrors.push(uploadErrorMessage(err, "L?u ?nh ??i di?n th?t b?i"));
          }
        }
      } else if (avatarFile) {
        try {
          saved = await uploadAndSetEmployeeAvatar(saved.id, avatarFile);
        } catch (err) {
          uploadErrors.push(uploadErrorMessage(err, "T?i ?nh ??i di?n th?t b?i"));
        }
      }
      for (const doc of docsForSave) {
        try {
          await uploadAndCreateEmployeeDocument({
            employeeId: saved.id,
            documentType: doc.documentType,
            title: doc.title || null,
            contractType: doc.contractType ?? null,
            file: doc.file,
          });
        } catch (err) {
          uploadErrors.push(
            `${doc.fileName}: ${uploadErrorMessage(err, "T?i file th?t b?i")}`,
          );
        }
      }

      notifyApiResourceChanged("employees");
      notifyApiResourceChanged(`employees/${saved.id}/documents`);
      if (uploadErrors.length) {
        const savedContracts = contractMetadataRows.length > 0;
        toast.error(
          savedContracts
            ? `?� l?u h? s? v� lo?i h?p ??ng; l?i ph?n c�n l?i: ${uploadErrors[0]}`
            : `?� l?u h? s?, nh?ng t?i file l?i: ${uploadErrors[0]}`,
        );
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
      toast.error(e instanceof Error ? translateApiError(e.message) : t("hr.saveError"));
    } finally {
      setSaving(false);
    }
  }

  function stageIdScan(title: string, file?: File | null) {
    if (!file) return;
    const err = validateUploadFile(file, "employee_document");
    if (err) {
      toast.error(err);
      return;
    }
    pendingDocsTouchedRef.current = true;
    setPendingDocs((prev) => {
      const rest = prev.filter((doc) => doc.title !== title);
      return [
        ...rest,
        {
          id: createFormRowId(),
          documentType: "national_id_scan" as const,
          title,
          fileName: file.name,
          file,
        },
      ];
    });
  }

  function clearIdScan(title: string) {
    pendingDocsTouchedRef.current = true;
    setPendingDocs((prev) => prev.filter((doc) => doc.title !== title));
  }

  function stageOtherFiles(files: FileList | null | undefined) {
    const picked = filesFromInput(files);
    if (!picked.length) return;
    for (const file of picked) {
      const err = validateUploadFile(file, "employee_document");
      if (err) {
        toast.error(err);
        return;
      }
    }
    pendingDocsTouchedRef.current = true;
    setPendingDocs((prev) => [
      ...prev,
      ...picked.map((file) => ({
        id: createFormRowId(),
        documentType: "other" as const,
        title: file.name,
        fileName: file.name,
        file,
      })),
    ]);
  }

  function removeStagedDoc(id: string) {
    pendingDocsTouchedRef.current = true;
    setPendingDocs((prev) => prev.filter((doc) => doc.id !== id));
  }

  function contractTypeName(code: string) {
    return contractTypes.find((ct) => ct.code === code)?.name ?? "";
  }

  function diplomaRowsToDocs(rows: DiplomaFormRow[]): PendingUploadDoc[] {
    return rows.flatMap((row) => {
      const label = row.title.trim();
      return row.files.map((file, index) => ({
        documentType: "diploma" as const,
        title: label || row.fileNames[index] || file.name,
        fileName: row.fileNames[index] || file.name,
        file,
      }));
    });
  }

  function contractRowsToDocs(rows: ContractFormRow[]): PendingUploadDoc[] {
    return rows.flatMap((row) => {
      const typeTitle = row.contractType ? contractTypeName(row.contractType) : "";
      return row.files.map((file, index) => ({
        documentType: "labor_contract" as const,
        title: typeTitle || row.fileNames[index] || file.name,
        fileName: row.fileNames[index] || file.name,
        contractType: (row.contractType || null) as LaborContractType | null,
        file,
      }));
    });
  }

  function docsToPersist(): PendingUploadDoc[] {
    const staged = pendingDocs.map(({ documentType, title, fileName, file }) => ({
      documentType,
      title,
      fileName,
      file,
    }));
    return [...staged, ...diplomaRowsToDocs(diplomaRows), ...contractRowsToDocs(contractRows)];
  }

  function insertDiplomaRowAfter(rowId: string) {
    diplomaRowsTouchedRef.current = true;
    setDiplomaRows((rows) => {
      const index = rows.findIndex((row) => row.rowId === rowId);
      const next = emptyDiplomaRow();
      if (index === -1) return [...rows, next];
      return [...rows.slice(0, index + 1), next, ...rows.slice(index + 1)];
    });
  }

  function removeDiplomaRow(rowId: string) {
    diplomaRowsTouchedRef.current = true;
    setDiplomaRows((rows) => {
      const next = rows.filter((row) => row.rowId !== rowId);
      return next.length ? next : [emptyDiplomaRow()];
    });
  }

  function patchDiplomaRow(
    rowId: string,
    patch: Partial<Pick<DiplomaFormRow, "title" | "fileNames" | "files">>,
  ) {
    diplomaRowsTouchedRef.current = true;
    setDiplomaRows((rows) => rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function appendDiplomaFiles(rowId: string, files: FileList | null | undefined) {
    const picked = filesFromInput(files);
    if (!picked.length) return;
    for (const file of picked) {
      const err = validateUploadFile(file, "employee_document");
      if (err) {
        toast.error(err);
        return;
      }
    }
    const names = picked.map((file) => file.name);
    diplomaRowsTouchedRef.current = true;
    setDiplomaRows((rows) =>
      rows.map((row) =>
        row.rowId === rowId
          ? { ...row, fileNames: [...row.fileNames, ...names], files: [...row.files, ...picked] }
          : row,
      ),
    );
  }

  function removeDiplomaFile(rowId: string, index: number) {
    diplomaRowsTouchedRef.current = true;
    setDiplomaRows((rows) =>
      rows.map((row) =>
        row.rowId === rowId
          ? {
              ...row,
              fileNames: row.fileNames.filter((_, i) => i !== index),
              files: row.files.filter((_, i) => i !== index),
            }
          : row,
      ),
    );
  }

  function insertContractRowAfter(rowId: string) {
    contractRowsTouchedRef.current = true;
    setContractRows((rows) => {
      const index = rows.findIndex((row) => row.rowId === rowId);
      const next = emptyContractRow();
      if (index === -1) return [...rows, next];
      return [...rows.slice(0, index + 1), next, ...rows.slice(index + 1)];
    });
  }

  function removeContractRow(rowId: string) {
    contractRowsTouchedRef.current = true;
    setContractRows((rows) => {
      const next = rows.filter((row) => row.rowId !== rowId);
      return next.length ? next : [emptyContractRow()];
    });
  }

  function patchContractRow(
    rowId: string,
    patch: Partial<Pick<ContractFormRow, "contractType" | "fileNames" | "files">>,
  ) {
    contractRowsTouchedRef.current = true;
    setContractRows((rows) => rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function appendContractFiles(rowId: string, files: FileList | null | undefined) {
    const picked = filesFromInput(files);
    if (!picked.length) return;
    for (const file of picked) {
      const err = validateUploadFile(file, "employee_document");
      if (err) {
        toast.error(err);
        return;
      }
    }
    const names = picked.map((file) => file.name);
    contractRowsTouchedRef.current = true;
    setContractRows((rows) =>
      rows.map((row) =>
        row.rowId === rowId
          ? { ...row, fileNames: [...row.fileNames, ...names], files: [...row.files, ...picked] }
          : row,
      ),
    );
  }

  function removeContractFile(rowId: string, index: number) {
    contractRowsTouchedRef.current = true;
    setContractRows((rows) =>
      rows.map((row) =>
        row.rowId === rowId
          ? {
              ...row,
              fileNames: row.fileNames.filter((_, i) => i !== index),
              files: row.files.filter((_, i) => i !== index),
            }
          : row,
      ),
    );
  }

  const title = isEdit ? t("hr.wizard.editTitle") : t("hr.wizard.title");
  const description =
    isEdit && editingEmployee ? t("hr.wizard.editingCode", { code: editingEmployee.code }) : undefined;
  const isLastWizardStep = activeTabIndex >= WIZARD_TABS.length - 1;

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
        iconTone={isEdit ? "muted" : "primary"}
        icon={isEdit ? <Pencil aria-hidden /> : <NotebookPen aria-hidden />}
        footer={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="hidden min-w-0 truncate text-sm text-ink-soft sm:block">
              <span className="font-medium tabular-nums text-foreground">
                {t("hr.wizard.stepProgress", { current: activeTabIndex + 1, total: WIZARD_TABS.length })}
              </span>
              <span className="mx-1.5 text-faint" aria-hidden>
                ·
              </span>
              <span>{t(`hr.wizard.tabLead.${activeTab}`)}</span>
            </p>
            <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                {t("common.cancel")}
              </Button>
              {activeTabIndex > 0 ? (
                <Button type="button" variant="ghost" onClick={goBack} disabled={saving}>
                  {t("hr.wizard.back")}
                </Button>
              ) : null}
              {!isLastWizardStep ? (
                <Button type="button" variant="outline" onClick={goNext} disabled={saving}>
                  {t("hr.wizard.next")}
                </Button>
              ) : null}
              <Button type="submit" disabled={saving} className="min-w-[7.5rem]">
                {saving && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                {saving ? t("hr.saving") : isEdit ? t("hr.wizard.saveChanges") : t("hr.wizard.submit")}
              </Button>
            </div>
          </div>
        }
      >
        <DialogFormBody className="flex min-h-0 flex-1 flex-col gap-3 pt-2">
          <Tabs
            className="flex min-h-0 flex-1 flex-col gap-3"
            value={activeTab}
            onValueChange={(v) => selectTab(v as WizardTabId)}
          >
            <div className="shrink-0 space-y-2.5">
              <EmployeeWizardStepHeader
                stepIndex={activeTabIndex}
                stepTotal={WIZARD_TABS.length}
                lead={t(`hr.wizard.tabLead.${activeTab}`)}
              />
              <TabsList
                variant="segmented"
                aria-label={t("hr.wizard.stepsLabel")}
                className="flex w-full shrink-0 snap-x snap-mandatory gap-0 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-5 sm:overflow-visible [&::-webkit-scrollbar]:hidden"
              >
                <TabsIndicator className="hidden sm:block" />
                {WIZARD_TABS.map((id) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    className="min-w-[4.5rem] snap-start px-1.5 text-xs sm:min-w-0 sm:px-2 sm:text-sm"
                  >
                    <span className="inline-flex min-w-0 items-center justify-center gap-1 sm:gap-1.5">
                      {WIZARD_TAB_ICON[id]}
                      <span className="truncate">{t(`hr.wizard.tab.${id}`)}</span>
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1">
              <TabsContent
                keepMounted
                animated={false}
                value="profile"
                className={formTabPanelClass(activeTab, "profile")}
              >
            <div className="space-y-3.5">
              <ProfileBusinessBlock
                tone="identity"
                title={t("hr.wizard.step.identity")}
                icon={<UserRound strokeWidth={1.75} />}
              >
                <div className="space-y-4 sm:space-y-4.5">
                  <div className="grid grid-cols-1 items-stretch gap-y-4 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:gap-x-3.5 sm:gap-y-4.5">
                    <EmployeeAvatarField
                      className="sm:row-span-2 sm:h-full"
                      size="span"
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
                    <DialogFieldGrid className="sm:col-start-2">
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
                    </DialogFieldGrid>
                    <DialogFieldGrid className="sm:col-start-2">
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
                    </DialogFieldGrid>
                  </div>
                <DialogFieldGrid>
                  <FormFieldShell id="nationality" label={t("field.nationality")} layout="half">
                    <Input
                      id="nationality"
                      value={draft.nationality}
                      onChange={(e) => patch({ nationality: e.target.value })}
                    />
                  </FormFieldShell>
                  <FormFieldShell id="ethnicity" label={t("field.ethnicity")} layout="half">
                    <Input
                      id="ethnicity"
                      value={draft.ethnicity}
                      onChange={(e) => patch({ ethnicity: e.target.value })}
                    />
                  </FormFieldShell>
                </DialogFieldGrid>
                </div>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="citizen"
                title={t("hr.wizard.step.citizenId")}
                icon={<IdCard strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
                  <FormFieldShell id="nationalId" label={t("field.nationalId")} required layout="half">
                    <Input
                      id="nationalId"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={draft.nationalId}
                      aria-invalid={fieldInvalid("nationalId") || undefined}
                      onChange={(e) => patch({ nationalId: e.target.value.replace(/\D/g, "") })}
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
                </DialogFieldGrid>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="contact"
                title={t("hr.wizard.step.reach")}
                icon={<Phone strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
                  <FormFieldShell id="phone" label={t("field.phone")} required layout="third">
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={draft.phone}
                      aria-invalid={fieldInvalid("phone") || undefined}
                      onChange={(e) => patch({ phone: e.target.value.replace(/\D/g, "") })}
                    />
                  </FormFieldShell>
                  <FormFieldShell id="personalEmail" label={t("field.personalEmail")} layout="third">
                    <Input
                      id="personalEmail"
                      type="email"
                      value={draft.personalEmail}
                      onChange={(e) => patch({ personalEmail: e.target.value })}
                    />
                  </FormFieldShell>
                  <FormFieldShell id="workEmail" label={t("field.workEmail")} layout="third">
                    <Input
                      id="workEmail"
                      value={draft.workEmail}
                      onChange={(e) => patch({ workEmail: e.target.value })}
                    />
                  </FormFieldShell>
                </DialogFieldGrid>
                <div className="mt-4 rounded-md border border-dashed border-border bg-sunk/70 p-3">
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {t("hr.wizard.block.emergency")}
                  </p>
                  <FormFieldShell id="emergencyContact" label={t("field.emergencyContact")}>
                    <Input
                      id="emergencyContact"
                      value={draft.emergencyContact}
                      onChange={(e) => patch({ emergencyContact: e.target.value })}
                    />
                  </FormFieldShell>
                </div>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="address"
                title={t("hr.wizard.step.address")}
                icon={<MapPin strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
                  <FormFieldShell id="permanentAddress" label={t("field.permanentAddress")} layout="full">
                    <Input
                      id="permanentAddress"
                      value={draft.permanentAddress}
                      onChange={(e) => patch({ permanentAddress: e.target.value })}
                    />
                  </FormFieldShell>
                  <FormFieldShell id="address" label={t("field.address")} layout="full">
                    <Input
                      id="address"
                      value={draft.address}
                      onChange={(e) => patch({ address: e.target.value })}
                    />
                  </FormFieldShell>
                </DialogFieldGrid>
              </ProfileBusinessBlock>
            </div>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="placement"
                className={formTabPanelClass(activeTab, "placement")}
              >
            <div className="space-y-3.5">
              <ProfileBusinessBlock
                tone="identity"
                title={t("hr.wizard.block.org")}
                icon={<Building2 strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
                  <OrgUnitCascadeSelect
                    units={orgUnits}
                    value={draft.orgUnitId}
                    required
                    invalid={fieldInvalid("orgUnitId")}
                    onValueChange={(v) => patch({ orgUnitId: v })}
                  />
                </DialogFieldGrid>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="citizen"
                title={t("hr.wizard.block.role")}
                icon={<Briefcase strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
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
                        managementTitle: "",
                      })
                    }
                    options={gradeOptions.length ? gradeOptions : [noneOption]}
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
                      patch({
                        jobTitleId: v,
                        managementTitle: title?.name ?? "",
                      });
                    }}
                    options={jobTitleOptions}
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
              </ProfileBusinessBlock>
            </div>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="employment"
                className={formTabPanelClass(activeTab, "employment")}
              >
            <div className="space-y-3.5">
              <ProfileBusinessBlock
                tone="contact"
                title={t("hr.wizard.block.tenure")}
                icon={<CalendarDays strokeWidth={1.75} />}
              >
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
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="address"
                title={t("hr.wizard.block.reporting")}
                icon={<Users strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
                  <FormSelectField
                    id="managerEmployeeId"
                    label={t("field.managerEmployeeId")}
                    value={draft.managerEmployeeId}
                    onValueChange={(v) => patch({ managerEmployeeId: v })}
                    options={[noneOption, ...managerOptions]}
                    layout="half"
                  />
                  <FormSelectField
                    id="dottedManagerEmployeeId"
                    label={t("field.dottedManagerEmployeeId")}
                    value={draft.dottedManagerEmployeeId}
                    onValueChange={(v) => patch({ dottedManagerEmployeeId: v })}
                    options={[noneOption, ...dottedManagerOptions]}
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
                    options={[noneOption, ...shiftOptions]}
                    layout="half"
                  />
                </DialogFieldGrid>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="identity"
                title={t("hr.wizard.block.leave")}
                icon={<CalendarCheck strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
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
                </DialogFieldGrid>
              </ProfileBusinessBlock>
            </div>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="payroll"
                className={formTabPanelClass(activeTab, "payroll")}
              >
            <div className="space-y-3.5">
              <ProfileBusinessBlock
                tone="citizen"
                title={t("hr.wizard.block.pay")}
                icon={<Banknote strokeWidth={1.75} />}
              >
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
                </DialogFieldGrid>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="contact"
                title={t("hr.wizard.block.insurance")}
                icon={<ShieldCheck strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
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
                  <FormFieldShell id="socialInsuranceSalary" label={t("field.socialInsuranceSalary")} layout="half">
                    <Input
                      id="socialInsuranceSalary"
                      type="number"
                      min={0}
                      value={draft.socialInsuranceSalary || ""}
                      onChange={(e) => patch({ socialInsuranceSalary: Number(e.target.value) || 0 })}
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
                  <FormFieldShell id="personalTaxCode" label={t("field.personalTaxCode")} layout="half">
                    <Input
                      id="personalTaxCode"
                      value={draft.personalTaxCode}
                      onChange={(e) => patch({ personalTaxCode: e.target.value })}
                    />
                  </FormFieldShell>
                </DialogFieldGrid>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="address"
                title={t("hr.wizard.block.bank")}
                icon={<Landmark strokeWidth={1.75} />}
              >
                <DialogFieldGrid>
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
                </DialogFieldGrid>
              </ProfileBusinessBlock>
            </div>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="attachments"
                className={formTabPanelClass(activeTab, "attachments")}
              >
            <div className="space-y-3.5">
              <ProfileBusinessBlock
                tone="identity"
                title={t("hr.wizard.step.diplomas")}
                icon={<GraduationCap strokeWidth={1.75} />}
              >
                <div className="space-y-3">
                  {diplomaRows.map((row) => (
                    <article
                      key={row.rowId}
                      className="rounded-md border border-border bg-card p-3 shadow-e1 sm:p-3.5"
                    >
                      <WizardAttachmentRowHeader
                        actions={
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-9"
                              aria-label={t("hr.wizard.diplomaAdd")}
                              onClick={() => insertDiplomaRowAfter(row.rowId)}
                            >
                              <Plus className="size-4" aria-hidden />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-9"
                              aria-label={t("common.delete")}
                              onClick={() => removeDiplomaRow(row.rowId)}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </Button>
                          </>
                        }
                      >
                        <FormFieldShell
                          id={`diplomaName-${row.rowId}`}
                          label={t("hr.wizard.diplomaName")}
                          className="min-w-0"
                        >
                          <CreatableCombobox
                            id={`diplomaName-${row.rowId}`}
                            value={row.title}
                            options={diplomaNameOptions}
                            onValueChange={(title) => patchDiplomaRow(row.rowId, { title })}
                          />
                        </FormFieldShell>
                      </WizardAttachmentRowHeader>
                      <WizardMultiFilePickArea
                        id={`diplomaFile-${row.rowId}`}
                        label={t("hr.wizard.diplomaFile")}
                        accept={WIZARD_DOC_ACCEPT}
                        fileNames={row.fileNames}
                        onAdd={(files) => appendDiplomaFiles(row.rowId, files)}
                        onRemove={(index) => removeDiplomaFile(row.rowId, index)}
                        existingFileNames={row.existingFileNames}
                        className="mt-3"
                      />
                    </article>
                  ))}
                </div>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="citizen"
                title={t("hr.wizard.step.contracts")}
                icon={<FileText strokeWidth={1.75} />}
              >
                <div className="space-y-3">
                  {contractRows.map((row) => (
                    <article
                      key={row.rowId}
                      className="rounded-md border border-border bg-card p-3 shadow-e1 sm:p-3.5"
                    >
                      <WizardAttachmentRowHeader
                        actions={
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-9"
                              aria-label={t("hr.wizard.contractAdd")}
                              onClick={() => insertContractRowAfter(row.rowId)}
                            >
                              <Plus className="size-4" aria-hidden />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-9"
                              aria-label={t("common.delete")}
                              onClick={() => removeContractRow(row.rowId)}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </Button>
                          </>
                        }
                      >
                        <FormSelectField
                          id={`contractType-${row.rowId}`}
                          label={t("entity.contractType")}
                          value={row.contractType}
                          onValueChange={(value) => patchContractRow(row.rowId, { contractType: value })}
                          options={[noneOption, ...contractTypeOptions]}
                          className="min-w-0"
                        />
                      </WizardAttachmentRowHeader>
                      <WizardMultiFilePickArea
                        id={`contractFile-${row.rowId}`}
                        label={t("hr.wizard.contractFile")}
                        accept={WIZARD_DOC_ACCEPT}
                        fileNames={row.fileNames}
                        onAdd={(files) => appendContractFiles(row.rowId, files)}
                        onRemove={(index) => removeContractFile(row.rowId, index)}
                        existingFileNames={row.existingFileNames}
                        className="mt-3"
                      />
                    </article>
                  ))}
                </div>
              </ProfileBusinessBlock>

              <ProfileBusinessBlock
                tone="contact"
                title={t("hr.wizard.step.documents")}
                icon={<Paperclip strokeWidth={1.75} />}
              >
                <div className="space-y-4">
                  <DialogFieldGrid>
                    <WizardIdScanTile
                      id="cccdFront"
                      label={docFrontTitle}
                      fileName={idFrontFileName}
                      onPicked={(file) => stageIdScan(docFrontTitle, file)}
                      onClear={() => clearIdScan(docFrontTitle)}
                    />
                    <WizardIdScanTile
                      id="cccdBack"
                      label={docBackTitle}
                      fileName={idBackFileName}
                      onPicked={(file) => stageIdScan(docBackTitle, file)}
                      onClear={() => clearIdScan(docBackTitle)}
                    />
                  </DialogFieldGrid>
                  <div className="border-t border-border pt-4">
                    <p className="mb-3 text-sm font-medium text-foreground">{t("hr.wizard.docOther")}</p>
                    <p className="mb-2 text-xs text-muted-foreground">{t("hr.wizard.docOtherLead")}</p>
                    <WizardMultiFilePickArea
                      id="otherDocs"
                      label={t("hr.wizard.docOther")}
                      labelHidden
                      accept={WIZARD_DOC_ACCEPT}
                      fileNames={otherPendingDocs.map((doc) => doc.fileName)}
                      onAdd={(files) => stageOtherFiles(files)}
                      onRemove={(index) => {
                        const doc = otherPendingDocs[index];
                        if (doc) removeStagedDoc(doc.id);
                      }}
                    />
                  </div>
                </div>
              </ProfileBusinessBlock>
            </div>
              </TabsContent>
            </div>
          </Tabs>
        </DialogFormBody>
      </DialogFormShell>
    </form>
  );
}

type ProfileBlockTone = "identity" | "citizen" | "contact" | "address";

const profileBlockIconTone: Record<ProfileBlockTone, string> = {
  identity: "bg-cham-soft text-cham ring-1 ring-cham/25",
  citizen: "bg-sunk text-foreground ring-1 ring-border",
  contact: "bg-sunk text-foreground ring-1 ring-border",
  address: "bg-sunk text-foreground ring-1 ring-border",
};

function EmployeeWizardStepHeader({
  stepIndex,
  stepTotal,
  lead,
}: {
  stepIndex: number;
  stepTotal: number;
  lead: string;
}) {
  const { t } = useI18n();
  const current = stepIndex + 1;
  const pct = (current / stepTotal) * 100;
  return (
    <div className="space-y-2">
      <p className="text-sm leading-snug">
        <span className="font-semibold tabular-nums text-foreground">
          {t("hr.wizard.stepProgress", { current, total: stepTotal })}
        </span>
        <span className="mx-1.5 text-faint" aria-hidden>
          ·
        </span>
        <span className="text-ink-soft">{lead}</span>
      </p>
      <div
        className="h-1 overflow-hidden rounded-full bg-sunk"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={stepTotal}
        aria-label={t("hr.wizard.stepProgress", { current, total: stepTotal })}
      >
        <div
          className="h-full rounded-full bg-cham transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function WizardAttachmentRowHeader({
  children,
  actions,
}: {
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      {children}
      <div className="flex justify-end gap-1 sm:h-10 sm:items-center">{actions}</div>
    </div>
  );
}

function WizardSelectedFiles({
  fileNames,
  onRemove,
}: {
  fileNames: string[];
  onRemove: (index: number) => void;
}) {
  const { t } = useI18n();
  if (!fileNames.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" role="list">
      {fileNames.map((name, index) => (
        <li
          key={`${name}-${index}`}
          className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-background py-1 pl-2 pr-0.5 text-xs text-foreground"
        >
          <File className="size-3 shrink-0 text-muted-foreground" aria-hidden />
          <span className="max-w-[12rem] truncate sm:max-w-[16rem]">{name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6 shrink-0 text-muted-foreground hover:text-foreground"
            aria-label={t("hr.wizard.attachmentsRemoveFile")}
            onClick={() => onRemove(index)}
          >
            <X className="size-3" aria-hidden />
          </Button>
        </li>
      ))}
    </ul>
  );
}

function WizardMultiFilePickArea({
  id,
  label,
  labelHidden = false,
  accept,
  fileNames,
  onAdd,
  onRemove,
  existingFileNames = [],
  className,
}: {
  id: string;
  label: string;
  labelHidden?: boolean;
  accept: string;
  fileNames: string[];
  onAdd: (files: FileList | null | undefined) => void;
  onRemove: (index: number) => void;
  existingFileNames?: string[];
  className?: string;
}) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const savedCount = existingFileNames.length;
  const stagedCount = fileNames.length;
  const hasAnyFiles = savedCount + stagedCount > 0;
  const pickSummary =
    savedCount + stagedCount === 1
      ? existingFileNames[0] ?? fileNames[0]
      : t("hr.wizard.attachmentsFileCount", { count: savedCount + stagedCount });

  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      {labelHidden ? (
        <Label htmlFor={`${id}-pick`} className="sr-only">
          {label}
        </Label>
      ) : (
        <Label htmlFor={`${id}-pick`} className={formFieldLabelClass}>
          {label}
        </Label>
      )}
      <button
        id={`${id}-pick`}
        type="button"
        className={cn(
          "flex w-full flex-col items-center gap-1 rounded-md border px-3 py-3.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          hasAnyFiles
            ? "border-border bg-card shadow-e1 hover:border-cham/35"
            : "border-dashed border-border bg-sunk hover:border-cham/40 hover:bg-card",
        )}
        onClick={() => inputRef.current?.click()}
      >
        {hasAnyFiles ? (
          <>
            <File className="size-4 text-cham" aria-hidden />
            <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">{pickSummary}</span>
            <span className="text-[11px] leading-snug text-muted-foreground">{t("hr.wizard.attachmentsPickMore")}</span>
          </>
        ) : (
          <>
            <Upload className="size-4 text-muted-foreground" aria-hidden />
            <span className="text-xs font-medium text-foreground">{t("hr.wizard.attachmentsPick")}</span>
            <span className="text-[11px] leading-snug text-muted-foreground">{t("hr.wizard.attachmentsPickHint")}</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          onAdd(e.target.files);
          e.target.value = "";
        }}
      />
      {existingFileNames.length ? (
        <ul className="flex flex-wrap gap-1.5" role="list">
          {existingFileNames.map((name, index) => (
            <li
              key={`existing-${name}-${index}`}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-border/70 bg-background/60 px-2 py-1 text-xs text-muted-foreground"
            >
              <File className="size-3 shrink-0" aria-hidden />
              <span className="max-w-[12rem] truncate sm:max-w-[16rem]">{name}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <WizardSelectedFiles fileNames={fileNames} onRemove={onRemove} />
    </div>
  );
}

function WizardIdScanTile({
  id,
  label,
  fileName,
  onPicked,
  onClear,
}: {
  id: string;
  label: string;
  fileName: string;
  onPicked: (file: File) => void;
  onClear: () => void;
}) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <FormFieldShell id={id} label={label} layout="half">
      <div className="space-y-2">
        <button
          id={`${id}-pick`}
          type="button"
          className={cn(
            "flex min-h-[5.5rem] w-full flex-col items-center justify-center gap-1 rounded-md border px-2 py-3 text-center transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            fileName
              ? "border-border bg-card shadow-e1 hover:border-cham/35"
              : "border-dashed border-border bg-sunk hover:border-cham/40 hover:bg-card",
          )}
          onClick={() => inputRef.current?.click()}
        >
          {fileName ? (
            <>
              <File className="size-4 shrink-0 text-cham" aria-hidden />
              <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">{fileName}</span>
            </>
          ) : (
            <>
              <Upload className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-xs font-medium text-muted-foreground">{t("hr.wizard.attachmentsPickSingle")}</span>
            </>
          )}
        </button>
        {fileName ? (
          <Button type="button" variant="outline" size="sm" className="h-8 w-full text-xs" onClick={onClear}>
            {t("hr.wizard.attachmentsRemoveFile")}
          </Button>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={WIZARD_DOC_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPicked(file);
            e.target.value = "";
          }}
        />
      </div>
    </FormFieldShell>
  );
}

function ProfileBusinessBlock({
  tone,
  title,
  icon,
  children,
}: {
  tone: ProfileBlockTone;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-background">
      <header className="flex items-center gap-2.5 border-b border-border bg-sunk px-3 py-2.5 sm:px-3.5">
        <span
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-md [&_svg]:size-3.5",
            profileBlockIconTone[tone],
          )}
        >
          {icon}
        </span>
        <h3 className="min-w-0 text-sm font-semibold leading-snug tracking-tight text-foreground">{title}</h3>
      </header>
      <div className="p-3 sm:p-3.5">{children}</div>
    </section>
  );
}

function EmployeeAvatarField({
  name,
  preferredName,
  dataUrl,
  label,
  onPicked,
  className,
  size = "compact",
}: {
  name: string;
  preferredName: string;
  dataUrl: string;
  label: string;
  onPicked: (file: File, dataUrl: string) => void;
  className?: string;
  size?: "compact" | "portrait" | "span";
}) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewName = name.trim() || preferredName.trim() || "?";
  const colors = avatarStyle(previewName);

  const spanRows = size === "span";

  return (
    <div className={cn("relative min-w-0", spanRows ? "sm:h-full" : "space-y-1.5", className)}>
      <Label htmlFor="avatarFileName-pick" className={cn(formFieldLabelClass, spanRows && "mb-1.5 block sm:sr-only")}>
        {label}
      </Label>
      <div
        className={cn(
          "relative min-w-0",
          size === "compact" && "max-sm:flex max-sm:justify-end",
          size === "portrait" && "flex justify-center sm:justify-start",
          spanRows && "sm:absolute sm:inset-0",
        )}
      >
        <button
          id="avatarFileName-pick"
          type="button"
          className={cn(
            "shrink-0 overflow-hidden rounded-md border bg-card shadow-e1 transition-colors",
            size === "portrait" && "h-[4.75rem] w-16 sm:h-20 sm:w-[4.25rem]",
            size === "compact" && "h-10 w-[4.25rem]",
            spanRows && "h-[7.25rem] w-[5.5rem] sm:size-full",
            "hover:border-cham/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            dataUrl ? "border-border" : "border-dashed border-border bg-sunk",
          )}
          aria-label={label}
          onClick={() => inputRef.current?.click()}
        >
          {dataUrl ? (
            <img src={dataUrl} alt={previewName} className="size-full object-cover" />
          ) : previewName !== "?" ? (
            <span
              className="flex size-full items-center justify-center text-xs font-semibold"
              style={{ background: colors.bg, color: colors.fg }}
            >
              {getInitials(previewName)}
            </span>
          ) : (
            <span className="flex size-full flex-col items-center justify-center gap-0.5 px-1 text-muted-foreground">
              <ImagePlus className="size-3.5 shrink-0 opacity-80" aria-hidden />
              <span className="text-center text-[9px] font-medium leading-none">
                {t("hr.wizard.avatarPick")}
              </span>
            </span>
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        id="avatarFileName"
        type="file"
        accept="image/*"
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