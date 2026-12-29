"use client";

import { isValidElement, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Building2,
  ClipboardList,
  CreditCard,
  IdCard,
  FileText,
  GraduationCap,
  Loader2,
  ArrowLeftRight,
  Paperclip,
  Pencil,
  Upload,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BankLogoLabel } from "@/components/shared/bank-logo";
import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { ContractFormDialog, type ContractModalInitial } from "@/components/hr/contract-form-dialog";
import { ContractTable, type ContractTableRow } from "@/components/hr/contract-table";
import { TransferHistoryPanel } from "@/components/hr/transfer-history-panel";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { useDialogExitPhase } from "@/hooks/use-dialog-exit-phase";
import { formatVnMobileDisplay } from "@/lib/phone/vn-mobile";
import { resolveBankLogoUrl, resolveVietnameseBankName } from "@/lib/reference/vietnamese-banks";
import {
  clearEmployeeAvatar,
  deleteEmployeeDocument,
  createEmployeeContract,
  updateEmployeeContract,
  uploadAndCreateEmployeeDocument,
  uploadAndSetEmployeeAvatar,
  uploadErrorMessage,
  validateUploadFile,
} from "@/lib/files/upload";
import { useAuthStore } from "@/stores/auth-store";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useEmployee } from "@/hooks/use-employee";
import { useEmployeeDocuments } from "@/hooks/use-employee-documents";
import type {
  ContractType,
  EducationLevel,
  Employee,
  EmployeeDocument,
  EmployeeDocumentType,
  LaborContractType,
} from "@/types/employees";
import type { OrgUnit } from "@/lib/org/types";
import type { JobGrade, JobTitle } from "@/types/org";
import { getUnitPath } from "@/lib/org/tree";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import { formatCellValue } from "@/lib/ui/format-cell";
import { formatMoneyAmount, isMoneyFieldKey } from "@/lib/money";
import {
  contractDocHasFile,
  contractFieldsFromDoc,
  contractMetadataBody,
  emptyContractFields,
  sortContractDocs,
  type ContractModalResult,
} from "@/lib/hr/contracts";
import { cn } from "@/lib/utils";

type TabId =
  | "identity"
  | "contact"
  | "placement"
  | "labor"
  | "payroll"
  | "transfers"
  | "diplomas"
  | "contracts"
  | "documents";

const INFO_TABS = ["identity", "contact", "placement", "labor", "payroll", "transfers"] as const satisfies readonly TabId[];
const DOC_TABS = ["diplomas", "contracts", "documents"] as const satisfies readonly TabId[];

const TAB_META: Record<TabId, { icon: LucideIcon; subtitle: string }> = {
  identity: { icon: User, subtitle: "Thông tin cá nhân cơ bản và ảnh đại diện" },
  contact: { icon: IdCard, subtitle: "CCCD, liên hệ và địa chỉ" },
  placement: { icon: Building2, subtitle: "Bộ phận, chức danh và nơi làm việc" },
  labor: { icon: ClipboardList, subtitle: "Loại lao động, thời gian làm việc và quản lý" },
  payroll: { icon: CreditCard, subtitle: "Lương, phụ cấp, bảo hiểm và ngân hàng" },
  transfers: { icon: ArrowLeftRight, subtitle: "Lịch sử điều chuyển giữa các nhà máy" },
  diplomas: { icon: GraduationCap, subtitle: "Bằng cấp, chứng chỉ đã tải lên" },
  contracts: { icon: FileText, subtitle: "Hợp đồng lao động đã tải lên" },
  documents: { icon: Paperclip, subtitle: "Ảnh CCCD và tài liệu khác" },
};

const TAB_ICON_CLASS: Record<TabId, string> = {
  identity: "text-blue-600 fill-blue-500/20 dark:text-blue-400",
  contact: "text-cyan-600 fill-cyan-500/20 dark:text-cyan-400",
  placement: "text-slate-500 fill-slate-400/20 dark:text-slate-400",
  labor: "text-amber-600 fill-amber-500/20 dark:text-amber-400",
  payroll: "text-amber-500 fill-amber-400/25 dark:text-amber-300",
  transfers: "text-emerald-600 dark:text-emerald-400",
  diplomas: "text-indigo-600 fill-indigo-500/20 dark:text-indigo-400",
  contracts: "text-sky-600 fill-sky-500/20 dark:text-sky-400",
  documents: "text-teal-600 dark:text-teal-400",
};

const STATUS_DOT: Record<Employee["status"], string> = {
  active: "bg-[#10b981]",
  probation: "bg-amber-500",
  resigned: "bg-muted-foreground/50",
};

const DETAIL_DIALOG_CHROME =
  "sm:w-[min(940px,94vw)] sm:max-w-[940px] sm:h-[min(86dvh,640px)] sm:max-h-[86dvh]";

function detailDocPanelClass(activeTab: TabId, id: TabId) {
  return cn(
    "space-y-4",
    activeTab !== id && "hidden",
  );
}

