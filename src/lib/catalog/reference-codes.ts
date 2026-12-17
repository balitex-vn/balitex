/** Display / business codes for catalog rows (English, stable). See seed + CRUD auto-assign. */

export const CONTRACT_TYPE_CODE_ORDER = [
  "CT-PROB",
  "CT-FIX-S",
  "CT-FIX-M",
  "CT-INDEF",
] as const;

const SEQUENTIAL_PREFIX: Record<string, string> = {
  "job-grades": "JG",
  "contract-types": "CT",
  "education-levels": "EDU",
  shifts: "SH",
};

export function usesCatalogCodeConvention(apiPath: string): boolean {
  return apiPath in SEQUENTIAL_PREFIX;
}

const NUMERIC_SUFFIX = /^[A-Z]{2,4}-(\d{2,4})$/;

/** Next code like `JG-07` from existing rows (ignores semantic suffixes like `CT-PROB`). */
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

export function compareContractTypeCodes(a: string, b: string): number {
  const order = CONTRACT_TYPE_CODE_ORDER as readonly string[];
  const ai = order.indexOf(a as (typeof CONTRACT_TYPE_CODE_ORDER)[number]);
  const bi = order.indexOf(b as (typeof CONTRACT_TYPE_CODE_ORDER)[number]);
  const aRank = ai === -1 ? order.length : ai;
  const bRank = bi === -1 ? order.length : bi;
  if (aRank !== bRank) return aRank - bRank;
  return a.localeCompare(b);
}