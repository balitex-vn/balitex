import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const mockApiPort = Number(process.env.MOCK_API_PORT ?? 5001);
const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://localhost:3000";

const beApiPattern =
  "^/api/v1/(health|sessions|me|system-users|org-units|job-grades|job-titles|positions|shifts|contract-types|education-levels|employees|files)(/|$)";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // macOS AirPlay Receiver binds :5000 → 127.0.0.1 returns HTTP 403 (AirTunes).
    port: Number(process.env.VITE_PORT ?? 5173),
    strictPort: true,
    proxy: {
      [beApiPattern]: {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      "/api": {
        target: `http://localhost:${mockApiPort}`,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: Number(process.env.VITE_PORT ?? 5173),
    strictPort: true,
    proxy: {
      [beApiPattern]: {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      "/api": {
        target: `http://localhost:${mockApiPort}`,
        changeOrigin: true,
      },
    },
  },
});