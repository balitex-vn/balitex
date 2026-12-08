# M01 — Phân quyền

<style>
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
.schema-table { width: 100%; border-collapse: collapse; font-size: 0.92rem; line-height: 1.45; margin: 0.5rem 0 1rem; }
.schema-table th, .schema-table td { padding: 6px 10px; border: 1px solid #d0d7de; vertical-align: top; }
.schema-table th { background: #f6f8fa; font-weight: 600; font-size: 0.86rem; }
.schema-table code { font-size: 0.92em; padding: 0 3px; }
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

/* Compact feature type — smaller body, headings, and tables */
h1 { font-size: 1.28rem !important; margin-bottom: 0.4rem; }
h2 { font-size: 1.02rem !important; margin-top: 1.1rem; }
h3 { font-size: 0.92rem !important; }
p, li { font-size: 0.84rem; line-height: 1.45; }
.report-meta { font-size: 0.78rem !important; }
.conclusion-lead { font-size: 0.86rem !important; }
.diagram-caption { font-size: 0.78rem !important; }
table { font-size: 0.78rem !important; }
th, td { padding: 3px 6px !important; }
.schema-table { font-size: 0.92rem !important; line-height: 1.45 !important; }
.schema-table th, .schema-table td { padding: 6px 10px !important; }
.schema-table th { font-size: 0.86rem !important; }
.schema-table code { font-size: 0.92em !important; }
</style>

<p class="report-meta">
  <strong>Version:</strong> 0.1 &nbsp;|&nbsp;
  <strong>Status:</strong> Draft — thiết kế feature &nbsp;|&nbsp;
  <strong>Audience:</strong> Tech lead, người implement &nbsp;|&nbsp;
  <strong>Last updated:</strong> 2026-12-02 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M01 <code>auth-rbac</code> &nbsp;|&nbsp;
  <strong>Feature:</strong> <code>permission</code>
</p>

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Nguồn](#s1)
- [2. Luồng](#s2)
- [3. Hợp đồng](#s3)
- [4. Dữ liệu vật lý](#s4)
- [5. Quyết định riêng](#s5)
- [6. Vận hành](#s6)

<a id="tom-tat"></a>

## Tóm tắt

<div class="conclusion-panel">
<div class="conclusion-header">Việc của nhóm này</div>
<div class="conclusion-body">
<p class="conclusion-lead">Nhóm Phân quyền giữ danh mục quyền theo chức năng, vai trò, gán vai trò cho tài khoản và phạm vi dữ liệu. Nhóm không tạo tài khoản, không kiểm tra mật khẩu và không ghi nhật ký giám sát.</p>
</div>
</div>

<a id="s1"></a>

## Mục 1 — Nguồn

Đúng một nhóm mục 4.1.1: Phân quyền.

- [Tổng quan phân hệ](../../module_overview.md)
- [Tổng quan kỹ thuật, mục 4.1.1](../../../../02-technical-overview/technical_overview.md#s41-1)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`. Cách một yêu cầu đọc vai trò và phạm vi: `M-permission-check`.

| Node trong nhóm | Việc |
|-----------------|------|
| Danh mục quyền theo chức năng | Đăng ký mã quyền. Phân hệ khác thêm mã của họ vào cùng danh mục. |
| Vai trò | Tạo vai trò và gắn các mã quyền vào vai trò. |
| Gán vai trò cho tài khoản | Gắn hoặc gỡ vai trò trên một tài khoản đã có. |
| Phạm vi dữ liệu | Gán mức công ty, nhà máy, phòng ban, hoặc bản thân. |

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Gán vai trò và phạm vi, rồi một yêu cầu đọc quyền</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 200, 'useMaxWidth': true}}}%%
flowchart TB
    ADMIN["Caller allowed roles.manage"]
    SAVE["Write user_roles and user_data_scopes"]
    EVENT["Emit assignment-changed event"]
    CALLER["Request that already has an access token"]
    READ["Read role and data scope per M-permission-check"]
    ALLOW{"Permission code and scope match?"}
    OK["Allow the operation"]
    NO["Reject with permission.denied"]

    ADMIN --> SAVE --> EVENT
    CALLER --> READ --> ALLOW
    ALLOW -->|yes| OK
    ALLOW -->|no| NO
```

</div>

Gán vào tài khoản không tồn tại trả `permission.user_not_found`. Mã quyền hoặc vai trò không có trong danh mục trả `permission.not_found`. Phạm vi `self` mà tài khoản không có `users.employee_id` trả `permission.scope_incomplete`. Yêu cầu không khớp mã quyền hoặc nằm ngoài phạm vi trả `permission.denied`.

Đổi vai trò hoặc phạm vi ghi vào bảng ngay. Access token đã phát không bị viết lại. Thời điểm claim có hiệu lực theo `M-permission-check`.

<a id="s3"></a>

## Mục 3 — Hợp đồng

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `POST /permissions` | Người có `roles.manage` | `code`, `description` | Dòng danh mục |
| `GET /permissions` | Người có `roles.manage` | Không | Danh sách mã quyền |
| `POST /roles` | Người có `roles.manage` | `code`, `name` | Vai trò |
| `PUT /roles/{id}/permissions` | Người có `roles.manage` | Danh sách `permission_id` | Vai trò và các quyền của vai trò |
| `PUT /users/{id}/roles` | Người có `roles.manage` | Danh sách `role_id` | Các vai trò hiện gắn cho tài khoản |
| `PUT /users/{id}/data-scopes` | Người có `roles.manage` | Các dòng `scope_type`, `org_unit_id` | Phạm vi hiện gắn cho tài khoản |

`roles.manage` cũng cho phép người gọi sửa chính mình. Không có thao tác riêng để một tài khoản tự nâng quyền.

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| `role_assignment.changed` | Gán hoặc gỡ vai trò | Nhóm Giám sát. Nhóm này đang hoãn, chưa có hợp đồng nhận |
| `data_scope.changed` | Đổi phạm vi dữ liệu | Nhóm Giám sát. Nhóm này đang hoãn, chưa có hợp đồng nhận |

<a id="s4"></a>

## Mục 4 — Dữ liệu vật lý

<p class="diagram-caption"><strong>Hình 4.1</strong> — Bảng do Phân quyền sở hữu</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 72, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    permissions {
        uuid id PK
        text code
        text description
    }
    roles {
        uuid id PK
        text code
        text name
    }
    role_permissions {
        uuid role_id PK,FK
        uuid permission_id PK,FK
    }
    user_roles {
        uuid user_id PK,FK
        uuid role_id PK,FK
    }
    user_data_scopes {
        uuid id PK
        uuid user_id FK
        text scope_type
        uuid org_unit_id
    }
    roles ||--o{ role_permissions : includes
    permissions ||--o{ role_permissions : belongs_to
    roles ||--o{ user_roles : assigns
    user_roles }o--|| users : account
    user_data_scopes }o--|| users : account
```

</div>

`users` thuộc feature Xác thực. Sơ đồ chỉ để chỉ khóa ngoại. Cột của `users` không nằm ở file này.

### Bảng `permissions`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>id</code></td>
<td><code>uuid</code></td>
<td>PK</td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>code</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Mã tiếng Anh, ví dụ <code>users.manage</code></td>
</tr>
<tr>
<td><code>description</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Bảng `roles`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>id</code></td>
<td><code>uuid</code></td>
<td>PK</td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>code</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Mã tiếng Anh</td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên hiển thị</td>
</tr>
</tbody>
</table>

### Bảng `role_permissions`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>role_id</code></td>
<td><code>uuid</code></td>
<td>PK, FK → <code>roles.id</code></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>permission_id</code></td>
<td><code>uuid</code></td>
<td>PK, FK → <code>permissions.id</code></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Bảng `user_roles`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>user_id</code></td>
<td><code>uuid</code></td>
<td>PK, FK → <code>users.id</code></td>
<td>không</td>
<td>Tài khoản do Xác thực sở hữu</td>
</tr>
<tr>
<td><code>role_id</code></td>
<td><code>uuid</code></td>
<td>PK, FK → <code>roles.id</code></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Bảng `user_data_scopes`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>id</code></td>
<td><code>uuid</code></td>
<td>PK</td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>user_id</code></td>
<td><code>uuid</code></td>
<td>FK → <code>users.id</code></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>scope_type</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td><code>company</code>, <code>factory</code>, <code>department</code>, hoặc <code>self</code></td>
</tr>
<tr>
<td><code>org_unit_id</code></td>
<td><code>uuid</code></td>
<td></td>
<td>có</td>
<td>Mã đơn vị do Cơ cấu tổ chức cấp. Bắt buộc khi <code>scope_type</code> không phải <code>self</code>. Trống khi <code>scope_type</code> là <code>self</code>. Không phải khóa ngoại trong phân hệ này</td>
</tr>
</tbody>
</table>

### Chỉ mục

<table class="schema-table">
<thead>
<tr>
<th>Bảng</th>
<th>Chỉ mục</th>
<th>Cột</th>
<th>Mục đích</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>permissions</code></td>
<td><code>permissions_code_uidx</code></td>
<td><code>code</code></td>
<td>Một mã quyền</td>
</tr>
<tr>
<td><code>roles</code></td>
<td><code>roles_code_uidx</code></td>
<td><code>code</code></td>
<td>Một mã vai trò</td>
</tr>
<tr>
<td><code>role_permissions</code></td>
<td>khóa chính</td>
<td><code>role_id</code>, <code>permission_id</code></td>
<td>Một quyền không gắn hai lần vào cùng vai trò</td>
</tr>
<tr>
<td><code>user_roles</code></td>
<td>khóa chính</td>
<td><code>user_id</code>, <code>role_id</code></td>
<td>Một vai trò không gắn hai lần vào cùng tài khoản</td>
</tr>
<tr>
<td><code>user_data_scopes</code></td>
<td><code>user_data_scopes_user_id_idx</code></td>
<td><code>user_id</code></td>
<td>Đọc phạm vi của một tài khoản</td>
</tr>
</tbody>
</table>

Khóa ngoại sang feature khác:

<table class="schema-table">
<thead>
<tr>
<th>Bảng nguồn</th>
<th>Cột</th>
<th>Bảng đích</th>
<th>Feature đích</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>user_roles</code></td>
<td><code>user_id</code></td>
<td><code>users</code></td>
<td><code>auth</code></td>
</tr>
<tr>
<td><code>user_data_scopes</code></td>
<td><code>user_id</code></td>
<td><code>users</code></td>
<td><code>auth</code></td>
</tr>
</tbody>
</table>

<a id="s5"></a>
## Mục 5 — Quyết định riêng

Không có quyết định riêng. Cách đọc vai trò và phạm vi trên một yêu cầu là `M-permission-check` ở tổng quan phân hệ. Nền tảng là `P-runtime`, `P-database`, `P-api`, `P-auth`.

<a id="s6"></a>

## Mục 6 — Vận hành

Ranh giới tin cậy của một yêu cầu là `M-permission-check`. Bảng vai trò và phạm vi là nguồn khi phát access token. Yêu cầu đã mang access token không tra lại các bảng này để quyết định cho phép.

Từ chối khi thiếu mã quyền, khi phạm vi không khớp, hoặc khi phạm vi `self` mà tài khoản không có mã hồ sơ. Phạm vi `self` đối chiếu `users.employee_id` do Xác thực sở hữu. Phạm vi `company`, `factory` và `department` đối chiếu `org_unit_id` đã gán. Mã đơn vị không được kiểm vào cây tổ chức trong lần này.

Danh tính và mật khẩu thuộc feature Xác thực. Nhóm này không nhận mật khẩu và không phát token.
