import type {
  ContractMetadataInput,
  EmployeeDocument,
  LaborContractType,
} from "@/types/employees";

/** Contract metadata edited in the contract modal (dates are ISO `yyyy-mm-dd` or ""). */
export type ContractFields = {
  contractNo: string;
  contractType: string;
  signedDate: string;
  effectiveDate: string;
  expiryDate: string;
  /** Digits only, "" = empty. */
  contractSalary: string;
  contractStatus: string;
  notes: string;
};

/** Result of the contract modal. */
export type ContractModalResult = ContractFields & {
  /** Newly picked file (replaces the current file). */
  file: File | null;
  /** User removed the current file and did not pick a new one. */
  removeFile: boolean;
};

/** One contract row in the employee form (create / edit), staged until save. */
export type StagedContract = ContractFields & {
  key: string;
  /** Saved document id (edit mode); null for contracts added in this session. */
  documentId: string | null;
  fileName: string | null;
  downloadUrl: string | null;
  hasFile: boolean;
  file: File | null;
  removeFile: boolean;
  deleted: boolean;
  dirty: boolean;
};

export const CONTRACT_STATUS_OPTIONS = [
  "Đang hiệu lực",
  "Đang hoạt động",
  "Chưa hiệu lực",
  "Hết hạn",
  "Đã thanh lý",
  "Đã chấm dứt",
] as const;

export function emptyContractFields(): ContractFields {
  return {
    contractNo: "",
    contractType: "",
    signedDate: "",
    effectiveDate: "",
    expiryDate: "",
    contractSalary: "",
    contractStatus: "",
    notes: "",
  };
}

export function contractFieldsFromDoc(doc: EmployeeDocument): ContractFields {
  return {
    contractNo: doc.contractNo ?? "",
    contractType: doc.contractType ?? "",
    signedDate: doc.signedDate ?? "",
    effectiveDate: doc.effectiveDate ?? "",
    expiryDate: doc.expiryDate ?? "",
    contractSalary: doc.contractSalary != null ? String(doc.contractSalary) : "",
    contractStatus: doc.contractStatus ?? "",
    notes: doc.notes ?? "",
  };
}

export function contractDocHasFile(doc: EmployeeDocument): boolean {
  return Boolean(doc.downloadUrl) || Boolean(doc.fileName && doc.byteSize != null);
}

export function stagedContractFromDoc(doc: EmployeeDocument): StagedContract {
  const hasFile = contractDocHasFile(doc);
  return {
    ...contractFieldsFromDoc(doc),
    key: `doc-${doc.id}`,
    documentId: doc.id,
    fileName: hasFile ? doc.fileName : null,
    downloadUrl: doc.downloadUrl ?? null,
    hasFile,
    file: null,
    removeFile: false,
    deleted: false,
    dirty: false,
  };
}

export function newStagedContract(result: ContractModalResult): StagedContract {
  const { file, removeFile: _removeFile, ...fields } = result;
  void _removeFile;
  return {
    ...fields,
    key: `new-${Math.random().toString(36).slice(2, 11)}`,
    documentId: null,
    fileName: file ? file.name : null,
    downloadUrl: null,
    hasFile: false,
    file,
    removeFile: false,
    deleted: false,
    dirty: false,
  };
}

export function applyModalResultToStaged(row: StagedContract, result: ContractModalResult): StagedContract {
  const { file, removeFile, ...fields } = result;
  const next: StagedContract = { ...row, ...fields, dirty: true };
  if (file) {
    next.file = file;
    next.removeFile = false;
  } else if (removeFile) {
    next.file = null;
    next.removeFile = row.hasFile;
  }
  return next;
}

function textOrNull(value: string): string | null {
  const t = value.trim();
  return t ? t : null;
}

export function contractMetadataBody(fields: ContractFields): ContractMetadataInput & {
  contractType: LaborContractType | null;
} {
  const salary = fields.contractSalary.replace(/\D/g, "");
  return {
    contractType: (fields.contractType || null) as LaborContractType | null,
    contractNo: textOrNull(fields.contractNo),
    signedDate: textOrNull(fields.signedDate),
    effectiveDate: textOrNull(fields.effectiveDate),
    expiryDate: textOrNull(fields.expiryDate),
    contractSalary: salary ? Number(salary) : null,
    contractStatus: textOrNull(fields.contractStatus),
    notes: textOrNull(fields.notes),
  };
}

/** dd/mm/yyyy */
export function formatContractDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export function formatContractRange(from: string | null | undefined, to: string | null | undefined): string {
  const a = formatContractDate(from);
  const b = formatContractDate(to);
  if (a && b) return `${a} – ${b}`;
  if (a) return `${a} – Không thời hạn`;
  if (b) return `– ${b}`;
  return "—";
}

export function contractStatusTone(status: string | null | undefined): "green" | "amber" | "slate" | "red" {
  const s = (status ?? "").trim().toLowerCase();
  if (!s) return "slate";
  if (s.includes("chưa")) return "amber";
  if (s.includes("hết hạn") || s.includes("thanh lý") || s.includes("chấm dứt") || s.includes("hủy")) return "slate";
  if (s.includes("hiệu lực") || s.includes("hoạt động")) return "green";
  return "slate";
}

export function sortContractDocs(docs: EmployeeDocument[]): EmployeeDocument[] {
  return docs
    .filter((doc) => doc.documentType === "labor_contract")
    .slice()
    .sort((a, b) => {
      const ae = a.effectiveDate ?? a.signedDate ?? "";
      const be = b.effectiveDate ?? b.signedDate ?? "";
      if (ae !== be) return be.localeCompare(ae);
      return (b.uploadedAt ?? "").localeCompare(a.uploadedAt ?? "");
    });
}
