import { DEMO_SYSTEM_PASSWORD } from "../auth/demo-credentials.js";
import { enrichEmployeeProfile, type EmployeeSeedCore } from "../hr/employee-profile.js";
import type { Employee, EmployeeDocument, JobGrade } from "../hr/types.js";
import { isOfficeWorkUnit } from "../org/tree.js";
import type { DocumentStatus, Role } from "../schemas/common.js";
import { buildDemoOrgUnits, demoLineUnitIds } from "./demo-org-units.js";

export type { Employee, EmployeeDocument, JobGrade } from "../hr/types.js";

export const asOfDate = "2026-11-25";

export type { OrgSegment, OrgUnit, OrgUnitType } from "../org/types.js";

export type Position = {
  id: string;
  code: string;
  name: string;
  orgUnitId: string;
  department: string;
  grade: string;
  jobGradeId: string;
  headcountQuota?: number;
  active: boolean;
};

export type Shift = {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  active: boolean;
};

export type SystemUser = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: Role;
  accountStatus: "active" | "locked";
  password: string;
  employeeId?: string;
  employeeName?: string;
  orgUnitId?: string;
  orgUnitName?: string;
  lastLoginAt?: string;
};

export type Punch = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  punchedAt: string;
  direction: "in" | "out";
  source: "device" | "import" | "mobile" | "manual";
  note: string;
};

export type Workday = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  date: string;
  shiftId: string;
  shiftName: string;
  status: "present" | "absent" | "leave" | "holiday" | "off";
  workMinutes: number;
  lateMinutes: number;
  otMinutes: number;
};

export type LeaveRequest = {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  type: "annual" | "unpaid" | "sick";
  fromDate: string;
  toDate: string;
  days: number;
  status: DocumentStatus;
  note: string;
  createdAt: string;
};

export type LeaveBalance = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  year: number;
  entitled: number;
  used: number;
  remaining: number;
};

export type Assignment = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  positionId: string;
  position: string;
  effectiveFrom: string;
  effectiveTo: string;
  reason: "hire" | "transfer" | "promotion";
  note: string;
};

export type Review = {
  id: string;
  employeeId: string;
  employeeName: string;
  orgUnitId: string;
  department: string;
  cycle: string;
  attendanceScore: number;
  outputScore: number;
  behaviorScore: number;
  total: number;
  rank: number;
  recommendation: "bonus" | "promote" | "maintain";
};

export type AuditLog = {
  id: string;
  at: string;
  user: string;
  action: string;
  entity: string;
};

const week: { date: string; label: string; off: boolean }[] = [
  { date: "2026-11-19", label: "T5", off: false },
  { date: "2026-11-20", label: "T6", off: false },
  { date: "2026-11-21", label: "T7", off: true },
  { date: "2026-11-22", label: "CN", off: true },
  { date: "2026-11-23", label: "T2", off: false },
  { date: "2026-11-24", label: "T3", off: false },
  { date: "2026-11-25", label: "T4", off: false },
];

type WorkerSeed = {
  name: string;
  gender: "male" | "female";
  maritalStatus: "single" | "married";
  hometown: string;
};

