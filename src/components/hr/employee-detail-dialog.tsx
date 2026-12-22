"use client";

import { useMemo, useRef, useState } from "react";
import { FileText, Loader2, Paperclip, Pencil, Upload, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import {
  AppDialog,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import {
  clearEmployeeAvatar,
  deleteEmployeeDocument,
  uploadAndCreateEmployeeDocument,
  uploadAndSetEmployeeAvatar,
  uploadErrorMessage,
  validateUploadFile,
} from "@/lib/files/upload";
import { useAuthStore } from "@/stores/auth-store";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { orgPlacementLabels } from "@/lib/hr/employee-profile";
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
  orgUnits,
  contractTypes = [],
  educationLevels = [],
  canManage = false,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string | null;
  orgUnits: OrgUnit[];
  contractTypes?: ContractType[];
  educationLevels?: EducationLevel[];
  canManage?: boolean;
  onEdit?: (id: string) => void;
}) {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<TabId>("identity");
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [uploadingTab, setUploadingTab] = useState<string | null>(null);
  const [diplomaTitle, setDiplomaTitle] = useState("");
  const [diplomaFile, setDiplomaFile] = useState<File | null>(null);
  const [contractType, setContractType] = useState("");
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<"national_id_scan" | "other">("national_id_scan");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  const { employee, loading, reload: reloadEmployee } = useEmployee(employeeId, open && Boolean(employeeId));
  const { documents, reload: reloadDocuments } = useEmployeeDocuments(employeeId, open && Boolean(employeeId));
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

  const contractGroups = useMemo(() => buildContractGroups(employeeContracts), [employeeContracts]);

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

  const placement = employee ? orgPlacementLabels(orgUnits, employee.orgUnitId) : null;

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
                    value={
                      <EmployeeAvatarPreview
                        employee={employee}
                        canEdit={canEditAvatar}
                        onChanged={async () => {
                          notifyApiResourceChanged("employees");
                          await reloadEmployee();
                        }}
                      />
                    }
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
                  <DialogDetailField label={t("field.jobTitleId")} value={employee.jobTitleName || "—"} />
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
                    value={managerLabel(employee.managerEmployeeId, employee.lineManagerName)}
                  />
                  <DialogDetailField
                    label={t("field.dottedManagerEmployeeId")}
                    value={managerLabel(employee.dottedManagerEmployeeId, employee.dottedLineManagerName)}
                  />
                  <DialogDetailField label={t("field.timekeeperId")} value={employee.timekeeperId || "—"} />
                  <DialogDetailField
                    label={t("field.shiftId")}
                    value={employee.shiftName || "—"}
                  />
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
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="contracts"
                className={detailTabPanelClass(tab, "contracts")}
              >
                <div className="space-y-3">
                  {canManage ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-2.5">
                      <DetailSelect
                        value={contractType}
                        onValueChange={setContractType}
                        placeholder="Chọn loại hợp đồng..."
                        options={contractTypes.map((ct) => ({ value: ct.code, label: ct.name }))}
                        className="min-w-[11rem] flex-1"
                      />
                      <DetailFilePicker file={contractFile} onChange={setContractFile} />
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-xs"
                        disabled={uploadingTab === "contracts" || !contractFile}
                        onClick={() => {
                          const ctName = contractTypes.find((c) => c.code === contractType)?.name ?? null;
                          void handleUploadDoc({
                            tabKey: "contracts",
                            documentType: "labor_contract",
                            title: ctName || contractFile?.name || null,
                            contractType: (contractType || null) as LaborContractType | null,
                            file: contractFile,
                            onDone: () => {
                              setContractType("");
                              setContractFile(null);
                            },
                          });
                        }}
                      >
                        {uploadingTab === "contracts" ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        Tải lên
                      </Button>
                    </div>
                  ) : null}
                  {contractGroups.length ? (
                    <DetailDocGroups
                      tabKey="contracts"
                      groups={contractGroups}
                      canManage={canManage}
                      busyDocId={busyDocId}
                      uploadingTab={uploadingTab}
                      onDelete={(id) => void handleDeleteDoc(id)}
                      onUpload={(group, file) =>
                        void handleUploadDoc({
                          tabKey: "contracts:" + group.key,
                          documentType: "labor_contract",
                          title: group.upload.title || file.name,
                          contractType: group.upload.contractType ?? null,
                          file,
                          onDone: () => {},
                        })
                      }
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{t("hr.detail.noContracts")}</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent
                keepMounted
                animated={false}
                value="documents"
                className={detailTabPanelClass(tab, "documents")}
              >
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
              </TabsContent>
              </div>
            </Tabs>
          </DialogFormBody>
        </DialogFormShell>
      ) : null}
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
  return /\.(jpe?g|png|gif|webp|bmp|heic)$/i.test(doc.fileName);
}

function documentExtensionLabel(doc: EmployeeDocument) {
  const match = /\.([a-z0-9]{1,5})$/i.exec(doc.fileName.trim());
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

function buildContractGroups(contracts: EmployeeDocument[]): DetailDocGroup[] {
  const groups: DetailDocGroup[] = [];
  const byKey = new Map<string, DetailDocGroup>();
  for (const doc of contracts) {
    const label = (doc.contractTypeName || doc.title || "Hợp đồng").trim();
    const key = doc.contractType ? "code:" + doc.contractType : "label:" + normalizeGroupKey(label);
    let group = byKey.get(key);
    if (!group) {
      group = {
        key,
        label,
        docs: [],
        upload: {
          documentType: "labor_contract",
          title: doc.contractTypeName || doc.title || null,
          contractType: doc.contractType ?? null,
        },
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.docs.push(doc);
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
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <Select value={value || null} items={options} onValueChange={(v) => onValueChange(v ?? "")}>
      <SelectTrigger size="sm" className={cn("h-8 text-xs", className)} aria-label={ariaLabel ?? placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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

  return (
    <span className="flex flex-wrap items-center gap-3">
      <Avatar className="size-12 shrink-0 after:hidden" style={{ width: 48, height: 48 }}>
        {src ? <AvatarImage src={src} alt={employee.name} /> : null}
        <AvatarFallback
          className="rounded-full text-sm font-semibold"
          style={{ background: colors.bg, color: colors.fg }}
        >
          {getInitials(employee.name)}
        </AvatarFallback>
      </Avatar>
      {canEdit ? (
        <span className="flex items-center gap-1.5">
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
            className="h-7 px-2 text-xs"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <Loader2 className="size-3 animate-spin" /> : <Upload className="size-3" />}
            Đổi ảnh
          </Button>
          {src ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-destructive"
              disabled={busy}
              onClick={() => void handleRemove()}
            >
              Xóa
            </Button>
          ) : null}
        </span>
      ) : (
        <span className="truncate font-mono text-xs text-muted-foreground">
          {employee.avatarFileName || (employee.avatarUrl ? "Đã có ảnh" : "—")}
        </span>
      )}
    </span>
  );
}
