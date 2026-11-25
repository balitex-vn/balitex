import type { ApprovalStep, DocumentStatus, Role } from "@/lib/schemas/common";

export type MasterRecord = { id: string; code: string; name: string; active: boolean };

export type Customer = MasterRecord & { country: string };
export type Supplier = MasterRecord & { category: string };
export type Style = MasterRecord & { season: string; customerId: string };
export type Warehouse = MasterRecord & { type: "npl" | "fg" };
export type ProductionLine = MasterRecord & { plant: string };
export type QcDefect = MasterRecord & { severity: "minor" | "major" | "critical" };

export type DocumentBase = {
  id: string;
  code: string;
  status: DocumentStatus;
  createdAt: string;
  approvals: ApprovalStep[];
  soId?: string;
  moId?: string;
};

export type PurchaseRequest = DocumentBase & {
  moId: string;
  items: { material: string; qty: number; unit: string }[];
};

export type PurchaseOrder = DocumentBase & {
  prId: string;
  supplierId: string;
  deliveryDate: string;
  lines: { material: string; qty: number; received: number; unitPrice: number }[];
};

export type WarehouseReceipt = DocumentBase & {
  poId?: string;
  warehouseId: string;
  lines: { material: string; qty: number; lot?: string }[];
};

export type WarehouseIssue = DocumentBase & {
  moId: string;
  lineId: string;
  warehouseId: string;
  lines: { material: string; qty: number }[];
};

export type StockItem = {
  id: string;
  material: string;
  warehouseId: string;
  qty: number;
  minQty: number;
  lot?: string;
};

export type Employee = {
  id: string;
  code: string;
  name: string;
  lineId: string;
  status: "active" | "leave";
};

export type AttendanceDay = {
  employeeId: string;
  date: string;
  shift: "ca1" | "ca2" | "tang_ca" | "phep" | "off";
};

export type SalesOrder = DocumentBase & {
  customerId: string;
  styleId: string;
  dueDate: string;
  lines: { color: string; size: string; qty: number }[];
};

export type ManufacturingOrder = DocumentBase & {
  soId: string;
  lineId: string;
  progress: number;
  dueDate: string;
};

export type ProductionReport = {
  id: string;
  moId: string;
  lineId: string;
  date: string;
  lines: { size: string; qty: number }[];
};

export type QcInspection = DocumentBase & {
  moId: string;
  type: "inline" | "final";
  defects: { code: string; qty: number }[];
};

export type BomLine = { id: string; styleId: string; material: string; qtyPerUnit: number; unit: string };

export type FgReceipt = DocumentBase & {
  moId: string;
  lines: { color: string; size: string; qty: number }[];
};

export type Shipment = DocumentBase & {
  soId: string;
  lines: { color: string; size: string; qty: number; carton: string }[];
};

export type Contract = {
  id: string;
  code: string;
  party: string;
  type: "customer" | "supplier";
  endDate: string;
};

export type Machine = { id: string; code: string; name: string; lineId: string };
export type MaintenanceTicket = DocumentBase & { machineId: string; description: string };

export type AuditLog = {
  id: string;
  at: string;
  user: string;
  action: string;
  entity: string;
};

export type Invoice = DocumentBase & {
  poId: string;
  amount: number;
  paid: boolean;
};

export type CapaRecord = {
  id: string;
  auditName: string;
  status: DocumentStatus;
  dueDate: string;
};

export type SystemConfig = {
  docPrefixes: Record<string, string>;
  approvalThresholds: { role: Role; maxAmount: number }[];
};

function defaultApprovals(): ApprovalStep[] {
  return [
    { step: 1, role: "procurement", action: "approved", at: new Date().toISOString() },
    { step: 2, role: "director", action: "pending" },
  ];
}