const workers: WorkerSeed[] = [
  { name: "Phạm Thị Mai", gender: "female", maritalStatus: "married", hometown: "Thanh Hóa" },
  { name: "Lê Văn Hùng", gender: "male", maritalStatus: "single", hometown: "Nghệ An" },
  { name: "Đỗ Thị Hương", gender: "female", maritalStatus: "single", hometown: "Hà Tĩnh" },
  { name: "Ngô Văn Nam", gender: "male", maritalStatus: "married", hometown: "Quảng Bình" },
  { name: "Bùi Thị Nga", gender: "female", maritalStatus: "married", hometown: "Nam Định" },
  { name: "Hoàng Văn Đức", gender: "male", maritalStatus: "single", hometown: "Hải Dương" },
  { name: "Vũ Thị Thu", gender: "female", maritalStatus: "married", hometown: "Thái Bình" },
  { name: "Đặng Văn Sơn", gender: "male", maritalStatus: "married", hometown: "Nghệ An" },
  { name: "Lý Thị Kim", gender: "female", maritalStatus: "single", hometown: "An Giang" },
  { name: "Phan Văn Tài", gender: "male", maritalStatus: "single", hometown: "Bình Định" },
  { name: "Cao Thị Yến", gender: "female", maritalStatus: "married", hometown: "Đồng Nai" },
  { name: "Mai Văn Long", gender: "male", maritalStatus: "married", hometown: "Gia Lai" },
  { name: "Trịnh Thị Hoa", gender: "female", maritalStatus: "single", hometown: "Quảng Ngãi" },
  { name: "Đinh Văn Khôi", gender: "male", maritalStatus: "single", hometown: "Phú Thọ" },
  { name: "Lưu Thị Ngọc", gender: "female", maritalStatus: "married", hometown: "Thanh Hóa" },
  { name: "Tô Văn Phát", gender: "male", maritalStatus: "married", hometown: "Bình Phước" },
  { name: "Hà Thị Dung", gender: "female", maritalStatus: "single", hometown: "Hà Nam" },
  { name: "Châu Văn Minh", gender: "male", maritalStatus: "single", hometown: "Tiền Giang" },
  { name: "Khuất Thị Sen", gender: "female", maritalStatus: "married", hometown: "Nghệ An" },
];

