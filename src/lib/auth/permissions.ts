import type { Role } from "@/lib/schemas/common";

export type Permission =
  | "dashboard.view"
  | "master.manage"
  | "procurement.manage"
  | "warehouse.manage"
  | "hr.manage"
  | "orders.manage"
  | "production.report"
  | "qc.manage"
  | "reports.view"
  | "admin.manage"
  | "accounting.manage"
  | "export.manage"
  | "approve.high";

const rolePermissions: Record<Role, Permission[]> = {
  director: [
    "dashboard.view",
    "master.manage",
    "procurement.manage",
    "warehouse.manage",
    "hr.manage",
    "orders.manage",
    "production.report",
    "qc.manage",
    "reports.view",
    "admin.manage",
    "accounting.manage",
    "export.manage",
    "approve.high",
  ],
  planning: ["dashboard.view", "orders.manage", "reports.view", "master.manage"],
  procurement: ["dashboard.view", "procurement.manage", "master.manage"],
  warehouse: ["dashboard.view", "warehouse.manage", "master.manage"],
  hr: ["dashboard.view", "hr.manage"],
  line_leader: ["dashboard.view", "orders.manage", "production.report"],
  qc: ["dashboard.view", "qc.manage", "production.report"],
  accounting: ["dashboard.view", "accounting.manage", "reports.view", "procurement.manage"],
};

export function can(role: Role, permission: Permission) {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export const roleLabels: Record<Role, string> = {
  director: "Ban giám đốc",
  planning: "Kế hoạch sản xuất",
  procurement: "Mua hàng",
  warehouse: "Thủ kho",
  hr: "HCNS",
  line_leader: "Trưởng chuyền",
  qc: "Kiểm soát chất lượng",
  accounting: "Kế toán",
};