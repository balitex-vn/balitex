import type { OrgSegment, OrgUnit } from "../org/types.js";

const FACTORY_SUPPORT: { suffix: string; code: string; name: string; order: number }[] = [
  { suffix: "bql", code: "BQL", name: "BQL Nhà máy", order: 1 },
  { suffix: "ksc", code: "KSC", name: "KSC nhà máy", order: 2 },
  { suffix: "kt", code: "KT", name: "Kỹ thuật nhà máy", order: 3 },
  { suffix: "tk", code: "TK", name: "Thống kê - Nhân sự", order: 4 },
  { suffix: "th", code: "TH", name: "Phòng TH nhà máy", order: 5 },
  { suffix: "kho", code: "KHO", name: "Bộ phận kho", order: 6 },
];

function pushFactory(
  units: OrgUnit[],
  parent: { id: string; name: string },
  factory: { id: string; code: string; name: string; order: number },
  lineCount = 10,
) {
  units.push({
    id: factory.id,
    code: factory.code,
    name: factory.name,
    parentId: parent.id,
    parentName: parent.name,
    type: "factory",
    sortOrder: factory.order,
    status: "active",
  });
  for (const s of FACTORY_SUPPORT) {
    units.push({
      id: `${factory.id}-${s.suffix}`,
      code: `${factory.code}-${s.code}`,
      name: s.name,
      parentId: factory.id,
      parentName: factory.name,
      type: "department",
      segment: "production_support",
      sortOrder: s.order,
      status: "active",
    });
  }
  for (let i = 1; i <= lineCount; i++) {
    units.push({
      id: `${factory.id}-ch${i}`,
      code: `${factory.code}-CH${String(i).padStart(2, "0")}`,
      name: `Chuyền ${i}`,
      parentId: factory.id,
      parentName: factory.name,
      type: "team",
      segment: "production_direct",
      sortOrder: 10 + i,
      status: "active",
    });
  }
}

function pushDept(
  units: OrgUnit[],
  parent: { id: string; name: string },
  dept: { id: string; code: string; name: string; order: number },
  segment: OrgSegment = "office",
) {
  units.push({
    id: dept.id,
    code: dept.code,
    name: dept.name,
    parentId: parent.id,
    parentName: parent.name,
    type: "department",
    segment,
    sortOrder: dept.order,
    status: "active",
  });
}

function pushDivision(
  units: OrgUnit[],
  parent: { id: string; name: string },
  div: { id: string; code: string; name: string; order: number; segment?: OrgSegment },
) {
  units.push({
    id: div.id,
    code: div.code,
    name: div.name,
    parentId: parent.id,
    parentName: parent.name,
    type: "division",
    segment: div.segment,
    sortOrder: div.order,
    status: "active",
  });
}

