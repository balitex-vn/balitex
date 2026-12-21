import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/lib/auth/tokens";
import type { TokenPair } from "@/types/auth";
import { ApiClientError, isApiEnvelope, type ApiPage } from "@/types/api";

const BASE = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(/\/$/, "");

const SINGLE_RESOURCE_PATHS = new Set(["dashboard", "health"]);

let refreshPromise: Promise<boolean> | null = null;

function buildUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const segment = path.replace(/^\//, "");
  const url = new URL(`${BASE}/${segment}`, window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.pathname + url.search;
}

function parseBody<T>(status: number, body: unknown): T {
  if (isApiEnvelope(body)) {
    if (body.error) {
      throw new ApiClientError(body.message || "Request failed", {
        status,
        code: body.error,
        details: body.details ?? [],
      });
    }
    return body.data as T;
  }
  if (status >= 400) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error?: unknown }).error)
        : `API error: ${status}`;
    throw new ApiClientError(message, { status, code: null });
  }
  return body as T;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const res = await fetch(buildUrl("sessions/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    clearTokens();
    return false;
  }
  try {
    const tokens = parseBody<TokenPair>(res.status, body);
    setTokens(tokens);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

function scheduleRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function redirectToLogin(): void {
  clearTokens();
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.assign("/login");
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  auth?: boolean;
  retried?: boolean;
};

async function requestRaw(path: string, options: RequestOptions = {}): Promise<{ status: number; body: unknown }> {
  const { method = "GET", body, query, auth = true, retried = false } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const isSessionRoute = path.startsWith("sessions");
  if (res.status === 401 && auth && !isSessionRoute && !retried) {
    const ok = await scheduleRefresh();
    if (ok) return requestRaw(path, { ...options, retried: true });
    redirectToLogin();
  }

  const parsed: unknown = await res.json().catch(() => null);
  return { status: res.status, body: parsed };
}

export async function apiGet<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const { status, body } = await requestRaw(path, { query });
  return parseBody<T>(status, body);
}

export async function apiList<T>(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): Promise<{ data: T[]; page: ApiPage }> {
  const { status, body } = await requestRaw(path, { query });
  if (isApiEnvelope(body) && body.error === null && body.page) {
    return { data: (body.data as T[]) ?? [], page: body.page };
  }
  const data = parseBody<T[]>(status, body);
  const items = Array.isArray(data) ? data : [];
  return { data: items, page: { number: 1, size: items.length, total: items.length } };
}

export async function apiListAll<T>(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): Promise<T[]> {
  const first = await apiList<T>(path, { ...query, page: 1, pageSize: 100 });
  const out = [...first.data];
  const total = first.page.total;
  let page = 2;
  while (out.length < total) {
    const next = await apiList<T>(path, { ...query, page, pageSize: 100 });
    out.push(...next.data);
    if (next.data.length === 0) break;
    page += 1;
  }
  return out;
}

export async function apiPost<T>(path: string, body: unknown, auth = true): Promise<T> {
  const { status, body: resBody } = await requestRaw(path, { method: "POST", body, auth });
  return parseBody<T>(status, resBody);
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const { status, body: resBody } = await requestRaw(path, { method: "PATCH", body });
  return parseBody<T>(status, resBody);
}

export async function apiDelete(path: string, body?: unknown, auth = true): Promise<void> {
  const { status, body: resBody } = await requestRaw(path, { method: "DELETE", body, auth });
  parseBody<null>(status, resBody);
}

export async function fetchApi<T>(path: string): Promise<T> {
  const normalized = path.replace(/^\//, "");
  if (SINGLE_RESOURCE_PATHS.has(normalized)) {
    return apiGet<T>(normalized);
  }
  const items = await apiListAll<unknown>(normalized);
  return items as T;
}

export async function postApi<T>(path: string, body: unknown): Promise<T> {
  return apiPost<T>(path.replace(/^\//, ""), body);
}

export const createApi = postApi;

export async function updateApi<T>(path: string, id: string, body: unknown): Promise<T> {
  const base = path.replace(/^\//, "");
  return apiPatch<T>(`${base}/${encodeURIComponent(id)}`, body);
}

export async function deleteApi(path: string, id: string): Promise<void> {
  const base = path.replace(/^\//, "");
  await apiDelete(`${base}/${encodeURIComponent(id)}`);
}

export { ApiClientError };