import type {
  Employee,
  EmployeeDocument,
  EmployeeDocumentType,
  LaborContractType,
} from "@/types/employees";

const STORAGE_KEY = "balitex.prototypeFiles.v1";

type StoredDocument = Pick<
  EmployeeDocument,
  | "id"
  | "employeeId"
  | "documentType"
  | "title"
  | "contractType"
  | "contractTypeName"
  | "fileName"
  | "uploadedAt"
> & {
  /** In-browser image preview when file bytes are not on a CDN (metadata upload mode). */
  previewDataUrl?: string;
};

type EmployeePrototypeFiles = {
  avatarFileName?: string;
  avatarDataUrl?: string;
  documents: StoredDocument[];
};

type StoreShape = Record<string, EmployeePrototypeFiles>;

function readStore(): StoreShape {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoreShape;
  } catch {
    return {};
  }
}

function writeStore(store: StoreShape) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function slot(employeeId: string): EmployeePrototypeFiles {
  const store = readStore();
  return store[employeeId] ?? { documents: [] };
}

function putSlot(employeeId: string, value: EmployeePrototypeFiles) {
  const store = readStore();
  if (!value.avatarFileName && !value.avatarDataUrl && value.documents.length === 0) {
    delete store[employeeId];
  } else {
    store[employeeId] = value;
  }
  writeStore(store);
}

export function isPrototypeDocumentId(id: string): boolean {
  return id.startsWith("proto-");
}

export function applyPrototypeEmployeeOverlay(employee: Employee): Employee {
  const data = slot(employee.id);
  if (!data.avatarFileName && !data.avatarDataUrl) return employee;
  return {
    ...employee,
    avatarFileName: data.avatarFileName ?? employee.avatarFileName ?? null,
    avatarDataUrl: data.avatarDataUrl ?? employee.avatarDataUrl ?? null,
  };
}

function prototypeDocumentAsEmployeeDocument(row: StoredDocument): EmployeeDocument {
  return {
    ...row,
    contentType: null,
    byteSize: null,
    downloadUrl: row.previewDataUrl ?? null,
  };
}

export function mergePrototypeDocuments(
  employeeId: string,
  documents: EmployeeDocument[],
): EmployeeDocument[] {
  const extra = slot(employeeId).documents;
  if (!extra.length) return documents;
  const apiIds = new Set(documents.map((d) => d.id));
  const merged = [...documents];
  for (const doc of extra) {
    if (!apiIds.has(doc.id)) merged.push(prototypeDocumentAsEmployeeDocument(doc));
  }
  return merged.sort((a, b) => Date.parse(b.uploadedAt ?? "") - Date.parse(a.uploadedAt ?? ""));
}

export function savePrototypeAvatar(
  employeeId: string,
  avatarFileName: string,
  avatarDataUrl: string,
) {
  const current = slot(employeeId);
  putSlot(employeeId, {
    ...current,
    avatarFileName: avatarFileName.trim() || undefined,
    avatarDataUrl: avatarDataUrl.trim() || undefined,
  });
}

export function clearPrototypeAvatar(employeeId: string) {
  const current = slot(employeeId);
  putSlot(employeeId, {
    ...current,
    avatarFileName: undefined,
    avatarDataUrl: undefined,
  });
}

export function addPrototypeDocument(params: {
  employeeId: string;
  documentType: EmployeeDocumentType;
  title?: string | null;
  contractType?: LaborContractType | null;
  contractTypeName?: string | null;
  fileName: string;
  previewDataUrl?: string;
}): EmployeeDocument {
  const id = `proto-${crypto.randomUUID()}`;
  const uploadedAt = new Date().toISOString();
  const row: StoredDocument = {
    id,
    employeeId: params.employeeId,
    documentType: params.documentType,
    title: params.title ?? null,
    contractType: params.contractType ?? null,
    contractTypeName: params.contractTypeName ?? null,
    fileName: params.fileName,
    uploadedAt,
    previewDataUrl: params.previewDataUrl?.trim() || undefined,
  };
  const current = slot(params.employeeId);
  putSlot(params.employeeId, {
    ...current,
    documents: [row, ...current.documents],
  });
  return prototypeDocumentAsEmployeeDocument(row);
}

export function removePrototypeDocument(employeeId: string, documentId: string): boolean {
  if (!isPrototypeDocumentId(documentId)) return false;
  const current = slot(employeeId);
  const next = current.documents.filter((d) => d.id !== documentId);
  if (next.length === current.documents.length) return false;
  putSlot(employeeId, { ...current, documents: next });
  return true;
}