export function EmployeeDetailDialog({
  open,
  onOpenChange,
  employeeId,
  orgUnits,
  contractTypes = [],
  educationLevels = [],
  jobGrades = [],
  jobTitles = [],
  canManage = false,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string | null;
  orgUnits: OrgUnit[];
  contractTypes?: ContractType[];
  educationLevels?: EducationLevel[];
  jobGrades?: JobGrade[];
  jobTitles?: JobTitle[];
  canManage?: boolean;
  onEdit?: (id: string) => void;
}) {
  const { locale, t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<TabId>("identity");
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [uploadingTab, setUploadingTab] = useState<string | null>(null);
  const [diplomaTitle, setDiplomaTitle] = useState("");
  const [diplomaFile, setDiplomaFile] = useState<File | null>(null);
  const [contractModal, setContractModal] = useState<{ mode: "create" | "edit"; doc: EmployeeDocument | null } | null>(null);
  const [contractDelete, setContractDelete] = useState<EmployeeDocument | null>(null);
  const [contractBusyKey, setContractBusyKey] = useState<string | null>(null);
  const [docType, setDocType] = useState<"national_id_scan" | "other">("national_id_scan");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [transferCountState, setTransferCountState] = useState<{ employeeId: string; count: number } | null>(
    null,
  );
  const transferCount =
    transferCountState && transferCountState.employeeId === employeeId ? transferCountState.count : undefined;

  const showContent = useDialogExitPhase(open);
  const dataEnabled = showContent && Boolean(employeeId);
  const { employee, loading, reload: reloadEmployee } = useEmployee(employeeId, dataEnabled);
  const { documents, reload: reloadDocuments } = useEmployeeDocuments(employeeId, dataEnabled);
  const canEditAvatar = Boolean(canManage || (employee && user?.employeeId === employee.id));

  async function handleUploadDoc(params: {
    tabKey: string;
    documentType: EmployeeDocumentType;
    title?: string | null;
    contractType?: LaborContractType | null;
    file: File | null;
    onDone: () => void;
  }) {
    if (!employee) return;
    if (!params.file) {
      toast.error("Chọn file trước khi tải lên");
      return;
    }
    const err = validateUploadFile(params.file, "employee_document");
    if (err) {
      toast.error(err);
      return;
    }
    if (params.documentType === "other" && !params.title?.trim()) {
      toast.error("Nhập tiêu đề cho tài liệu khác");
      return;
    }
    setUploadingTab(params.tabKey);
    try {
      await uploadAndCreateEmployeeDocument({
        employeeId: employee.id,
        documentType: params.documentType,
        title: params.title?.trim() || null,
        contractType: params.contractType || null,
        file: params.file,
      });
      notifyApiResourceChanged(`employees/${employee.id}/documents`);
      notifyApiResourceChanged("employees");
      await reloadDocuments();
      params.onDone();
      toast.success("Đã tải file lên");
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Tải file thất bại"));
    } finally {
      setUploadingTab(null);
    }
  }

  async function handleDeleteDoc(documentId: string) {
    if (!employee) return;
    setBusyDocId(documentId);
    try {
      await deleteEmployeeDocument(employee.id, documentId);
      notifyApiResourceChanged(`employees/${employee.id}/documents`);
      notifyApiResourceChanged("employees");
      await reloadDocuments();
      toast.success("Đã xóa file");
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Xóa file thất bại"));
    } finally {
      setBusyDocId(null);
    }
  }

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

  const diplomaGroups = useMemo(
    () => (employee ? buildDiplomaGroups(employee, employeeDiplomas, educationLevels) : []),
    [employee, employeeDiplomas, educationLevels],
  );

  const contractDocs = useMemo(() => sortContractDocs(employeeContracts), [employeeContracts]);
  const contractTypeName = (code: string | null | undefined) =>
    (code && contractTypes.find((ct) => ct.code === code)?.name) || "";
  const contractTableRows: ContractTableRow[] = contractDocs.map((doc) => {
    const hasFile = contractDocHasFile(doc);
    return {
      ...contractFieldsFromDoc(doc),
      key: doc.id,
      typeLabel: doc.contractTypeName || contractTypeName(doc.contractType),
      fileName: hasFile ? doc.fileName : null,
      hasFile,
      canViewFile: Boolean(doc.downloadUrl),
    };
  });

  async function refreshContractDocs() {
    if (!employee) return;
    notifyApiResourceChanged("employees/" + employee.id + "/documents");
    notifyApiResourceChanged("employees");
    await reloadDocuments();
  }

  async function handleContractSubmit(result: ContractModalResult): Promise<boolean> {
    if (!employee || !contractModal) return false;
    const meta = contractMetadataBody(result);
    const typeName = contractTypeName(result.contractType) || null;
    try {
      if (contractModal.mode === "create" || !contractModal.doc) {
        await createEmployeeContract({ employeeId: employee.id, title: typeName, meta, file: result.file });
        toast.success("Đã thêm hợp đồng");
      } else {
        await updateEmployeeContract({
          employeeId: employee.id,
          documentId: contractModal.doc.id,
          title: typeName,
          meta,
          file: result.file,
          clearFile: result.removeFile,
        });
        toast.success("Đã cập nhật hợp đồng");
      }
      await refreshContractDocs();
      return true;
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Lưu hợp đồng thất bại"));
      return false;
    }
  }

  async function handleContractDelete() {
    if (!employee || !contractDelete) return;
    setContractBusyKey(contractDelete.id);
    try {
      await deleteEmployeeDocument(employee.id, contractDelete.id);
      setContractDelete(null);
      await refreshContractDocs();
      toast.success("Đã xóa hợp đồng");
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Xóa hợp đồng thất bại"));
    } finally {
      setContractBusyKey(null);
    }
  }

  function viewContractFile(key: string) {
    const url = contractDocs.find((doc) => doc.id === key)?.downloadUrl?.trim();
    if (url) window.open(url, "_blank", "noopener");
  }

  const contractModalInitial: ContractModalInitial | null =
    contractModal?.doc
      ? {
          fields: contractFieldsFromDoc(contractModal.doc),
          fileName: contractDocHasFile(contractModal.doc) ? contractModal.doc.fileName : null,
          downloadUrl: contractModal.doc.downloadUrl,
        }
      : contractModal
        ? { fields: emptyContractFields(), fileName: null }
        : null;

  const attachmentGroups = useMemo(() => buildAttachmentGroups(employeeDocs), [employeeDocs]);

  /** Catalog levels (rankOrder) + the employee's own levels, de-duplicated by name. */
  const diplomaOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: Array<{ value: string; label: string }> = [];
    const sorted = [...educationLevels].sort((a, b) => (a.rankOrder ?? 0) - (b.rankOrder ?? 0));
    for (const level of [...sorted, ...(employee?.educationLevels ?? [])]) {
      const name = level.name.trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      options.push({ value: name, label: name });
    }
    return options;
  }, [educationLevels, employee]);

  const orgCascadeDetailRows = useMemo(() => {
    if (!employee) return [];
    if (employee.orgUnitId && orgUnits.length > 0) {
      return getUnitPath(orgUnits, employee.orgUnitId)
        .filter((unit) => unit.name.trim())
        .map((unit) => ({
          key: unit.id,
          label: enumLabel(t, "org", unit.type),
          value: unit.name,
        }));
    }
    const department = employee.department?.trim();
    if (!department) return [];
    return [{ key: "department", label: t("hr.wizard.placementDept"), value: department }];
  }, [employee, orgUnits, t]);

  function managerLabel(id: string | null | undefined, joinedName?: string | null) {
    if (joinedName) return joinedName;
    if (!id) return "—";
    return id;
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
    if (isMoneyFieldKey(key)) {
      const formatted = formatMoneyAmount(value, locale);
      if (formatted !== null) return formatted;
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
      className={cn(DETAIL_DIALOG_CHROME, employeeId && tab === "transfers" && "max-sm:h-[88dvh]")}
    >
      {showContent && open && loading && !employee ? (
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
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
          {/* Left sidebar: profile summary + vertical nav */}
          <aside className="flex shrink-0 flex-col border-b border-[#e2e8f0] bg-[#f8fafc] px-3 py-3 dark:border-border dark:bg-muted/40 sm:w-[236px] sm:border-r sm:border-b-0 sm:py-4">
            <div className="flex min-w-0 items-center gap-2.5 px-1.5 sm:mb-3 sm:border-b sm:border-[#e2e8f0] sm:px-1.5 sm:pt-1 sm:pb-3.5 dark:sm:border-border">
              <SidebarAvatar employee={employee} />
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-[13.5px] leading-[1.25] font-bold text-[#0f172a] dark:text-foreground">
                  {employee.name}
                </DialogTitle>
                <p className="mt-0.5 flex min-w-0 items-center gap-[5px] text-[11.5px] text-[#64748b] dark:text-muted-foreground">
                  <span className="truncate">{employee.code}</span>
                  <span aria-hidden>·</span>
                  <span className={cn("size-1.5 shrink-0 rounded-full", STATUS_DOT[employee.status])} aria-hidden />
                  <span className="truncate">{enumLabel(t, "employment", employee.status)}</span>
                </p>
              </div>
            </div>

            <nav
              aria-label={title}
              className="mt-2.5 flex gap-1 overflow-x-auto pb-0.5 sm:mt-3 sm:min-h-0 sm:flex-1 sm:flex-col sm:gap-3 sm:overflow-x-visible sm:overflow-y-auto sm:pb-0"
            >
              <SidebarNavGroup
                label="Hồ sơ nhân viên"
                ids={INFO_TABS}
                tab={tab}
                onSelect={setTab}
                labelFor={(id) => t(`hr.detail.tab.${id}`)}
                counts={{ transfers: transferCount }}
              />
              <SidebarNavGroup
                label="Tài liệu đính kèm"
                ids={DOC_TABS}
                tab={tab}
                onSelect={setTab}
                labelFor={(id) => t(`hr.detail.tab.${id}`)}
                counts={{
                  diplomas: employeeDiplomas.length,
                  contracts: employeeContracts.length,
                  documents: employeeDocs.length,
                }}
              />
            </nav>
          </aside>

          {/* Right pane: header + scrollable body + footer */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#f1f5f9] px-4 pt-3.5 pb-3 pr-12 dark:border-border sm:px-6 sm:pt-[18px] sm:pb-[14px] sm:pr-12">
              <div className="min-w-0">
                <h3 className="truncate text-[16px] font-bold text-[#0f172a] dark:text-foreground">{t(`hr.detail.tab.${tab}`)}</h3>
                <p className="mt-0.5 truncate text-[12px] text-[#64748b] dark:text-muted-foreground">{TAB_META[tab].subtitle}</p>
              </div>
            </header>

            <div
              className={
                employeeId && tab === "transfers"
                  ? "flex min-h-0 flex-1 flex-col overflow-hidden"
                  : "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
              }
            >
              <div hidden={tab !== "identity"} className={cn(tab !== "identity" && "hidden")}>
                <EmployeeAvatarPreview
                  employee={employee}
                  canEdit={canEditAvatar}
                  onChanged={async () => {
                    notifyApiResourceChanged("employees");
                    await reloadEmployee();
                  }}
                />
                <InfoGrid>
                  <InfoField label={t("field.name")} value={employee.name} />
                  <InfoField label={t("field.preferredName")} value={employee.preferredName} />
                  <InfoField label={t("field.gender")} value={detailValue("gender", employee.gender)} />
                  <InfoField label={t("field.birthDate")} value={detailValue("birthDate", employee.birthDate)} />
                  <InfoField label={t("field.birthPlace")} value={employee.birthPlace} />
                  <InfoField label={t("field.nationality")} value={employee.nationality} />
                  <InfoField label={t("field.ethnicity")} value={employee.ethnicity} />
                </InfoGrid>
              </div>

              <div hidden={tab !== "contact"} className={cn("space-y-6", tab !== "contact" && "hidden")}>
                <InfoSection title="CCCD">
                  <InfoGrid>
                    <InfoField
                      label={t("field.nationalId")}
                      value={employee.nationalId ? maskNationalId(employee.nationalId) : null}
                    />
                    <InfoField
                      label={t("field.nationalIdIssuedOn")}
                      value={detailValue("nationalIdIssuedOn", employee.nationalIdIssuedOn)}
                    />
                    <InfoField label={t("field.nationalIdIssuedAt")} value={employee.nationalIdIssuedAt} wide />
                  </InfoGrid>
                </InfoSection>
                <InfoSection title="Liên hệ & địa chỉ">
                  <InfoGrid>
                    <InfoField
                      label={t("field.phone")}
                      value={employee.phone ? formatVnMobileDisplay(employee.phone) : ""}
                    />
                    <InfoField label={t("field.workEmail")} value={employee.workEmail} />
                    <InfoField label={t("field.personalEmail")} value={employee.personalEmail} />
                    <InfoField label={t("field.permanentAddress")} value={employee.permanentAddress} wide />
                    <InfoField label={t("field.address")} value={employee.address} wide />
                    <InfoField label={t("field.emergencyContact")} value={employee.emergencyContact} wide />
                  </InfoGrid>
                </InfoSection>
              </div>

              <div hidden={tab !== "placement"} className={cn("space-y-6", tab !== "placement" && "hidden")}>
                <InfoSection title={t("hr.wizard.block.org")}>
                  <InfoGrid>
                    {orgCascadeDetailRows.length > 0 ? (
                      orgCascadeDetailRows.map((row) => (
                        <InfoField key={row.key} label={row.label} value={row.value} />
                      ))
                    ) : (
                      <InfoField label={t("hr.wizard.placementDept")} value={employee.department} />
                    )}
                  </InfoGrid>
                </InfoSection>
                <InfoSection title={t("hr.wizard.block.role")}>
                  <InfoGrid>
                    <InfoField label={t("field.jobGradeId")} value={employee.jobGradeName} />
                    <InfoField label={t("field.jobTitleId")} value={employee.jobTitleName} />
                    <InfoField label={t("field.managementTitle")} value={employee.managementTitle} />
                    <InfoField label={t("field.workLocation")} value={employee.workLocation} />
                  </InfoGrid>
                </InfoSection>
              </div>

              <div hidden={tab !== "labor"} className={cn(tab !== "labor" && "hidden")}>
                <InfoGrid>
                  <InfoField
                    label={t("field.employmentType")}
                    value={detailValue("employmentType", employee.employmentType)}
                  />
                  <InfoField label={t("field.status")} value={detailValue("status", employee.status)} />
                  <InfoField label={t("field.hireDate")} value={detailValue("hireDate", employee.hireDate)} />
                  <InfoField
                    label={t("field.probationEndDate")}
                    value={detailValue("probationEndDate", employee.probationEndDate)}
                  />
                  <InfoField
                    label={t("field.officialDate")}
                    value={detailValue("officialDate", employee.officialDate)}
                  />
                  <InfoField
                    label={t("field.managerEmployeeId")}
                    value={managerLabel(employee.managerEmployeeId, employee.lineManagerName)}
                  />
                  <InfoField
                    label={t("field.dottedManagerEmployeeId")}
                    value={managerLabel(employee.dottedManagerEmployeeId, employee.dottedLineManagerName)}
                  />
                  <InfoField label={t("field.timekeeperId")} value={employee.timekeeperId} />
                  <InfoField label={t("field.shiftId")} value={employee.shiftName} />
                  {employee.status === "resigned" ? (
                    <>
                      <InfoField
                        label={t("field.lastWorkingDate")}
                        value={detailValue("lastWorkingDate", employee.lastWorkingDate)}
                      />
                      <InfoField label={t("field.terminationReason")} value={employee.terminationReason} wide />
                    </>
                  ) : null}
                </InfoGrid>
              </div>

              <div hidden={tab !== "payroll"} className={cn("space-y-6", tab !== "payroll" && "hidden")}>
                <InfoSection title="Lương & phụ cấp">
                  <InfoGrid>
                    <InfoField label={t("field.salaryType")} value={detailValue("salaryType", employee.salaryType)} />
                    <InfoField
                      label={t("field.baseSalaryGross")}
                      value={detailValue("baseSalaryGross", employee.baseSalaryGross)}
                    />
                    <InfoField
                      label={t("field.allowanceLunch")}
                      value={detailValue("allowanceLunch", employee.allowanceLunch)}
                    />
                    <InfoField
                      label={t("field.allowanceTransport")}
                      value={detailValue("allowanceTransport", employee.allowanceTransport)}
                    />
                    <InfoField
                      label={t("field.allowancePhone")}
                      value={detailValue("allowancePhone", employee.allowancePhone)}
                    />
                    <InfoField
                      label={t("field.allowanceOther")}
                      value={detailValue("allowanceOther", employee.allowanceOther)}
                    />
                  </InfoGrid>
                </InfoSection>
                <InfoSection title="Bảo hiểm & ngân hàng">
                  <InfoGrid>
                    <InfoField
                      label={t("field.socialInsuranceSalary")}
                      value={detailValue("socialInsuranceSalary", employee.socialInsuranceSalary)}
                    />
                    <InfoField
                      label={t("field.socialInsuranceMode")}
                      value={detailValue("socialInsuranceMode", employee.socialInsuranceMode)}
                    />
                    <InfoField label={t("field.socialInsuranceNumber")} value={employee.socialInsuranceNumber} />
                    <InfoField label={t("field.hospitalRegCode")} value={employee.hospitalRegCode} />
                    <InfoField
                      label={t("field.bankName")}
                      value={
                        employee.bankName ? (
                          <BankLogoLabel
                            logoUrl={resolveBankLogoUrl(employee.bankName)}
                            label={resolveVietnameseBankName(employee.bankName)}
                            labelClassName="font-semibold leading-snug"
                          />
                        ) : (
                          employee.bankName
                        )
                      }
                    />
                    <InfoField label={t("field.bankBranch")} value={employee.bankBranch} />
                    <InfoField label={t("field.bankAccountNo")} value={employee.bankAccountNo} />
                    <InfoField label={t("field.personalTaxCode")} value={employee.personalTaxCode} />
                  </InfoGrid>
                </InfoSection>
              </div>
              {employeeId ? (
                <div hidden={tab !== "transfers"} className={tab === "transfers" ? "flex min-h-0 min-w-0 flex-1 flex-col" : "hidden"}>
                  <TransferHistoryPanel
                    key={employeeId}
                    employeeId={employeeId}
                    employeeLabel={employee.name + " · " + employee.code}
                    canManage={canManage}
                    units={orgUnits}
                    jobGrades={jobGrades}
                    jobTitles={jobTitles}
                    onCountChange={(count) => setTransferCountState({ employeeId, count })}
                    onApplied={() => void reloadEmployee()}
                  />
                </div>
              ) : null}

              <div hidden={tab !== "diplomas"} className={detailDocPanelClass(tab, "diplomas")}>
                <div className="space-y-3">
                  {canManage ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-2.5">
                      <DetailSelect
                        value={diplomaTitle}
                        onValueChange={setDiplomaTitle}
                        placeholder="Chọn bằng cấp..."
                        options={diplomaOptions}
                        className="min-w-[10rem] flex-1"
                      />
                      <DetailFilePicker file={diplomaFile} onChange={setDiplomaFile} />
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-xs"
                        disabled={uploadingTab === "diplomas" || !diplomaFile}
                        onClick={() =>
                          void handleUploadDoc({
                            tabKey: "diplomas",
                            documentType: "diploma",
                            title: diplomaTitle || diplomaFile?.name || null,
                            file: diplomaFile,
                            onDone: () => {
                              setDiplomaTitle("");
                              setDiplomaFile(null);
                            },
                          })
                        }
                      >
                        {uploadingTab === "diplomas" ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        Tải lên
                      </Button>
                    </div>
                  ) : null}
                  {diplomaGroups.length ? (
                    <DetailDocGroups
                      tabKey="diplomas"
                      groups={diplomaGroups}
                      canManage={canManage}
                      busyDocId={busyDocId}
                      uploadingTab={uploadingTab}
                      onDelete={(id) => void handleDeleteDoc(id)}
                      onUpload={(group, file) =>
                        void handleUploadDoc({
                          tabKey: "diplomas:" + group.key,
                          documentType: "diploma",
                          title: group.upload.title || file.name,
                          file,
                          onDone: () => {},
                        })
                      }
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{t("hr.detail.noDiplomas")}</p>
                  )}
                </div>
              </div>

              <div hidden={tab !== "contracts"} className={detailDocPanelClass(tab, "contracts")}>
                <ContractTable
                  rows={contractTableRows}
                  canManage={canManage}
                  busyKey={contractBusyKey}
                  onAdd={() => setContractModal({ mode: "create", doc: null })}
                  onEdit={(key) =>
                    setContractModal({ mode: "edit", doc: contractDocs.find((doc) => doc.id === key) ?? null })
                  }
                  onDelete={(key) => setContractDelete(contractDocs.find((doc) => doc.id === key) ?? null)}
                  onViewFile={viewContractFile}
                />
              </div>

              <div hidden={tab !== "documents"} className={detailDocPanelClass(tab, "documents")}>
                <div className="space-y-3">
                  {canManage ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-2.5">
                      <DetailSelect
                        value={docType}
                        onValueChange={(v) => setDocType(v === "other" ? "other" : "national_id_scan")}
                        placeholder="Chọn loại hồ sơ..."
                        options={[
                          { value: "national_id_scan", label: "Ảnh CCCD" },
                          { value: "other", label: "Tài liệu khác" },
                        ]}
                        searchable={false}
                        className="w-[9.5rem]"
                      />
                      <Input
                        value={docTitle}
                        onChange={(e) => setDocTitle(e.target.value)}
                        placeholder={t("field.title")}
                        className="h-8 min-w-[9rem] flex-1 text-xs"
                      />
                      <DetailFilePicker file={docFile} onChange={setDocFile} />
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-xs"
                        disabled={uploadingTab === "documents" || !docFile}
                        onClick={() =>
                          void handleUploadDoc({
                            tabKey: "documents",
                            documentType: docType,
                            title: docTitle || null,
                            file: docFile,
                            onDone: () => {
                              setDocTitle("");
                              setDocFile(null);
                            },
                          })
                        }
                      >
                        {uploadingTab === "documents" ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        Tải lên
                      </Button>
                    </div>
                  ) : null}
                  {attachmentGroups.length ? (
                    <DetailDocGroups
                      tabKey="documents"
                      groups={attachmentGroups}
                      canManage={canManage}
                      busyDocId={busyDocId}
                      uploadingTab={uploadingTab}
                      subtitleFor={(doc) => {
                        const title = doc.title?.trim();
                        return title && title !== doc.fileName ? title : null;
                      }}
                      onDelete={(id) => void handleDeleteDoc(id)}
                      onUpload={(group, file) => {
                        const type = group.upload.documentType;
                        // "other" requires a title: reuse the bar's title if typed, else the file name.
                        const title =
                          type === "other" ? docTitle.trim() || file.name.replace(/\.[^.]+$/, "") : null;
                        void handleUploadDoc({
                          tabKey: "documents:" + group.key,
                          documentType: type,
                          title,
                          file,
                          onDone: () => {},
                        });
                      }}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{t("hr.detail.noDocuments")}</p>
                  )}
                </div>
              </div>
            </div>

            <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-[#e2e8f0] bg-[#fafafa] px-4 py-2.5 dark:border-border dark:bg-muted/20 sm:px-6 sm:py-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-[8px] border-[#cbd5e1] bg-white text-[#0f172a] hover:bg-slate-50 dark:border-border dark:bg-background dark:text-foreground"
                onClick={() => onOpenChange(false)}
              >
                {t("common.close")}
              </Button>
              {onEdit && employeeId ? (
                <Button
                  type="button"
                  className="rounded-[8px] border-[#0f172a] bg-[#0f172a] text-white hover:bg-[#1e293b] dark:border-primary dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit(employeeId);
                  }}
                >
                  <Pencil className="size-4" />
                  {t("hr.list.action.editProfile")}
                </Button>
              ) : null}
            </footer>
          </div>
        </div>
      ) : null}
      <ContractFormDialog
        open={contractModal !== null}
        onOpenChange={(next) => {
          if (!next) setContractModal(null);
        }}
        mode={contractModal?.mode ?? "create"}
        initial={contractModalInitial}
        contractTypeOptions={contractTypes.map((ct) => ({ value: ct.code, label: ct.name }))}
        employeeLabel={employee ? employee.name + " · " + employee.code : undefined}
        onSubmit={handleContractSubmit}
      />
      <ConfirmDeleteDialog
        open={contractDelete !== null}
        label={contractDelete?.contractNo || contractDelete?.contractTypeName || "hợp đồng"}
        deleting={contractBusyKey !== null}
        onOpenChange={(next) => {
          if (!next) setContractDelete(null);
        }}
        onConfirm={() => void handleContractDelete()}
      />
    </AppDialog>
  );
}

type DetailDocGroup = {
  key: string;
  label: string;
  docs: EmployeeDocument[];
  /** Upload params used by the group's inline "Thêm file" tile. */
  upload: {
    documentType: EmployeeDocumentType;
    title?: string | null;
    contractType?: LaborContractType | null;
  };
};

function normalizeGroupKey(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase();
}

function isImageDocument(doc: EmployeeDocument) {
  if (doc.contentType) return doc.contentType.startsWith("image/");
  return /\.(jpe?g|png|gif|webp|bmp|heic)$/i.test(doc.fileName ?? "");
}

function documentExtensionLabel(doc: EmployeeDocument) {
  const match = /\.([a-z0-9]{1,5})$/i.exec((doc.fileName ?? "").trim());
  if (match) return match[1].toUpperCase();
  if (doc.contentType === "application/pdf") return "PDF";
  return "";
}

type EducationLevelLike = Pick<EducationLevel, "id" | "name"> & { rankOrder?: number };

/** Diploma groups: employee education levels first (saved order), then extra diploma titles. */
function buildDiplomaGroups(
  employee: Employee,
  diplomas: EmployeeDocument[],
  catalog: EducationLevel[],
): DetailDocGroup[] {
  const groups: DetailDocGroup[] = [];
  const byKey = new Map<string, DetailDocGroup>();
  const addGroup = (label: string) => {
    const key = normalizeGroupKey(label) || "khác";
    let group = byKey.get(key);
    if (!group) {
      group = {
        key,
        label: label.trim() || "Khác",
        docs: [],
        upload: { documentType: "diploma", title: label.trim() || null },
      };
      byKey.set(key, group);
      groups.push(group);
    }
    return group;
  };

  const levelsById = new Map<string, EducationLevelLike>(
    (employee.educationLevels ?? []).map((level) => [level.id, level] as const),
  );
  const orderedLevels: EducationLevelLike[] = [];
  if (employee.educationLevelIds?.length) {
    for (const id of employee.educationLevelIds) {
      const level = levelsById.get(id);
      if (level) orderedLevels.push(level);
    }
    for (const level of employee.educationLevels ?? []) {
      if (!orderedLevels.includes(level)) orderedLevels.push(level);
    }
  } else {
    orderedLevels.push(
      ...[...(employee.educationLevels ?? [])].sort((a, b) => (a.rankOrder ?? 0) - (b.rankOrder ?? 0)),
    );
  }
  for (const level of orderedLevels) {
    if (level.name.trim()) addGroup(level.name);
  }

  const matchCatalog = [...catalog, ...(employee.educationLevels ?? [])];
  for (const doc of diplomas) {
    const title = (doc.title ?? "").trim();
    const key = normalizeGroupKey(title);
    let group = key ? byKey.get(key) : undefined;
    if (!group && key) {
      // Same rule as the edit form: "Đại học - ..." belongs to the "Đại học" level.
      let best: DetailDocGroup | undefined;
      for (const candidate of groups) {
        if (!key.startsWith(candidate.key)) continue;
        const next = key.charAt(candidate.key.length);
        if (/[\p{L}\p{N}]/u.test(next)) continue;
        if (!best || candidate.key.length > best.key.length) best = candidate;
      }
      if (!best) {
        const level = matchCatalog.find((item) => normalizeGroupKey(item.name) === key);
        if (level) best = byKey.get(normalizeGroupKey(level.name));
      }
      group = best;
    }
    (group ?? addGroup(title || "Khác")).docs.push(doc);
  }
  return groups;
}


function buildAttachmentGroups(docs: EmployeeDocument[]): DetailDocGroup[] {
  const groups: DetailDocGroup[] = [];
  const order: Array<{ type: "national_id_scan" | "other"; label: string }> = [
    { type: "national_id_scan", label: "Ảnh CCCD" },
    { type: "other", label: "Tài liệu khác" },
  ];
  for (const { type, label } of order) {
    const list = docs.filter((doc) => doc.documentType === type);
    if (!list.length) continue;
    groups.push({ key: type, label, docs: list, upload: { documentType: type, title: null } });
  }
  const rest = docs.filter((doc) => doc.documentType !== "national_id_scan" && doc.documentType !== "other");
  if (rest.length) {
    groups.push({ key: "rest", label: "Khác", docs: rest, upload: { documentType: "other", title: null } });
  }
  return groups;
}

const DETAIL_DOC_ACCEPT = "image/jpeg,image/png,.pdf";

function DetailSelect({
  value,
  onValueChange,
  placeholder,
  options,
  className,
  ariaLabel,
  searchable = true,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
  className?: string;
  ariaLabel?: string;
  searchable?: boolean;
}) {
  return (
    <SearchableSelect
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder={placeholder}
      size="sm"
      searchable={searchable}
      className={className}
      aria-label={ariaLabel ?? placeholder}
    />
  );
}

function DetailFilePicker({
  file,
  onChange,
  disabled,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      className={cn(
        "inline-flex h-8 min-w-0 max-w-[15rem] items-center rounded-lg border border-dashed border-input bg-background text-xs text-muted-foreground transition-colors hover:bg-muted/50",
        file && "border-solid text-foreground",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={DETAIL_DOC_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0] ?? null;
          e.target.value = "";
          if (picked) onChange(picked);
        }}
      />
      <button
        type="button"
        className="inline-flex h-full min-w-0 flex-1 items-center gap-1.5 rounded-lg px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={file?.name}
        onClick={() => inputRef.current?.click()}
      >
        <Paperclip className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
        <span className="truncate">{file ? file.name : "Chọn file (ảnh / PDF)"}</span>
      </button>
      {file ? (
        <button
          type="button"
          className="mr-1.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Bỏ chọn file"
          title="Bỏ chọn file"
          onClick={() => onChange(null)}
        >
          <X className="size-3" strokeWidth={2.25} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

function DetailDocTile({
  doc,
  subtitle,
  canManage,
  busy,
  onDelete,
}: {
  doc: EmployeeDocument;
  subtitle?: string | null;
  canManage: boolean;
  busy: boolean;
  onDelete: () => void;
}) {
  const imageSrc = isImageDocument(doc) ? doc.downloadUrl?.trim() || undefined : undefined;
  const ext = documentExtensionLabel(doc);
  const name = doc.fileName || "—";

  const preview = imageSrc ? (
    <img src={imageSrc} alt="" className="size-full object-cover" loading="lazy" />
  ) : (
    <span
      className={cn(
        "flex size-full flex-col items-center justify-center gap-1",
        isImageDocument(doc) ? "bg-muted/50 text-muted-foreground" : "bg-blue-50/70 text-blue-600 dark:bg-blue-950/30",
      )}
      aria-hidden
    >
      <FileText className="size-4 shrink-0" strokeWidth={1.75} />
      {ext ? <span className="text-[11px] font-semibold leading-none">{ext}</span> : null}
    </span>
  );

  return (
    <li className="relative w-[132px] overflow-hidden rounded-lg border border-border bg-card">
      {doc.downloadUrl ? (
        <a
          href={doc.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block h-[84px] w-full cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          aria-label={name}
          title={subtitle ? name + " · " + subtitle : name}
        >
          {preview}
        </a>
      ) : (
        <div className="relative block h-[84px] w-full overflow-hidden" title={name}>
          {preview}
        </div>
      )}
      {canManage ? (
        <button
          type="button"
          className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/65 text-white transition-colors hover:bg-slate-900/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70"
          aria-label="Xóa file"
          title="Xóa file"
          disabled={busy}
          onClick={onDelete}
        >
          {busy ? (
            <Loader2 className="size-3 animate-spin" aria-hidden />
          ) : (
            <X className="size-3" strokeWidth={2.25} aria-hidden />
          )}
        </button>
      ) : null}
      <div className="border-t border-border/60 px-2 py-1.5">
        <p className="truncate text-xs font-medium text-foreground" title={name}>
          {name}
        </p>
        {subtitle ? (
          <p className="truncate text-[10.5px] leading-tight text-muted-foreground" title={subtitle}>
            {subtitle}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function DetailDocAddTile({ busy, onPick }: { busy: boolean; onPick: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <li className="flex w-[132px]">
      <input
        ref={inputRef}
        type="file"
        accept={DETAIL_DOC_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0] ?? null;
          e.target.value = "";
          if (picked) onPick(picked);
        }}
      />
      <button
        type="button"
        disabled={busy}
        className={cn(
          "flex min-h-[116px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-xs font-medium text-slate-600 transition-colors",
          "hover:border-slate-400 hover:bg-slate-100/80",
          "dark:border-border dark:bg-sunk dark:text-muted-foreground dark:hover:bg-card",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-wait disabled:opacity-70",
        )}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? (
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
        ) : (
          <Upload className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        )}
        <span>Thêm file</span>
      </button>
    </li>
  );
}

function DetailDocGroups({
  tabKey,
  groups,
  canManage,
  busyDocId,
  uploadingTab,
  subtitleFor,
  onDelete,
  onUpload,
}: {
  tabKey: string;
  groups: DetailDocGroup[];
  canManage: boolean;
  busyDocId: string | null;
  uploadingTab: string | null;
  subtitleFor?: (doc: EmployeeDocument) => string | null;
  onDelete: (documentId: string) => void;
  onUpload: (group: DetailDocGroup, file: File) => void;
}) {
  return (
    <div className="space-y-2.5">
      {groups.map((group) => (
        <section key={group.key} className="rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="mb-2.5 flex items-center gap-2">
            <h4 className="truncate text-[13px] font-semibold text-foreground" title={group.label}>
              {group.label}
            </h4>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold leading-none text-muted-foreground">
              {group.docs.length}
            </span>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {group.docs.map((doc) => (
              <DetailDocTile
                key={doc.id}
                doc={doc}
                subtitle={subtitleFor?.(doc) ?? null}
                canManage={canManage}
                busy={busyDocId === doc.id}
                onDelete={() => onDelete(doc.id)}
              />
            ))}
            {canManage ? (
              <DetailDocAddTile
                busy={uploadingTab === tabKey + ":" + group.key}
                onPick={(file) => onUpload(group, file)}
              />
            ) : null}
          </ul>
        </section>
      ))}
    </div>
  );
}

function SidebarAvatar({ employee }: { employee: Employee }) {
  const colors = avatarStyle(employee.name);
  const src = employee.avatarDataUrl || employee.avatarUrl || undefined;
  return (
    <Avatar className="size-10 shrink-0 after:hidden" style={{ width: 40, height: 40 }}>
      {src ? <AvatarImage src={src} alt={employee.name} /> : null}
      <AvatarFallback
        className="rounded-full text-sm font-bold"
        style={{ background: colors.bg, color: colors.fg }}
      >
        {getInitials(employee.name)}
      </AvatarFallback>
    </Avatar>
  );
}

function SidebarNavGroup({
  label,
  ids,
  tab,
  onSelect,
  labelFor,
  counts,
}: {
  label: string;
  ids: readonly TabId[];
  tab: TabId;
  onSelect: (id: TabId) => void;
  labelFor: (id: TabId) => string;
  counts?: Partial<Record<TabId, number>>;
}) {
  return (
    <div className="flex shrink-0 gap-1 sm:flex-col sm:gap-0">
      <p className="hidden px-2.5 pt-1.5 pb-1 text-[10.5px] font-bold tracking-[0.06em] text-[#94a3b8] uppercase sm:block">
        {label}
      </p>
      {ids.map((id) => {
        const Icon = TAB_META[id].icon;
        const active = tab === id;
        const count = counts?.[id];
        return (
          <button
            key={id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect(id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-[8px] border px-2.5 py-[7px] text-left text-[13px] whitespace-nowrap transition-colors sm:mb-0.5 sm:w-full",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              active
                ? "border-[#e2e8f0] bg-white font-semibold text-[#0f172a] shadow-[0_1px_3px_rgba(15,23,42,0.07)] dark:border-border dark:bg-background dark:text-foreground"
                : "border-transparent font-medium text-[#475569] hover:bg-slate-200/50 hover:text-[#0f172a] dark:text-muted-foreground dark:hover:bg-muted/60 dark:hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4 shrink-0", TAB_ICON_CLASS[id])} strokeWidth={1.75} aria-hidden />
            <span className="min-w-0 flex-1 truncate">{labelFor(id)}</span>
            {count !== undefined ? (
              <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#e2e8f0] px-1.5 py-px text-[11px] leading-[1.35] font-semibold text-[#475569] tabular-nums dark:bg-muted dark:text-muted-foreground">
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{title}</h4>
      {children}
    </section>
  );
}

function InfoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("grid grid-cols-1 gap-x-7 gap-y-[18px] sm:grid-cols-2", className)}>{children}</dl>;
}

/** Empty = missing, "" or the "—" placeholder (string or the muted span from formatCellValue). */
function isEmptyDetailValue(value: ReactNode): boolean {
  if (value === null || value === undefined || value === false || value === "") return true;
  if (typeof value === "string") return value.trim() === "" || value.trim() === "—";
  if (isValidElement<{ children?: ReactNode }>(value)) {
    const child = value.props.children;
    return typeof child === "string" && child.trim() === "—";
  }
  return false;
}

function InfoField({
  label,
  value,
  wide,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
}) {
  const empty = isEmptyDetailValue(value);
  return (
    <div className={cn("min-w-0 border-b border-dashed border-[#e2e8f0] pb-2.5 dark:border-border", wide && "sm:col-span-2")}>
      <dt className="mb-1 text-[11.5px] text-[#64748b] dark:text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-[14px] leading-snug break-words",
          empty ? "font-normal text-[#94a3b8]" : "font-semibold text-[#0f172a] dark:text-foreground",
        )}
      >
        {empty ? "Chưa cập nhật" : value}
      </dd>
    </div>
  );
}
function EmployeeAvatarPreview({
  employee,
  canEdit,
  onChanged,
}: {
  employee: Employee;
  canEdit: boolean;
  onChanged: () => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const colors = avatarStyle(employee.name);
  const src = employee.avatarDataUrl || employee.avatarUrl || undefined;

  async function handlePick(file?: File | null) {
    if (!file) return;
    const err = validateUploadFile(file, "employee_avatar");
    if (err) {
      toast.error(err);
      return;
    }
    setBusy(true);
    try {
      await uploadAndSetEmployeeAvatar(employee.id, file);
      await onChanged();
      toast.success("Đã cập nhật ảnh");
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Tải ảnh thất bại"));
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    try {
      await clearEmployeeAvatar(employee.id);
      await onChanged();
      toast.success("Đã xóa ảnh");
    } catch (e) {
      toast.error(uploadErrorMessage(e, "Xóa ảnh thất bại"));
    } finally {
      setBusy(false);
    }
  }

  const helperText = employee.avatarFileName || (src ? "Đã có ảnh" : "PNG, JPG tối đa 10 MB");

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3 dark:border-border dark:bg-muted/30">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-12 shrink-0 after:hidden" style={{ width: 48, height: 48 }}>
          {src ? <AvatarImage src={src} alt={employee.name} /> : null}
          <AvatarFallback
            className="rounded-full text-sm font-semibold"
            style={{ background: colors.bg, color: colors.fg }}
          >
            {getInitials(employee.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-[#0f172a] dark:text-foreground">Ảnh đại diện</p>
          <p className="truncate text-[12px] text-[#64748b] dark:text-muted-foreground" title={helperText}>
            {helperText}
          </p>
        </div>
      </div>
      {canEdit ? (
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void handlePick(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 rounded-[7px] border-[#cbd5e1] bg-white px-2.5 text-[12px] font-medium text-[#0f172a] hover:bg-slate-50 dark:border-border dark:bg-background dark:text-foreground"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            Đổi ảnh
          </Button>
          {src ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 rounded-[7px] px-2.5 text-[12px] font-medium text-[#dc2626] hover:bg-red-50 hover:text-[#dc2626] dark:text-destructive"
              disabled={busy}
              onClick={() => void handleRemove()}
            >
              Xóa
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
