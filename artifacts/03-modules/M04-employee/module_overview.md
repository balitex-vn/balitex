# M04 — Hồ sơ nhân sự

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Phạm vi](#s1)
- [2. Ranh giới](#s2)
- [3. Quyết định của phân hệ](#s3)
- [4. Dữ liệu logic](#s4)
- [5. Feature](#s5)

<a id="tom-tat"></a>

## Tóm tắt

| Nhóm mục 4.1.4 | Đang làm | Hoãn | Thực thể logic |
|----------------|----------|------|----------------|
| 5 | 1 | 4 | 10 |

<div class="conclusion-panel">
<div class="conclusion-header">Phân hệ này giữ gì</div>
<div class="conclusion-body">
<p class="conclusion-lead">Phân hệ là nguồn duy nhất của <strong>hồ sơ nhân viên Balitex</strong> trên bảng <code>employees</code>: định danh và liên hệ đầy đủ, CCCD, gán <code>org_unit_id</code> (mã đơn vị kiểu <code>BL6-MAY01</code> trên M02), chức danh/chức vụ hiện tại, quản lý trực tiếp/gián tiếp, mốc lao động (vào làm, thử việc, chính thức, nghỉ), <strong>ảnh chụp lương &amp; phụ cấp &amp; BHXH</strong>, thông tin ngân hàng/thuế, và tài liệu đính kèm (<code>employee_documents</code>: CCCD, HĐLĐ). Chấm công thuộc M05/M06. Job này vẫn chỉ thiết kế nhóm <strong>Hồ sơ lõi</strong>.</p>
<p class="conclusion-lead">Lịch sử hợp đồng (sheet 3), người phụ thuộc (sheet 4), chứng chỉ (sheet 5), cấp phát tài sản (sheet 6) nằm ở feature hoãn; ER logic đã đặt tên bảng đích.</p>

<p class="conclusion-lead"><strong>App prototype:</strong> CRUD hồ sơ trên <code>/hr</code> bằng dialog (form cuộn 6 nhóm; chi tiết 6 tab). <a href="../APP_UI_MAP.md">APP_UI_MAP.md</a>.</p></div>
</div>

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Hợp đồng JSON theo [`api_contract.md`](../A-foundation/api_contract.md).

<a id="s1"></a>

## Mục 1 — Phạm vi

| Feature | id | Trạng thái | Đụng danh tính/quyền | File |
|---------|-----|------------|----------------------|------|
| Hồ sơ lõi | `employee-profile` | đang làm | không | [features/employee-profile/feature.md](features/employee-profile/feature.md) |
| Quá trình công tác | `employment` | hoãn | không | — |
| Năng lực | `skills` | hoãn | không | — |
| Vòng đời | `lifecycle` | hoãn | không | — |
| Bổ sung | `employee-extras` | hoãn | không | — |

- [Tổng quan nghiệp vụ M04](../../01-business-discovery/business_overview.md#phần-3--chi-tiết-từng-phân-hệ)
- [Tổng quan kỹ thuật §4.1.4](../../02-technical-overview/technical_overview.md#s41-4)
- [Inputs làm việc](inputs/ho_so_nhan_su_balitex_database_v4.md)

<a id="s2"></a>

## Mục 2 — Ranh giới

Sở hữu <code>employees</code> mở rộng theo mẫu Balitex v4. Không sở hữu cây <code>org_units</code> (M02). Không sở hữu tài khoản (M01). Lương kỳ và bảng lương thuộc M06; <code>employees</code> chỉ giữ số liệu hiện tại để nhập liệu HR và đầu vào tính lương.

<p class="diagram-caption"><strong>Hình 2.1</strong> — Ranh giới (job hiện tại)</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': true}}}%%
flowchart TB
    subgraph SELF["employee — in scope"]
        EP["employee-profile"]
    end
    subgraph DEFER["employee — deferred"]
        EM["employment"]
        SK["skills"]
        LC["lifecycle"]
        EX["employee-extras"]
    end
    ORG["organization"]
    AUTH["auth-rbac"]
    ATT["attendance"]
    PAY["payroll"]

    ORG -->|"org_units.code"| EP
    EP -.-> EM
    EP -.-> SK
    EP -.-> EX
    AUTH --> EP
    EP -->|"compensation snapshot"| PAY
    ATT -.->|"timekeeper, shift (M05)"| EP
```

</div>

<a id="s3"></a>

## Mục 3 — Quyết định của phân hệ

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| M-employee-changed-event | Thông báo thay đổi hồ sơ | Không event; consumer đọc API | `employee.changed` | Đơn giản trước khi có bus |

Quyết định riêng feature `employee-profile` ở file feature.

<a id="s4"></a>

## Mục 4 — Dữ liệu logic

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10}}}%%
erDiagram
    EMPLOYEE ||--o{ EMPLOYEE_DOCUMENT : attaches
    EMPLOYEE ||--o{ EMPLOYMENT_CONTRACT : has
    EMPLOYEE ||--o{ EMPLOYEE_CERTIFICATE : has
    EMPLOYEE ||--o{ EMPLOYEE_DEPENDENT : has
    EMPLOYEE ||--o{ EMPLOYEE_ASSET_ASSIGNMENT : has
    EMPLOYEE }o--|| ORG_UNIT : "placed in"
```

<table class="schema-table">
<thead><tr><th>Thực thể</th><th>Feature</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>EMPLOYEE</td><td><code>employee-profile</code></td><td>đang làm</td><td><code>employees</code> — sheet 1 (không chấm công)</td></tr>
<tr><td>EMPLOYEE_DOCUMENT</td><td><code>employee-profile</code></td><td>đang làm</td><td>Upload CCCD / HĐLĐ</td></tr>
<tr><td>EMPLOYMENT_CONTRACT</td><td><code>employment</code></td><td>hoãn</td><td>Sheet 3 — lịch sử HĐLĐ</td></tr>
<tr><td>EMPLOYEE_CERTIFICATE</td><td><code>skills</code></td><td>hoãn</td><td>Sheet 5</td></tr>
<tr><td>EMPLOYEE_DEPENDENT</td><td><code>employee-extras</code></td><td>hoãn</td><td>Sheet 4</td></tr>
<tr><td>EMPLOYEE_ASSET_ASSIGNMENT</td><td><code>employee-extras</code></td><td>hoãn</td><td>Sheet 6 — tài sản cấp phát</td></tr>
<tr><td>ORG_UNIT</td><td><code>organization</code> (M02)</td><td>ngoài phân hệ</td><td>Sheet 2 — tham chiếu</td></tr>
</tbody>
</table>

<table class="schema-table">
<thead><tr><th>Bảng</th><th>Feature sở hữu</th><th>Trạng thái</th></tr></thead>
<tbody>
<tr><td><code>employees</code></td><td><code>employee-profile</code></td><td>đang làm</td></tr>
<tr><td><code>employee-documents</code> (mock API)</td><td><code>employee-profile</code></td><td>đang làm</td></tr>
<tr><td><code>employment_contracts</code></td><td><code>employment</code></td><td>hoãn</td></tr>
<tr><td><code>employee_certificates</code></td><td><code>skills</code></td><td>hoãn</td></tr>
<tr><td><code>employee_dependents</code></td><td><code>employee-extras</code></td><td>hoãn</td></tr>
<tr><td><code>employee_asset_assignments</code></td><td><code>employee-extras</code></td><td>hoãn</td></tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Feature

<div class="report-item">
<p><span class="tag-ok">đang làm</span> <strong>Hồ sơ lõi</strong> (<code>employee-profile</code>)</p>
<p>Hồ sơ Balitex v4: <code>employees</code> + <code>employee-documents</code> (prototype JSON camelCase — <a href="../PROTOTYPE_SCHEMA.md">PROTOTYPE_SCHEMA.md</a>). Mục tiêu backend: bảng <code>employee_documents</code> snake_case trong feature spec. Mã <code>BL-xxxx</code>, chọn đơn vị theo <code>org-units</code>, tab UI sáu nhóm.</p>
<p><a href="features/employee-profile/feature.md">features/employee-profile/feature.md</a></p>
</div>

<div class="report-item">
<p><span class="tag-defer">hoãn</span> Các feature còn lại — không đổi phạm vi job; ER đã bổ sung <code>employee_asset_assignments</code> từ inputs.</p>
</div>