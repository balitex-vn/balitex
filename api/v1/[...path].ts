import { handleMockApi } from "../../src/lib/mock/http.js";

type ApiRequest = {
  method?: string;
  body?: unknown;
  url?: string;
  query: Record<string, string | string[] | undefined>;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
};

function pathFromRequest(req: ApiRequest): string[] {
  const queryPath = req.query.path;
  if (queryPath !== undefined) {
    if (Array.isArray(queryPath)) return queryPath;
    return queryPath.split("/").filter(Boolean);
  }

  const raw = req.url;
  if (!raw) return [];

  const pathname = (() => {
    try {
      return (raw.startsWith("http") ? new URL(raw) : new URL(raw, "https://vercel.local")).pathname;
    } catch {
      return raw.split("?")[0] ?? "";
    }
  })();

  const match = pathname.match(/\/api\/v1\/?(.*)$/);
  if (match) {
    return match[1] ? match[1].split("/").filter(Boolean) : [];
  }

  const trimmed = pathname.replace(/^\/+/, "");
  return trimmed ? trimmed.split("/").filter(Boolean) : [];
}

export default function handler(req: ApiRequest, res: ApiResponse) {
  const method = req.method ?? "GET";
  const path = pathFromRequest(req);
  const body =
    method === "GET" || method === "DELETE"
      ? {}
      : ((typeof req.body === "object" && req.body !== null ? req.body : {}) as Record<string, unknown>);

  const result = handleMockApi(method, path, body);
  res.status(result.status).json(result.body);
}