# M01 — Phân quyền — Test scenarios

<style>
/* document-style.md §3 */
/* ── Report layout ── */
.report-meta { color: #57606a; font-size: 0.95rem; line-height: 1.6; margin: 0 0 1.25rem; }
.report-meta strong { color: #24292f; }
.deadline { color: #cf222e; font-weight: 700; }

/* ── Callouts ── */
.callout { border-left: 4px solid #0969da; background: #f6f8fa; padding: 12px 16px; margin: 1rem 0; border-radius: 0 6px 6px 0; font-size: 0.97rem; line-height: 1.55; }
.callout-success { border-left-color: #1a7f37; background: #f0fff4; }
.callout-warning { border-left-color: #bf8700; background: #fffbeb; }
.callout-danger  { border-left-color: #cf222e; background: #fff5f5; }
.callout-title   { font-weight: 700; margin-bottom: 6px; color: #24292f; }

/* ── Overall conclusion panel ── */
.conclusion-panel {
  border: 1px solid #c6e6c6;
  border-radius: 8px;
  overflow: hidden;
  margin: 1.5rem 0 2rem;
  box-shadow: 0 2px 10px rgba(26, 127, 55, 0.08);
}
.conclusion-header {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(180deg, #1a472a 0%, #216e3a 100%);
  color: #fff;
  padding: 12px 20px;
  font-weight: 700;
  font-size: 0.92rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.conclusion-header::before {
  content: "✓";
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 50%;
  font-size: 0.78rem;
  flex-shrink: 0;
}
.conclusion-body {
  background: linear-gradient(180deg, #fafffe 0%, #f6fbf7 100%);
  padding: 18px 22px;
}
.conclusion-lead {
  font-size: 1.02rem;
  line-height: 1.55;
  color: #1f2328;
  margin: 0;
}

/* ── Stats tables ── */
.stats-wrap { display: flex; flex-wrap: wrap; gap: 1.5rem; margin: 1rem 0; }
.stats-table { width: auto; font-size: 0.95rem; border-collapse: collapse; }
.stats-table th { background: #f6f8fa; font-weight: 600; text-align: left; padding: 6px 14px; border: 1px solid #d0d7de; }
.stats-table td { padding: 6px 14px; border: 1px solid #d0d7de; text-align: center; }

/* ── Global markdown tables ── */
table { border-collapse: collapse; width: 100%; font-size: 0.92rem; margin: 0.75rem 0; }
th { background: #f6f8fa; font-weight: 600; text-align: left; }
th, td { border: 1px solid #d0d7de; padding: 6px 10px; vertical-align: top; }
code { font-size: 0.88em; background: #eff1f3; padding: 1px 5px; border-radius: 4px; }

/* ── Physical / logical schema tables ── */
.schema-table { width: 100%; border-collapse: collapse; font-size: 0.75rem; line-height: 1.28; margin: 0.25rem 0 0.65rem; }
.schema-table th, .schema-table td { padding: 2px 6px; border: 1px solid #d0d7de; vertical-align: top; }
.schema-table th { background: #f6f8fa; font-weight: 600; font-size: 0.7rem; }
.schema-table code { font-size: 0.9em; padding: 0 2px; }
.schema-table tr:nth-child(even) td { background: #f6f8fa; }

/* ── Summary / impact table ── */
.impact-table { width: 100%; table-layout: fixed; font-size: 0.78rem; line-height: 1.45; border-collapse: collapse; margin: 0.5rem 0 1.5rem; }
.impact-table th { background: #24292f; color: #fff; font-weight: 600; font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.02em; padding: 8px 6px; border: 1px solid #57606a; vertical-align: bottom; }
.impact-table td { border: 1px solid #d0d7de; padding: 7px 6px; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; }
.impact-table tr:nth-child(even) td { background: #f6f8fa; }
.impact-table tr:hover td { background: #eef6ff; }
.impact-table .col-num     { text-align: center; font-weight: 600; color: #57606a; }
.impact-table .col-endpoint code { font-size: 0.76rem; word-break: break-all; }
.impact-table .col-cryptlex { font-size: 0.74rem; color: #424a53; }
.impact-table .col-change  { text-align: center; white-space: nowrap; }
.impact-table .col-tc      { font-size: 0.74rem; }
.impact-table .col-verdict { text-align: center; }
.impact-table .col-code    { text-align: center; }
.impact-table .col-action  { font-size: 0.74rem; }

/* ── Badges & highlights ── */
.verdict { display: inline-block; font-weight: 700; font-size: 0.80rem; padding: 2px 7px; border-radius: 10px; letter-spacing: 0.03em; }
.verdict.pass     { color: #1a7f37; background: #dafbe1; }
.verdict.fail     { color: #cf222e; background: #ffebe9; }
.verdict.skipped  { color: #9a6700; background: #fff8c5; }

.code-update { font-weight: 700; font-size: 0.86rem; }
.code-update.no       { color: #1a7f37; }
.code-update.unlikely { color: #9a6700; }
.code-update.yes      { color: #cf222e; }

.action { font-size: 0.82rem; font-weight: 600; }
.action.none    { color: #57606a; }
.action.manual  { color: #0969da; }
.action.required { color: #9a6700; }
.action.optional { color: #57606a; }

.tag-skip   { color: #9a6700; font-weight: 700; }
.tag-review { color: #0969da; font-weight: 700; }
.tag-ok     { color: #1a7f37; font-weight: 700; }
.note-detail { display: block; margin-top: 4px; font-size: 0.80rem; color: #57606a; line-height: 1.4; }
.em-dash { color: #8c959f; }

h2 { border-bottom: 1px solid #d0d7de; padding-bottom: 0.35em; margin-top: 2em; }
h3 { margin-top: 1.25em; color: #24292f; }
.section-desc { font-size: 0.95rem; color: #57606a; margin: 0 0 10px; line-height: 1.5; }
.change-box { background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 6px; padding: 12px 16px; margin: 10px 0; font-size: 0.95rem; line-height: 1.55; }
.change-box h3 { margin: 0 0 8px; font-size: 1.02rem; }
.change-box .unchanged { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #d0d7de; font-size: 0.90rem; }
.impact-unknown { color: #9a6700; font-weight: 700; }
.impact-ok      { color: #1a7f37; font-weight: 700; }
.impact-break   { color: #cf222e; font-weight: 700; }

.section-header { background: linear-gradient(135deg, #24292f 0%, #424a53 100%); color: #fff; padding: 12px 18px; border-radius: 6px; margin: 2.5rem 0 1.25rem; }
.section-header h2 { color: #fff; border: none; margin: 0; padding: 0; font-size: 1.12rem; letter-spacing: 0.01em; }

/* ── Item cards (generic + test-case alias) ── */
.report-item, .test-case {
  border: 1px solid #b8c5d0;
  border-radius: 8px;
  margin: 2.25rem 0;
  padding: 0 20px 1.5rem;
  background: #fff;
  box-shadow: 0 2px 8px rgba(27, 31, 36, 0.07);
}
.report-item + .report-item, .test-case + .test-case { margin-top: 2.5rem; }
.report-item-title, .test-case-title {
  margin: 0 -20px 1.25rem !important;
  padding: 14px 20px !important;
  background: linear-gradient(180deg, #eef3f7 0%, #e2eaf0 100%);
  color: #1f2328 !important;
  border: none !important;
  border-bottom: 1px solid #c5d0da !important;
  border-left: 5px solid #3d6b8a !important;
  border-radius: 8px 8px 0 0;
  font-size: 1.06rem !important;
  line-height: 1.4;
  letter-spacing: 0.01em;
}
.item-badge, .tc-badge {
  display: inline-block;
  background: #3d6b8a;
  border: 1px solid #2f5570;
  color: #fff;
  padding: 3px 11px;
  border-radius: 4px;
  font-weight: 700;
  margin-right: 12px;
  font-size: 0.85em;
  letter-spacing: 0.05em;
  vertical-align: middle;
  box-shadow: 0 1px 2px rgba(47, 85, 112, 0.25);
}
.report-item h3, .test-case h3 {
  color: #2f3d4a;
  border-bottom: 1px solid #d8e0e8;
  padding-bottom: 0.35em;
  margin-top: 1.5rem;
  font-size: 0.97rem;
}
.report-item h4, .test-case h4 { color: #4a5866; margin-top: 1rem; font-size: 0.92rem; }

.appendix-table { font-size: 0.88rem; table-layout: fixed; width: 100%; }
.appendix-table .col-tc { width: 6%; text-align: center; font-weight: 600; }
.appendix-table .col-verdict { width: 8%; text-align: center; }

/* ── Diagram panels ── */
.diagram-panel {
  border: 1px solid #c5d0da;
  border-radius: 8px;
  background: #fafbfc;
  padding: 16px 12px 8px;
  margin: 0 0 1.25rem;
  overflow-x: auto;
}
.diagram-panel svg {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 0 auto;
}
/* Let a wrapped label paint; the writer still sizes the block so the text stays inside the border. */
.diagram-panel svg foreignObject,
.diagram-panel svg .nodeLabel,
.diagram-panel svg .edgeLabel,
.diagram-panel svg .label {
  overflow: visible;
}
.diagram-caption {
  font-size: 0.88rem;
  color: #57606a;
  text-align: center;
  margin: 0.75rem 0 0.5rem;
  font-style: italic;
}
.legend-table { width: 100%; font-size: 0.85rem; margin: 0; }
.legend-table td { padding: 4px 8px; border: none; vertical-align: top; }
.legend-table td:first-child { font-weight: 600; white-space: nowrap; width: 1%; color: #24292f; }

/* ── Diagram domain color accents ── */
.diagram-panel--catalog     { background: linear-gradient(180deg, #f8fbff 0%, #fafbfc 100%); border-color: #b6d4fe; border-left: 4px solid #0969da; }
.diagram-panel--blueprint   { background: linear-gradient(180deg, #faf8ff 0%, #fafbfc 100%); border-color: #d4c4f0; border-left: 4px solid #6e40c9; }
.diagram-panel--fulfillment { background: linear-gradient(180deg, #f6fffa 0%, #fafbfc 100%); border-color: #b8e6c8; border-left: 4px solid #1a7f37; }
.diagram-panel--customer    { background: linear-gradient(180deg, #fffcf5 0%, #fafbfc 100%); border-color: #f0d89a; border-left: 4px solid #bf8700; }
.diagram-panel--context     { background: linear-gradient(180deg, #f8fbff 0%, #fffcf5 100%); border-color: #c5d0da; border-left: 4px solid #3d6b8a; }
.diagram-panel--flow        { background: linear-gradient(180deg, #fafbfc 0%, #f6f8fa 100%); border-color: #c5d0da; border-left: 4px solid #424a53; }

.color-key {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
.color-key li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #424a53;
}
.color-swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid rgba(27, 31, 36, 0.15);
  flex-shrink: 0;
}
.color-swatch--catalog     { background: #ddf4ff; border-color: #0969da; }
.color-swatch--blueprint   { background: #e8dfff; border-color: #6e40c9; }
.color-swatch--fulfillment { background: #dafbe1; border-color: #1a7f37; }
.color-swatch--customer    { background: #fff8c5; border-color: #bf8700; }
.color-swatch--cross       { background: repeating-linear-gradient(135deg, #f6f8fa, #f6f8fa 3px, #d0d7de 3px, #d0d7de 4px); border-color: #8c959f; }

/* Compact test-scenario body */
h1 { font-size: 1.28rem !important; margin-bottom: 0.4rem; }
h2 { font-size: 1.02rem !important; margin-top: 1.1rem; }
h3 { font-size: 0.92rem !important; }
p, li { font-size: 0.84rem; line-height: 1.45; }
.report-meta { font-size: 0.78rem !important; }
.conclusion-lead { font-size: 0.86rem !important; }
table { font-size: 0.78rem !important; }
th, td { padding: 3px 6px !important; }
</style>

<p class="report-meta">
  <strong>Version:</strong> 0.1 &nbsp;|&nbsp;
  <strong>Status:</strong> Accepted — test scenarios &nbsp;|&nbsp;
  <strong>Audience:</strong> QA, người implement &nbsp;|&nbsp;
  <strong>Last updated:</strong> 2026-12-03 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M01 <code>auth-rbac</code> &nbsp;|&nbsp;
  <strong>Feature:</strong> <code>permission</code> &nbsp;|&nbsp;
  <strong>Nguồn:</strong> <code>features/permission/feature.md</code>
</p>

| | |
|---|---|
| Project | Balitex ERP — Quản trị sản xuất may mặc |
| Locale | vi |
| Module | M01 auth-rbac |
| Feature id | permission |
| Nguồn | `artifacts/03-modules/M01-auth-rbac/features/permission/feature.md` |

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Truy vết](#s1)
- [2. Main flow](#s2)
- [3. Minor flow](#s3)
- [4. Edge case](#s4)
- [5. Câu hỏi mở](#s5)

## Tóm tắt

<div class="conclusion-panel">
<div class="conclusion-header">Bộ kịch bản</div>
<div class="conclusion-body">
<p class="conclusion-lead">9 Main flow, 6 Minor flow, 5 Edge case cho nhóm 4.1.1 Phân quyền: danh mục quyền, vai trò, gán vai trò và phạm vi dữ liệu (`company`, `factory`, `department`, `self`).</p>
</div>
</div>

## Mục 1 — Truy vết

| Neo trong feature.md | Lớp | Mã |
|----------------------|-----|-----|
| Mục 1, Danh mục quyền | Main flow | PERM-MF-01, PERM-MF-02 |
| Mục 1, Vai trò | Main flow | PERM-MF-03, PERM-MF-04 |
| Mục 1, Gán vai trò cho tài khoản | Main flow | PERM-MF-05 |
| Mục 1, Phạm vi dữ liệu | Main flow | PERM-MF-06 … PERM-MF-09 |
| Mục 2, ALLOW / NO | Minor flow | PERM-MN-01, PERM-MN-02 |
| Mục 2, các mã lỗi gán | Minor flow | PERM-MN-03 … PERM-MN-05 |
| Mục 2, sự kiện gán | Minor flow | PERM-MN-06 |
| Mục 3, từng thao tác | Main flow | PERM-MF-01 … PERM-MF-09 |
| Mục 4, `code` unique | Edge case | PERM-EC-01, PERM-EC-02 |
| Mục 4, `scope_type` / `org_unit_id` | Edge case | PERM-EC-03 … PERM-EC-05 |
| Mục 6, `M-permission-check` | Minor flow / Edge case | PERM-MN-01, PERM-MN-02, PERM-EC-05 |

## Mục 2 — Main flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-01</span> Đăng ký mã quyền</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Danh mục quyền; mục 3 `POST /permissions` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Mã quyền chưa tồn tại |

**Bước**

1. Gọi `POST /permissions` với `code`, `description`.

**Kết quả đúng**

- Dòng mới trong `permissions` với `code` đã gửi.

**Dữ liệu tối thiểu**

- Một dòng `permissions`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-02</span> Liệt kê danh mục quyền</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Danh mục quyền; mục 3 `GET /permissions` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Có ít nhất một dòng trong `permissions` |

**Bước**

1. Gọi `GET /permissions`.

**Kết quả đúng**

- Trả danh sách mã quyền đã đăng ký; không lỗi `permission.denied`.

**Dữ liệu tối thiểu**

- Phản hồi chứa các `code` đã seed hoặc tạo trước đó.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-03</span> Tạo vai trò</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Vai trò; mục 3 `POST /roles` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Mã vai trò chưa tồn tại |

**Bước**

1. Gọi `POST /roles` với `code`, `name`.

**Kết quả đúng**

- Dòng mới trong `roles` với `code` và `name` đã gửi.

**Dữ liệu tối thiểu**

- Một dòng `roles`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-04</span> Gắn quyền vào vai trò</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Vai trò; mục 3 `PUT /roles/{id}/permissions` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Vai trò và ít nhất một `permission_id` hợp lệ |

**Bước**

1. Gọi `PUT /roles/{id}/permissions` với danh sách `permission_id`.

**Kết quả đúng**

- Các cặp `(role_id, permission_id)` trong `role_permissions` khớp danh sách gửi.

**Dữ liệu tối thiểu**

- Một hoặc nhiều dòng `role_permissions` cho `role_id` đích.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-05</span> Gán vai trò cho tài khoản</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Gán vai trò; mục 2 SAVE; mục 3 `PUT /users/{id}/roles` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản tồn tại trong `users`; vai trò tồn tại |

**Bước**

1. Gọi `PUT /users/{id}/roles` với danh sách `role_id`.

**Kết quả đúng**

- `user_roles` khớp danh sách gửi.
- Sự kiện `role_assignment.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Các dòng `user_roles` cho `user_id` đích.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-06</span> Gán phạm vi company</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Phạm vi dữ liệu; mục 4 `scope_type` `company` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích tồn tại; có `org_unit_id` hợp lệ |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với `scope_type` `company` và `org_unit_id` tương ứng.

**Kết quả đúng**

- `user_data_scopes` có dòng với `scope_type` `company` và `org_unit_id` đã gửi.
- Sự kiện `data_scope.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Một dòng `user_data_scopes` với `scope_type` `company`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-07</span> Gán phạm vi factory</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Phạm vi dữ liệu; mục 4 `scope_type` `factory` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích tồn tại; có `org_unit_id` hợp lệ |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với `scope_type` `factory` và `org_unit_id` tương ứng.

**Kết quả đúng**

- `user_data_scopes` có dòng với `scope_type` `factory` và `org_unit_id` đã gửi.
- Sự kiện `data_scope.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Một dòng `user_data_scopes` với `scope_type` `factory`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-08</span> Gán phạm vi department</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Phạm vi dữ liệu; mục 4 `scope_type` `department` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích tồn tại; có `org_unit_id` hợp lệ |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với `scope_type` `department` và `org_unit_id` tương ứng.

**Kết quả đúng**

- `user_data_scopes` có dòng với `scope_type` `department` và `org_unit_id` đã gửi.
- Sự kiện `data_scope.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Một dòng `user_data_scopes` với `scope_type` `department`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-09</span> Gán phạm vi self</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Phạm vi dữ liệu; mục 4 `scope_type` `self`; mục 6 đối chiếu `users.employee_id` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích có `users.employee_id` không null |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với `scope_type` `self` (không gửi `org_unit_id` hoặc để trống).

**Kết quả đúng**

- `user_data_scopes` có dòng `scope_type` `self`; `org_unit_id` trống.
- Sự kiện `data_scope.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Một dòng `user_data_scopes` với `scope_type` `self`, `org_unit_id` null.

</div>

## Mục 3 — Minor flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-01</span> Yêu cầu được phép theo M-permission-check</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 READ → ALLOW → OK; `M-permission-check` (JWT chỉ mã tài khoản, tra cứu DB) |
| Vai | Người gọi có access token |
| Điều kiện trước | Access token hợp lệ chỉ mang mã tài khoản; DB có vai trò `roles.manage` và phạm vi khớp |

**Bước**

1. Gọi `GET /permissions` với access token có `roles.manage`.

**Kết quả đúng**

- Thao tác thành công; không có `permission.denied`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-02</span> Thiếu quyền hoặc ngoài phạm vi</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 NO; mục 6 |
| Vai | Người gọi có access token |
| Điều kiện trước | Tra cứu DB cho tài khoản trong JWT: thiếu mã quyền hoặc phạm vi không khớp tài nguyên |

**Bước**

1. Gọi API yêu cầu `roles.manage` (ví dụ `POST /permissions`) với token của tài khoản không có quyền trên DB.

**Kết quả đúng**

- Mã lỗi `permission.denied`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-03</span> Gán cho user không tồn tại</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 (đoạn sau hình) |
| Vai | Người có `roles.manage` |
| Điều kiện trước | `user_id` không có trong `users` |

**Bước**

1. Gọi `PUT /users/{id}/roles` với id ngẫu nhiên.

**Kết quả đúng**

- `permission.user_not_found`; không ghi `user_roles`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-04</span> Vai trò hoặc quyền không có trong danh mục</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 |
| Vai | Người có `roles.manage` |
| Điều kiện trước | `role_id` hoặc `permission_id` không tồn tại |

**Bước**

1. Gọi `PUT /users/{id}/roles` với `role_id` không tồn tại.

**Kết quả đúng**

- `permission.not_found`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-05</span> Phạm vi self không có employee_id</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2, mục 6 |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích có `users.employee_id` null |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với chỉ `scope_type`: `self`.

**Kết quả đúng**

- `permission.scope_incomplete`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-06</span> Gán phạm vi thiếu org_unit_id</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 4 cột `org_unit_id`; mục 6 |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản đích tồn tại |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` với `scope_type` `department` (hoặc `company` / `factory`) nhưng không gửi `org_unit_id`.

**Kết quả đúng**

- Từ chối ghi; không có dòng `user_data_scopes` hợp lệ cho phạm vi đó (validate theo ghi chú cột: bắt buộc khi không phải `self`).

</div>

## Mục 4 — Edge case

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-01</span> Trùng mã quyền</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 chỉ mục `permissions_code_uidx` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Đã có `users.manage` trong `permissions` |

**Bước**

1. Gọi `POST /permissions` với cùng `code`.

**Kết quả đúng**

- Từ chối; không thêm dòng thứ hai.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-02</span> Trùng mã vai trò</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 chỉ mục `roles_code_uidx` |
| Vai | Người có `roles.manage` |

**Bước**

1. Gọi `POST /roles` với `code` đã tồn tại.

**Kết quả đúng**

- Từ chối tạo vai trò trùng `code`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-03</span> Gán trùng vai trò trên user</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 khóa chính `user_roles` |
| Vai | Người có `roles.manage` |

**Bước**

1. Gọi `PUT /users/{id}/roles` gửi cùng `role_id` hai lần trong danh sách (nếu API cho phép) hoặc gán hai lần liên tiếp.

**Kết quả đúng**

- Không có hai dòng trùng `(user_id, role_id)`; một vai trò không gắn hai lần.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-04</span> Phạm vi self với org_unit_id</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 cột `org_unit_id` |
| Vai | Người có `roles.manage` |

**Bước**

1. Gọi `PUT /users/{id}/data-scopes` gán `scope_type` `self` với `org_unit_id` điền giá trị.

**Kết quả đúng**

- Lưu `org_unit_id` trống khi `scope_type` là `self` (hoặc từ chối nếu triển khai validate theo ghi chú cột).

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-05</span> Yêu cầu sau đổi vai trò đọc DB theo M-permission-check</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 6 `M-permission-check` |
| Vai | Người gọi có access token |
| Điều kiện trước | Đã phát access token (chỉ mã tài khoản) trước khi `PUT /users/{id}/roles`; vai trò trên DB đã đổi; token chưa hết hạn |

**Bước**

1. Gọi API được bảo vệ với cùng access token sau khi đổi vai trò trên DB.

**Kết quả đúng**

- Quyết định theo `M-permission-check`: tra cứu `user_roles` và `user_data_scopes` tại thời điểm yêu cầu; thay đổi vai trò/phạm vi có hiệu lực ngay trên yêu cầu kế tiếp.

</div>

## Mục 5 — Câu hỏi mở

| Mã | Neo | Thiếu gì để chốt kết quả đúng |
|----|-----|-------------------------------|
| PERM-EC-04 | feature.md mục 4 | Design ghi «trống khi self» nhưng không nêu rõ API từ chối hay im lặng bỏ `org_unit_id`. |
| PERM-MF-06 … PERM-MF-08 | Giả định `A-org-tree` | Không kiểm `org_unit_id` vào cây tổ chức trong phân hệ này. |
| PERM-MN-06 | feature.md mục 4 | Design không liệt kê mã lỗi riêng khi thiếu `org_unit_id` cho phạm vi không phải `self`. |
| PERM-EC-05 | feature.md mục 6 vs `M-permission-check` | Mục 6 feature permission nói yêu cầu không tra lại bảng; quyết định phân hệ chọn tra cứu DB mỗi yêu cầu, JWT chỉ mã tài khoản. |
