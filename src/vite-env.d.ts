/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Server / Vite proxy only — client always calls same-origin `/api/v1`. */
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_REAL_API?: string;
  readonly VITE_FILE_UPLOAD_MODE?: string;
  readonly VITE_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}