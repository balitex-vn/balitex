export type ApiPage = { number: number; size: number; total: number };

export type ApiSuccess<T> = { error: null; data: T; message: "success" };
export type ApiList<T> = ApiSuccess<T[]> & { page: ApiPage };

export type ApiFieldError = { field: string; code: string };
export type ApiError = {
  error: ErrorCode;
  data: null;
  message: string;
  details: ApiFieldError[];
};

export type ErrorCode =
  | "common_001"
  | "common_002"
  | "common_003"
  | "common_004"
  | "common_005"
  | "auth_001"
  | "auth_002"
  | "auth_003"
  | `org_${string}`
  | `pos_${string}`
  | `emp_${string}`;

export type ListQuery = {
  page?: number;
  pageSize?: number;
  q?: string;
  sort?: string;
};

export type Role = "admin" | "director" | "hr" | "manager" | "employee";
export type IsoDate = string;
export type IsoDateTime = string;
export type Uuid = string;