/** Org tree matching Balitex Group Google Sheet (4 legal entities + factories BL1–BL8). */
export function buildDemoOrgUnits(): OrgUnit[] {
  const groupId = "ou-group";
  const units: OrgUnit[] = [
    {
      id: groupId,
      code: "GROUP",
      name: "Balitex Group",
      parentId: "",
      parentName: "",
      type: "group",
      status: "active",
      sortOrder: 0,
    },
  ];

  const companies = [
    { id: "ou-co-btx", code: "BTX", name: "Công ty CP Balitex Việt Nam", order: 1 },
    { id: "ou-co-bl", code: "BL", name: "Công ty CP Bảo Linh", order: 2 },
    { id: "ou-co-bn", code: "BN", name: "Công ty CP Bảo Ngọc", order: 3 },
    { id: "ou-co-ta", code: "TA", name: "Công ty CP Thiên An", order: 4 },
  ] as const;

  for (const c of companies) {
    units.push({
      id: c.id,
      code: c.code,
      name: c.name,
      parentId: groupId,
      parentName: "Balitex Group",
      type: "company",
      sortOrder: c.order,
      status: "active",
    });
  }

  const btx = { id: "ou-co-btx", name: "Công ty CP Balitex Việt Nam" };
  pushDivision(units, btx, {
    id: "ou-vp-bgd",
    code: "BTX-BGD",
    name: "Ban Giám đốc",
    order: 1,
    segment: "office",
  });

  const kpsx = { id: "ou-btx-kpsx", name: "Khối Phi sản xuất" };
  pushDivision(units, btx, {
    id: kpsx.id,
    code: "BTX-KPSX",
    name: kpsx.name,
    order: 2,
    segment: "office",
  });
  for (const d of [
    { id: "ou-vp-kd", code: "BTX-KD", name: "Phòng Kinh doanh", order: 1 },
    { id: "ou-vp-kh", code: "BTX-KH", name: "Phòng Kế hoạch", order: 2 },
    { id: "ou-vp-xnk", code: "BTX-XNK", name: "Phòng XNK", order: 3 },
    { id: "ou-vp-kt", code: "BTX-KT", name: "Phòng Kỹ Thuật", order: 4 },
    { id: "ou-vp-qa", code: "BTX-QA", name: "Phòng QA", order: 5 },
    { id: "ou-vp-mua", code: "BTX-MUA", name: "Phòng Mua hàng", order: 6 },
    { id: "ou-vp-kho", code: "BTX-KHO", name: "Kho Hệ thống", order: 7 },
    { id: "ou-vp-ktcnt", code: "BTX-KTCT", name: "Phòng Kế toán - Tài chính", order: 8 },
    { id: "ou-vp-ns", code: "BTX-NS", name: "Phòng Nhân sự", order: 9 },
    { id: "ou-vp-bt", code: "BTX-BT", name: "Phòng Bảo trì", order: 10 },
  ]) {
    pushDept(units, kpsx, d);
  }

  const ksx = { id: "ou-btx-ksx", name: "Khối sản xuất" };
  pushDivision(units, btx, { id: ksx.id, code: "BTX-KSX", name: ksx.name, order: 3 });
  pushFactory(units, ksx, { id: "ou-bl6", code: "BL6", name: "Nhà máy BL6", order: 1 });
  pushFactory(units, ksx, { id: "ou-bl7", code: "BL7", name: "Nhà máy BL7", order: 2 });
  pushFactory(units, ksx, { id: "ou-bl8", code: "BL8", name: "Nhà máy BL8", order: 3 });

  // Sheet places factories under company; add Khối sản xuất so factory parent type stays valid.
  const bl = { id: "ou-co-bl", name: "Công ty CP Bảo Linh" };
  const blKsx = { id: "ou-bl-ksx", name: "Khối sản xuất" };
  pushDivision(units, bl, { id: blKsx.id, code: "BL-KSX", name: blKsx.name, order: 1 });
  pushFactory(units, blKsx, { id: "ou-bl1", code: "BL1", name: "Nhà máy BL1", order: 1 });
  pushFactory(units, blKsx, { id: "ou-bl2", code: "BL2", name: "Nhà máy BL2", order: 2 });
  pushFactory(units, blKsx, { id: "ou-bl3", code: "BL3", name: "Nhà máy BL3", order: 3 });

  const bn = { id: "ou-co-bn", name: "Công ty CP Bảo Ngọc" };
  const bnKsx = { id: "ou-bn-ksx", name: "Khối sản xuất" };
  pushDivision(units, bn, { id: bnKsx.id, code: "BN-KSX", name: bnKsx.name, order: 1 });
  pushFactory(units, bnKsx, { id: "ou-bl5", code: "BL5", name: "Nhà máy BL5", order: 1 });

  const ta = { id: "ou-co-ta", name: "Công ty CP Thiên An" };
  pushDept(units, ta, { id: "ou-ta-mua", code: "TA-MUA", name: "Phòng mua hàng", order: 1 });

  return units;
}

/** Leaf sewing lines used for rotating worker seed assignments. */
export const demoLineUnitIds = [
  "ou-bl6-ch1",
  "ou-bl6-ch2",
  "ou-bl1-ch1",
  "ou-bl5-ch1",
  "ou-bl7-ch1",
] as const;
