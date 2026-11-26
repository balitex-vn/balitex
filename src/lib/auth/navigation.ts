import type { MessageKey } from "@/lib/i18n";
import type { Role } from "@/lib/schemas/common";
import { can } from "./permissions";

export type NavGroupId = "executive" | "people" | "time" | "system";

export type NavItem = {
  titleKey: MessageKey;
  href: string;
  group?: NavGroupId;
  permission?: Parameters<typeof can>[1];
  mobileOnly?: boolean;
  officeOnly?: boolean;
};

export const officeNav: NavItem[] = [
  { titleKey: "nav.dashboard", href: "/dashboard", group: "executive", permission: "dashboard.view" },
  { titleKey: "nav.employees", href: "/hr", group: "people", permission: "employees.view" },
  // Temporarily hidden — restore when career / performance modules are ready.
  // { titleKey: "nav.career", href: "/career", group: "people", permission: "career.view" },
  // { titleKey: "nav.performance", href: "/performance", group: "people", permission: "performance.view" },
  // Temporarily hidden — restore when timekeeping / leave modules are ready.
  // { titleKey: "nav.attendance", href: "/attendance", group: "time", permission: "attendance.manage" },
  // { titleKey: "nav.leave", href: "/leave", group: "time", permission: "leave.manage" },
  { titleKey: "nav.organization", href: "/org", group: "system", permission: "org.manage" },
  { titleKey: "nav.users", href: "/users", group: "system", permission: "users.view" },
];

const navGroupOrder: NavGroupId[] = ["executive", "people", "time", "system"];

export function groupOfficeNav(items: NavItem[]) {
  const buckets = new Map<NavGroupId, NavItem[]>();
  for (const id of navGroupOrder) buckets.set(id, []);
  for (const item of items) {
    const group = item.group ?? "people";
    buckets.get(group)?.push(item);
  }
  return navGroupOrder
    .map((id) => ({
      id,
      labelKey: `nav.group.${id}` as MessageKey,
      items: buckets.get(id) ?? [],
    }))
    .filter((g) => g.items.length > 0);
}

export const mobileNav: NavItem[] = [
  { titleKey: "nav.mobileClock", href: "/mobile/clock", permission: "attendance.self" },
  { titleKey: "nav.mobileLeave", href: "/mobile/leave", permission: "leave.request" },
];

export function filterNav(items: NavItem[], role: Role) {
  return items.filter((item) => (item.permission ? can(role, item.permission) : true));
}
