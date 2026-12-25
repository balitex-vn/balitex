import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  apiPostForm,
  apiPut,
  ApiClientError,
} from "@/services/api";
import {
  addPrototypeDocument,
  applyPrototypeEmployeeOverlay,
  clearPrototypeAvatar,
  isPrototypeDocumentId,
  removePrototypeDocument,
  savePrototypeAvatar,
} from "@/lib/files/prototype-storage";
import type {
  AllowedUploadContentType,
  ContractMetadataInput,
  CreateEmployeeDocumentRequest,
  Employee,
  EmployeeDocument,
  EmployeeDocumentType,
  PresignUploadPurpose,
  PresignUploadResponse,
  UpdateEmployeeDocumentRequest,
} from "@/types/employees";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const AVATAR_MIME_TYPES: readonly AllowedUploadContentType[] = ["image/jpeg", "image/png"];
export const DOCUMENT_MIME_TYPES: readonly AllowedUploadContentType[] = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

export type UploadedFileMeta = {
  storageKey: string;
  fileName: string;
  contentType: AllowedUploadContentType;
  byteSize: number;
};

export function uploadErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function inferContentType(file: File): string {
  if (file.type) return file.type.toLowerCase();
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "";
}

export type FileUploadMode = "api" | "presign" | "metadata";

function fileUploadMode(): FileUploadMode {
  const mode = import.meta.env.VITE_FILE_UPLOAD_MODE;
  if (mode === "api" || mode === "presign" || mode === "metadata") return mode;
  // Real backend: multipart via Nest (same-origin /api/v1) — no R2 bucket CORS in the browser.
  if (import.meta.env.VITE_REAL_API === "true") return "api";
  if (import.meta.env.DEV) return "metadata";
  return "presign";
}

/** Prototype storage: file names + in-browser preview; no R2 upload. */
export function isMetadataFileUploadMode(): boolean {
  return fileUploadMode() === "metadata";
}

async function uploadEmployeeFileViaApi(params: {
  employeeId: string;
  purpose: PresignUploadPurpose;
  file: File;
  contentType: AllowedUploadContentType;
}): Promise<UploadedFileMeta> {
  const form = new FormData();
  form.append("file", params.file);
  form.append("employeeId", params.employeeId);
  form.append("purpose", params.purpose);
  form.append("filename", params.file.name);
  form.append("contentType", params.contentType);
  const result = await apiPostForm<UploadedFileMeta>("files/upload", form);
  return {
    storageKey: result.storageKey,
    fileName: result.fileName ?? params.file.name,
    contentType: params.contentType,
    byteSize: result.byteSize ?? params.file.size,
  };
}

export function validateUploadFile(file: File, purpose: PresignUploadPurpose): string | null {
  if (!file.size) return "File rỗng";
  if (file.size > MAX_UPLOAD_BYTES) return "File vượt quá 10 MB";
  const contentType = inferContentType(file);
  const allowed: readonly string[] =
    purpose === "employee_avatar" ? AVATAR_MIME_TYPES : DOCUMENT_MIME_TYPES;
  if (!allowed.includes(contentType)) {
    return purpose === "employee_avatar"
      ? "Chỉ hỗ trợ file JPG hoặc PNG"
      : "Chỉ hỗ trợ file JPG, PNG hoặc PDF";
  }
  return null;
}

export async function uploadEmployeeFile(params: {
  employeeId: string;
  purpose: PresignUploadPurpose;
  file: File;
}): Promise<UploadedFileMeta> {
  const { employeeId, purpose, file } = params;
  const validationError = validateUploadFile(file, purpose);
  if (validationError) throw new Error(validationError);

  const contentType = inferContentType(file) as AllowedUploadContentType;
  if (fileUploadMode() === "api") {
    return uploadEmployeeFileViaApi({ employeeId, purpose, file, contentType });
  }
  const presign = await apiPost<PresignUploadResponse>("files/presign-upload", {
    purpose,
    employeeId,
    filename: file.name,
    contentType,
    byteSize: file.size,
  });

  const headers = new Headers(presign.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", contentType);
  }

  const putRes = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers,
    body: file,
  });
  if (!putRes.ok) {
    throw new Error(`Tải file lên thất bại (HTTP ${putRes.status})`);
  }

  return {
    storageKey: presign.storageKey,
    fileName: file.name,
    contentType,
    byteSize: file.size,
  };
}

export async function uploadAndCreateEmployeeDocument(params: {
  employeeId: string;
  documentType: EmployeeDocumentType;
  title?: string | null;
  contractType?: CreateEmployeeDocumentRequest["contractType"];
  file: File;
}): Promise<EmployeeDocument> {
  if (isMetadataFileUploadMode()) {
    const contentType = inferContentType(params.file);
    const previewDataUrl =
      contentType.startsWith("image/") ? await readFileAsDataUrl(params.file) : undefined;
    return addPrototypeDocument({
      employeeId: params.employeeId,
      documentType: params.documentType,
      title: params.title ?? null,
      contractType: params.contractType ?? null,
      fileName: params.file.name,
      previewDataUrl,
    });
  }
  const uploaded = await uploadEmployeeFile({
    employeeId: params.employeeId,
    purpose: "employee_document",
    file: params.file,
  });
  const body: CreateEmployeeDocumentRequest = {
    documentType: params.documentType,
    title: params.title ?? null,
    contractType: params.contractType ?? null,
    storageKey: uploaded.storageKey,
    fileName: uploaded.fileName,
  };
  return apiPost<EmployeeDocument>(
    `employees/${encodeURIComponent(params.employeeId)}/documents`,
    body,
  );
}

