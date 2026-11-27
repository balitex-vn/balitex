# Balitex — agent notes

- **Stack**: React 19, Vite 7, React Router 7, Tailwind CSS 4, TypeScript.
- **Entry**: `index.html` → `src/main.tsx` → `src/App.tsx` → `src/router.tsx`.
- **Pages**: `src/pages/*` (office + mobile + login).
- **Dev**: `pnpm dev` runs the mock API (`server/dev-api.ts`, port 5001) and Vite (port 5000; proxies `/api` to the mock server).
- **Mock data**: `src/lib/mock/*`, handler in `src/lib/mock/http.ts`.
- **Do not** add Next.js (`next`, `src/app` App Router, `NEXT_PUBLIC_*`).
