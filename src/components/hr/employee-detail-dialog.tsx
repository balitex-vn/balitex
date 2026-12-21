"use client";

import { useMemo, useRef, useState } from "react";
import { ExternalLink, Loader2, Pencil, Trash2, Upload, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  AppDialog,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Employee,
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
  canManage = false,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string | null;
  orgUnits: OrgUnit[];
  contractTypes?: ContractType[];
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
                  {employee.educationLevels?.length ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs font-medium text-muted-foreground">
                        {t("catalog.educationLevels")}
                      </span>
                      {employee.educationLevels.map((level) => (
                        <Badge key={level.id} variant="secondary">
                          {level.name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  {canManage ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-border/60 bg-background/60 p-2">
                      <Input
                        value={diplomaTitle}
                        onChange={(e) => setDiplomaTitle(e.target.value)}
                        placeholder={t("hr.wizard.diplomaName")}
                        className="h-8 min-w-[10rem] flex-1 text-xs"
                      />
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,.pdf"
                        onChange={(e) => setDiplomaFile(e.target.files?.[0] ?? null)}
                        className="h-8 w-52 text-xs"
                      />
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
                  {employeeDiplomas.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[28rem] text-sm">
                        <thead>
                          <tr className="border-b text-left text-xs text-muted-foreground">
                            <th className="pb-2 pr-3">{t("hr.wizard.diplomaName")}</th>
                            <th className="pb-2 pr-3">{t("field.fileName")}</th>
                            {canManage ? <th className="pb-2 text-right">{t("common.actions")}</th> : null}
                          </tr>
                        </thead>
                        <tbody>
                          {employeeDiplomas.map((doc) => (
                            <tr key={doc.id} className="border-b border-border/50">
                              <td className="py-2 pr-3">{doc.title || "—"}</td>
                              <td className="py-2 pr-3 font-mono text-xs">
                                {doc.downloadUrl ? (
                                  <a
                                    href={doc.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                  >
                                    {doc.fileName}
                                    <ExternalLink className="size-3" />
                                  </a>
                                ) : (
                                  doc.fileName || "—"
                                )}
                              </td>
                              {canManage ? (
                                <td className="py-2 text-right">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    disabled={busyDocId === doc.id}
                                    aria-label="Xóa file"
                                    onClick={() => void handleDeleteDoc(doc.id)}
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </td>
                              ) : null}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-border/60 bg-background/60 p-2">
                      <select
                        value={contractType}
                        onChange={(e) => setContractType(e.target.value)}
                        className="h-8 min-w-[11rem] flex-1 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="">— {t("entity.contractType")} —</option>
                        {contractTypes.map((ct) => (
                          <option key={ct.code} value={ct.code}>
                            {ct.name}
                          </option>
                        ))}
                      </select>
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,.pdf"
                        onChange={(e) => setContractFile(e.target.files?.[0] ?? null)}
                        className="h-8 w-52 text-xs"
                      />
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
                  {employeeContracts.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[28rem] text-sm">
                        <thead>
                          <tr className="border-b text-left text-xs text-muted-foreground">
                            <th className="pb-2 pr-3">{t("entity.contractType")}</th>
                            <th className="pb-2 pr-3">{t("field.fileName")}</th>
                            {canManage ? <th className="pb-2 text-right">{t("common.actions")}</th> : null}
                          </tr>
                        </thead>
                        <tbody>
                          {employeeContracts.map((doc) => (
                            <tr key={doc.id} className="border-b border-border/50">
                              <td className="py-2 pr-3">{doc.contractTypeName || doc.title || "—"}</td>
                              <td className="py-2 pr-3 font-mono text-xs">
                                {doc.downloadUrl ? (
                                  <a
                                    href={doc.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                  >
                                    {doc.fileName}
                                    <ExternalLink className="size-3" />
                                  </a>
                                ) : (
                                  doc.fileName || "—"
                                )}
                              </td>
                              {canManage ? (
                                <td className="py-2 text-right">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    disabled={busyDocId === doc.id}
                                    aria-label="Xóa file"
                                    onClick={() => void handleDeleteDoc(doc.id)}
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </td>
                              ) : null}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-border/60 bg-background/60 p-2">
                      <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value as "national_id_scan" | "other")}
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="national_id_scan">{enumLabel(t, "documentType", "national_id_scan")}</option>
                        <option value="other">{enumLabel(t, "documentType", "other")}</option>
                      </select>
                      <Input
                        value={docTitle}
                        onChange={(e) => setDocTitle(e.target.value)}
                        placeholder={t("field.title")}
                        className="h-8 min-w-[9rem] flex-1 text-xs"
                      />
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,.pdf"
                        onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                        className="h-8 w-48 text-xs"
                      />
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
                  {employeeDocs.length ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[32rem] text-sm">
                        <thead>
                          <tr className="border-b text-left text-xs text-muted-foreground">
                            <th className="pb-2 pr-3">{t("field.documentType")}</th>
                            <th className="pb-2 pr-3">{t("field.title")}</th>
                            <th className="pb-2 pr-3">{t("field.fileName")}</th>
                            {canManage ? <th className="pb-2 text-right">{t("common.actions")}</th> : null}
                          </tr>
                        </thead>
                        <tbody>
                          {employeeDocs.map((doc) => (
                            <tr key={doc.id} className="border-b border-border/50">
                              <td className="py-2 pr-3">{enumLabel(t, "documentType", doc.documentType)}</td>
                              <td className="py-2 pr-3">{doc.title || "—"}</td>
                              <td className="py-2 pr-3 font-mono text-xs">
                                {doc.downloadUrl ? (
                                  <a
                                    href={doc.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                  >
                                    {doc.fileName}
                                    <ExternalLink className="size-3" />
                                  </a>
                                ) : (
                                  doc.fileName || "—"
                                )}
                              </td>
                              {canManage ? (
                                <td className="py-2 text-right">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    disabled={busyDocId === doc.id}
                                    aria-label="Xóa file"
                                    onClick={() => void handleDeleteDoc(doc.id)}
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </td>
                              ) : null}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
