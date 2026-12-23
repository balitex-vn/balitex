import type { MessageKey } from "@/lib/i18n";
import type { Role } from "@/lib/schemas/common";
import { can } from "./permissions";

/** Default page opened after a successful sign-in. */
export const POST_LOGIN_HREF = "/hr";

export type NavGroupId = "executive" | "people" | "time" | "system";

/** The 7 business blocks shown in the icon rail (Concept 1 "Xưởng"). */
export type NavBlockId = "today" | "people" | "production" | "stock" | "finance" | "reports" | "system";

export type NavItem = {
  titleKey: MessageKey;
  href: string;
  group?: NavGroupId;
  block?: NavBlockId;
  permission?: Parameters<typeof can>[1];
  /** "soon" items render disabled with a "Sắp có" pill and are excluded from search. */
  soon?: boolean;
  mobileOnly?: boolean;
  officeOnly?: boolean;
};

export const officeNav: NavItem[] = [
  { titleKey: "nav.inbox", href: "/dashboard", group: "executive", block: "today", permission: "dashboard.view", soon: true },
  { titleKey: "nav.employees", href: "/hr", group: "people", block: "people", permission: "employees.view" },
  // Routes exist but the modules are not released yet — shown as "Sắp có" in the sub-nav.
  { titleKey: "nav.attendance", href: "/attendance", group: "time", block: "people", permission: "attendance.manage", soon: true },
  { titleKey: "nav.leave", href: "/leave", group: "time", block: "people", permission: "leave.manage", soon: true },
  { titleKey: "nav.career", href: "/career", group: "people", block: "people", permission: "career.view", soon: true },
  { titleKey: "nav.performance", href: "/performance", group: "people", block: "people", permission: "performance.view", soon: true },
  { titleKey: "nav.payroll", href: "/payroll", group: "people", block: "people", permission: "employees.view", soon: true },
  { titleKey: "nav.catalog", href: "/catalog", group: "system", block: "system", permission: "org.manage" },
  { titleKey: "nav.users", href: "/users", group: "system", block: "system", permission: "users.view", soon: true },
];

/** Office screens that are released (not `soon`) — unreleased routes must not mount data hooks. */
export function isReleasedOfficePath(pathname: string): boolean {
  const item = navItemForPath(pathname);
  return item != null && !item.soon;
}

export type NavBlock = {
  id: NavBlockId;
  titleKey: MessageKey;
  /** Short label under the rail icon. */
  railKey: MessageKey;
  /** Module codes from the technical overview (M01–M13). */
  modules: string;
  /** Planned blocks with no released screens yet. */
  soon?: boolean;
};

export const navBlocks: NavBlock[] = [
  { id: "today", titleKey: "block.today", railKey: "block.today", modules: "", soon: true },
  { id: "people", titleKey: "block.people", railKey: "block.people", modules: "M04 · M05 · M06" },
  { id: "production", titleKey: "block.production", railKey: "block.productionShort", modules: "M07 · M08 · M10", soon: true },
  { id: "stock", titleKey: "block.stock", railKey: "block.stockShort", modules: "M09", soon: true },
  { id: "finance", titleKey: "block.finance", railKey: "block.finance", modules: "M11 · M12", soon: true },
  { id: "reports", titleKey: "block.reports", railKey: "block.reports", modules: "M13", soon: true },
  { id: "system", titleKey: "block.system", railKey: "block.system", modules: "M01 · M02" },
];

export function blockForPath(pathname: string): NavBlockId | null {
  const item = officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
  return item?.block ?? null;
}

export function navItemForPath(pathname: string) {
  return officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`)) ?? null;
}

/** Visible items of a block for a role (soon items included, flagged). */
export function blockItems(block: NavBlockId, role: Role) {
  return filterNav(officeNav, role).filter((item) => item.block === block);
}

/** First navigable (non-soon) href of a block, or null if the block has none for this role. */
export function blockHref(block: NavBlockId, role: Role) {
  return blockItems(block, role).find((item) => !item.soon)?.href ?? null;
}

const navGroupOrder: NavGroupId[] = ["executive", "people", "time", "system"];

export function groupOfficeNav(items: NavItem[]) {
  const buckets = new Map<NavGroupId, NavItem[]>();
  for (const id of navGroupOrder) buckets.set(id, []);
  for (const item of items) {
    if (item.soon) continue;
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
  { titleKey: "nav.mobileClock", href: "/mobile/clock", permission: "attendance.self", soon: true },
  { titleKey: "nav.mobileLeave", href: "/mobile/leave", permission: "leave.request", soon: true },
];

export function isReleasedMobilePath(pathname: string): boolean {
  const item = mobileNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
  return item != null && !item.soon;
}

export function filterNav(items: NavItem[], role: Role) {
  return items.filter((item) => (item.permission ? can(role, item.permission) : true));
}
