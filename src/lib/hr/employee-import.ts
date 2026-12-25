import { clearTokens, getTokens, setTokens } from "@/lib/auth/tokens";
import { foldVi } from "@/lib/ui/fold-vi";
import type { TokenPair } from "@/types/auth";
import { ApiClientError } from "@/services/api-client-error";

/** Mirrors balitex-api `src/modules/employees/import/employee-import.types.ts`. */
export type ImportFileStatus = "ready" | "has_errors" | "invalid_structure" | "empty_file" | "invalid_file";

export type ImportSheetStatus = "valid" | "invalid" | "missing";

export type ImportSheetInfo = {
  name: string;
  status: ImportSheetStatus;
  rowCount: number;
};

export type ImportStructureError = {
  sheet: string;
  columnLetter: string | null;
  expectedLabel: string | null;
  actualLabel: string | null;
  reason: string;
};

export type ImportRowError = {
  sheet: string;
  row: number;
  employeeCode: string | null;
  fullName: string | null;
  fieldLabel: string;
  rawValue: string | null;
  reason: string;
};

export type ImportRowWarning = ImportRowError & { savedAs: string };

export type ImportSummary = {
  employeeRows: number;
  contractRows: number;
  validEmployeeRows: number;
  warningCount: number;
  errorCount: number;
  structureErrorCount: number;
};

export type ImportPreviewResult = {
  fileStatus: ImportFileStatus;
  canCommit: boolean;
  fileName: string | null;
  fileSize: number;
  fileError?: string;
  sheets: ImportSheetInfo[];
  summary: ImportSummary;
  structureErrors: ImportStructureError[];
  errors: ImportRowError[];
  warnings: ImportRowWarning[];
};

export type ImportCommitResult = ImportPreviewResult & {
  committed: boolean;
  importedEmployees: number;
  importedContracts: number;
};

export const IMPORT_MAX_BYTES = 10 * 1024 * 1024;
export const IMPORT_TEMPLATE_FILE_NAME = "balitex-employee-import-template.xlsx";
export const IMPORT_FILE_ACCEPT = ".xlsx,.xls";

const API_BASE = "/api/v1";

type Envelope = { error?: unknown; data?: unknown; message?: unknown };

function isEnvelope(body: unknown): body is Envelope {
  return typeof body === "object" && body !== null && "error" in body && "data" in body;
}

function isPreviewResult(value: unknown): value is ImportPreviewResult {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.fileStatus === "string" && typeof v.summary === "object" && v.summary !== null;
}