export function createSeedData() {
  const customers: Customer[] = [
    { id: "c1", code: "CUS-001", name: "Brand Alpha EU", country: "Đức", active: true },
    { id: "c2", code: "CUS-002", name: "Fashion JP", country: "Nhật", active: true },
  ];
  const suppliers: Supplier[] = [
    { id: "s1", code: "NCC-VAI", name: "Vải Đông Dương", category: "vải", active: true },
    { id: "s2", code: "NCC-PL", name: "Phụ liệu Tex", category: "phụ liệu", active: true },
  ];
  const styles: Style[] = [
    { id: "st1", code: "STY-2025-01", name: "Áo polo nam", season: "SS25", customerId: "c1", active: true },
    { id: "st2", code: "STY-2025-02", name: "Quần jogger", season: "FW25", customerId: "c2", active: true },
  ];
  const warehouses: Warehouse[] = [
    { id: "w1", code: "KHO-NPL", name: "Kho nguyên phụ liệu", type: "npl", active: true },
    { id: "w2", code: "KHO-TP", name: "Kho thành phẩm", type: "fg", active: true },
  ];
  const lines: ProductionLine[] = [
    { id: "l1", code: "CH-01", name: "Chuyền may 01", plant: "XN Bình Dương", active: true },
    { id: "l2", code: "CH-02", name: "Chuyền may 02", plant: "XN Bình Dương", active: true },
  ];
  const qcDefects: QcDefect[] = [
    { id: "d1", code: "MAY-01", name: "Đường may xếp", severity: "minor", active: true },
    { id: "d2", code: "VAI-01", name: "Lỗi vải", severity: "major", active: true },
  ];

  const salesOrders: SalesOrder[] = [
    {
      id: "so1",
      code: "SO-2025-0001",
      status: "approved",
      createdAt: "2025-10-01",
      approvals: defaultApprovals(),
      customerId: "c1",
      styleId: "st1",
      dueDate: "2025-12-15",
      lines: [
        { color: "Navy", size: "M", qty: 2000 },
        { color: "Navy", size: "L", qty: 1500 },
      ],
    },
  ];

  const manufacturingOrders: ManufacturingOrder[] = [
    {
      id: "mo1",
      code: "MO-2025-0001",
      status: "approved",
      createdAt: "2025-10-05",
      approvals: defaultApprovals(),
      soId: "so1",
      lineId: "l1",
      progress: 42,
      dueDate: "2025-12-10",
    },
  ];

  const purchaseRequests: PurchaseRequest[] = [
    {
      id: "pr1",
      code: "PR-2025-0001",
      status: "approved",
      createdAt: "2025-10-06",
      approvals: defaultApprovals(),
      moId: "mo1",
      soId: "so1",
      items: [{ material: "Vải cotton 30s", qty: 3200, unit: "m" }],
    },
    {
      id: "pr2",
      code: "PR-2025-0002",
      status: "submitted",
      createdAt: "2025-11-24",
      approvals: [
        { step: 1, role: "procurement", action: "approved", at: "2025-11-24T08:00:00.000Z" },
        { step: 2, role: "director", action: "pending" },
      ],
      moId: "mo1",
      soId: "so1",
      items: [{ material: "Chỉ polyester", qty: 500, unit: "cuộn" }],
    },
  ];

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: "po1",
      code: "PO-2025-0001",
      status: "approved",
      createdAt: "2025-10-07",
      approvals: defaultApprovals(),
      prId: "pr1",
      soId: "so1",
      moId: "mo1",
      supplierId: "s1",
      deliveryDate: "2025-10-20",
      lines: [{ material: "Vải cotton 30s", qty: 3200, received: 2800, unitPrice: 45000 }],
    },
  ];

  const receipts: WarehouseReceipt[] = [
    {
      id: "grn1",
      code: "PN-2025-0001",
      status: "approved",
      createdAt: "2025-10-18",
      approvals: defaultApprovals(),
      poId: "po1",
      warehouseId: "w1",
      lines: [{ material: "Vải cotton 30s", qty: 2800, lot: "LOT-V-102" }],
    },
  ];

  const issues: WarehouseIssue[] = [
    {
      id: "iss1",
      code: "PX-2025-0001",
      status: "approved",
      createdAt: "2025-10-21",
      approvals: defaultApprovals(),
      moId: "mo1",
      soId: "so1",
      lineId: "l1",
      warehouseId: "w1",
      lines: [{ material: "Vải cotton 30s", qty: 1500 }],
    },
  ];

  const stock: StockItem[] = [
    { id: "stk1", material: "Vải cotton 30s", warehouseId: "w1", qty: 1300, minQty: 500, lot: "LOT-V-102" },
    { id: "stk2", material: "Chỉ polyester", warehouseId: "w1", qty: 120, minQty: 200 },
  ];

  const employees: Employee[] = Array.from({ length: 24 }, (_, i) => ({
    id: `e${i + 1}`,
    code: `NV${String(i + 1).padStart(4, "0")}`,
    name: `Công nhân ${i + 1}`,
    lineId: i % 2 === 0 ? "l1" : "l2",
    status: "active" as const,
  }));

  const attendance: AttendanceDay[] = employees.flatMap((e) =>
    ["2025-11-20", "2025-11-21", "2025-11-22"].map((date) => ({
      employeeId: e.id,
      date,
      shift: (date === "2025-11-22" ? "phep" : "ca1") as AttendanceDay["shift"],
    })),
  );

  const productionReports: ProductionReport[] = [
    {
      id: "prod1",
      moId: "mo1",
      lineId: "l1",
      date: "2025-11-24",
      lines: [
        { size: "M", qty: 420 },
        { size: "L", qty: 380 },
      ],
    },
  ];

  const qcInspections: QcInspection[] = [
    {
      id: "qc1",
      code: "QC-2025-0001",
      status: "submitted",
      createdAt: "2025-11-24",
      approvals: defaultApprovals(),
      moId: "mo1",
      soId: "so1",
      type: "inline",
      defects: [{ code: "MAY-01", qty: 12 }],
    },
  ];

  const bom: BomLine[] = [
    { id: "bom1", styleId: "st1", material: "Vải cotton 30s", qtyPerUnit: 1.2, unit: "m" },
    { id: "bom2", styleId: "st1", material: "Chỉ polyester", qtyPerUnit: 0.05, unit: "cuộn" },
  ];

  const fgReceipts: FgReceipt[] = [
    {
      id: "fg1",
      code: "TP-2025-0001",
      status: "approved",
      createdAt: "2025-11-23",
      approvals: defaultApprovals(),
      moId: "mo1",
      soId: "so1",
      lines: [{ color: "Navy", size: "M", qty: 400 }],
    },
  ];

  const shipments: Shipment[] = [
    {
      id: "sh1",
      code: "XK-2025-0001",
      status: "draft",
      createdAt: "2025-11-25",
      approvals: defaultApprovals(),
      soId: "so1",
      lines: [{ color: "Navy", size: "M", qty: 400, carton: "CTN-001" }],
    },
  ];

  const contracts: Contract[] = [
    { id: "ct1", code: "HĐ-KH-01", party: "Brand Alpha EU", type: "customer", endDate: "2026-06-30" },
    { id: "ct2", code: "HĐ-NCC-01", party: "Vải Đông Dương", type: "supplier", endDate: "2025-12-31" },
  ];

  const machines: Machine[] = [
    { id: "m1", code: "MM-01", name: "Máy may 1 kim", lineId: "l1" },
    { id: "m2", code: "CAT-01", name: "Máy cắt", lineId: "l1" },
  ];

  const maintenance: MaintenanceTicket[] = [
    {
      id: "mt1",
      code: "BT-2025-0001",
      status: "submitted",
      createdAt: "2025-11-20",
      approvals: defaultApprovals(),
      machineId: "m1",
      description: "Thay lo xo, hiệu chỉnh đường may",
    },
  ];

  const invoices: Invoice[] = [
    {
      id: "inv1",
      code: "HĐ-0001",
      status: "approved",
      createdAt: "2025-10-25",
      approvals: defaultApprovals(),
      poId: "po1",
      amount: 144000000,
      paid: false,
    },
  ];

  const capa: CapaRecord[] = [
    { id: "capa1", auditName: "BSCI 2025", status: "submitted", dueDate: "2025-12-01" },
  ];

  const auditLogs: AuditLog[] = [
    { id: "log1", at: new Date().toISOString(), user: "Võ Trưởng Chuyền", action: "Báo sản lượng", entity: "MO-2025-0001" },
    { id: "log2", at: new Date(Date.now() - 3600000).toISOString(), user: "Đỗ QC", action: "Tạo phiếu QC", entity: "QC-2025-0001" },
    { id: "log3", at: new Date(Date.now() - 7200000).toISOString(), user: "Phạm Thủ Kho", action: "Nhập kho", entity: "PN-2025-0001" },
    { id: "log4", at: new Date(Date.now() - 86400000).toISOString(), user: "Lê Mua Hàng", action: "Duyệt", entity: "PO-2025-0001" },
    { id: "log5", at: new Date(Date.now() - 90000000).toISOString(), user: "Trần Kế Hoạch", action: "Tạo MO", entity: "MO-2025-0001" },
  ];

  const documents: { id: string; name: string; refType: string; refId: string }[] = [
    { id: "doc1", name: "techpack-polo.pdf", refType: "sales_order", refId: "so1" },
  ];

  const config: SystemConfig = {
    docPrefixes: { PR: "PR", PO: "PO", GRN: "PN", ISSUE: "PX", SO: "SO", MO: "MO" },
    approvalThresholds: [
      { role: "procurement", maxAmount: 50000000 },
      { role: "director", maxAmount: 999999999999 },
    ],
  };

  return {
    customers,
    suppliers,
    styles,
    warehouses,
    lines,
    qcDefects,
    salesOrders,
    manufacturingOrders,
    purchaseRequests,
    purchaseOrders,
    receipts,
    issues,
    stock,
    employees,
    attendance,
    productionReports,
    qcInspections,
    bom,
    fgReceipts,
    shipments,
    contracts,
    machines,
    maintenance,
    invoices,
    capa,
    auditLogs,
    documents,
    config,
  };
}

export type MockDatabase = ReturnType<typeof createSeedData>;