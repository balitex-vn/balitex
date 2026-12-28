import { clientMockEnabledForPath, clientMockGet, clientMockList, clientMockMutate } from "@/lib/mock/client-api";
import { clearTokens, getTokens, setTokens } from "@/lib/auth/tokens";
import type { ApiError, ApiList, ApiPage, ApiSuccess, ListQuery } from "@/types/api";
import type { Me, RefreshRequest, TokenPair } from "@/types/auth";
import { ApiClientError } from "@/services/api-client-error";

export { ApiClientError };

/** Same-origin BFF (`api/v1/[...path].ts` on Vercel, Vite proxy locally) — mock + backend proxy. */
const API_BASE = "/api/v1";

function isEnvelope(body: unknown): body is ApiSuccess<unknown> | ApiError {
  return typeof body === "object" && body !== null && "error" in body && "data" in body;
}

function queryString(query?: ListQuery | Record<string, unknown>): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function joinPath(path: string): string {
  const trimmed = path.replace(/^\/+/, "");
  return `${API_BASE}/${trimmed}`;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const tokens = getTokens();
  if (!tokens?.refreshToken) return false;
  try {
    const pair = await request<TokenPair>("sessions/refresh", {
      method: "POST",
      body: { refreshToken: tokens.refreshToken } satisfies RefreshRequest,
      auth: false,
      retryOn401: false,
    });
    setTokens(pair);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  const path = window.location.pathname;
  if (path.startsWith("/login")) return;
  window.location.assign("/login");
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  retryOn401?: boolean;
};

function throwApiError(res: Response, body: unknown): never {
  if (isEnvelope(body) && body.error) {
    throw new ApiClientError(res.status, body.error, body.message, body.details ?? []);
  }
  throw new ApiClientError(res.status, "common_001", `API error: ${res.status}`);
}

async function parseResponse<T>(res: Response): Promise<T> {
  const body: unknown = await res.json().catch(() => null);

  if (res.ok) {
    if (isEnvelope(body)) {
      if (body.error) {
        throw new ApiClientError(res.status, body.error, body.message, body.details ?? []);
      }
      return body.data as T;
    }
    return body as T;
  }

  throwApiError(res, body);
}

async function parseListBody<T>(res: Response): Promise<{ data: T[]; page: ApiPage }> {
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) throwApiError(res, body);

  if (Array.isArray(body)) {
    const total = body.length;
    return { data: body as T[], page: { number: 1, size: total, total } };
  }

  if (isEnvelope(body) && !body.error) {
    const list = body as ApiList<T>;
    const data = Array.isArray(list.data) ? list.data : [];
    const page = list.page ?? { number: 1, size: data.length, total: data.length };
    return { data, page };
  }

  throw new ApiClientError(res.status, "common_001", "Unexpected list response");
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, retryOn401 = true } = options;

  if (clientMockEnabledForPath(path)) {
    if (method === "GET") return clientMockGet<T>(path);
    if (method === "POST") return clientMockMutate<T>(method, path, body);
    if (method === "PATCH" || method === "PUT") return clientMockMutate<T>(method, path, body);
    if (method === "DELETE") {
      clientMockMutate<null>(method, path, body);
      return null as T;
    }
  }

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const tokens = getTokens();
    if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
  }

  const isSessionRoute = path.startsWith("sessions");
  let res = await fetch(joinPath(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (res.status === 401 && auth && retryOn401 && !isSessionRoute) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const refreshed = await refreshPromise;
    if (refreshed) {
      const tokens = getTokens();
      if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
      res = await fetch(joinPath(path), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
      });
    } else {
      clearTokens();
      redirectToLogin();
    }
  }

  return parseResponse<T>(res);
}

export async function apiGet<T>(path: string, query?: ListQuery | Record<string, unknown>): Promise<T> {
  return request<T>(`${path}${queryString(query)}`);
}

