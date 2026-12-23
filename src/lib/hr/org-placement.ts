import { getUnitPath } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";

/** Row key of the synthetic "Đơn vị" column on /hr (value = display label of the unit). */
export const HR_ORG_UNIT_COLUMN = "orgPlacementUnit";
/** Row key holding the computed placement object (object values never become table columns). */
export const HR_ORG_PLACEMENT_FIELD = "orgPlacementInfo";

export type OrgUnitTone = "factory" | "office" | "executive" | "company";

export type EmployeeOrgPlacement = {
  /** Unit shown in the ĐƠN VỊ column (factory, division, or company). */
  unitName: string;
  tone: OrgUnitTone;
  /** Parent company, short form (e.g. "Balitex Việt Nam"); null when it is the unit itself. */
  companyName: string | null;
  /** Mixed compact label for the single-line ĐƠN VỊ cell (e.g. "Balitex_BL6", "Bảo Linh_BL1"). */
  compactLabel: string;
  /** Full readable label shown in hover tooltip (e.g. "Balitex Việt Nam · Nhà máy BL6"). */
  fullLabel: string;
  /** Direct department / line; empty when the employee is attached to the unit shown in ĐƠN VỊ. */
  departmentName: string;
};

/** "Công ty CP Balitex Việt Nam" → "Balitex Việt Nam". */
export function shortCompanyName(name: string): string {
  return name.replace(/^Công ty\s+(CP\s+|TNHH\s+|Cổ phần\s+)?/i, "").trim() || name;
}

/** "Công ty CP Balitex Việt Nam" → "Balitex"; "Công ty TNHH Bảo Linh" → "Bảo Linh". */
export function compactCompanyName(name: string): string {
  const short = shortCompanyName(name);
  return short.replace(/\s+Việt\s+Nam$/i, "").trim() || short;
}

/** "Nhà máy BL6" → "BL6" for factories; keeps other unit names intact. */
function compactUnitSegment(unitName: string, tone: OrgUnitTone): string {
  if (tone === "factory") {
    return unitName.replace(/^Nhà\s+máy\s+/i, "").trim() || unitName;
  }
  return unitName;
}

function isExecutiveDivision(unit: OrgUnit): boolean {
  return unit.type === "division" && /ban\s+giám\s+đốc/i.test(unit.name);
}

/**
 * Split an employee's org placement into the two /hr columns (ĐƠN VỊ + BỘ PHẬN),
 * resolving ancestors from the loaded org-unit list.
 */
export function employeeOrgPlacement(
  units: OrgUnit[],
  orgUnitId: string | null | undefined,
  fallbackDepartment: string,
): EmployeeOrgPlacement {
  const path = orgUnitId ? getUnitPath(units, orgUnitId) : [];
  const leaf = path[path.length - 1];
  if (!leaf) {
    const label = fallbackDepartment || "";
    return {
      unitName: label,
      tone: "office",
      companyName: null,
      compactLabel: label,
      fullLabel: label,
      departmentName: "",
    };
  }

  const company = path.find((u) => u.type === "company");
  const factory = path.find((u) => u.type === "factory");
  const division = path.find((u) => u.type === "division");

  let unit: OrgUnit;
  let tone: OrgUnitTone;
  if (factory) {
    unit = factory;
    tone = "factory";
  } else if (division) {
    unit = division;
    tone = isExecutiveDivision(division) ? "executive" : "office";
  } else if (company) {
    unit = company;
    tone = "company";
  } else {
    unit = leaf;
    tone = leaf.type === "company" ? "company" : "office";
  }

  const isDirect = leaf.id === unit.id;
  const departmentName = isDirect ? "" : leaf.name;
  const unitName = tone === "company" ? shortCompanyName(unit.name) : unit.name;
  const companyName = company && company.id !== unit.id ? shortCompanyName(company.name) : null;
  const compactLabel = companyName
    ? `${compactCompanyName(companyName)}_${compactUnitSegment(unitName, tone)}`
    : compactCompanyName(unitName);
  const fullLabel = companyName ? `${companyName} · ${unitName}` : unitName;

  return {
    unitName,
    tone,
    companyName,
    compactLabel,
    fullLabel,
    departmentName,
  };
}

/**
 * Drop ids whose ancestor is also selected — the API expands each orgUnitId to its subtree,
 * so descendants of a selected node are redundant.
 */
export function compactOrgSelection(units: OrgUnit[], ids: readonly string[]): string[] {
  const selected = new Set(ids);
  return ids.filter((id) => {
    const path = getUnitPath(units, id);
    return !path.slice(0, -1).some((ancestor) => selected.has(ancestor.id));
  });
}
