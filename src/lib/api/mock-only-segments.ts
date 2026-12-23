import { apiRootSegment } from "@/lib/api/backend-segments";

/**
 * Routes implemented only in the in-app mock layer (not balitex-api yet).
 * Served from client seed on deploys where `/api/v1` hits the backend directly.
 */
export const MOCK_ONLY_API_ROOT_SEGMENTS = [
  "dashboard",
  "workdays",
  "leave-balances",
  "leave-requests",
  "punches",
  "positions",
  "assignments",
  "reviews",
  "audit-logs",
] as const;

const MOCK_ONLY_SET = new Set<string>(MOCK_ONLY_API_ROOT_SEGMENTS);

export function isMockOnlyApiRootSegment(segment: string): boolean {
  return MOCK_ONLY_SET.has(segment);
}

export function pathUsesClientMock(pathWithQuery: string): boolean {
  return isMockOnlyApiRootSegment(apiRootSegment(pathWithQuery));
}

export function parseApiPathWithQuery(pathWithQuery: string): { segments: string[]; query: URLSearchParams } {
  const trimmed = pathWithQuery.replace(/^\//, "");
  const qIndex = trimmed.indexOf("?");
  const pathname = qIndex >= 0 ? trimmed.slice(0, qIndex) : trimmed;
  const search = qIndex >= 0 ? trimmed.slice(qIndex + 1) : "";
  return {
    segments: pathname.split("/").filter(Boolean),
    query: new URLSearchParams(search),
  };
}