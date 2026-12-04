# M02 — Chức danh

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
  <strong>Last updated:</strong> 2026-12-04 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M02 <code>organization</code> &nbsp;|&nbsp;
  <strong>Feature:</strong> <code>positions</code>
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
<p class="conclusion-lead">Nhóm Chức danh duy trì danh mục cấp bậc (job grades), định nghĩa chức danh gắn một đơn vị và một cấp bậc, và ghi chỉ tiêu định biên tùy chọn. Chức danh là catalog cho Hồ sơ nhân sự và phê duyệt, không gán nhân viên cụ thể trong M02.</p>
<p class="conclusion-lead">Nhóm không thay đổi cây đơn vị hay phát <code>org_unit.changed</code>. Khi đơn vị ngưng hoạt động, chức danh thuộc đơn vị đó không tạo mới; cập nhật chức danh hiện có bị từ chối nếu đơn vị không còn hoạt động tại ngày hiện tại.</p>
</div>
</div>

<a id="s1"></a>

## Mục 1 — Nguồn

Đúng một nhóm mục 4.1.2: **Chức danh** (danh mục chức danh → cấp bậc → định biên theo chức danh).

- [Tổng quan phân hệ](../../module_overview.md)
- [Tổng quan kỹ thuật, mục 4.1.2](../../../../02-technical-overview/technical_overview.md#s41-2)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Quyết định phân hệ liên quan: `M-org-effective-history` (đơn vị gắn chức danh phải tồn tại và `is_active = true` trên `org_units` khi validate). Hợp đồng REST theo [`api_contract.md`](../../../A-foundation/api_contract.md).

| Node trong nhóm | Việc |
|-----------------|------|
| Danh mục cấp bậc | CRUD `job_grades` với thứ tự `rank_order` |
| Chức danh | CRUD `positions` gắn `org_unit_id` và `job_grade_id` |
| Định biên nhân sự theo chức danh | Trường `headcount_quota` tùy chọn trên `positions` |

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Tạo chức danh</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart TB
    REQ["POST /positions"]
    GU["Resolve org unit active at today via org-units internal read"]
    GG["Load job_grade_id exists and active"]
    VAL["Validate unique code per org_unit_id"]
    INS["Insert positions row"]
    OK["Return position in data envelope"]

    REQ --> GU
    GU -->|unit missing or inactive| ERR1["404 common_004 or 400 pos_001"]
    GU --> GG
    GG -->|invalid| ERR2["400 pos_002"]
    GG --> VAL
    VAL -->|duplicate| ERR3["409 pos_003"]
    VAL --> INS --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.2</strong> — Quản lý cấp bậc rồi gán cho chức danh</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart LR
    G1["POST /job-grades"] --> G2["List grades ordered by rank_order"]
    G2 --> P1["POST /positions with job_grade_id"]
    P1 --> P2["PATCH /positions to change grade or quota"]
```

</div>

Xóa cấp bậc đang được chức danh tham chiếu trả `pos_004` (409). Xóa chức danh khi Hồ sơ nhân sự đã tham chiếu (đếm phụ thuộc cross-module) trả `pos_005` (409). `headcount_quota` null nghĩa là không theo dõi định biên trong M02; giá trị âm bị từ chối `common_001`.

<a id="s3"></a>

## Mục 3 — Hợp đồng

Phản hồi JSON theo [`api_contract.md`](../../../A-foundation/api_contract.md). Danh sách dùng `page` với `number`, `size`, `total`.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `GET /job-grades` | Người có `job_grades.read` | `page`, `page_size`, `active_only` tùy chọn | Danh sách cấp bậc |
| `POST /job-grades` | Người có `job_grades.manage` | `code`, `name`, `rank_order` | Cấp bậc mới |
| `PATCH /job-grades/{id}` | Người có `job_grades.manage` | `name`, `rank_order`, `is_active` | Cấp bậc cập nhật |
| `DELETE /job-grades/{id}` | Người có `job_grades.manage` | — | `data: null` hoặc lỗi |
| `GET /positions` | Người có `positions.read` | `page`, `page_size`, `org_unit_id` lọc tùy chọn | Danh sách chức danh |
| `GET /positions/{id}` | Người có `positions.read` | — | Một chức danh |
| `POST /positions` | Người có `positions.manage` | `code`, `name`, `org_unit_id`, `job_grade_id`, `headcount_quota` tùy chọn, `sort_order` tùy chọn | Chức danh mới |
| `PATCH /positions/{id}` | Người có `positions.manage` | Các trường trên | Chức danh cập nhật |
| `DELETE /positions/{id}` | Người có `positions.manage` | — | `data: null` hoặc lỗi |

| Mã | HTTP | Ý nghĩa |
|----|------|---------|
| `pos_001` | 400 | Đơn vị không tồn tại hoặc không hoạt động (`is_active`) |
| `pos_002` | 400 | `job_grade_id` không hợp lệ hoặc không hoạt động |
| `pos_003` | 409 | Trùng `code` trong cùng `org_unit_id` |
| `pos_004` | 409 | Không xóa cấp bậc còn chức danh |
| `pos_005` | 409 | Không xóa chức danh còn tham chiếu bên ngoài |

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| — | Feature này không phát sự kiện miền | — |

<a id="s4"></a>

## Mục 4 — Dữ liệu vật lý

<p class="diagram-caption"><strong>Hình 4.1</strong> — Bảng do feature positions sở hữu</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 160, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    job_grades {
        uuid id PK
        text code UK
        text name
        integer rank_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    positions {
        uuid id PK
        text code
        text name
        uuid org_unit_id FK
        uuid job_grade_id FK
        integer headcount_quota
        integer sort_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    job_grades ||--o{ positions : classifies
```

</div>

Tham chiếu `org_unit_id` → `org_units.id` (feature `org-units`); không tạo FK cross-feature trong migration đầu tiên nếu convention nguồn yêu cầu tham chiếu mềm — ghi ràng buộc ứng dụng và chỉ mục tra cứu.

### Bảng `job_grades`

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
<td>UK</td>
<td>không</td>
<td>Mã cấp bậc toàn công ty</td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên hiển thị</td>
</tr>
<tr>
<td><code>rank_order</code></td>
<td><code>integer</code></td>
<td></td>
<td>không</td>
<td>Số nhỏ = cấp cao hơn trong UI sắp xếp</td>
</tr>
<tr>
<td><code>is_active</code></td>
<td><code>boolean</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>created_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>updated_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Bảng `positions`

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
<td>Unique trong phạm vi <code>org_unit_id</code></td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên chức danh</td>
</tr>
<tr>
<td><code>org_unit_id</code></td>
<td><code>uuid</code></td>
<td>FK</td>
<td>không</td>
<td>→ <code>org_units.id</code></td>
</tr>
<tr>
<td><code>job_grade_id</code></td>
<td><code>uuid</code></td>
<td>FK</td>
<td>không</td>
<td>→ <code>job_grades.id</code></td>
</tr>
<tr>
<td><code>headcount_quota</code></td>
<td><code>integer</code></td>
<td></td>
<td>có</td>
<td>Null = không theo dõi định biên trong M02</td>
</tr>
<tr>
<td><code>sort_order</code></td>
<td><code>integer</code></td>
<td></td>
<td>có</td>
<td></td>
</tr>
<tr>
<td><code>is_active</code></td>
<td><code>boolean</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>created_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>updated_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Chỉ mục

<table class="schema-table">
<thead>
<tr>
<th>Bảng</th>
<th>Tên chỉ mục</th>
<th>Cột</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>job_grades</code></td>
<td><code>job_grades_code_key</code></td>
<td><code>code</code></td>
<td>Unique</td>
</tr>
<tr>
<td><code>job_grades</code></td>
<td><code>job_grades_rank_idx</code></td>
<td><code>rank_order</code></td>
<td>Sắp xếp danh mục</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_org_code_key</code></td>
<td><code>org_unit_id</code>, <code>code</code></td>
<td>Unique composite</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_org_unit_idx</code></td>
<td><code>org_unit_id</code></td>
<td>Lọc theo đơn vị</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_job_grade_idx</code></td>
<td><code>job_grade_id</code></td>
<td>Đếm phụ thuộc khi xóa cấp bậc</td>
</tr>
</tbody>
</table>

### Khóa ngoại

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
<td><code>positions</code></td>
<td><code>job_grade_id</code></td>
<td><code>job_grades</code></td>
<td><code>positions</code></td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>org_unit_id</code></td>
<td><code>org_units</code></td>
<td><code>org-units</code></td>
</tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| F-positions-grade | Mô hình cấp bậc | Bảng danh mục <code>job_grades</code>; mỗi chức danh có <code>job_grade_id</code> | Trường text <code>grade</code> tự do trên từng chức danh | Subgraph Chức danh trong 4.1.2 có bước Cấp bậc trước chức danh |
| F-positions-headcount | Định biên | <code>headcount_quota</code> integer nullable trên <code>positions</code> | Không có trường quota trong M02 | Node định biên theo chức danh nằm trong phạm vi feature |

<a id="s6"></a>

## Mục 6 — Vận hành

Feature không `security_sensitive`. Route bảo vệ bởi token `P-auth` và quyền `job_grades.*` / `positions.*` do M01 định nghĩa. Không lưu PII.

Khi `org-units` từ chối vì đơn vị không hoạt động, UI hiển thị `message` từ envelope lỗi. So sánh định biên với số nhân sự thực tế thuộc M04, không tính trong M02.
