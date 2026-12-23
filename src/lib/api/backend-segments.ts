/** First URL segment after `/api/v1` that balitex-api implements (see README / AGENTS). */
export const BACKEND_API_ROOT_SEGMENTS = [
  "health",
  "sessions",
  "me",
  "system-users",
  "org-units",
  "job-grades",
  "job-titles",
  "shifts",
  "employees",
  "employee-documents",
  "contract-types",
  "education-levels",
  "files",
] as const;

export type BackendApiRootSegment = (typeof BACKEND_API_ROOT_SEGMENTS)[number];

const BACKEND_SET = new Set<string>(BACKEND_API_ROOT_SEGMENTS);

export function apiRootSegment(path: string): string {
  const trimmed = path.replace(/^\/+/, "");
  const withoutQuery = trimmed.split(/[?#]/)[0] ?? "";
  return withoutQuery.split("/").filter(Boolean)[0] ?? "";
}

export function isBackendApiRootSegment(segment: string): boolean {
  return BACKEND_SET.has(segment);
}