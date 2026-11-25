import type { Role } from "@/lib/schemas/common";
import { can } from "./permissions";

export type NavGroupId = "executive" | "operations" | "finance" | "system";

export const navGroupLabels: Record<NavGroupId, string> = {
  executive: "Điều hành",
  operations: "Vận hành",
  finance: "Tài chính & tuân thủ",
  system: "Quản trị",
};

export type NavItem = {
  title: string;
  href: string;
  group?: NavGroupId;
  permission?: Parameters<typeof can>[1];
  mobileOnly?: boolean;
  officeOnly?: boolean;
};

export const officeNav: NavItem[] = [
  { title: "Tổng quan", href: "/dashboard", group: "executive", permission: "dashboard.view" },
  { title: "Báo cáo", href: "/reports", group: "executive", permission: "reports.view" },
  { title: "Danh mục", href: "/master", group: "operations", permission: "master.manage" },
  { title: "Mua hàng", href: "/procurement", group: "operations", permission: "procurement.manage" },
  { title: "Kho NPL & TP", href: "/warehouse", group: "operations", permission: "warehouse.manage" },
  { title: "Đơn hàng & MO", href: "/orders", group: "operations", permission: "orders.manage" },
  { title: "Nhân sự", href: "/hr", group: "operations", permission: "hr.manage" },
  { title: "QC", href: "/qc", group: "operations", permission: "qc.manage" },
  { title: "Kế toán", href: "/accounting", group: "finance", permission: "accounting.manage" },
  { title: "XK & Compliance", href: "/export", group: "finance", permission: "export.manage" },
  { title: "Hành chính", href: "/admin", group: "finance", permission: "admin.manage" },
  { title: "Hệ thống", href: "/system", group: "system", permission: "admin.manage" },
];

const navGroupOrder: NavGroupId[] = ["executive", "operations", "finance", "system"];

export function groupOfficeNav(items: NavItem[]) {
  const buckets = new Map<NavGroupId, NavItem[]>();
  for (const id of navGroupOrder) buckets.set(id, []);
  for (const item of items) {
    const group = item.group ?? "operations";
    buckets.get(group)?.push(item);
  }
  return navGroupOrder
    .map((id) => ({ id, label: navGroupLabels[id], items: buckets.get(id) ?? [] }))
    .filter((g) => g.items.length > 0);
}

export const mobileNav: NavItem[] = [
  { title: "Báo SL", href: "/mobile/production", permission: "production.report" },
  { title: "QC", href: "/mobile/qc", permission: "qc.manage" },
];

export function filterNav(items: NavItem[], role: Role) {
  return items.filter((item) =>
    item.permission ? can(role, item.permission) : true,
  );
}