export async function createEmployeeDocumentMetadata(params: {
  employeeId: string;
  documentType: EmployeeDocumentType;
  title?: string | null;
  contractType: NonNullable<CreateEmployeeDocumentRequest["contractType"]>;
  fileName?: string;
}): Promise<EmployeeDocument> {
  const body: CreateEmployeeDocumentRequest = {
    documentType: params.documentType,
    title: params.title ?? null,
    contractType: params.contractType,
    storageKey: null,
    fileName: params.fileName,
  };
  return apiPost<EmployeeDocument>(
    `employees/${encodeURIComponent(params.employeeId)}/documents`,
    body,
  );
}

function documentPath(employeeId: string, documentId?: string): string {
  const base = `employees/${encodeURIComponent(employeeId)}/documents`;
  return documentId ? `${base}/${encodeURIComponent(documentId)}` : base;
}

/** Create a labor contract record, with or without a file. */
export async function createEmployeeContract(params: {
  employeeId: string;
  title?: string | null;
  meta: ContractMetadataInput & { contractType?: CreateEmployeeDocumentRequest["contractType"] };
  file?: File | null;
}): Promise<EmployeeDocument> {
  const { employeeId, meta, file } = params;
  let uploaded: UploadedFileMeta | null = null;
  if (file && !isMetadataFileUploadMode()) {
    uploaded = await uploadEmployeeFile({ employeeId, purpose: "employee_document", file });
  }
  const body: CreateEmployeeDocumentRequest = {
    documentType: "labor_contract",
    title: params.title ?? null,
    ...meta,
    storageKey: uploaded?.storageKey ?? null,
    ...(uploaded
      ? { fileName: uploaded.fileName, contentType: uploaded.contentType, byteSize: uploaded.byteSize }
      : { fileName: file ? file.name : null }),
  };
  return apiPost<EmployeeDocument>(documentPath(employeeId), body);
}

/** Update contract metadata and optionally attach / replace / clear the file. */
export async function updateEmployeeContract(params: {
  employeeId: string;
  documentId: string;
  title?: string | null;
  meta: ContractMetadataInput & { contractType?: CreateEmployeeDocumentRequest["contractType"] };
  /** New file to attach or replace. */
  file?: File | null;
  /** Clear the current file (ignored when `file` is set). */
  clearFile?: boolean;
}): Promise<EmployeeDocument> {
  const { employeeId, documentId, meta, file } = params;
  const body: UpdateEmployeeDocumentRequest = { ...meta };
  if (params.title !== undefined) body.title = params.title;
  if (file && !isMetadataFileUploadMode()) {
    const uploaded = await uploadEmployeeFile({ employeeId, purpose: "employee_document", file });
    body.storageKey = uploaded.storageKey;
    body.fileName = uploaded.fileName;
    body.contentType = uploaded.contentType;
    body.byteSize = uploaded.byteSize;
  } else if (params.clearFile) {
    body.storageKey = null;
  }
  return apiPatch<EmployeeDocument>(documentPath(employeeId, documentId), body);
}

export async function deleteEmployeeDocument(
  employeeId: string,
  documentId: string,
): Promise<void> {
  if (isPrototypeDocumentId(documentId)) {
    removePrototypeDocument(employeeId, documentId);
    return;
  }
  await apiDelete(
    `employees/${encodeURIComponent(employeeId)}/documents/${encodeURIComponent(documentId)}`,
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("Đọc file thất bại"));
    reader.readAsDataURL(file);
  });
}

export async function uploadAndSetEmployeeAvatar(
  employeeId: string,
  file: File,
): Promise<Employee> {
  if (isMetadataFileUploadMode()) {
    const dataUrl = await readFileAsDataUrl(file);
    savePrototypeAvatar(employeeId, file.name, dataUrl);
    const base = await apiGet<Employee>(`employees/${encodeURIComponent(employeeId)}`);
    return applyPrototypeEmployeeOverlay({
      ...base,
      avatarFileName: file.name,
      avatarDataUrl: dataUrl,
    });
  }
  const uploaded = await uploadEmployeeFile({
    employeeId,
    purpose: "employee_avatar",
    file,
  });
  const updated = await apiPut<Employee | null>(
    `employees/${encodeURIComponent(employeeId)}/avatar`,
    { storageKey: uploaded.storageKey },
  );
  if (updated?.id) return updated;
  return apiGet<Employee>(`employees/${encodeURIComponent(employeeId)}`);
}

export async function persistEmployeeAvatarFromDraft(
  employeeId: string,
  avatarFileName: string,
  avatarDataUrl: string,
): Promise<Employee> {
  savePrototypeAvatar(employeeId, avatarFileName, avatarDataUrl);
  const base = await apiGet<Employee>(`employees/${encodeURIComponent(employeeId)}`);
  return applyPrototypeEmployeeOverlay({
    ...base,
    avatarFileName,
    avatarDataUrl,
  });
}

export async function clearEmployeeAvatar(employeeId: string): Promise<void> {
  if (isMetadataFileUploadMode()) {
    clearPrototypeAvatar(employeeId);
    return;
  }
  await apiDelete(`employees/${encodeURIComponent(employeeId)}/avatar`);
}
