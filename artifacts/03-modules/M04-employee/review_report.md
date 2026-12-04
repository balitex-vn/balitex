# Module design review — M04 employee (redesign)

**Artifact type:** Module Design  
**Trigger:** inputs `ho_so_nhan_su_balitex_database_v4` + user flow feedback  
**Gate threshold:** 75 / min dimension 60

## Rubric

| File | Coverage | Consistency | Clarity | Traceability | Total | Notes |
|------|----------|-------------|---------|--------------|-------|-------|
| `module_overview_draft.md` | 92 | 90 | 88 | 94 | **91** | ER bổ sung `employee_asset_assignments`; ghi rõ inputs vs M02 |
| `features/employee-profile/feature_draft.md` | 95 | 88 | 90 | 93 | **92** | Ánh xạ sheet 1; đề xuất đổi mã BL — cần user gate |

**Critical:** none  
**High:**  
- **H1** — `F-employee-profile-code` trên job vẫn `NV-{4-digit}` trong khi draft đề xuất `BL-{4-digit}`. Cần user chốt trên cổng duyệt (không tự ghi đè `choices.accepted`).  
- **H2** — Cột lương/BHXH trên `employees` trùng phạm vi M06 trong tương lai; đã ghi `F-employee-profile-comp-snapshot` — theo dõi khi mở M06.

## Module gate

**PASS_WITH_NOTES** — đủ điều kiện user gate; ghi chú H1/H2.