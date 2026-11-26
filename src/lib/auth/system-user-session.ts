import type { Role } from "@/lib/schemas/common";
import type { AuthUser } from "@/stores/auth-store";

export type SystemUserRecord = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: Role;
  accountStatus: "active" | "locked";
  password?: string;
  employeeId?: string;
  employeeName?: string;
  orgUnitId?: string;
  orgUnitName?: string;
};

export function toAuthUser(record: SystemUserRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    employeeId: record.employeeId,
    orgUnitId: record.orgUnitId,
    orgUnitName: record.orgUnitName,
  };
}