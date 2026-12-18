# M02 — Cơ cấu tổ chức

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

.tag-ok, .tag-skip {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 10px;
  margin-right: 4px;
}
.tag-ok { background: #dafbe1; color: #1a7f37; border: 1px solid #4ac26b; }
.tag-skip { background: #fff8c5; color: #7d4e00; border: 1px solid #d4a72c; }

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
  <strong>Status:</strong> Draft — thiết kế phân hệ &nbsp;|&nbsp;
  <strong>Audience:</strong> Kiến trúc sư, tech lead &nbsp;|&nbsp;
  <strong>Last updated:</strong> 2026-12-04 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M02 <code>organization</code>
</p>

<div class="callout callout-warning">
<div class="callout-title">Hoãn so với tổng quan nghiệp vụ</div>
Node <strong>Lịch sử theo ngày hiệu lực</strong> (mục 4.1.2) không nằm trong phạm vi triển khai M02; phân hệ chỉ duy trì cây đơn vị <strong>hiện tại</strong> (<code>is_active</code>, <code>updated_at</code>).
</div>

<p class="report-meta">Prototype route **`/catalog`**: seven tabs — cơ cấu cây + CRUD đơn vị, cấp bậc, danh mục chức danh, định biên, loại HĐ, trình độ, ca. Preview hub: `ui-preview/catalog.html`. Mock fields: `PROTOTYPE_SCHEMA.md`. Map: `APP_UI_MAP.md`.</p>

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

<p class="conclusion-lead"><strong>App prototype:</strong> màn <code>/catalog</code> gộp cây đơn vị, danh mục HR (cấp bậc, chức danh, loại HĐ, trình độ), định biên chức danh và ca (7 tab). Preview HTML vẫn tách <code>org-units/</code> và <code>positions/</code>. <a href="../APP_UI_MAP.md">APP_UI_MAP.md</a> · <a href="../PROTOTYPE_SCHEMA.md">PROTOTYPE_SCHEMA.md</a>.</p></div>
</div>

Nền tảng đã chốt: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Hợp đồng JSON theo [`api_contract.md`](../A-foundation/api_contract.md) (envelope `error` / `data` / `message`, mã lỗi dạng `<module>_NNN`, phân trang qua `page`).

<a id="s1"></a>

## Mục 1 — Phạm vi

| Feature | id | Trạng thái | Đụng danh tính hoặc quyền | File |
|---------|----|------------|---------------------------|------|
| Cây đơn vị | `org-units` | đang làm | không | [features/org-units/feature.md](features/org-units/feature.md) |
| Chức danh | `positions` | đang làm | không | [features/positions/feature.md](features/positions/feature.md) |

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
<p><a href="features/org-units/feature.md">features/org-units/feature.md</a></p>
</div>

<div class="report-item">
<p><span class="tag-ok">đang làm</span> <strong>Chức danh</strong> (<code>positions</code>)</p>
<p>Danh mục cấp bậc, chức danh theo đơn vị, định biên tùy chọn.</p>
<p><a href="features/positions/feature.md">features/positions/feature.md</a></p>
</div>
