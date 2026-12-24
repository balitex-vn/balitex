import type { IsoDateTime, ListQuery, Uuid } from "@/types/api";

export type OrgUnitType = "group" | "company" | "division" | "factory" | "department" | "team";
export type OrgSegment = "office" | "production_direct" | "production_support";

export type OrgUnit = {
  id: Uuid;
  code: string;
  name: string;
  parentId: Uuid | null;
  parentName: string | null;
  type: OrgUnitType;
  segment: OrgSegment | null;
  sortOrder: number;
  active: boolean;
  managerEmployeeId: Uuid | null;
  managerName: string | null;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type OrgUnitTreeNode = OrgUnit & { children: OrgUnitTreeNode[] };

export type CreateOrgUnitRequest = {
  code?: string;
  name: string;
  parentId?: Uuid | null;
  type: OrgUnitType;
  segment?: OrgSegment | null;
  sortOrder?: number;
  managerEmployeeId?: Uuid | null;
};

export type UpdateOrgUnitRequest = Partial<CreateOrgUnitRequest> & { active?: boolean };

export type OrgUnitListQuery = ListQuery & {
  activeOnly?: boolean;
  parentId?: Uuid;
  type?: OrgUnitType;
};

export type JobGrade = {
  id: Uuid;
  code: string;
  name: string;
  description: string;
  rankOrder: number;
  active: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type CreateJobGradeRequest = {
  code: string;
  name: string;
  description?: string;
  rankOrder: number;
};

export type UpdateJobGradeRequest = Partial<CreateJobGradeRequest> & { active?: boolean };

export type JobTitle = {
  id: Uuid;
  jobGradeId: Uuid;
  jobGradeName: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type CreateJobTitleRequest = { jobGradeId: Uuid; name: string; description?: string };
export type UpdateJobTitleRequest = Partial<CreateJobTitleRequest> & { active?: boolean };

/** `jobGradeId` accepts comma-separated UUIDs for multi-select facet filters. */
export type JobTitleListQuery = ListQuery & { jobGradeId?: string; activeOnly?: boolean };

export type Position = {
  id: Uuid;
  code: string;
  name: string;
  orgUnitId: Uuid;
  department: string;
  jobGradeId: Uuid;
  jobGradeCode: string;
  jobGradeName: string;
  headcountQuota: number | null;
  sortOrder: number | null;
  active: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type CreatePositionRequest = {
  code?: string;
  name: string;
  orgUnitId: Uuid;
  jobGradeId: Uuid;
  headcountQuota?: number | null;
  sortOrder?: number | null;
};

export type UpdatePositionRequest = Partial<CreatePositionRequest> & { active?: boolean };

export type PositionListQuery = ListQuery & {
  orgUnitId?: Uuid;
  jobGradeId?: Uuid;
  activeOnly?: boolean;
};

export type Shift = {
  id: Uuid;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  active: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

export type CreateShiftRequest = { code?: string; name: string; startTime: string; endTime: string };
export type UpdateShiftRequest = Partial<CreateShiftRequest> & { active?: boolean };