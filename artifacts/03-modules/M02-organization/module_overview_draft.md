# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M02 Cơ cấu tổ chức (`organization`) | module | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

| Nguồn | Nội dung | Xử lý trong M02 |
|-------|----------|-----------------|
| Tổng quan nghiệp vụ / mục 4.1.2 | Node **Lịch sử theo ngày hiệu lực** (đổi tên · gộp · tách) | **Hoãn** — không tái hiện cây quá khứ trong phân hệ này; chỉ trạng thái hiện tại + `is_active` |
| `scope.note` | Current-state CRUD only | Ghi nhận trong ranh giới và quyết định `M-org-effective-history` |

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-M-org-current-state | Cây đơn vị một bảng `org_units`; sửa tại chỗ; soft delete `is_active`; `created_at` / `updated_at` | `job.yaml` — `M-org-effective-history` | đã xác nhận |
| A-M-org-unit-event | Sau commit thay đổi đơn vị phát sự kiện `org_unit.changed` (không `effective_from` trong payload) | `job.yaml` — `M-org-unit-event` | đã xác nhận |

# M02 — Cơ cấu tổ chức

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Phạm vi](#s1)
- [2. Ranh giới](#s2)
- [3. Quyết định của phân hệ](#s3)
- [4. Dữ liệu logic](#s4)
- [5. Feature](#s5)

<a id="tom-tat"></a>

## Tóm tắt

| Nhóm mục 4.1.2 | Đang làm | Hoãn (node) | Thực thể |
|----------------|----------|-------------|----------|
| 2 | 2 | 1 | 3 |

<div class="conclusion-panel">
<div class="conclusion-header">Phân hệ này giữ gì</div>
<div class="conclusion-body">
<p class="conclusion-lead">Phân hệ là nguồn duy nhất của cây đơn vị doanh nghiệp (công ty → nhà máy/chi nhánh → phòng ban/xưởng → tổ/chuyền), danh mục cấp bậc, chức danh và định biên theo chức danh. Cây đơn vị là <strong>trạng thái hiện tại</strong> (CRUD trên <code>org_units</code>, soft delete <code>is_active</code>); phát sự kiện khi đơn vị đổi để phân quyền và các phân hệ khác đồng bộ.</p>
<p class="conclusion-lead">Hồ sơ nhân sự, tài khoản và phê duyệt chỉ tham chiếu mã đơn vị và mã chức danh; không nhân bản cây tổ chức.</p>
</div>
</div>

Nền tảng đã chốt: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Hợp đồng JSON theo [`api_contract.md`](../A-foundation/api_contract.md) (envelope `error` / `data` / `message`, mã lỗi dạng `<module>_NNN`, phân trang qua `page`).

<a id="s1"></a>

## Mục 1 — Phạm vi

| Feature | id | Trạng thái | Đụng danh tính hoặc quyền | File |
|---------|----|------------|---------------------------|------|
| Cây đơn vị | `org-units` | đang làm | không | [features/org-units/feature_draft.md](features/org-units/feature_draft.md) |
| Chức danh | `positions` | đang làm | không | [features/positions/feature_draft.md](features/positions/feature_draft.md) |

Liên kết nguồn:

- [Tổng quan nghiệp vụ, phần 3, M02](../../01-business-discovery/business_overview.md#phần-3--chi-tiết-từng-phân-hệ)
- [Tổng quan kỹ thuật, mục 4.1.2](../../02-technical-overview/technical_overview.md#s41-2)
- [Quyết định nền tảng](../A-foundation/platform_decisions.md)

Hai nhóm trong Hình 4.1.2: **Cây đơn vị** và node **Trưởng đơn vị** → feature `org-units`; **Chức danh** (cấp bậc, chức danh, định biên) → feature `positions`. Node **Lịch sử theo ngày hiệu lực** **hoãn ngoài M02** (phase sau hoặc module khác); chức danh vẫn tham chiếu `org_unit_id` ổn định.

<a id="s2"></a>

## Mục 2 — Ranh giới

Phân hệ sở hữu mã đơn vị, cấu trúc cây **hiện tại** (một dòng trên `org_units`), trưởng đơn vị (một người trên đơn vị), danh mục cấp bậc, chức danh gắn đơn vị và chỉ tiêu định biên tùy chọn. Không lưu ảnh chụp cấu trúc theo ngày trong M02.

Phân hệ không sở hữu tài khoản, vai trò, phạm vi dữ liệu, hồ sơ nhân sự hay luồng phê duyệt. `manager_employee_id` và mọi tham chiếu nhân sự là mã uuid bên Hồ sơ nhân sự, không ép khóa ngoại trong M02. Phân hệ Phân quyền gán `org_unit_id` vào phạm vi dữ liệu mà không kiểm tra cây trong M01; M02 cung cấp API đọc cây và sự kiện đổi đơn vị.

Láng giềng theo mục 4 của tổng quan kỹ thuật: `auth-rbac` (tài khoản và quyền vào phân hệ này), `workflow-notify` (nhận cây đơn vị và trưởng đơn vị), `employee` (nhận đơn vị và chức danh — chỉ tham chiếu trong thiết kế này).

<p class="diagram-caption"><strong>Hình 2.1</strong> — Ranh giới phân hệ organization</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 200, 'useMaxWidth': true}}}%%
flowchart TB
    subgraph SELF["organization"]
        OU["org-units"]
        POS["positions"]
    end
    AUTH["auth-rbac"]
    WF["workflow-notify"]
    HR["employee"]

    AUTH -->|"accounts, permissions"| SELF
    SELF -->|"org tree, unit managers"| WF
    SELF -->|"units, positions"| HR
    SELF -.->|"event: org_unit.changed"| AUTH
```

</div>

<a id="s3"></a>

## Mục 3 — Quyết định của phân hệ

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| M-org-effective-history | Cách giữ lịch sử cấu trúc khi đổi tên, gộp, tách, di chuyển | Một bảng `org_units`: PATCH cập nhật tại chỗ; ngưng dùng qua `is_active = false`; chỉ `created_at` / `updated_at`; không API as-of | Phiên bản theo `effective_from` và bảng `org_unit_versions` | M02 ưu tiên master data hiện tại và khớp frontend `OrgUnit`; node lịch sử 4.1.2 hoãn trong phân hệ này |
| M-org-unit-event | Cách các phân hệ biết đơn vị đã đổi | Phát `org_unit.changed` sau commit (payload: `org_unit_id`, `change_type`, `occurred_at`) | Không phát sự kiện; consumer tự đọc bản ghi mới nhất hoặc poll | Tổng quan kỹ thuật nối organization với auth-rbac; M01 cập nhật tên phạm vi denormalized |

Quyết định chỉ một feature dùng (`F-org-units-manager`, `F-positions-grade`, `F-positions-headcount`) nằm ở file feature tương ứng.

<a id="s4"></a>

## Mục 4 — Dữ liệu logic

<p class="diagram-caption"><strong>Hình 4.1</strong> — Thực thể logic toàn phân hệ (không kê cột vật lý)</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 72, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    ORG_UNIT ||--o{ POSITION : scopes
    JOB_GRADE ||--o{ POSITION : classifies
    ORG_UNIT ||--o{ ORG_UNIT : parents
```

</div>

<table class="schema-table">
<thead>
<tr>
<th>Thực thể</th>
<th>Feature sở hữu</th>
<th>Trạng thái</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td>ORG_UNIT</td>
<td><code>org-units</code></td>
<td>đang làm</td>
<td>Bảng <code>org_units</code> — cây hiện tại, trưởng đơn vị, <code>is_active</code></td>
</tr>
<tr>
<td>JOB_GRADE</td>
<td><code>positions</code></td>
<td>đang làm</td>
<td>Bảng <code>job_grades</code></td>
</tr>
<tr>
<td>POSITION</td>
<td><code>positions</code></td>
<td>đang làm</td>
<td>Bảng <code>positions</code></td>
</tr>
</tbody>
</table>

<p class="diagram-caption"><strong>Bảng 4.2</strong> — Mục lục bảng vật lý (chi tiết cột ở feature sở hữu)</p>

<table class="schema-table">
<thead>
<tr>
<th>Bảng</th>
<th>Feature sở hữu</th>
<th>Trạng thái</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>org_units</code></td>
<td><code>org-units</code></td>
<td>đang làm</td>
</tr>
<tr>
<td><code>job_grades</code></td>
<td><code>positions</code></td>
<td>đang làm</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions</code></td>
<td>đang làm</td>
</tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Feature

<div class="report-item">
<p><span class="tag-ok">đang làm</span> <strong>Cây đơn vị</strong> (<code>org-units</code>)</p>
<p>CRUD cây đơn vị hiện tại, trưởng đơn vị, soft delete; phát <code>org_unit.changed</code>.</p>
<p><a href="features/org-units/feature_draft.md">features/org-units/feature_draft.md</a></p>
</div>

<div class="report-item">
<p><span class="tag-ok">đang làm</span> <strong>Chức danh</strong> (<code>positions</code>)</p>
<p>Danh mục cấp bậc, chức danh theo đơn vị, định biên tùy chọn.</p>
<p><a href="features/positions/feature_draft.md">features/positions/feature_draft.md</a></p>
</div>

## Xử lý feedback

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|
| User design — CRUD org, bỏ versions/changes | Đảo `M-org-effective-history`; viết lại overview và org-units draft | `job.yaml`, drafts | Chat 2025-12-04 |
