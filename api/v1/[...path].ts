import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isBackendApiRootSegment } from "../../src/lib/api/backend-segments.js";
import { handleMockApi } from "../../src/lib/mock/http.js";

function readBody(req: VercelRequest): Record<string, unknown> {
  const raw = req.body;
  if (raw === undefined || raw === null || raw === "") return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (typeof raw === "object" && !Buffer.isBuffer(raw)) {
    return raw as Record<string, unknown>;
  }
  return {};
}

function pathFromRequest(req: VercelRequest): string[] {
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

function queryFromRequest(req: VercelRequest): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query)) {
    if (key === "path") continue;
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item != null) params.append(key, String(item));
      }
    } else if (value != null) {
      params.set(key, String(value));
    }
  }
  return params;
}

function backendProxyOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, "").replace(/\/api\/v1$/i, "");
}

function readBackendProxyTarget(): string {
  return (
    process.env.API_PROXY_TARGET ||
    process.env.BACKEND_API_URL ||
    process.env.VITE_API_BASE_URL ||
    ""
  ).trim();
}

async function proxyToBackend(
  req: VercelRequest,
  res: VercelResponse,
  targetBase: string,
  path: string[],
  query: URLSearchParams,
) {
  const method = req.method ?? "GET";
  const base = backendProxyOrigin(targetBase);
  const qs = query.toString();
  const targetUrl = `${base}/api/v1/${path.map(encodeURIComponent).join("/")}${qs ? `?${qs}` : ""}`;

  const headers: Record<string, string> = {};
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader) headers.authorization = authHeader;
  const contentType = req.headers["content-type"];
  if (typeof contentType === "string" && contentType) headers["content-type"] = contentType;
  const accept = req.headers.accept;
  if (typeof accept === "string" && accept) headers.accept = accept;

  let body: string | undefined;
  if (method !== "GET" && method !== "HEAD") {
    if (typeof req.body === "string") {
      body = req.body;
    } else if (Buffer.isBuffer(req.body)) {
      body = req.body.toString("utf8");
    } else if (req.body !== undefined && req.body !== null) {
      body = JSON.stringify(req.body);
      if (!headers["content-type"]) headers["content-type"] = "application/json";
    }
  }

  const upstream = await fetch(targetUrl, {
    method,
    headers,
    body,
    cache: "no-store",
  });

  const respType = upstream.headers.get("content-type");
  if (respType) res.setHeader("content-type", respType);
  const text = await upstream.text();
  res.status(upstream.status).send(text);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const method = req.method ?? "GET";
    const path = pathFromRequest(req);
    const query = queryFromRequest(req);
    const root = path[0] ?? "";

    if (isBackendApiRootSegment(root)) {
      const target = readBackendProxyTarget();
      if (!target) {
        res.status(503).json({
          error: "common_005",
          data: null,
          message: "Backend API target is not configured (API_PROXY_TARGET or VITE_API_BASE_URL)",
        });
        return;
      }
      await proxyToBackend(req, res, target, path, query);
      return;
    }

    const body = method === "GET" || method === "DELETE" ? {} : readBody(req);
    const result = handleMockApi(method, path, body, query);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("[api-v1]", error);
    res.status(500).json({
      error: "common_005",
      data: null,
      message: error instanceof Error ? error.message : "API proxy failed",
    });
  }
}
