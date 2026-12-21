import path from "node:path";
import type { ProxyOptions } from "vite";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** First URL segment after /api/v1 that is implemented in balitex-api. */
const backendApiSegments = [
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

function buildApiProxy(mockOrigin: string, apiProxyTarget?: string): Record<string, ProxyOptions> {
  if (!apiProxyTarget) {
    return {
      "/api": {
        target: mockOrigin,
        changeOrigin: true,
      },
    };
  }

  const proxy: Record<string, ProxyOptions> = {};
  for (const segment of backendApiSegments) {
    proxy[`/api/v1/${segment}`] = {
      target: apiProxyTarget,
      changeOrigin: true,
    };
  }
  proxy["/api"] = {
    target: mockOrigin,
    changeOrigin: true,
  };
  return proxy;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const mockApiPort = Number(env.MOCK_API_PORT ?? 5001);
  const mockOrigin = `http://localhost:${mockApiPort}`;
  const apiProxyTarget = env.API_PROXY_TARGET?.replace(/\/$/, "");
  const apiProxy = buildApiProxy(mockOrigin, apiProxyTarget);

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      // macOS AirPlay Receiver binds :5000 → 127.0.0.1 returns HTTP 403 (AirTunes).
      port: Number(env.VITE_PORT ?? 5173),
      strictPort: true,
      proxy: apiProxy,
    },
    preview: {
      port: Number(env.VITE_PORT ?? 5173),
      strictPort: true,
      proxy: apiProxy,
    },
  };
});