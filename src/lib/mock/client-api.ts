import { parseApiPathWithQuery, pathUsesClientMock } from "@/lib/api/mock-only-segments";
import type { ApiPage } from "@/types/api";
import { handleMockApi } from "@/lib/mock/http";
import { ApiClientError } from "@/services/api-client-error";

function isEnvelope(body: unknown): body is { error: unknown; data: unknown; message?: string; details?: unknown[] } {
  return typeof body === "object" && body !== null && "error" in body && "data" in body;
}

function throwMockError(status: number, body: unknown): never {
  if (isEnvelope(body) && body.error) {
    const message = typeof body.message === "string" ? body.message : String(body.error);
    const details = Array.isArray(body.details) ? body.details : [];
    const code = typeof body.error === "string" ? body.error : "common_001";
    throw new ApiClientError(status, code, message, details as ApiClientError["details"]);
  }
  if (body && typeof body === "object" && "error" in body) {
    const err = (body as { error?: unknown }).error;
    throw new ApiClientError(status, "common_001", String(err ?? "Mock API error"));
  }
  throw new ApiClientError(status, "common_001", "Mock API error");
}

export function clientMockEnabledForPath(pathWithQuery: string): boolean {
  return pathUsesClientMock(pathWithQuery);
}

export function clientMockGet<T>(pathWithQuery: string): T {
  const { segments, query } = parseApiPathWithQuery(pathWithQuery);
  const result = handleMockApi("GET", segments, {}, query);
  if (result.status >= 400) throwMockError(result.status, result.body);
  const body = result.body;
  if (isEnvelope(body)) {
    if (body.error) throwMockError(result.status, body);
    return body.data as T;
  }
  return body as T;
}

export function clientMockList<T>(pathWithQuery: string): { data: T[]; page: ApiPage } {
  const { segments, query } = parseApiPathWithQuery(pathWithQuery);
  const result = handleMockApi("GET", segments, {}, query);
  if (result.status >= 400) throwMockError(result.status, result.body);
  const body = result.body;

  if (Array.isArray(body)) {
    const total = body.length;
    return { data: body as T[], page: { number: 1, size: total, total } };
  }

  if (isEnvelope(body) && !body.error) {
    const data = Array.isArray(body.data) ? (body.data as T[]) : [];
    const page =
      body && typeof body === "object" && "page" in body && body.page && typeof body.page === "object"
        ? (body.page as ApiPage)
        : { number: 1, size: data.length, total: data.length };
    return { data, page };
  }

  throw new ApiClientError(result.status, "common_001", "Unexpected mock list response");
}

export function clientMockMutate<T>(method: string, pathWithQuery: string, body?: unknown): T {
  const { segments, query } = parseApiPathWithQuery(pathWithQuery);
  const result = handleMockApi(method, segments, (body as Record<string, unknown>) ?? {}, query);
  if (result.status >= 400) throwMockError(result.status, result.body);
  const payload = result.body;
  if (isEnvelope(payload)) {
    if (payload.error) throwMockError(result.status, payload);
    return payload.data as T;
  }
  return payload as T;
}