async function requestList<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T[]; page: ApiPage }> {
  const { method = "GET", body, auth = true, retryOn401 = true } = options;

  if (method === "GET" && clientMockEnabledForPath(path)) {
    return clientMockList<T>(path);
  }

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const tokens = getTokens();
    if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
  }

  const isSessionRoute = path.startsWith("sessions");
  let res = await fetch(joinPath(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (res.status === 401 && auth && retryOn401 && !isSessionRoute) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const refreshed = await refreshPromise;
    if (refreshed) {
      const tokens = getTokens();
      if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
      res = await fetch(joinPath(path), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
      });
    } else {
      clearTokens();
      redirectToLogin();
    }
  }

  return parseListBody<T>(res);
}

export async function apiList<T>(
  path: string,
  query?: ListQuery | Record<string, unknown>,
): Promise<{ data: T[]; page: ApiPage }> {
  return requestList<T>(`${path}${queryString(query)}`);
}

export async function apiListAll<T>(path: string, query?: Record<string, unknown>): Promise<T[]> {
  const pageSize = 100;
  let page = 1;
  const items: T[] = [];
  let total = 0;
  do {
    const result = await apiList<T>(path, { ...query, page, pageSize });
    items.push(...result.data);
    total = result.page.total;
    page += 1;
  } while (items.length < total);
  return items;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "POST", body });
}

async function requestForm<T>(path: string, form: FormData): Promise<T> {
  const headers: Record<string, string> = {};
  const tokens = getTokens();
  if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;

  const isSessionRoute = path.startsWith("sessions");
  let res = await fetch(joinPath(path), {
    method: "POST",
    headers,
    body: form,
    cache: "no-store",
  });

  if (res.status === 401 && !isSessionRoute) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const refreshed = await refreshPromise;
    if (refreshed) {
      const nextTokens = getTokens();
      if (nextTokens?.accessToken) headers.Authorization = `Bearer ${nextTokens.accessToken}`;
      res = await fetch(joinPath(path), {
        method: "POST",
        headers,
        body: form,
        cache: "no-store",
      });
    } else {
      clearTokens();
      redirectToLogin();
    }
  }

  return parseResponse<T>(res);
}

export async function apiPostForm<T>(path: string, form: FormData): Promise<T> {
  return requestForm<T>(path, form);
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "PATCH", body });
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "PUT", body });
}

export async function apiDelete(path: string, body?: unknown): Promise<void> {
  await request<null>(path, { method: "DELETE", body });
}

const SINGLE_RESOURCE_PATHS = new Set(["dashboard", "health"]);

/** @deprecated use apiGet / apiListAll */
export async function fetchApi<T>(path: string): Promise<T> {
  const normalized = path.replace(/^\//, "");
  if (SINGLE_RESOURCE_PATHS.has(normalized)) {
    return apiGet<T>(normalized);
  }
  return apiListAll<unknown>(normalized) as Promise<T>;
}

/** @deprecated use apiPost */
export const createApi = apiPost;

/** @deprecated use apiPost */
export const postApi = apiPost;

/** @deprecated use apiPatch */
export async function updateApi<T>(path: string, id: string, body: unknown): Promise<T> {
  return apiPatch<T>(`${path}/${encodeURIComponent(id)}`, body);
}

/** @deprecated use apiDelete */
export async function deleteApi(path: string, id: string): Promise<void> {
  await apiDelete(`${path}/${encodeURIComponent(id)}`);
}

export async function fetchMe(): Promise<Me> {
  return apiGet<Me>("me");
}

export async function changeMyPassword(body: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await apiPost<null>("me/password", {
    currentPassword: body.currentPassword,
    newPassword: body.newPassword,
  });
}

export async function resetUserPassword(
  id: string,
  body: { newPassword: string },
): Promise<void> {
  await apiPost<null>(`system-users/${encodeURIComponent(id)}/password`, {
    newPassword: body.newPassword,
  });
}