export function createSeedData() {
  const orgUnits = buildDemoOrgUnits();
  const unitName = (id: string) => orgUnits.find((u) => u.id === id)?.name ?? "";

  const jobGrades: JobGrade[] = [
    { id: "jg-exec", code: "G1", name: "Ban điều hành", rankOrder: 10, active: true },
    { id: "jg-lead", code: "G2", name: "Quản lý tuyến", rankOrder: 20, active: true },
    { id: "jg-staff", code: "G3", name: "Chuyên viên", rankOrder: 30, active: true },
    { id: "jg-worker", code: "G4", name: "Công nhân may", rankOrder: 40, active: true },
  ];

  const positions: Position[] = [
    {
      id: "p-gd",
      code: "CD-GD",
      name: "Giám đốc",
      orgUnitId: "ou-vp-bgd",
      department: unitName("ou-vp-bgd"),
      grade: "B1",
      jobGradeId: "jg-exec",
      headcountQuota: 1,
      active: true,
    },
    {
      id: "p-hr",
      code: "CD-NS",
      name: "Chuyên viên nhân sự",
      orgUnitId: "ou-vp-ns",
      department: unitName("ou-vp-ns"),
      grade: "C2",
      jobGradeId: "jg-staff",
      headcountQuota: 3,
      active: true,
    },
    {
      id: "p-qd",
      code: "CD-QD",
      name: "Quản đốc",
      orgUnitId: "ou-nm1-ql",
      department: unitName("ou-nm1-ql"),
      grade: "B2",
      jobGradeId: "jg-lead",
      headcountQuota: 2,
      active: true,
    },
    {
      id: "p-tt",
      code: "CD-TT",
      name: "Tổ trưởng",
      orgUnitId: "ou-nm1-ch1",
      department: unitName("ou-nm1-ch1"),
      grade: "C1",
      jobGradeId: "jg-lead",
      headcountQuota: 4,
      active: true,
    },
    {
      id: "p-cn",
      code: "CD-CN",
      name: "Công nhân may",
      orgUnitId: "ou-nm1-ch1",
      department: unitName("ou-nm1-ch1"),
      grade: "D1",
      jobGradeId: "jg-worker",
      headcountQuota: 48,
      active: true,
    },
  ];

  const shifts: Shift[] = [
    { id: "sh-hc", code: "HC", name: "Hành chính", startTime: "08:00", endTime: "17:00", active: true },
    { id: "sh-ca1", code: "CA1", name: "Ca 1", startTime: "07:30", endTime: "16:30", active: true },
    { id: "sh-ca2", code: "CA2", name: "Ca 2", startTime: "16:00", endTime: "00:30", active: true },
  ];

  const orgName = Object.fromEntries(orgUnits.map((u) => [u.id, u.name]));
  const positionName = Object.fromEntries(positions.map((p) => [p.id, p.name]));
  const shiftName = Object.fromEntries(shifts.map((s) => [s.id, s.name]));

  const core: EmployeeSeedCore[] = [
    {
      id: "e1",
      name: "Nguyễn Thị Lan",
      gender: "female",
      maritalStatus: "single",
      hireDate: "2023-04-01",
      hometown: "Nghệ An",
      address: "KCN VSIP 1, Thuận An, Bình Dương",
      phone: "0901000001",
      orgUnitId: "ou-nm1-ch1",
      positionId: "p-cn",
      status: "active",
    },
    {
      id: "e2",
      name: "Hoàng Thu Hà",
      gender: "female",
      maritalStatus: "married",
      hireDate: "2019-06-15",
      hometown: "Hà Nội",
      address: "12 Đại lộ Bình Dương, Thủ Dầu Một",
      phone: "0901000002",
      orgUnitId: "ou-vp-ns",
      positionId: "p-hr",
      status: "active",
    },
    {
      id: "e3",
      name: "Nguyễn Văn An",
      gender: "male",
      maritalStatus: "married",
      hireDate: "2016-01-04",
      hometown: "Bình Dương",
      address: "45 Yersin, Thủ Dầu Một",
      phone: "0901000003",
      orgUnitId: "ou-vp-bgd",
      positionId: "p-gd",
      status: "active",
    },
    {
      id: "e4",
      name: "Võ Minh Tuấn",
      gender: "male",
      maritalStatus: "married",
      hireDate: "2020-01-15",
      hometown: "Quảng Nam",
      address: "Khu phố 3, Thuận An, Bình Dương",
      phone: "0901000004",
      orgUnitId: "ou-nm1",
      positionId: "p-qd",
      status: "active",
    },
    {
      id: "e5",
      name: "Trần Văn Khoa",
      gender: "male",
      maritalStatus: "married",
      hireDate: "2018-09-01",
      hometown: "Quảng Ngãi",
      address: "Khu phố 5, Dĩ An, Bình Dương",
      phone: "0901000005",
      orgUnitId: "ou-nm1-ch2",
      positionId: "p-tt",
      status: "active",
    },
  ];

  const generated: EmployeeSeedCore[] = workers.map((worker, index) => {
    const n = index + 6;
    const id = `e${n}`;
    const orgUnitId = demoLineUnitIds[index % demoLineUnitIds.length];
    const status = id === "e10" ? "probation" : id === "e24" ? "resigned" : "active";
    const year = 2021 + (index % 4);
    return {
      id,
      name: worker.name,
      gender: worker.gender,
      maritalStatus: worker.maritalStatus,
      hireDate: id === "e10" ? "2026-10-01" : `${year}-0${(index % 8) + 1}-15`,
      hometown: worker.hometown,
      address: `Nhà trọ khu ${n}, Thuận An, Bình Dương`,
      phone: `0901${String(n).padStart(6, "0")}`,
      orgUnitId,
      positionId: "p-cn",
      status,
    };
  });

  const employees: Employee[] = [...core, ...generated].map((emp, index) =>
    enrichEmployeeProfile(
      {
        ...emp,
        department: orgName[emp.orgUnitId] ?? "",
        position: positionName[emp.positionId] ?? "",
        workEmail:
          emp.id === "e2"
            ? "hoang.thu.ha@balitex.vn"
            : emp.id === "e3"
              ? "nguyen.van.an@balitex.vn"
              : "",
        managerEmployeeId: emp.id === "e1" ? "e5" : emp.orgUnitId === "ou-vp-ns" ? "e3" : "",
        jobGradeId:
          emp.positionId === "p-gd"
            ? "jg-exec"
            : emp.positionId === "p-hr"
              ? "jg-staff"
              : emp.positionId === "p-qd" || emp.positionId === "p-tt"
                ? "jg-lead"
                : "jg-worker",
        salaryType: emp.positionId === "p-cn" ? "pieceRate" : "monthly",
        baseSalaryGross: emp.positionId === "p-cn" ? 6_500_000 : 12_000_000,
      },
      index,
    ),
  );

  const employeeDocuments: EmployeeDocument[] = [
    {
      id: "ed1",
      employeeId: "e1",
      documentType: "national_id_scan",
      title: "Mặt trước",
      fileName: "cccd_front.jpg",
    },
    {
      id: "ed2",
      employeeId: "e1",
      documentType: "national_id_scan",
      title: "Mặt sau",
      fileName: "cccd_back.jpg",
    },
  ];

  orgUnits.forEach((unit) => {
    if (unit.id === "ou-nm1-ch1") {
      unit.managerEmployeeId = "e5";
      unit.managerName = employees.find((e) => e.id === "e5")?.name;
    }
    if (unit.id === "ou-vp-ns") {
      unit.managerEmployeeId = "e2";
      unit.managerName = employees.find((e) => e.id === "e2")?.name;
    }
  });

  function systemUserFor(
    id: string,
    username: string,
    empId: string | undefined,
    role: Role,
    accountStatus: SystemUser["accountStatus"] = "active",
    lastLoginAt?: string,
  ): SystemUser {
    const emp = empId ? employees.find((e) => e.id === empId) : undefined;
    const emailLocal = username.toLowerCase().replace(/[^a-z0-9._-]/g, "");
    return {
      id,
      username,
      name: emp?.name ?? username,
      email: `${emailLocal || "user"}@balitex.local`,
      role,
      accountStatus,
      password: DEMO_SYSTEM_PASSWORD,
      employeeId: emp?.id,
      employeeName: emp?.name,
      orgUnitId: emp?.orgUnitId,
      orgUnitName: emp ? orgName[emp.orgUnitId] : undefined,
      lastLoginAt,
    };
  }

  const systemUsers: SystemUser[] = [
    systemUserFor("su-admin", "admin", "e3", "director", "active", "2026-11-26T07:55:00.000Z"),
    systemUserFor("su-hr", "hr.hatha", "e2", "hr", "active", "2026-11-25T16:20:00.000Z"),
    systemUserFor("su-mgr", "manager.tuan", "e4", "manager", "active", "2026-11-24T08:10:00.000Z"),
    systemUserFor("su-emp", "lan.worker", "e1", "employee", "active", "2026-11-23T12:00:00.000Z"),
    {
      id: "su-locked",
      username: "inactive.demo",
      name: "Tài khoản đóng",
      email: "inactive@balitex.local",
      role: "employee",
      accountStatus: "locked",
      password: DEMO_SYSTEM_PASSWORD,
    },
  ];

  const punches: Punch[] = [];
  const workdays: Workday[] = [];

  for (const day of [...week].reverse()) {
    employees.forEach((emp, index) => {
      if (emp.status === "resigned") return;
      const shiftId = isOfficeWorkUnit(orgUnits, emp.orgUnitId) ? "sh-hc" : emp.id === "e6" ? "sh-ca2" : "sh-ca1";
      let status: Workday["status"] = "present";
      if (day.off) status = "off";
      else if (day.date === asOfDate && (emp.id === "e7" || emp.id === "e12")) status = "leave";
      else if (day.date === asOfDate && emp.id === "e9") status = "absent";

      const late = status === "present" && index % 5 === 0;
      const ot = status === "present" && index % 7 === 0;
      workdays.push({
        id: `wd-${emp.id}-${day.date}`,
        employeeId: emp.id,
        employeeName: emp.name,
        orgUnitId: emp.orgUnitId,
        department: emp.department,
        date: day.date,
        shiftId,
        shiftName: shiftName[shiftId] ?? "",
        status,
        workMinutes: status === "present" ? 480 : 0,
        lateMinutes: late ? 12 : 0,
        otMinutes: ot ? 60 : 0,
      });

      if (status !== "present") return;
      let source: Punch["source"] = "device";
      if (emp.id === "e1" && day.date === "2026-11-24") source = "mobile";
      if ((emp.id === "e1" || emp.id === "e8") && day.date === asOfDate) source = "import";
      if (emp.id === "e4" && day.date === asOfDate) source = "manual";
      const note =
        source === "import" ? "File máy chấm công đợt 25/11" : source === "mobile" ? "Chấm ngoài công ty" : "";
      const [inTime, outTime] =
        shiftId === "sh-hc"
          ? [late ? "08:14" : "07:58", "17:05"]
          : shiftId === "sh-ca2"
            ? [late ? "16:18" : "15:56", "23:50"]
            : [late ? "07:42" : "07:28", ot ? "17:35" : "16:32"];
      punches.push(
        {
          id: `pu-${emp.id}-${day.date}-in`,
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: emp.orgUnitId,
          department: emp.department,
          punchedAt: `${day.date} ${inTime}`,
          direction: "in",
          source,
          note,
        },
        {
          id: `pu-${emp.id}-${day.date}-out`,
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: emp.orgUnitId,
          department: emp.department,
          punchedAt: `${day.date} ${outTime}`,
          direction: "out",
          source,
          note,
        },
      );
    });
  }

  const byId = Object.fromEntries(employees.map((e) => [e.id, e]));
  const leaveOf = (id: string) => {
    const emp = byId[id];
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      orgUnitId: emp.orgUnitId,
      department: emp.department,
    };
  };

  const leaveRequests: LeaveRequest[] = [
    {
      id: "lv1",
      code: "NP-2026-0001",
      ...leaveOf("e8"),
      type: "annual",
      fromDate: "2026-11-27",
      toDate: "2026-11-27",
      days: 1,
      status: "submitted",
      note: "Việc gia đình",
      createdAt: "2026-11-24",
    },
    {
      id: "lv2",
      code: "NP-2026-0002",
      ...leaveOf("e11"),
      type: "sick",
      fromDate: "2026-11-26",
      toDate: "2026-11-26",
      days: 1,
      status: "submitted",
      note: "Ốm, có giấy khám",
      createdAt: "2026-11-25",
    },
    {
      id: "lv3",
      code: "NP-2026-0003",
      ...leaveOf("e7"),
      type: "annual",
      fromDate: "2026-11-25",
      toDate: "2026-11-25",
      days: 1,
      status: "approved",
      note: "Nghỉ phép năm",
      createdAt: "2026-11-20",
    },
    {
      id: "lv4",
      code: "NP-2026-0004",
      ...leaveOf("e13"),
      type: "unpaid",
      fromDate: "2026-11-18",
      toDate: "2026-11-18",
      days: 1,
      status: "rejected",
      note: "Trùng đợt giao hàng",
      createdAt: "2026-11-16",
    },
    {
      id: "lv5",
      code: "NP-2026-0005",
      ...leaveOf("e15"),
      type: "annual",
      fromDate: "2026-12-02",
      toDate: "2026-12-03",
      days: 2,
      status: "submitted",
      note: "Về quê",
      createdAt: "2026-11-22",
    },
    {
      id: "lv6",
      code: "NP-2026-0006",
      ...leaveOf("e6"),
      type: "annual",
      fromDate: "2026-11-28",
      toDate: "2026-11-28",
      days: 1,
      status: "submitted",
      note: "Khám sức khỏe",
      createdAt: "2026-11-25",
    },
  ];

  const usedLeave: Record<string, number> = { e1: 2, e4: 3, e7: 1, e12: 1, e2: 4 };
  const leaveBalances: LeaveBalance[] = employees
    .filter((e) => e.status !== "resigned")
    .map((emp) => {
      const used = usedLeave[emp.id] ?? 0;
      return {
        id: `lb-${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.name,
        orgUnitId: emp.orgUnitId,
        department: emp.department,
        year: 2026,
        entitled: 12,
        used,
        remaining: 12 - used,
      };
    });

  const assignments: Assignment[] = [];
  for (const emp of employees) {
    if (emp.id === "e1") {
      assignments.push(
        {
          id: "as-e1-1",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1-ch2",
          department: unitName("ou-nm1-ch2"),
          positionId: "p-cn",
          position: "Công nhân may",
          effectiveFrom: "2023-04-01",
          effectiveTo: "2025-07-31",
          reason: "hire",
          note: "Nhận việc chuyền 2",
        },
        {
          id: "as-e1-2",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1-ch1",
          department: unitName("ou-nm1-ch1"),
          positionId: "p-cn",
          position: "Công nhân may",
          effectiveFrom: "2025-08-01",
          effectiveTo: "",
          reason: "transfer",
          note: "Điều chuyển cân bằng nhân sự chuyền 1",
        },
      );
      continue;
    }
    if (emp.id === "e4") {
      assignments.push(
        {
          id: "as-e4-1",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1-ch1",
          department: unitName("ou-nm1-ch1"),
          positionId: "p-tt",
          position: "Tổ trưởng",
          effectiveFrom: "2020-01-15",
          effectiveTo: "2024-12-31",
          reason: "hire",
          note: "",
        },
        {
          id: "as-e4-2",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1",
          department: unitName("ou-nm1"),
          positionId: "p-qd",
          position: "Quản đốc",
          effectiveFrom: "2025-01-01",
          effectiveTo: "",
          reason: "promotion",
          note: "Bổ nhiệm quản đốc nhà máy 1",
        },
      );
      continue;
    }
    if (emp.id === "e16") {
      assignments.push(
        {
          id: "as-e16-1",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1-ch2",
          department: unitName("ou-nm1-ch2"),
          positionId: "p-cn",
          position: "Công nhân may",
          effectiveFrom: emp.hireDate,
          effectiveTo: "2026-01-31",
          reason: "hire",
          note: "",
        },
        {
          id: "as-e16-2",
          employeeId: emp.id,
          employeeName: emp.name,
          orgUnitId: "ou-nm1-ch1",
          department: unitName("ou-nm1-ch1"),
          positionId: "p-cn",
          position: "Công nhân may",
          effectiveFrom: "2026-02-01",
          effectiveTo: "",
          reason: "transfer",
          note: "Chuyển chuyền theo năng lực",
        },
      );
      continue;
    }
    assignments.push({
      id: `as-${emp.id}`,
      employeeId: emp.id,
      employeeName: emp.name,
      orgUnitId: emp.orgUnitId,
      department: emp.department,
      positionId: emp.positionId,
      position: emp.position,
      effectiveFrom: emp.hireDate,
      effectiveTo: "",
      reason: "hire",
      note: "",
    });
  }

  type Scored = {
    emp: Employee;
    attendanceScore: number;
    outputScore: number;
    behaviorScore: number;
    total: number;
    rank: number;
    recommendation: Review["recommendation"];
  };
  const scored: Scored[] = employees
    .filter((emp) => emp.status !== "resigned")
    .map((emp, index) => {
      const attendanceScore = 70 + ((index * 7) % 31);
      const outputScore = 68 + ((index * 11) % 33);
      const behaviorScore = 72 + ((index * 5) % 29);
      const total = Math.round(attendanceScore * 0.3 + outputScore * 0.4 + behaviorScore * 0.3);
      return {
        emp,
        attendanceScore,
        outputScore,
        behaviorScore,
        total,
        rank: 0,
        recommendation: "maintain" as const,
      };
    });
  const groups = new Map<string, Scored[]>();
  for (const row of scored) {
    const list = groups.get(row.emp.department) ?? [];
    list.push(row);
    groups.set(row.emp.department, list);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => b.total - a.total || a.emp.name.localeCompare(b.emp.name, "vi"));
    list.forEach((row, index) => {
      row.rank = index + 1;
      row.recommendation = row.rank === 1 && row.total >= 85 ? "promote" : row.total >= 80 ? "bonus" : "maintain";
    });
  }
  const reviews: Review[] = scored.map((row) => ({
    id: `rv-${row.emp.id}`,
    employeeId: row.emp.id,
    employeeName: row.emp.name,
    orgUnitId: row.emp.orgUnitId,
    department: row.emp.department,
    cycle: "2026Q4",
    attendanceScore: row.attendanceScore,
    outputScore: row.outputScore,
    behaviorScore: row.behaviorScore,
    total: row.total,
    rank: row.rank,
    recommendation: row.recommendation,
  }));

  const auditLogs: AuditLog[] = [
    { id: "log1", at: "2026-11-25T08:10:00.000Z", user: "Hoàng Thu Hà", action: "profileUpdated", entity: "BL-0001" },
    { id: "log2", at: "2026-11-25T07:40:00.000Z", user: "Võ Minh Tuấn", action: "leaveApproved", entity: "NP-2026-0003" },
    { id: "log3", at: "2026-11-24T07:30:00.000Z", user: "Nguyễn Thị Lan", action: "punchMobile", entity: "BL-0001" },
    { id: "log4", at: "2026-11-23T09:00:00.000Z", user: "Hoàng Thu Hà", action: "assignmentTransferred", entity: "BL-0016" },
    { id: "log5", at: "2026-11-22T15:00:00.000Z", user: "Nguyễn Văn An", action: "rankingViewed", entity: "2026Q4" },
  ];

  return {
    orgUnits,
    jobGrades,
    positions,
    shifts,
    employees,
    employeeDocuments,
    systemUsers,
    punches,
    workdays,
    leaveRequests,
    leaveBalances,
    assignments,
    reviews,
    auditLogs,
  };
}

export type MockDatabase = ReturnType<typeof createSeedData>;

export type DashboardPayload = {
  asOf: string;
  headcount: number;
  presentToday: number;
  onLeaveToday: number;
  pendingLeave: number;
  attendanceSeries: { day: string; present: number }[];
  topReviews: {
    employeeName: string;
    department: string;
    total: number;
    rank: number;
    recommendation: Review["recommendation"];
  }[];
  recentActivity: AuditLog[];
};

export function buildDashboard(db: MockDatabase): DashboardPayload {
  const today = db.workdays.filter((row) => row.date === asOfDate);
  const labelByDate = Object.fromEntries(week.map((day) => [day.date, day.label]));
  return {
    asOf: asOfDate,
    headcount: db.employees.filter((emp) => emp.status !== "resigned").length,
    presentToday: today.filter((row) => row.status === "present").length,
    onLeaveToday: today.filter((row) => row.status === "leave").length,
    pendingLeave: db.leaveRequests.filter((row) => row.status === "submitted").length,
    attendanceSeries: week.map((day) => ({
      day: labelByDate[day.date] ?? day.date,
      present: db.workdays.filter((row) => row.date === day.date && row.status === "present").length,
    })),
    topReviews: [...db.reviews]
      .sort((a, b) => b.total - a.total || a.rank - b.rank)
      .slice(0, 5)
      .map((row) => ({
        employeeName: row.employeeName,
        department: row.department,
        total: row.total,
        rank: row.rank,
        recommendation: row.recommendation,
      })),
    recentActivity: db.auditLogs.slice(0, 8),
  };
}
