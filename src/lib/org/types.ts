export type OrgSegment = "office" | "production_direct" | "production_support";

export type OrgUnitType = "group" | "company" | "division" | "factory" | "department" | "team";

export type OrgUnit = {
  id: string;
  code: string;
  name: string;
  parentId: string;
  parentName: string;
  type: OrgUnitType;
  segment?: OrgSegment;
  sortOrder?: number;
  active: boolean;
  managerEmployeeId?: string;
  managerName?: string;
};
