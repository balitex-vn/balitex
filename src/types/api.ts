export type ApiPage = { number: number; size: number; total: number };

export type ApiFieldError = { field: string; code: string };

export type ApiEnvelope<T> = {
  error: string | null;
  data: T;
  message: string;
  page?: ApiPage;
  details?: ApiFieldError[];
};

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly details: ApiFieldError[];

  constructor(
    message: string,
    options: { status: number; code?: string | null; details?: ApiFieldError[] },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? null;
    this.details = options.details ?? [];
  }
}

export function isApiEnvelope(body: unknown): body is ApiEnvelope<unknown> {
  if (body === null || typeof body !== "object") return false;
  const o = body as Record<string, unknown>;
  return "error" in o && "data" in o && "message" in o;
}