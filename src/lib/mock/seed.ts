/** Mock-only password placeholder (real auth uses API). */
const DEMO_SYSTEM_PASSWORD = "balitex";
import { enrichEmployeeProfile, type EmployeeSeedCore } from "../hr/employee-profile.js";
import type {
  ContractType,
  EducationLevel,
  Employee,
  EmployeeDocument,
  JobGrade,
  JobTitle,
} from "../hr/types.js";
import type { DocumentStatus, Role } from "../schemas/common.js";
import { buildDemoOrgUnits, demoLineUnitIds } from "./demo-org-units.js";

export type {
  ContractType,
  EducationLevel,
  Employee,
  EmployeeDocument,
  JobGrade,
  JobTitle,
} from "../hr/types.js";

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
  status: string;
};

export type Shift = {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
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
  birthPlace: string;
};

const workers: WorkerSeed[] = [
  { name: "Phạm Thị Mai", gender: "female", birthPlace: "Thanh Hóa" },
  { name: "Lê Văn Hùng", gender: "male", birthPlace: "Nghệ An" },
  { name: "Đỗ Thị Hương", gender: "female", birthPlace: "Hà Tĩnh" },
  { name: "Ngô Văn Nam", gender: "male", birthPlace: "Quảng Bình" },
  { name: "Bùi Thị Nga", gender: "female", birthPlace: "Nam Định" },
  { name: "Hoàng Văn Đức", gender: "male", birthPlace: "Hải Dương" },
  { name: "Vũ Thị Thu", gender: "female", birthPlace: "Thái Bình" },
  { name: "Đặng Văn Sơn", gender: "male", birthPlace: "Nghệ An" },
  { name: "Lý Thị Kim", gender: "female", birthPlace: "An Giang" },
  { name: "Phan Văn Tài", gender: "male", birthPlace: "Bình Định" },
  { name: "Cao Thị Yến", gender: "female", birthPlace: "Đồng Nai" },
  { name: "Mai Văn Long", gender: "male", birthPlace: "Gia Lai" },
  { name: "Trịnh Thị Hoa", gender: "female", birthPlace: "Quảng Ngãi" },
  { name: "Đinh Văn Khôi", gender: "male", birthPlace: "Phú Thọ" },
  { name: "Lưu Thị Ngọc", gender: "female", birthPlace: "Thanh Hóa" },
  { name: "Tô Văn Phát", gender: "male", birthPlace: "Bình Phước" },
  { name: "Hà Thị Dung", gender: "female", birthPlace: "Hà Nam" },
  { name: "Châu Văn Minh", gender: "male", birthPlace: "Tiền Giang" },
  { name: "Khuất Thị Sen", gender: "female", birthPlace: "Nghệ An" },
];

