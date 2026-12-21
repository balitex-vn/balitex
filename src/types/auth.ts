import type { IsoDateTime, ListQuery, Role, Uuid } from "@/types/api";

export type LoginRequest = { username: string; password: string };
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
};
export type RefreshRequest = { refreshToken: string };
export type LogoutRequest = { refreshToken: string };

export type Me = {
  id: Uuid;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  employeeId: Uuid | null;
  orgUnitId: Uuid | null;
  orgUnitName: string | null;
  permissions: string[];
};

export type SystemUser = {
  id: Uuid;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  accountStatus: "active" | "locked";
  employeeId: Uuid | null;
  employeeName: string | null;
  employeeCode: string | null;
  orgUnitId: Uuid | null;
  orgUnitName: string | null;
  lastLoginAt: IsoDateTime | null;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type CreateSystemUserRequest = {
  username: string;
  password: string;
  name?: string;
  email?: string | null;
  role: Role;
  accountStatus?: "active" | "locked";
  employeeId?: Uuid | null;
};

export type UpdateSystemUserRequest = Partial<Omit<CreateSystemUserRequest, "password">>;
export type ChangePasswordRequest = { newPassword: string; currentPassword?: string };

export type SystemUserListQuery = ListQuery & {
  role?: Role;
  accountStatus?: "active" | "locked";
  employeeId?: Uuid;
};