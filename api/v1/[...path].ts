import type { VercelRequest, VercelResponse } from "@vercel/node";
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

export default function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const method = req.method ?? "GET";
    const path = pathFromRequest(req);
    const body = method === "GET" || method === "DELETE" ? {} : readBody(req);
    const result = handleMockApi(method, path, body, queryFromRequest(req));
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("[mock-api]", error);
    res.status(500).json({
      error: "Mock API failed",
      detail: error instanceof Error ? error.message : "Unknown error",
    });
  }
}