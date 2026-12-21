/** Legacy / mock shape — API responses use `@/types/org`. */
export type OrgSegment = "office" | "production_direct" | "production_support";

export type OrgUnitType = "group" | "company" | "division" | "factory" | "department" | "team";

export type OrgUnit = {
  id: string;
  code: string;
  name: string;
  parentId: string | null;
  parentName: string | null;
  type: OrgUnitType;
  segment?: OrgSegment | null;
  sortOrder?: number;
  /** API uses `active`; mock seeds may only set `status`. */
  active?: boolean;
  status?: string;
  managerEmployeeId?: string | null;
  managerName?: string | null;
  createdAt?: string;
  updatedAt?: string;
};
