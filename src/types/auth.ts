import type { Role } from "@/lib/schemas/common";

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
};

export type Me = {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  employeeId: string | null;
  orgUnitId: string | null;
  orgUnitName: string | null;
  permissions: string[];
};