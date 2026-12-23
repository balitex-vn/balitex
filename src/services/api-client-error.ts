import type { ApiError } from "@/types/api";

export class ApiClientError extends Error {
  status: number;
  code: string;
  details: ApiError["details"];

  constructor(status: number, code: string, message: string, details: ApiError["details"] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}