export function createSeedData() {
  const orgUnits = buildDemoOrgUnits();
  const unitName = (id: string) => orgUnits.find((u) => u.id === id)?.name ?? "";

  const jobGrades: JobGrade[] = [
    {
      id: "jg-1",
      code: "JG-01",
      name: "Lãnh đạo cấp cao",
      description:
        "Ra quyết định chiến lược, chịu trách nhiệm toàn diện hoặc một khối lớn của công ty.",
      rankOrder: 1,
      status: "active",
    },
    {
      id: "jg-2",
      code: "JG-02",
      name: "Quản lý",
      description:
        "Quản lý một phòng ban hoặc một phân xưởng; biến mục tiêu thành kế hoạch hành động.",
      rankOrder: 2,
      status: "active",
    },
    {
      id: "jg-3",
      code: "JG-03",
      name: "Giám sát tuyến đầu",
      description:
        "Trực tiếp điều phối, giám sát công nhân/nhân viên làm việc hàng ngày tại hiện trường.",
      rankOrder: 3,
      status: "active",
    },
    {
      id: "jg-4",
      code: "JG-04",
      name: "Chuyên viên",
      description:
        "Thực thi chuyên môn độc lập, giải quyết nghiệp vụ phức tạp hoặc kiểm soát kỹ thuật.",
      rankOrder: 4,
      status: "active",
    },
    {
      id: "jg-5",
      code: "JG-05",
      name: "Nhân viên",
      description: "Thực thi các nghiệp vụ văn phòng/hỗ trợ theo quy trình có sẵn.",
      rankOrder: 5,
      status: "active",
    },
    {
      id: "jg-6",
      code: "JG-06",
      name: "Công nhân",
      description:
        "Trực tiếp tạo ra sản phẩm vật chất hoặc làm công việc lao động chân tay tại xưởng.",
      rankOrder: 6,
      status: "active",
    },
  ];

  const jobTitles: JobTitle[] = [
    { id: "jt-chairman", jobGradeId: "jg-1", name: "Chủ tịch HĐQT", description: "", status: "active" },
    { id: "jt-director", jobGradeId: "jg-1", name: "Giám đốc", description: "", status: "active" },
    { id: "jt-deputy-director", jobGradeId: "jg-1", name: "Phó Giám đốc", description: "", status: "active" },
    { id: "jt-dept-head", jobGradeId: "jg-2", name: "Trưởng phòng", description: "", status: "active" },
    { id: "jt-dept-deputy", jobGradeId: "jg-2", name: "Phó phòng", description: "", status: "active" },
    { id: "jt-factory-mgr", jobGradeId: "jg-2", name: "Quản đốc", description: "", status: "active" },
    { id: "jt-factory-deputy", jobGradeId: "jg-2", name: "Phó Quản đốc", description: "", status: "active" },
    { id: "jt-shift-lead", jobGradeId: "jg-3", name: "Trưởng ca", description: "", status: "active" },
    { id: "jt-team-lead", jobGradeId: "jg-3", name: "Tổ trưởng", description: "", status: "active" },
    { id: "jt-team-deputy", jobGradeId: "jg-3", name: "Tổ phó", description: "", status: "active" },
    { id: "jt-acct-spec", jobGradeId: "jg-4", name: "Chuyên viên Kế toán", description: "", status: "active" },
    { id: "jt-hr-spec", jobGradeId: "jg-4", name: "Chuyên viên Nhân sự", description: "", status: "active" },
    { id: "jt-technician", jobGradeId: "jg-4", name: "Kỹ thuật viên", description: "", status: "active" },
    { id: "jt-kcs-lead", jobGradeId: "jg-4", name: "KCS trưởng", description: "", status: "active" },
    { id: "jt-admin-staff", jobGradeId: "jg-5", name: "Nhân viên hành chính", description: "", status: "active" },
    { id: "jt-accountant", jobGradeId: "jg-5", name: "Kế toán viên", description: "", status: "active" },
    { id: "jt-storekeeper", jobGradeId: "jg-5", name: "Thủ kho", description: "", status: "active" },
    { id: "jt-receptionist", jobGradeId: "jg-5", name: "Lễ tân", description: "", status: "active" },
    { id: "jt-sewer", jobGradeId: "jg-6", name: "Công nhân may", description: "", status: "active" },
    { id: "jt-machine-op", jobGradeId: "jg-6", name: "Công nhân vận hành máy", description: "", status: "active" },
    { id: "jt-maintainer", jobGradeId: "jg-6", name: "Thợ bảo trì", description: "", status: "active" },
    { id: "jt-general-labor", jobGradeId: "jg-6", name: "Lao động phổ thông", description: "", status: "active" },
  ];

  const contractTypes: ContractType[] = [
    { id: "ct-probation", code: "CT-01", name: "Hợp đồng thử việc", type: "probation", status: "active" },
    { id: "ct-under12", code: "CT-02", name: "Hợp đồng dưới 12 tháng", type: "official", status: "active" },
    {
      id: "ct-fixed12to36",
      code: "CT-03",
      name: "Hợp đồng 12 - 36 tháng",
      type: "official",
      status: "active",
    },
    {
      id: "ct-indefinite",
      code: "CT-04",
      name: "Hợp đồng không xác định thời hạn",
      type: "official",
      status: "active",
    },
  ];

  const educationLevels: EducationLevel[] = [
    { id: "edu-above", code: "EDU-08", name: "Trên ĐH", rankOrder: 8, status: "active" },
    { id: "edu-bachelor", code: "EDU-07", name: "Đại học", rankOrder: 7, status: "active" },
    { id: "edu-college", code: "EDU-06", name: "Cao đẳng", rankOrder: 6, status: "active" },
    { id: "edu-intermediate", code: "EDU-05", name: "Trung cấp", rankOrder: 5, status: "active" },
    { id: "edu-vocational", code: "EDU-04", name: "Trung cấp nghề", rankOrder: 4, status: "active" },
    { id: "edu-high", code: "EDU-03", name: "THPT", rankOrder: 3, status: "active" },
    { id: "edu-lower", code: "EDU-02", name: "THCS", rankOrder: 2, status: "active" },
    { id: "edu-primary", code: "EDU-01", name: "Tiểu học", rankOrder: 1, status: "active" },
  ];

  const positions: Position[] = [
    {
      id: "p-gd",
      code: "CD-01",
      name: "Giám đốc",
      orgUnitId: "ou-vp-bgd",
      department: unitName("ou-vp-bgd"),
      grade: "JG-01",
      jobGradeId: "jg-1",
      headcountQuota: 1,
      status: "active",
    },
    {
      id: "p-hr",
      code: "CD-02",
      name: "Chuyên viên Nhân sự",
      orgUnitId: "ou-vp-ns",
      department: unitName("ou-vp-ns"),
      grade: "JG-04",
      jobGradeId: "jg-4",
      headcountQuota: 3,
      status: "active",
    },
    {
      id: "p-qd",
      code: "CD-03",
      name: "Quản đốc",
      orgUnitId: "ou-bl6-bql",
      department: unitName("ou-bl6-bql"),
      grade: "JG-02",
      jobGradeId: "jg-2",
      headcountQuota: 2,
      status: "active",
    },
    {
      id: "p-tt",
      code: "CD-04",
      name: "Tổ trưởng",
      orgUnitId: "ou-bl6-ch1",
      department: unitName("ou-bl6-ch1"),
      grade: "JG-03",
      jobGradeId: "jg-3",
      headcountQuota: 4,
      status: "active",
    },
    {
      id: "p-cn",
      code: "CD-05",
      name: "Công nhân may",
      orgUnitId: "ou-bl6-ch1",
      department: unitName("ou-bl6-ch1"),
      grade: "JG-06",
      jobGradeId: "jg-6",
      headcountQuota: 48,
      status: "active",
    },
  ];

  const shifts: Shift[] = [
    { id: "sh-hc", code: "SH-01", name: "Hành chính", startTime: "07:00", endTime: "16:30", status: "active" },
  ];

  const orgName = Object.fromEntries(orgUnits.map((u) => [u.id, u.name]));
  const positionName = Object.fromEntries(positions.map((p) => [p.id, p.name]));
  const shiftName = Object.fromEntries(shifts.map((s) => [s.id, s.name]));

  const core: (EmployeeSeedCore & Partial<Employee>)[] = [
    {
      id: "e1",
      name: "Nguyễn Thị Lan",
      gender: "female",
      hireDate: "2023-04-01",
      birthPlace: "Nghệ An",
      address: "KCN VSIP 1, Thuận An, Bình Dương",
      phone: "0901000001",
      orgUnitId: "ou-bl6-ch1",
      positionId: "p-cn",
      status: "active",
      avatarFileName: "lan_avatar.jpg",
    },
    {
      id: "e2",
      name: "Hoàng Thu Hà",
      gender: "female",
      hireDate: "2019-06-15",
      birthPlace: "Hà Nội",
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
      hireDate: "2016-01-04",
      birthPlace: "Bình Dương",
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
      hireDate: "2020-01-15",
      birthPlace: "Quảng Nam",
      address: "Khu phố 3, Thuận An, Bình Dương",
      phone: "0901000004",
      orgUnitId: "ou-bl6",
      positionId: "p-qd",
      status: "active",
    },
    {
      id: "e5",
      name: "Trần Văn Khoa",
      gender: "male",
      hireDate: "2018-09-01",
      birthPlace: "Quảng Ngãi",
      address: "Khu phố 5, Dĩ An, Bình Dương",
      phone: "0901000005",
      orgUnitId: "ou-bl6-ch2",
      positionId: "p-tt",
      status: "active",
    },
  ];

  const generated: (EmployeeSeedCore & Partial<Employee>)[] = workers.map((worker, index) => {
    const n = index + 6;
    const id = `e${n}`;
    const orgUnitId = demoLineUnitIds[index % demoLineUnitIds.length];
    const status = id === "e10" ? "probation" : id === "e24" ? "resigned" : "active";
    const year = 2021 + (index % 4);
    return {
      id,
      name: worker.name,
      gender: worker.gender,
      hireDate: id === "e10" ? "2026-10-01" : `${year}-0${(index % 8) + 1}-15`,
      birthPlace: worker.birthPlace,
      address: `Nhà trọ khu ${n}, Thuận An, Bình Dương`,
      phone: `0901${String(n).padStart(6, "0")}`,
      orgUnitId,
      positionId: "p-cn",
      status,
    };
  });

  const jobTitleByPosition: Record<string, string> = {
    "p-gd": "jt-director",
    "p-hr": "jt-hr-spec",
    "p-qd": "jt-factory-mgr",
    "p-tt": "jt-team-lead",
    "p-cn": "jt-sewer",
  };

  const employees: Employee[] = [...core, ...generated].map((emp, index) => {
    const shiftId = "sh-hc";
    return enrichEmployeeProfile(
      {
        ...emp,
        department: orgName[emp.orgUnitId] ?? "",
        position: positionName[emp.positionId] ?? "",
        jobTitleId: jobTitleByPosition[emp.positionId] ?? "jt-sewer",
        shiftId,
        shiftName: shiftName[shiftId] ?? "",
        workEmail:
          emp.id === "e2"
            ? "hoang.thu.ha@balitex.vn"
            : emp.id === "e3"
              ? "nguyen.van.an@balitex.vn"
              : "",
        managerEmployeeId: emp.id === "e1" ? "e5" : emp.orgUnitId === "ou-vp-ns" ? "e3" : "",
        jobGradeId:
          emp.positionId === "p-gd"
            ? "jg-1"
            : emp.positionId === "p-hr"
              ? "jg-4"
              : emp.positionId === "p-qd"
                ? "jg-2"
                : emp.positionId === "p-tt"
                  ? "jg-3"
                  : "jg-6",
        salaryType: emp.positionId === "p-cn" ? "pieceProduct" : "daily",
        baseSalaryGross: emp.positionId === "p-cn" ? 6_500_000 : 12_000_000,
      },
      index,
    );
  });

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
    {
      id: "ed3",
      employeeId: "e1",
      documentType: "diploma",
      title: "Cao đẳng may công nghiệp",
      fileName: "bang_cao_dang.pdf",
    },
  ];

  orgUnits.forEach((unit) => {
    if (unit.id === "ou-bl6-ch1") {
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
      const shiftId = "sh-hc";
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
      const [inTime, outTime] = [late ? "07:14" : "06:58", ot ? "17:05" : "16:35"];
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
          orgUnitId: "ou-bl6-ch2",
          department: unitName("ou-bl6-ch2"),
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
          orgUnitId: "ou-bl6-ch1",
          department: unitName("ou-bl6-ch1"),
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
          orgUnitId: "ou-bl6-ch1",
          department: unitName("ou-bl6-ch1"),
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
          orgUnitId: "ou-bl6",
          department: unitName("ou-bl6"),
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
          orgUnitId: "ou-bl6-ch2",
          department: unitName("ou-bl6-ch2"),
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
          orgUnitId: "ou-bl6-ch1",
          department: unitName("ou-bl6-ch1"),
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
    jobTitles,
    contractTypes,
    educationLevels,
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