async function refreshAccessToken(): Promise<boolean> {
  const tokens = getTokens();
  if (!tokens?.refreshToken) return false;
  try {
    const res = await fetch(`${API_BASE}/sessions/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) {
      clearTokens();
      return false;
    }
    const body: unknown = await res.json().catch(() => null);
    const pair = (isEnvelope(body) ? body.data : body) as TokenPair | null;
    if (!pair?.accessToken || !pair.refreshToken) {
      clearTokens();
      return false;
    }
    setTokens(pair);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/login")) return;
  window.location.assign("/login");
}

/** fetch with Bearer token; retries once after refreshing the access token on 401. */
async function authorizedFetch(path: string, init: { method: string; body?: BodyInit }): Promise<Response> {
  const send = () => {
    const headers: Record<string, string> = {};
    const tokens = getTokens();
    if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
    return fetch(`${API_BASE}/${path}`, {
      method: init.method,
      headers,
      body: init.body,
      cache: "no-store",
    });
  };

  let res = await send();
  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await send();
    } else {
      clearTokens();
      redirectToLogin();
    }
  }
  return res;
}

function fileForm(file: File): FormData {
  const form = new FormData();
  form.append("file", file, file.name);
  return form;
}

function localInvalidFile(file: File, message: string): ImportPreviewResult {
  return {
    fileStatus: "invalid_file",
    canCommit: false,
    fileName: file.name,
    fileSize: file.size,
    fileError: message,
    sheets: [],
    summary: {
      employeeRows: 0,
      contractRows: 0,
      validEmployeeRows: 0,
      warningCount: 0,
      errorCount: 0,
      structureErrorCount: 0,
    },
    structureErrors: [],
    errors: [],
    warnings: [],
  };
}

async function readEnvelope(res: Response): Promise<Envelope | null> {
  const body: unknown = await res.json().catch(() => null);
  return isEnvelope(body) ? body : body !== null && typeof body === "object" ? { data: body } : null;
}

function envelopeMessage(env: Envelope | null, fallback: string): string {
  return typeof env?.message === "string" && env.message.trim() ? env.message : fallback;
}

/**
 * POST preview. Returns the preview payload for every file status, including HTTP 400
 * responses that carry `data: ImportPreviewResult` (e.g. file > 10 MB).
 */
export async function previewEmployeeImport(file: File): Promise<ImportPreviewResult> {
  if (file.size > IMPORT_MAX_BYTES) return localInvalidFile(file, "File vượt quá 10 MB");

  let res: Response;
  try {
    res = await authorizedFetch("employees/import/preview", { method: "POST", body: fileForm(file) });
  } catch {
    return localInvalidFile(file, "Không kết nối được máy chủ");
  }
  const env = await readEnvelope(res);
  if (isPreviewResult(env?.data)) return env.data;
  if (res.status === 401 || res.status === 403) {
    throw new ApiClientError(res.status, "common_001", envelopeMessage(env, "Không có quyền import"));
  }
  if (res.status === 413) return localInvalidFile(file, "File vượt quá 10 MB");
  return localInvalidFile(file, envelopeMessage(env, "Không đọc được file Excel"));
}

export type CommitOutcome =
  | { ok: true; result: ImportCommitResult }
  | { ok: false; preview: ImportPreviewResult | null; message: string };

/** POST commit. HTTP 400 from the strict error gate carries the latest preview in `data`. */
export async function commitEmployeeImport(file: File): Promise<CommitOutcome> {
  let res: Response;
  try {
    res = await authorizedFetch("employees/import/commit", { method: "POST", body: fileForm(file) });
  } catch {
    return { ok: false, preview: null, message: "Không kết nối được máy chủ" };
  }
  const env = await readEnvelope(res);
  if (res.ok && env?.data && typeof env.data === "object" && (env.data as ImportCommitResult).committed) {
    return { ok: true, result: env.data as ImportCommitResult };
  }
  if (isPreviewResult(env?.data)) {
    return { ok: false, preview: env.data, message: envelopeMessage(env, "File có lỗi, chưa import") };
  }
  return { ok: false, preview: null, message: envelopeMessage(env, "Import thất bại") };
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function fileNameFromDisposition(header: string | null): string | null {
  if (!header) return null;
  const star = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (star?.[1]) {
    try {
      return decodeURIComponent(star[1].trim());
    } catch {
      /* ignore */
    }
  }
  const plain = header.match(/filename="?([^";]+)"?/i);
  return plain?.[1]?.trim() || null;
}

/** GET template (.xlsx) with auth and save it via the browser download. */
export async function downloadEmployeeImportTemplate(): Promise<void> {
  const res = await authorizedFetch("employees/import/template", { method: "GET" });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || type.includes("application/json")) {
    const env = await readEnvelope(res);
    throw new ApiClientError(res.status, "common_001", envelopeMessage(env, "Không tải được file mẫu"));
  }
  const blob = await res.blob();
  if (blob.size === 0) throw new ApiClientError(res.status, "common_001", "Không tải được file mẫu");
  triggerDownload(blob, fileNameFromDisposition(res.headers.get("content-disposition")) ?? IMPORT_TEMPLATE_FILE_NAME);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV report of structure errors + row errors + warnings (UTF-8 with BOM, ";" separator for Excel). */
export function buildImportReportCsv(preview: ImportPreviewResult): string {
  const header = ["Loại", "Sheet", "Dòng / Cột", "Mã NV", "Họ tên", "Trường", "Giá trị gốc", "Lưu thành", "Chi tiết"];
  const rows: (string | number | null)[][] = [];
  for (const e of preview.structureErrors) {
    rows.push([
      "Lỗi cấu trúc",
      e.sheet,
      e.columnLetter ? `Cột ${e.columnLetter}` : "",
      "",
      "",
      e.expectedLabel ?? "",
      e.actualLabel ?? "",
      "",
      e.reason,
    ]);
  }
  for (const e of preview.errors) {
    rows.push(["Lỗi", e.sheet, e.row || "", e.employeeCode, e.fullName, e.fieldLabel, e.rawValue, "", e.reason]);
  }
  for (const w of preview.warnings) {
    rows.push(["Cảnh báo", w.sheet, w.row || "", w.employeeCode, w.fullName, w.fieldLabel, w.rawValue, w.savedAs, w.reason]);
  }
  const lines = [header, ...rows].map((r) => r.map(csvCell).join(";"));
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function downloadImportReportCsv(preview: ImportPreviewResult) {
  const blob = new Blob([buildImportReportCsv(preview)], { type: "text/csv;charset=utf-8" });
  triggerDownload(blob, "bao-cao-import-nhan-vien.csv");
}

export function matchesImportSearch(query: string, values: (string | number | null | undefined)[]): boolean {
  const q = foldVi(query.trim());
  if (!q) return true;
  return values.some((v) => v !== null && v !== undefined && foldVi(String(v)).includes(q));
}
