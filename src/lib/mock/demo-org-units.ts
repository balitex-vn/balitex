import type { OrgUnit } from "@/lib/org/types";

/** Demo org tree: VP (10 phòng) + 3 nhà máy with support depts and sewing lines. */
export function buildDemoOrgUnits(): OrgUnit[] {
  const co = "ou-co";
  const units: OrgUnit[] = [
    { id: co, code: "CTY", name: "Balitex", parentId: "", parentName: "", type: "company", active: true, sortOrder: 0 },
    {
      id: "ou-vp",
      code: "KH-VP",
      name: "Khối văn phòng",
      parentId: co,
      parentName: "Balitex",
      type: "division",
      segment: "office",
      sortOrder: 1,
      active: true,
    },
  ];

  const vpDepts: { id: string; code: string; name: string; order: number }[] = [
    { id: "ou-vp-bgd", code: "VP-BGD", name: "Ban Giám đốc", order: 1 },
    { id: "ou-vp-kd", code: "VP-KD", name: "Phòng Kinh doanh", order: 2 },
    { id: "ou-vp-qldh", code: "VP-QLDH", name: "Phòng Quản lý đơn hàng", order: 3 },
    { id: "ou-vp-kt", code: "VP-KT", name: "Phòng Kỹ thuật", order: 4 },
    { id: "ou-vp-qlsx", code: "VP-QLSX", name: "Phòng Quản lý sản xuất", order: 5 },
    { id: "ou-vp-qa", code: "VP-QA", name: "Phòng QA", order: 6 },
    { id: "ou-vp-ktcnt", code: "VP-KTCT", name: "Phòng Kế toán", order: 7 },
    { id: "ou-vp-ns", code: "VP-NS", name: "Phòng Nhân sự", order: 8 },
    { id: "ou-vp-xnk", code: "VP-XNK", name: "Phòng XNK", order: 9 },
    { id: "ou-vp-kho", code: "VP-KHO", name: "Phòng Kho và Logistics", order: 10 },
  ];
  for (const d of vpDepts) {
    units.push({
      id: d.id,
      code: d.code,
      name: d.name,
      parentId: "ou-vp",
      parentName: "Khối văn phòng",
      type: "department",
      segment: "office",
      sortOrder: d.order,
      active: true,
    });
  }

  const factories: { id: string; code: string; name: string; order: number }[] = [
    { id: "ou-nm1", code: "NM-01", name: "Nhà máy 1", order: 2 },
    { id: "ou-nm2", code: "NM-02", name: "Nhà máy 2", order: 3 },
    { id: "ou-nm3", code: "NM-03", name: "Nhà máy 3", order: 4 },
  ];

  for (const f of factories) {
    units.push({
      id: f.id,
      code: f.code,
      name: f.name,
      parentId: co,
      parentName: "Balitex",
      type: "division",
      sortOrder: f.order,
      active: true,
    });
    const support: { suffix: string; code: string; name: string; order: number }[] = [
      { suffix: "ql", code: "QL", name: "Ban quản lý nhà máy", order: 1 },
      { suffix: "qa", code: "QA", name: "QA nhà máy", order: 2 },
      { suffix: "kt", code: "KT", name: "Kỹ thuật nhà máy", order: 3 },
      { suffix: "tk", code: "TK", name: "Thống kê nhà máy", order: 4 },
    ];
    for (const s of support) {
      units.push({
        id: `${f.id}-${s.suffix}`,
        code: `${f.code}-${s.code}`,
        name: s.name,
        parentId: f.id,
        parentName: f.name,
        type: "department",
        segment: "production_support",
        sortOrder: s.order,
        active: true,
      });
    }
    const lineCount = f.id === "ou-nm2" ? 1 : 2;
    for (let i = 1; i <= lineCount; i++) {
      units.push({
        id: `${f.id}-ch${i}`,
        code: `${f.code}-CH${String(i).padStart(2, "0")}`,
        name: `Chuyền may ${String(i).padStart(2, "0")}`,
        parentId: f.id,
        parentName: f.name,
        type: "team",
        segment: "production_direct",
        sortOrder: 10 + i,
        active: true,
      });
    }
  }

  return units;
}

/** Leaf sewing lines used for rotating worker seed assignments. */
export const demoLineUnitIds = ["ou-nm1-ch1", "ou-nm1-ch2", "ou-nm2-ch1", "ou-nm3-ch1", "ou-nm3-ch2"] as const;