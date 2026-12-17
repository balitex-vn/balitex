import { createServer } from "node:http";
import { handleMockApi } from "../src/lib/mock/http";

const PORT = Number(process.env.MOCK_API_PORT ?? 5001);
const PREFIX = "/api/v1";

function readJsonBody(req: import("node:http").IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw) as Record<string, unknown>);
      } catch {
        resolve({});
      }
    });
  });
}

createServer(async (req, res) => {
  if (!req.url || !req.method) {
    res.writeHead(400);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
  if (!url.pathname.startsWith(PREFIX)) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  const path = url.pathname.slice(PREFIX.length).split("/").filter(Boolean);
  const body = req.method === "GET" || req.method === "DELETE" ? {} : await readJsonBody(req);
  const result = handleMockApi(req.method, path, body, url.searchParams);

  res.writeHead(result.status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(result.body));
}).listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}${PREFIX}`);
});