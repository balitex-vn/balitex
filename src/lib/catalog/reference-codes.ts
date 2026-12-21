/** Display / business codes for catalog rows (English, stable). See seed + CRUD auto-assign. */

/** Business order for contract-type dropdowns (probation → short fixed → …). */
export const CONTRACT_TYPE_CODE_ORDER = ["CT-01", "CT-02", "CT-03", "CT-04"] as const;

const SEQUENTIAL_PREFIX: Record<string, string> = {
  "job-grades": "JG",
  positions: "CD",
  "contract-types": "CT",
  "education-levels": "EDU",
  shifts: "SH",
};

export function catalogCodePrefix(apiPath: string): string | null {
  return SEQUENTIAL_PREFIX[apiPath] ?? null;
}

export function usesCatalogCodeConvention(apiPath: string): boolean {
  return apiPath in SEQUENTIAL_PREFIX;
}

const NUMERIC_SUFFIX = /^[A-Z]{2,4}-(\d{2,4})$/;

/** Next code like `JG-07` from existing rows (ignores non-numeric suffixes like legacy `CD-GD`). */
export function nextSequentialCatalogCode(
  apiPath: string,
  rows: ReadonlyArray<{ code?: unknown }>,
): string | null {
  const prefix = SEQUENTIAL_PREFIX[apiPath];
  if (!prefix) return null;

  let max = 0;
  for (const row of rows) {
    const code = String(row.code ?? "").trim().toUpperCase();
    const m = NUMERIC_SUFFIX.exec(code);
    if (m && code.startsWith(`${prefix}-`)) {
      max = Math.max(max, Number.parseInt(m[1], 10));
    }
  }

  const next = max + 1;
  const width = Math.max(2, String(next).length);
  return `${prefix}-${String(next).padStart(width, "0")}`;
}

function padNumericSuffix(n: number): string {
  const width = Math.max(2, String(n).length);
  return String(n).padStart(width, "0");
}

/** Normalize user input: uppercase; bare digits become `PREFIX-XX`. */
export function resolveCatalogCodeInput(apiPath: string, raw: string): string | null {
  const prefix = catalogCodePrefix(apiPath);
  if (!prefix) return null;
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return "";
  if (/^\d+$/.test(trimmed)) return `${prefix}-${padNumericSuffix(Number.parseInt(trimmed, 10))}`;
  return trimmed;
}

export function compareContractTypeCodes(a: string, b: string): number {
  const order = CONTRACT_TYPE_CODE_ORDER as readonly string[];
  const ai = order.indexOf(a as (typeof CONTRACT_TYPE_CODE_ORDER)[number]);
  const bi = order.indexOf(b as (typeof CONTRACT_TYPE_CODE_ORDER)[number]);
  const aRank = ai === -1 ? order.length : ai;
  const bRank = bi === -1 ? order.length : bi;
  if (aRank !== bRank) return aRank - bRank;
  return a.localeCompare(b);
}

/** Table sort: `JG-02` before `JG-10`; falls back to localeCompare for non-sequential codes. */
export function compareCatalogCodes(a: string, b: string): number {
  const au = a.trim().toUpperCase();
  const bu = b.trim().toUpperCase();
  const ma = NUMERIC_SUFFIX.exec(au);
  const mb = NUMERIC_SUFFIX.exec(bu);
  if (ma && mb) {
    const prefixA = au.slice(0, au.length - ma[1].length - 1);
    const prefixB = bu.slice(0, bu.length - mb[1].length - 1);
    if (prefixA !== prefixB) return prefixA.localeCompare(prefixB);
    return Number.parseInt(ma[1], 10) - Number.parseInt(mb[1], 10);
  }
  return au.localeCompare(bu, undefined, { numeric: true });
}