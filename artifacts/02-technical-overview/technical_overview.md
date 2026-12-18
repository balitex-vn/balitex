# Balitex — Tổng quan kỹ thuật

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

.module-block-header {
  margin: 2.25rem 0 0.75rem;
  padding: 10px 16px;
  background: linear-gradient(180deg, #f6f8fa 0%, #eef2f6 100%);
  border-left: 4px solid #57606a;
  border-radius: 0 6px 6px 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: #24292f;
}
.module-block-header:first-of-type { margin-top: 1.25rem; }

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
/* Mermaid: tránh cắt nhãn HTML (mặc định wrappingWidth ≈ 200px) */
.diagram-panel pre,
.diagram-panel .mermaid {
  overflow: visible;
}
.diagram-panel svg {
  overflow: visible;
}
.diagram-panel foreignObject div {
  overflow: visible !important;
  white-space: normal !important;
  line-height: 1.35;
  text-align: center;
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
</style>

<p class="report-meta">
  <strong>Phiên bản:</strong> 0.2 (Nháp) &nbsp;|&nbsp;
  <strong>Trạng thái:</strong> Thiết kế mục tiêu + prototype hiện trạng (as-built trong mã) &nbsp;|&nbsp;
  <strong>Đối tượng:</strong> Kiến trúc sư, trưởng nhóm kỹ thuật, lập trình viên frontend/backend &nbsp;|&nbsp;
  <strong>Cập nhật:</strong> 2026-12-18 &nbsp;|&nbsp;
  <strong>Ngôn ngữ:</strong> Tiếng Việt &nbsp;|&nbsp;
  <strong>Tài liệu liên quan:</strong> <a href="../01-business-discovery/business_overview.md">../01-business-discovery/business_overview.md</a> (phạm vi nghiệp vụ)
</p>

## Mục lục

- [Tóm tắt điều hành](#executive-summary)
- [1. Quy tắc nhất quán giữa các tài liệu](#s1-consistency-rules)
  - [1.1 Nguồn sự thật duy nhất](#s11-ssot)
  - [1.2 Quy tắc](#s12-rules)
- [2. Kiến trúc mục tiêu](#s2-target-architecture)
- [3. Danh mục phân hệ](#s3-module-catalog)
- [4. Phụ thuộc giữa các phân hệ](#s4-dependencies)
  - [4.1 Cấu trúc bên trong từng phân hệ](#s41-module-structures)
    - [Khối Nền tảng](#s41-khoi-nen-tang)
      - [4.1.1 M01 — Người dùng &amp; Phân quyền](#s41-1)
      - [4.1.2 M02 — Cơ cấu tổ chức](#s41-2)
      - [4.1.3 M03 — Quy trình phê duyệt &amp; Thông báo](#s41-3)
    - [Khối Con người](#s41-khoi-con-nguoi)
      - [4.1.4 M04 — Hồ sơ nhân sự](#s41-4)
      - [4.1.5 M05 — Chấm công](#s41-5)
      - [4.1.6 M06 — Tính lương](#s41-6)
    - [Khối Sản xuất – KD](#s41-khoi-san-xuat-kd)
      - [4.1.7 M07 — Quản lý đơn hàng](#s41-7)
      - [4.1.8 M08 — Quản lý sản xuất](#s41-8)
      - [4.1.9 M09 — Kho &amp; Vật tư](#s41-9)
      - [4.1.10 M10 — Chất lượng](#s41-10)
    - [Khối Tài chính](#s41-khoi-tai-chinh)
      - [4.1.11 M11 — Kế toán](#s41-11)
      - [4.1.12 M12 — Giá thành &amp; Lãi/lỗ](#s41-12)
    - [Khối Lãnh đạo](#s41-khoi-lanh-dao)
      - [4.1.13 M13 — Thống kê &amp; Báo cáo](#s41-13)
- [6. Công nghệ và prototype hiện trạng](#s6-technology)
  - [6.5 Xác thực, vai trò và phạm vi dữ liệu](#s65-auth)
  - [6.6 Mô hình dữ liệu prototype](#s66-data-model)
- [Tự rà soát đối kháng](#adversarial-self-revision)


## Tóm tắt điều hành

<div class="stats-wrap">
<table class="stats-table">
<thead><tr><th colspan="2">Thiết kế mục tiêu (mục 2–4)</th></tr></thead>
<tbody>
<tr><th>Phân hệ (M01–M13)</th><td>13</td></tr>
<tr><th>Khối</th><td>5</td></tr>
<tr><th>Cạnh phụ thuộc liên phân hệ</th><td>21</td></tr>
<tr><th>Đã chốt backend / CSDL</th><td>Không</td></tr>
</tbody>
</table>
<table class="stats-table">
<thead><tr><th colspan="2">Prototype trong <code>src/</code>, <code>api/</code>, <code>server/</code></th></tr></thead>
<tbody>
<tr><th>Phân hệ có prototype một phần</th><td>6/13</td></tr>
<tr><th>Phân hệ chưa có mã</th><td>7/13</td></tr>
<tr><th>Tài nguyên Mock API (GET)</th><td>20 + <code>health</code> + <code>dashboard</code></td></tr>
<tr><th>Bộ sưu tập CRUD Mock API</th><td>16</td></tr>
<tr><th>Route (đăng nhập + văn phòng + mobile)</th><td>1 + 12 + 2</td></tr>
<tr><th>Vai trò / quyền</th><td>4 / 14</td></tr>
</tbody>
</table>
</div>

<div class="conclusion-panel">
<div class="conclusion-header">Tình trạng kỹ thuật tóm lược</div>
<div class="conclusion-body">
<p class="conclusion-lead">Tài liệu mô tả <strong>kiến trúc mục tiêu 13 phân hệ</strong> cho doanh nghiệp may mặc, nhưng repository hiện là <strong>prototype frontend</strong> (React 19 + Vite 7) với <strong>mock API in-memory</strong>; chỉ phủ một phần khối con người, chưa có backend, CSDL, xác thực phía server hay bus sự kiện. Xem <a href="#executive-summary">tóm tắt điều hành</a> cho phạm vi prototype và <a href="#s66-data-model">mục 6.6</a> cho mô hình dữ liệu.</p>
</div>
</div>

<div class="change-box">
<h3>Cách đọc tài liệu</h3>
Mục 1–4 mô tả <strong>thiết kế mục tiêu</strong> (cần xây). Mục 6 (6.5–6.6) mô tả <strong>prototype hiện trạng</strong>, đã xác minh qua <code>package.json</code>, <code>vite.config.ts</code>, <code>vercel.json</code>, <code>src/router.tsx</code>, <code>src/lib/**</code> và mock API trong <code>src/lib/mock/</code>. Tóm tắt prototype: <a href="#executive-summary">phần tóm tắt</a> và <a href="#s66-data-model">mục 6.6</a>.
<div class="unchanged">
Ký hiệu trong bảng: <span class="tag-ok">Đã xác minh</span> = khớp mã nguồn; <span class="tag-review">Thiết kế</span> = thiết kế mục tiêu, chưa triển khai; <span class="tag-skip">Chưa xác minh</span> = không xác nhận được từ repository.
</div>
</div>

<div class="callout callout-warning">
<div class="callout-title">Cảnh báo độ chính xác tài liệu</div>
Bản tiếng Việt trước đây của file này mô tả thiết kế mục tiêu như kiến trúc đang chạy. Nhiều ý không đúng với mã hiện tại, ví dụ: «tầng API … xác thực và kiểm tra quyền», «bus sự kiện», «audit ghi mọi thao tác quan trọng», «quyền kiểm tra ở API và lặp ở tầng dữ liệu». Repository chưa có các thành phần đó; chúng được giữ bên dưới là <strong>thiết kế mục tiêu</strong> và gắn nhãn rõ. Tên phân hệ tiếng Việt trong <a href="../01-business-discovery/business_overview.md">../01-business-discovery/business_overview.md</a> là chuẩn nghiệp vụ.
</div>

<div class="section-header"><h2 id="s1-consistency-rules">Mục 1 — Quy tắc nhất quán giữa các tài liệu (BẮT BUỘC)</h2></div>

<p class="section-desc">Các quy tắc giữ file này, <code>../01-business-discovery/business_overview.md</code> và thiết kế phân hệ trong <code>../03-modules/Mxx-*/</code> nhất quán. Bản đồ UI prototype sống: <code>../03-modules/APP_UI_MAP.md</code>.</p>

<div class="report-item">
<h2 class="report-item-title" id="s11-ssot"><span class="item-badge">1.1</span> Nguồn sự thật duy nhất</h2>

| Nội dung | Nguồn sự thật | Các tài liệu khác phải |
|---|---|---|
| Tên, mã, mục đích phân hệ (M01–M13) | **Mục 3 file này** | Dùng đúng mã và tên; không tự đặt thêm |
| Mục tiêu, quy trình nghiệp vụ, vai trò người dùng, KPI | [../01-business-discovery/business_overview.md](../01-business-discovery/business_overview.md) | Liên kết tới; không chép lại |
| Kiến trúc tổng thể, công nghệ, nguyên tắc kỹ thuật | **File này** | Liên kết tới |
| Thiết kế chi tiết một phân hệ | `../03-modules/Mxx-<slug>/module_overview.md` + `features/<id>/feature.md` | Chỉ mô tả phân hệ đó |

</div>

<div class="report-item">
<h2 class="report-item-title" id="s12-rules"><span class="item-badge">1.2</span> Quy tắc</h2>

1. **Một mã, một tên.** Mỗi phân hệ có mã `Mxx` và slug cố định (bảng mục 3). Mọi tài liệu dùng đúng mã và tên. Đổi tên hoặc mã chỉ ở bảng mục 3, rồi cập nhật mọi tham chiếu trong cùng một thay đổi.
2. **Không chép, chỉ liên kết.** Một thông tin chỉ được định nghĩa ở một chỗ. Chỗ khác dùng liên kết tương đối, ví dụ module overview M05 khi có thư mục `../03-modules/M05-attendance/`.
3. **Thứ tự ưu tiên khi mâu thuẫn:** ../01-business-discovery/business_overview.md (nghiệp vụ) > technical-overview.md (kỹ thuật chung) > tài liệu phân hệ. Tài liệu cấp thấp mâu thuẫn với cấp cao thì sửa cấp thấp, trừ khi đã thống nhất đổi cấp cao trước.
4. **Thay đổi phải đồng bộ.** Sửa tên, phạm vi hoặc phụ thuộc của một phân hệ thì kiểm tra và cập nhật: bảng mục 3, sơ đồ mục 2 và 4 (kể cả 4.1) của file này, danh sách phân hệ và sơ đồ trong ../01-business-discovery/business_overview.md, và file `docs/modules/` của phân hệ đó.
5. **Phụ thuộc chỉ đi một chiều.** Phân hệ chỉ phụ thuộc phân hệ ở tầng thấp hơn (mục 4). Chiều ngược lại dùng sự kiện, không gọi trực tiếp.
6. **Mọi file phân hệ** (`../03-modules/Mxx-<slug>/module_overview.md`) ghi đầu file: mã, tên, phụ thuộc, phiên bản.
7. **Thuật ngữ thống nhất** với [../01-business-discovery/business_overview.md](../01-business-discovery/business_overview.md) và bảng mục 3; không dùng đồng nghĩa khác trong tài liệu.
8. **Ghi ngày cập nhật cuối** ở đầu mỗi tài liệu. Chưa quyết định thì ghi rõ «chưa chốt», không viết như đã chốt.
9. **Sơ đồ chỉ ghi tên phân hệ, không ghi mã** (cho dễ đọc). Mã `Mxx` dùng ở bảng, tiêu đề và văn bản. Tên trong sơ đồ phải khớp bảng mục 3 (được phép viết gọn nếu không gây nhầm).
10. **Checklist trước khi gộp thay đổi tài liệu:**
    - [ ] Mã và tên phân hệ khớp bảng mục 3
    - [ ] Không có thông tin trùng lặp với tài liệu khác (đã thay bằng liên kết)
    - [ ] Sơ đồ khớp bảng phụ thuộc (mục 4 và 4.1)
    - [ ] Sơ đồ không ghi mã `Mxx`
    - [ ] Liên kết tương đối còn hoạt động
    - [ ] Thuật ngữ khớp ../01-business-discovery/business_overview.md

</div>

<div class="section-header"><h2 id="s2-target-architecture">Mục 2 — Kiến trúc mục tiêu</h2></div>

<div class="callout callout-warning">
<div class="callout-title">Thiết kế mục tiêu — chưa triển khai</div>
Tầng API, bus sự kiện, CSDL quan hệ, lưu tệp và kho audit trong Hình 2.1 là ý định thiết kế. Repository chưa có (xem <a href="#executive-summary">tóm tắt điều hành</a> và <a href="#s66-data-model">mục 6.6</a> cho mô hình dữ liệu prototype). Web văn phòng và mobile web có tuyến đường (route); chưa tích hợp máy chấm công.
</div>

<p class="diagram-caption"><strong>Hình 2.1</strong> — Kiến trúc mục tiêu: client, tầng API, phân hệ theo khối, bus sự kiện, kho dữ liệu</p>

<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart TB
    subgraph CLIENT["Người dùng và thiết bị"]
        direction LR
        WEB["Web văn phòng<br/>React"]
        MOB["Mobile web<br/>chấm công · xin phép<br/>xem lương"]
        DEV["Máy chấm công"]
    end

    GW["Tầng API<br/>REST · xác thực<br/>kiểm tra quyền"]

    subgraph APP["Ứng dụng — các phân hệ"]
        direction LR
        subgraph BASE["Nền tảng"]
            direction TB
            p1["Người dùng<br/>và Phân quyền"]
            p2["Cơ cấu<br/>tổ chức"]
            p3["Phê duyệt<br/>và Thông báo"]
        end
        subgraph PPL["Con người"]
            direction TB
            p4["Hồ sơ<br/>nhân sự"]
            p5["Chấm công"]
            p6["Tính lương"]
        end
        subgraph OPS["Sản xuất – KD"]
            direction TB
            p7["Đơn hàng"]
            p8["Sản xuất"]
            p9["Kho<br/>và Vật tư"]
            p10["Chất lượng"]
        end
        subgraph FIN["Tài chính"]
            direction TB
            p11["Kế toán"]
            p12["Giá thành<br/>và Lãi/lỗ"]
        end
        subgraph MGT["Lãnh đạo"]
            direction TB
            p13["Thống kê<br/>và Báo cáo"]
        end
    end

    BUS(["Bus sự kiện<br/>sự kiện giữa phân hệ"])

    subgraph DATA["Dữ liệu"]
        direction LR
        DB[("CSDL quan hệ<br/>bảng tách theo phân hệ")]
        FILE[("Lưu trữ tệp<br/>ảnh · tài liệu")]
        AUD[("Nhật ký audit")]
    end

    WEB --> GW
    MOB --> GW
    DEV --> GW
    GW --> APP
    APP <-->|"phát / nhận sự kiện"| BUS
    APP --> DB
    APP --> FILE
    APP --> AUD

    classDef client fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef api fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef base fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ppl fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ops fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    classDef fin fill:#fce7f3,stroke:#db2777,color:#831843
    classDef mgt fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef store fill:#f1f5f9,stroke:#475569,color:#0f172a
    class WEB,MOB,DEV client
    class GW api
    class p1,p2,p3 base
    class p4,p5,p6 ppl
    class p7,p8,p9,p10 ops
    class p11,p12 fin
    class p13 mgt
    class BUS api
    class DB,FILE,AUD store
    style CLIENT fill:#fffbeb,stroke:#d97706
    style APP fill:#faf5ff,stroke:#7c3aed,stroke-width:2px
    style BASE fill:#eff6ff,stroke:#2563eb
    style PPL fill:#f0fdf4,stroke:#16a34a
    style OPS fill:#fff7ed,stroke:#ea580c
    style FIN fill:#fdf2f8,stroke:#db2777
    style MGT fill:#fef2f2,stroke:#dc2626
    style DATA fill:#f8fafc,stroke:#475569
```

</div>

<div class="change-box">
<h3>Chú giải sơ đồ</h3>
<table class="legend-table">
<tr><td>Thiết bị người dùng</td><td>Web văn phòng và mobile web cho công nhân; máy chấm công đẩy dữ liệu qua API.</td></tr>
<tr><td>Tầng API</td><td>Điểm vào duy nhất; kiểm tra đăng nhập và quyền trước khi vào phân hệ.</td></tr>
<tr><td>Ứng dụng</td><td>Phân hệ theo khối nghiệp vụ (màu theo khối); mỗi phân hệ sở hữu dữ liệu riêng. Phụ thuộc: <a href="#s4-dependencies">mục 4</a>.</td></tr>
<tr><td>Bus sự kiện</td><td>Kênh để phân hệ phát sự kiện (ví dụ «đơn nghỉ được duyệt») mà không gọi trực tiếp phân hệ khác.</td></tr>
<tr><td>Data</td><td>Một CSDL quan hệ, bảng tách theo phân hệ; audit ghi thao tác quan trọng.</td></tr>
</table>
<ul class="color-key">
<li><span class="color-swatch color-swatch--catalog"></span> Phân hệ nền tảng (xanh dương)</li>
<li><span class="color-swatch color-swatch--fulfillment"></span> Phân hệ con người (xanh lá)</li>
<li><span class="color-swatch color-swatch--customer"></span> Thiết bị người dùng (vàng cam)</li>
</ul>
</div>

<div class="section-header"><h2 id="s3-module-catalog">Mục 3 — Danh mục phân hệ</h2></div>

<p class="section-desc">13 phân hệ, khớp <a href="../01-business-discovery/business_overview.md">../01-business-discovery/business_overview.md</a> mục 3: cột <code>#</code> là số mã (<code>#3</code> = <code>M03</code>), cùng tên và thứ tự. Mã chỉ ở bảng, tiêu đề, văn bản; sơ đồ chỉ ghi tên (quy tắc 10). Tên tiếng Việt trong ../01-business-discovery/business_overview.md là chuẩn.</p>

<table class="impact-table">
<colgroup>
<col style="width:6%"><col style="width:18%"><col style="width:14%"><col style="width:12%"><col style="width:28%"><col style="width:12%">
</colgroup>
<thead>
<tr><th>Mã</th><th>Phân hệ</th><th>Slug (file chi tiết)</th><th>Khối</th><th>Mục đích kỹ thuật (mục tiêu)</th><th>Ghi chú prototype</th></tr>
</thead>
<tbody>
<tr><td class="col-num">M01</td><td>Người dùng &amp; Phân quyền</td><td><code>auth-rbac</code></td><td>Nền tảng</td><td>Đăng nhập, phiên, vai trò, quyền theo chức năng và phạm vi dữ liệu, nhật ký audit</td><td class="col-verdict"><span class="tag-review">Một phần</span></td></tr>
<tr><td class="col-num">M02</td><td>Cơ cấu tổ chức</td><td><code>organization</code></td><td>Nền tảng</td><td>Cây đơn vị (công ty, nhà máy, phòng ban, tổ/chuyền), chức danh, lịch sử theo ngày hiệu lực</td><td class="col-verdict"><span class="tag-review">Một phần</span></td></tr>
<tr><td class="col-num">M03</td><td>Quy trình phê duyệt &amp; Thông báo</td><td><code>workflow-notify</code></td><td>Nền tảng</td><td>Máy trạng thái, luồng duyệt cấu hình được, ủy quyền, thông báo, nhắc việc</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M04</td><td>Hồ sơ nhân sự</td><td><code>employee</code></td><td>Con người</td><td>Hồ sơ, hợp đồng, điều chuyển, tay nghề, tuyển dụng và nghỉ việc</td><td class="col-verdict"><span class="tag-review">Một phần</span></td></tr>
<tr><td class="col-num">M05</td><td>Chấm công</td><td><code>attendance</code></td><td>Con người</td><td>Ca, nhật ký vào/ra, tăng ca, nghỉ phép, chốt kỳ</td><td class="col-verdict"><span class="tag-review">Một phần</span></td></tr>
<tr><td class="col-num">M06</td><td>Tính lương</td><td><code>payroll</code></td><td>Con người</td><td>Bảng lương theo kỳ, lương thời gian và sản phẩm, BHXH, thuế, phiếu lương</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M07</td><td>Quản lý đơn hàng</td><td><code>orders</code></td><td>Sản xuất – KD</td><td>Khách hàng, đơn hàng, mã hàng, định mức (BOM, thời gian may), trạng thái đơn</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M08</td><td>Quản lý sản xuất</td><td><code>production</code></td><td>Sản xuất – KD</td><td>Kế hoạch chuyền, ghi sản lượng theo công đoạn, năng suất</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M09</td><td>Kho &amp; Vật tư</td><td><code>inventory</code></td><td>Sản xuất – KD</td><td>Nhập, xuất, tồn, định mức so thực dùng, hao hụt</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M10</td><td>Chất lượng</td><td><code>quality</code></td><td>Sản xuất – KD</td><td>Ghi lỗi theo công đoạn, tỷ lệ lỗi, làm lại</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M11</td><td>Kế toán</td><td><code>accounting</code></td><td>Tài chính</td><td>Thu chi, công nợ, hóa đơn, tích hợp hoặc thay phần mềm kế toán</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M12</td><td>Giá thành &amp; Lãi/lỗ</td><td><code>costing</code></td><td>Tài chính</td><td>Quy vật tư và nhân công vào đơn, tính lãi/lỗ</td><td class="col-verdict"><span class="tag-skip">Không có</span></td></tr>
<tr><td class="col-num">M13</td><td>Thống kê &amp; Báo cáo</td><td><code>reporting</code></td><td>Lãnh đạo</td><td>Bảng điều khiển, KPI, cảnh báo ngưỡng, kế hoạch so thực tế</td><td class="col-verdict"><span class="tag-review">Một phần</span></td></tr>
</tbody>
</table>

<p class="section-desc">Cột «Ghi chú prototype»: <span class="tag-review">Một phần</span> = đã có màn hình/dữ liệu trong mã; <span class="tag-skip">Không có</span> = chưa thấy trong <code>src/</code>.</p>

<div class="section-header"><h2 id="s4-dependencies">Mục 4 — Phụ thuộc giữa các phân hệ</h2></div>

<p class="section-desc">Mũi tên <code>A --&gt; B</code> nghĩa là <strong>B phụ thuộc A</strong> (B dùng dữ liệu hoặc dịch vụ của A). Nhãn cạnh là dữ liệu truyền. Đây là thiết kế mục tiêu; prototype là một mock API, chưa có ranh giới phân hệ.</p>

<p class="diagram-caption"><strong>Hình 4.1</strong> — Phụ thuộc giữa các phân hệ (21 cạnh)</p>

<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart TB
    subgraph BASE["Nền tảng"]
        direction LR
        auth["Người dùng<br/>và Phân quyền"]
        org["Cơ cấu<br/>tổ chức"]
        wf["Phê duyệt<br/>và Thông báo"]
    end
    subgraph PPL["Con người"]
        hr["Hồ sơ<br/>nhân sự"]
        att["Chấm công"]
        pay["Tính lương"]
    end
    subgraph OPS["Sản xuất – KD"]
        ord["Đơn hàng"]
        prod["Sản xuất"]
        inv["Kho<br/>và Vật tư"]
        qc["Chất lượng"]
    end
    subgraph FIN["Tài chính"]
        acc["Kế toán"]
        cost["Giá thành<br/>và Lãi/lỗ"]
    end
    subgraph MGT["Lãnh đạo"]
        rpt["Thống kê<br/>và Báo cáo"]
    end

    auth -->|"tài khoản, quyền"| org
    org -->|"cây đơn vị"| wf
    org -->|"đơn vị, chức danh"| hr
    wf -->|"luồng duyệt nghỉ/tăng ca"| att
    hr -->|"nhân viên, hợp đồng"| att
    att -->|"công chuẩn đã chốt"| pay
    hr -->|"công nhân, tay nghề"| prod
    ord -->|"kế hoạch đơn · định mức TG"| prod
    prod -->|"sản lượng"| pay
    ord -->|"định mức vật tư"| inv
    prod -->|"sản phẩm cần kiểm"| qc
    inv -->|"vật tư thực dùng"| cost
    pay -->|"nhân công"| cost
    qc -->|"chi phí làm lại"| cost
    ord -->|"giá bán"| cost
    pay -->|"chi phí lương"| acc
    inv -->|"nhập xuất kho"| acc
    cost -->|"giá thành, lãi/lỗ"| rpt
    acc -->|"thu chi, công nợ"| rpt
    att -->|"công, tăng ca"| rpt
    prod -->|"năng suất, tiến độ"| rpt

    classDef base fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ppl fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ops fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    classDef fin fill:#fce7f3,stroke:#db2777,color:#831843
    classDef mgt fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    class auth,org,wf base
    class hr,att,pay ppl
    class ord,prod,inv,qc ops
    class acc,cost fin
    class rpt mgt
    style BASE fill:#eff6ff,stroke:#2563eb
    style PPL fill:#f0fdf4,stroke:#16a34a
    style OPS fill:#fff7ed,stroke:#ea580c
    style FIN fill:#fdf2f8,stroke:#db2777
    style MGT fill:#fef2f2,stroke:#dc2626
```

</div>

<div class="change-box">
<h3>Thứ tự triển khai gợi ý</h3>
Thứ tự gợi ý: <strong>M01 → M02 → M03/M04 → M05 → M06</strong> (nền + con người), song song <strong>M07 → M08/M09 → M10</strong> (sản xuất), hội tụ <strong>M12 → M13</strong>. Phân hệ cần M01–M03 dùng chung, không tự làm lại đăng nhập, quyền, phê duyệt.
</div>

<div class="section-header"><h2 id="s41-module-structures">Mục 4.1 — Cấu trúc bên trong từng phân hệ</h2></div>

<div class="change-box">
<h3>Cách đọc sơ đồ phân hệ</h3>
<ul>
<li>Khung <strong>xanh đậm</strong> là phân hệ đang mô tả; bên trong là nhóm chức năng con.</li>
<li>Ô <strong>viền đứt xám</strong> là phân hệ liên quan hoặc đối tượng ngoài; ô <strong>vàng</strong> là người, thiết bị, tổ chức bên ngoài hệ thống.</li>
<li>Mũi tên liền <code>--&gt;</code> = phụ thuộc như mục 4 (nhãn = dữ liệu). Mũi tên đứt <code>-.-&gt;</code> = <strong>sự kiện</strong> phát đi (chiều ngược phụ thuộc, không gọi trực tiếp).</li>
<li>Sơ đồ chỉ ghi tên phân hệ; mã nằm ở tiêu đề thẻ.</li>
<li>Đầu mục <strong>4.1.1–4.1.13</strong> khớp <strong>M01–M13</strong> và số <strong>Hình 4.1.1–4.1.13</strong> (một phân hệ = một mục con).</li>
</ul>
</div>

<h3 id="s41-khoi-nen-tang" class="module-block-header">Khối Nền tảng</h3>

<div class="report-item">
<h2 class="report-item-title" id="s41-1"><span class="item-badge">4.1.1</span> M01 — Người dùng &amp; Phân quyền (<code>auth-rbac</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.1</strong> — M01 Người dùng &amp; Phân quyền: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    USER(["Người dùng<br/>công nhân · quản lý · giám đốc"]):::act
    ORG["Cơ cấu tổ chức"]:::ext
    ALL["Mọi phân hệ"]:::ext

    subgraph SELF["Người dùng và Phân quyền"]
        subgraph AUTH["Xác thực"]
            a1["Tài khoản"] --> a2["Đăng nhập<br/>đổi mật khẩu · khóa tài khoản"] --> a3["Phiên và token<br/>hết hạn · thu hồi"]
        end
        subgraph AUTHZ["Phân quyền"]
            b1["Danh mục quyền<br/>theo chức năng"] --> b2["Vai trò"] --> b3["Gán vai trò<br/>cho tài khoản"]
            b4["Phạm vi dữ liệu<br/>công ty · nhà máy<br/>phòng ban · bản thân"] --> b3
        end
        subgraph TRACE["Giám sát"]
            c1["Nhật ký audit<br/>ai làm gì, khi nào"]
            c2["Nhật ký truy cập<br/>dữ liệu nhạy cảm"]
        end
        a3 --> b3
        b3 --> c1
    end

    USER -->|"đăng nhập"| AUTH
    ORG -.->|"sự kiện: đổi đơn vị"| b4
    SELF -->|"xác thực và kiểm tra quyền"| ALL

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2 me
    class AUTH,AUTHZ,TRACE grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Quản lý ai được đăng nhập, làm được gì (quyền chức năng) và thấy dữ liệu nào (phạm vi theo cây tổ chức). Audit ghi mọi thao tác quan trọng; phân hệ khác chỉ gọi để xác thực và kiểm tra quyền.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-2"><span class="item-badge">4.1.2</span> M02 — Cơ cấu tổ chức (<code>organization</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.2</strong> — M02 Cơ cấu tổ chức: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    AUTH["Người dùng<br/>và Phân quyền"]:::ext
    WF["Quy trình phê duyệt<br/>và Thông báo"]:::ext
    HR["Hồ sơ nhân sự"]:::ext

    subgraph SELF["Cơ cấu tổ chức"]
        subgraph TREE["Cây đơn vị"]
            a1["Công ty"] --> a2["Nhà máy<br/>chi nhánh"] --> a3["Phòng ban<br/>xưởng"] --> a4["Tổ<br/>chuyền"]
        end
        subgraph POS["Chức danh"]
            b1["Danh mục chức danh"] --> b2["Cấp bậc"]
            b1 --> b3["Định biên nhân sự<br/>theo chức danh"]
        end
        c1["Trưởng đơn vị"]
        c2["Lịch sử theo ngày hiệu lực<br/>đổi tên · gộp · tách"]
        TREE --> c1
        TREE --> c2
        POS --> c2
    end

    AUTH -->|"tài khoản, quyền"| SELF
    SELF -->|"cây ĐV · trưởng ĐV"| WF
    SELF -->|"đơn vị, chức danh"| HR
    SELF -.->|"sự kiện: đổi đơn vị"| AUTH

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,c1,c2 me
    class TREE,POS grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Nguồn duy nhất của cấu trúc doanh nghiệp; mọi phạm vi dữ liệu và luồng duyệt bám vào cây này. Thay đổi lưu theo ngày hiệu lực để xem lại cơ cấu quá khứ.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-3"><span class="item-badge">4.1.3</span> M03 — Quy trình phê duyệt &amp; Thông báo (<code>workflow-notify</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.3</strong> — M03 Quy trình phê duyệt &amp; Thông báo: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Phê duyệt và Thông báo"]
        subgraph CFG["Cấu hình"]
            a1["Loại yêu cầu<br/>nghỉ · tăng ca · điều chuyển · đề nghị mua"]
            a2["Luồng duyệt<br/>nhiều cấp · theo đơn vị · có điều kiện"]
            a3["Ủy quyền<br/>người duyệt thay"]
        end
        subgraph RUN["Vận hành"]
            b1["Tạo yêu cầu"] --> b2["Máy trạng thái<br/>chờ · duyệt · từ chối · hủy"] --> b3["Xử lý quá hạn<br/>nhắc · chuyển cấp"]
        end
        subgraph NOTI["Thông báo"]
            c1["Mẫu thông báo"] --> c2["Kênh<br/>trong app · email · push"]
            c2 --> c3["Hộp thư và nhắc việc"]
        end
        a1 --> a2
        a2 --> b2
        a3 --> b2
        b2 --> c1
        b3 --> c1
    end

    ORG -->|"cây ĐV · trưởng ĐV"| SELF
    SELF -->|"bộ duyệt: nghỉ, tăng ca"| ATT
    SELF -.->|"sự kiện: duyệt / từ chối"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class CFG,RUN,NOTI grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Bộ máy phê duyệt dùng chung cho nghỉ phép, tăng ca, đề nghị mua, điều chuyển… Phân hệ khác chỉ khai báo loại yêu cầu và luồng duyệt, không tự viết logic duyệt.
</div>

<h3 id="s41-khoi-con-nguoi" class="module-block-header">Khối Con người</h3>

<div class="report-item">
<h2 class="report-item-title" id="s41-4"><span class="item-badge">4.1.4</span> M04 — Hồ sơ nhân sự (<code>employee</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.4</strong> — M04 Hồ sơ nhân sự: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Hồ sơ nhân sự"]
        core["Hồ sơ lõi<br/>cá nhân · liên hệ · CCCD"]
        subgraph WORK["Quá trình công tác"]
            b1["Hợp đồng lao động<br/>loại · thời hạn · mức lương"]
            b2["Điều chuyển<br/>và thăng chức"]
            b3["Khen thưởng<br/>và kỷ luật"]
        end
        subgraph SKILL["Năng lực"]
            c1["Tay nghề<br/>công đoạn thành thạo · bậc thợ"]
            c2["Chứng chỉ và đào tạo"]
        end
        subgraph LIFE["Vòng đời"]
            d1["Tuyển dụng<br/>ứng viên · phỏng vấn"] --> d2["Tiếp nhận"] --> d3["Nghỉ việc<br/>bàn giao · đóng hồ sơ"]
        end
        subgraph EXTRA["Bổ sung"]
            e1["Người phụ thuộc"]
            e2["Tài liệu đính kèm"]
        end
        d2 --> core
        core --> WORK
        core --> SKILL
        core --> EXTRA
        WORK --> d3
    end

    ORG -->|"đơn vị, chức danh"| SELF
    SELF -->|"nhân viên, hợp đồng"| ATT
    SELF -->|"công nhân, tay nghề"| PROD
    SELF -.->|"sự kiện: điều chuyển, nghỉ việc"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class core,b1,b2,b3,c1,c2,d1,d2,d3,e1,e2 me
    class WORK,SKILL,LIFE,EXTRA grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Một nhân viên là một hồ sơ gốc; hợp đồng, đơn vị, mức lương lưu theo hiệu lực ngày. Tay nghề phục vụ xếp công nhân vào chuyền.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-5"><span class="item-badge">4.1.5</span> M05 — Chấm công (<code>attendance</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.5</strong> — M05 Chấm công: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    WF["Quy trình phê duyệt<br/>và Thông báo"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    DEV["Máy chấm công<br/>và mobile"]:::act
    PAY["Tính lương"]:::ext
    RPT["Thống kê<br/>và Báo cáo"]:::ext

    subgraph SELF["Chấm công"]
        subgraph CFG["Cấu hình"]
            a1["Ca làm việc"]
            a2["Lịch làm việc<br/>và ngày nghỉ"]
            a3["Loại phép<br/>và quy tắc được hưởng"]
        end
        subgraph RAW["Thu thập"]
            b1["Nhận dữ liệu thiết bị"] --> b2["Nhật ký vào/ra"]
            b3["Chấm công mobile"] --> b2
            b4["Bổ sung công thiếu<br/>nhập tay"] --> b2
        end
        subgraph REQ["Yêu cầu"]
            c1["Đơn xin nghỉ"]
            c2["Đăng ký tăng ca"]
            c3["Đổi ca"]
        end
        d1["Tổng hợp ngày công<br/>đi trễ · về sớm · vắng · tăng ca"]
        d2["Đối soát<br/>và xử lý ngoại lệ"]
        d3["Chốt kỳ<br/>khóa dữ liệu"]
        CFG --> d1
        b2 --> d1
        REQ --> d1
        d1 --> d2 --> d3
    end

    WF -->|"luồng duyệt nghỉ/tăng ca"| REQ
    HR -->|"nhân viên, hợp đồng"| SELF
    DEV -->|"dữ liệu vào/ra thô"| RAW
    SELF -->|"công chuẩn đã chốt"| PAY
    SELF -->|"ngày công, tăng ca"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2,c3,d1,d2,d3 me
    class CFG,RAW,REQ grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Biến dữ liệu thô từ thiết bị thành công chuẩn từng ngày; chốt kỳ xong thì khóa để tính lương.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-6"><span class="item-badge">4.1.6</span> M06 — Tính lương (<code>payroll</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.6</strong> — M06 Tính lương: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành<br/>và Lãi/lỗ"]:::ext
    BANK["Ngân hàng"]:::act
    WORKER["Người lao động"]:::act

    subgraph SELF["Tính lương"]
        subgraph CFG["Cấu hình"]
            a1["Thang lương"]
            a2["Phụ cấp và khấu trừ"]
            a3["Đơn giá sản phẩm<br/>theo công đoạn"]
            a4["Tham số BHXH và thuế"]
        end
        subgraph CALC["Tính toán"]
            b1["Lương thời gian"]
            b2["Lương sản phẩm"]
            b3["Tăng ca và phụ cấp"]
            b4["BHXH<br/>và thuế TNCN"]
        end
        subgraph OUT["Kết quả"]
            c1["Bảng lương kỳ"] --> c2["Duyệt và chốt kỳ lương"]
            c2 --> c3["Phiếu lương"]
            c2 --> c4["File chuyển khoản"]
        end
        a1 --> b1
        a2 --> b3
        a3 --> b2
        a4 --> b4
        b1 --> b4
        b2 --> b4
        b3 --> b4
        b4 --> c1
    end

    ATT -->|"công chuẩn đã chốt"| b1
    ATT -->|"giờ tăng ca"| b3
    PROD -->|"sản lượng theo công đoạn"| b2
    SELF -->|"chi phí lương"| ACC
    SELF -->|"nhân công"| COST
    c4 --> BANK
    c3 --> WORKER

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,b4,c1,c2,c3,c4 me
    class CFG,CALC,OUT grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Gộp công và sản lượng thành lương theo kỳ; kết quả chuyển sang kế toán và giá thành nhân công; người lao động xem phiếu lương trên mobile.
</div>

<h3 id="s41-khoi-san-xuat-kd" class="module-block-header">Khối Sản xuất – KD</h3>

<div class="report-item">
<h2 class="report-item-title" id="s41-7"><span class="item-badge">4.1.7</span> M07 — Quản lý đơn hàng (<code>orders</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.7</strong> — M07 Quản lý đơn hàng: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    CUS["Khách hàng"]:::act
    PROD["Quản lý sản xuất"]:::ext
    INV["Kho<br/>và Vật tư"]:::ext
    COST["Giá thành<br/>và Lãi/lỗ"]:::ext

    subgraph SELF["Quản lý đơn hàng"]
        a1["Khách hàng<br/>và liên hệ"] --> a2["Đơn hàng<br/>số lượng · giá bán · hạn giao"]
        a2 --> a3["Mã hàng"]
        a3 --> a4["Size · màu<br/>số lượng chi tiết"]
        subgraph NORM["Định mức"]
            n1["BOM vật tư"]
            n2["Thời gian may<br/>theo công đoạn"]
        end
        a3 --> NORM
        subgraph STAT["Theo dõi đơn"]
            s1["Trạng thái<br/>mới · đang SX · hoàn thành · đã giao"]
            s2["Hạn giao và cảnh báo trễ"]
            s3["Thay đổi đơn<br/>lịch sử sửa"]
        end
        a2 --> STAT
    end

    CUS -->|"đặt hàng"| a2
    SELF -->|"kế hoạch đơn, định mức thời gian"| PROD
    SELF -->|"định mức vật tư"| INV
    SELF -->|"giá bán"| COST

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,n1,n2,s1,s2,s3 me
    class NORM,STAT grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Điểm khởi đầu chuỗi sản xuất; định mức là chuẩn đối chiếu thực tế ở kho và giá thành.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-8"><span class="item-badge">4.1.8</span> M08 — Quản lý sản xuất (<code>production</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.8</strong> — M08 Quản lý sản xuất: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 72}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê<br/>và Báo cáo"]:::ext

    subgraph SELF["Quản lý sản xuất"]
        subgraph PLAN["Kế hoạch"]
            a1["Danh mục chuyền<br/>và công đoạn"] --> a2["Kế hoạch chuyền<br/>đơn · chuyền · thời gian"]
            a2 --> a3["Phân công<br/>công nhân"]
        end
        subgraph EXEC["Thực thi"]
            b1["Ghi sản lượng<br/>công đoạn · chuyền · CN · ngày"]
            b2["Bán thành phẩm<br/>theo dõi WIP"]
            b3["Ghi dừng chuyền"]
        end
        subgraph MON["Giám sát"]
            c1["Năng suất<br/>theo chuyền / CN"]
            c2["Tiến độ so kế hoạch"]
            c3["Cảnh báo đơn trễ"]
        end
        a3 --> b1
        b1 --> b2
        b1 --> c1
        b3 --> c1
        b1 --> c2 --> c3
    end

    ORD -->|"kế hoạch đơn · định mức TG"| PLAN
    HR -->|"công nhân, tay nghề"| a3
    SELF -->|"sản lượng"| PAY
    SELF -->|"sản phẩm cần kiểm"| QC
    SELF -->|"năng suất, tiến độ"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class PLAN,EXEC,MON grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Biến đơn hàng thành kế hoạch chuyền và ghi sản lượng thực; sản lượng là đầu vào lương sản phẩm.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-9"><span class="item-badge">4.1.9</span> M09 — Kho &amp; Vật tư (<code>inventory</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.9</strong> — M09 Kho &amp; Vật tư: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành<br/>và Lãi/lỗ"]:::ext
    SUP["Nhà cung cấp"]:::act

    subgraph SELF["Kho và Vật tư"]
        subgraph MASTER["Danh mục"]
            a1["Vật tư<br/>vải · phụ liệu · bao bì"]
            a2["Kho và vị trí"]
            a3["Nhà cung cấp"]
        end
        subgraph FLOW["Nhập xuất"]
            b1["Đơn mua<br/>gửi NCC"] --> b2["Nhập kho<br/>đối chiếu chứng từ"]
            b2 --> b3["Xuất theo đơn"]
            b3 --> b4["Chuyển kho<br/>trả hàng"]
        end
        subgraph CTRL["Kiểm soát"]
            c1["Tồn kho<br/>theo kho · lô"]
            c2["Kiểm kê"]
            c3["Định mức so thực dùng"]
            c4["Hao hụt<br/>và cảnh báo vượt định mức"]
        end
        MASTER --> FLOW
        b2 --> c1
        b3 --> c1
        b3 --> c3 --> c4
        c2 --> c1
    end

    ORD -->|"định mức vật tư"| c3
    SUP -->|"giao hàng"| b2
    SELF -->|"phiếu nhập xuất kho"| ACC
    SELF -->|"vật tư thực dùng"| COST

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2,c3,c4 me
    class MASTER,FLOW,CTRL grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Kiểm soát vật tư vào/ra theo đơn; chênh lệch so định mức là cách phát hiện thất thoát chính.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-10"><span class="item-badge">4.1.10</span> M10 — Chất lượng (<code>quality</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.10</strong> — M10 Chất lượng: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    PROD["Quản lý sản xuất"]:::ext
    COST["Giá thành<br/>và Lãi/lỗ"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Chất lượng"]
        subgraph STD["Tiêu chuẩn"]
            a1["Danh mục lỗi<br/>và mức độ"]
            a2["Tiêu chuẩn kiểm<br/>mức chấp nhận"]
        end
        subgraph CHECK["Kiểm tra"]
            b1["Kiểm tại công đoạn"] --> b2["Ghi lỗi<br/>công đoạn · chuyền · CN"]
            b2 --> b3["Phân loại<br/>sửa được · loại"]
            b4["Kiểm cuối<br/>trước giao hàng"]
        end
        subgraph ANA["Phân tích"]
            c1["Tỷ lệ lỗi"]
            c2["Làm lại<br/>số lượng · chi phí"]
            c3["Nguyên nhân lỗi<br/>lỗi hàng đầu theo chuyền"]
        end
        STD --> CHECK
        b2 --> c1
        b3 --> c2
        b2 --> c3
    end

    PROD -->|"sản phẩm cần kiểm"| b1
    SELF -->|"chi phí làm lại"| COST
    SELF -.->|"sự kiện: tỷ lệ lỗi vượt ngưỡng"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,b1,b2,b3,b4,c1,c2,c3 me
    class STD,CHECK,ANA grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Gắn lỗi với công đoạn, chuyền và công nhân để tìm nguyên nhân và đưa chi phí làm lại vào giá thành.
</div>

<h3 id="s41-khoi-tai-chinh" class="module-block-header">Khối Tài chính</h3>

<div class="report-item">
<h2 class="report-item-title" id="s41-11"><span class="item-badge">4.1.11</span> M11 — Kế toán (<code>accounting</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.11</strong> — M11 Kế toán: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    PAY["Tính lương"]:::ext
    INV["Kho<br/>và Vật tư"]:::ext
    RPT["Thống kê<br/>và Báo cáo"]:::ext
    OLD["Phần mềm kế toán hiện có<br/>câu hỏi mở"]:::act

    subgraph SELF["Kế toán"]
        subgraph MASTER["Danh mục"]
            a1["Hệ thống tài khoản"]
            a2["Đối tượng<br/>khách · NCC"]
            a3["Ngân hàng và quỹ tiền mặt"]
        end
        subgraph TX["Giao dịch"]
            b1["Thu chi<br/>tiền mặt · ngân hàng"]
            b2["Phải thu"]
            b3["Phải trả"]
            b4["Hóa đơn mua / bán"]
            b5["Hạch toán tự động<br/>từ lương và kho"]
        end
        subgraph BOOK["Sổ sách"]
            c1["Bút toán và sổ cái"] --> c2["Khóa kỳ kế toán"]
            c1 --> c3["Báo cáo tài chính và thuế"]
        end
        MASTER --> TX
        TX --> c1
    end

    PAY -->|"chi phí lương"| b5
    INV -->|"phiếu nhập xuất kho"| b5
    SELF -->|"thu chi, công nợ"| RPT
    SELF -.->|"tích hợp hoặc thay thế"| OLD

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,b5,c1,c2,c3 me
    class MASTER,TX,BOOK grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Hạch toán tiền, công nợ và hóa đơn; nhận số liệu lương và kho. Tích hợp phần mềm kế toán sẵn có là câu hỏi mở (xem [../01-business-discovery/business_overview.md](../01-business-discovery/business_overview.md)).
</div>

<div class="report-item">
<h2 class="report-item-title" id="s41-12"><span class="item-badge">4.1.12</span> M12 — Giá thành &amp; Lãi/lỗ (<code>costing</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.12</strong> — M12 Giá thành &amp; Lãi/lỗ: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    INV["Kho<br/>và Vật tư"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê<br/>và Báo cáo"]:::ext

    subgraph SELF["Giá thành và Lãi/lỗ"]
        subgraph COLLECT["Thu thập chi phí"]
            a1["Vật tư trực tiếp"]
            a2["Nhân công trực tiếp"]
            a3["Làm lại và hao hụt"]
            a4["Chi phí chung<br/>điện · khấu hao · quản lý<br/>nhập theo kỳ"]
        end
        subgraph CALC["Tính toán"]
            b1["Gộp chi phí theo đơn"] --> b2["Phân bổ chi phí chung"]
            b2 --> b3["Giá thành thực tế<br/>theo sản phẩm"]
        end
        subgraph RES["Kết quả"]
            c1["Dự toán so thực tế"]
            c2["Lãi/lỗ theo đơn"]
            c3["Lãi/lỗ theo khách<br/>và mã hàng"]
        end
        COLLECT --> b1
        b3 --> c1
        b3 --> c2 --> c3
    end

    ORD -->|"giá bán, định mức"| c1
    INV -->|"vật tư thực dùng"| a1
    PAY -->|"nhân công"| a2
    QC -->|"chi phí làm lại"| a3
    SELF -->|"giá thành, lãi/lỗ"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,c1,c2,c3 me
    class COLLECT,CALC,RES grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Trả lời «đơn này lời hay lỗ» bằng cách gộp vật tư, nhân công, làm lại và chi phí chung vào từng đơn.
</div>

<h3 id="s41-khoi-lanh-dao" class="module-block-header">Khối Lãnh đạo</h3>

<div class="report-item">
<h2 class="report-item-title" id="s41-13"><span class="item-badge">4.1.13</span> M13 — Thống kê &amp; Báo cáo (<code>reporting</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.13</strong> — M13 Thống kê &amp; Báo cáo: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'useMaxWidth': false, 'wrappingWidth': 600, 'padding': 18, 'nodeSpacing': 50, 'rankSpacing': 55}}}%%
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành<br/>và Lãi/lỗ"]:::ext
    LD["Lãnh đạo<br/>trưởng phòng ban"]:::act

    subgraph SELF["Thống kê và Báo cáo"]
        subgraph DATA["Dữ liệu"]
            a1["Thu thập số liệu<br/>sự kiện · view"] --> a2["Kho báo cáo<br/>bảng tổng hợp"]
            a3["Lọc theo<br/>phạm vi dữ liệu"]
        end
        subgraph MON["Giám sát"]
            c1["Bộ KPI"]
            c2["Cảnh báo ngưỡng"]
            c3["Kế hoạch so thực tế"]
        end
        subgraph VIEW["Trình bày"]
            b1["Bảng điều khiển điều hành"]
            b2["Bảng điều khiển theo phòng"]
            b3["Báo cáo chi tiết<br/>xuất Excel · PDF"]
        end
        a2 --> MON
        a2 --> a3
        a3 --> VIEW
        MON --> VIEW
    end

    ATT -->|"ngày công, tăng ca"| a1
    PROD -->|"năng suất, tiến độ"| a1
    ACC -->|"thu chi, công nợ"| a1
    COST -->|"giá thành, lãi/lỗ"| a1
    VIEW --> LD

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class DATA,MON,VIEW grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```

</div>

Chỉ đọc dữ liệu phân hệ khác (qua sự kiện hoặc view), không ghi ngược; tôn trọng phạm vi dữ liệu theo vai trò người xem.
</div>

<div class="section-header"><h2 id="s6-technology">Mục 6 — Công nghệ và prototype hiện trạng</h2></div>

<p class="section-desc">Đã xác minh với repository ngày 2026-12-18 (<code>src/router.tsx</code>, <code>src/lib/mock/http.ts</code>, <code>src/lib/auth/navigation.ts</code>). Backend và CSDL production <strong>chưa chốt</strong>. Trọng tâm: <a href="#s66-data-model">mục 6.6 — mô hình dữ liệu prototype</a> và <a href="../03-modules/APP_UI_MAP.md">APP_UI_MAP.md</a>.</p>

<div class="report-item">
<h2 class="report-item-title" id="s65-auth"><span class="item-badge">6.5</span> Xác thực, vai trò và phạm vi dữ liệu</h2>

<h3>Luồng đăng nhập</h3>

`authenticate()` (`src/lib/auth/login.ts`) tra tên đăng nhập (không phân biệt hoa thường) trong store người dùng đã lưu, từ chối `accountStatus: "locked"`, so sánh mật khẩu dạng văn bản thuần, trả `AuthUser` lưu vào `useAuthStore` (khóa `balitex-hr-auth`). Form đăng nhập điền sẵn user và mật khẩu demo từ `demo-credentials.ts`. Không có token, hết hạn hay gọi server.

<h3>Vai trò và quyền</h3>

Vai trò: `director`, `hr`, `manager`, `employee`. Nguồn: `src/lib/auth/permissions.ts`.

| Quyền | director | hr | manager | employee |
|---|:-:|:-:|:-:|:-:|
| `dashboard.view` | ✓ | ✓ | ✓ | — |
| `employees.view` | ✓ | ✓ | ✓ | — |
| `employees.manage` | — | ✓ | — | — |
| `attendance.manage` | ✓ | ✓ | ✓ | — |
| `attendance.self` | ✓ | ✓ | ✓ | ✓ |
| `leave.manage` | ✓ | ✓ | ✓ | — |
| `leave.request` | ✓ | ✓ | ✓ | ✓ |
| `career.view` | ✓ | ✓ | ✓ | — |
| `career.manage` | — | ✓ | — | — |
| `performance.view` | ✓ | ✓ | ✓ | — |
| `performance.manage` | ✓ | — | — | — |
| `org.manage` | ✓ | ✓ | — | — |
| `users.view` | ✓ | ✓ | — | — |
| `users.manage` | ✓ | ✓ | — | — |

Quyền được kiểm tra tại: `filterNav` (menu), `/users` (xem/sửa), `/performance` (thao tác quản lý). `employees.manage`, `career.manage`, `org.manage`, `attendance.manage`, `leave.manage` hiện chỉ qua hiển thị menu.

<h3>Phạm vi dữ liệu</h3>

`matchesScope()` (`src/lib/auth/scope.ts`):

| Vai trò | Dòng được xem |
|---|---|
| `director`, `hr`, không có user | Mọi dòng |
| `manager` có đơn vị | Dòng có `orgUnitId` thuộc đơn vị quản lý hoặc con cháu trên cây (cần danh sách đơn vị; `/attendance` gọi không kèm danh sách nên chỉ khớp đúng một đơn vị) |
| `employee` liên kết nhân viên | Dòng có `id` hoặc `employeeId` trùng nhân viên |
| còn lại | Mọi dòng |

Phạm vi áp dụng bằng lọc trên trình duyệt (`useScopedRowFilter` ở `/hr`, `matchesScope` ở công, phép, lộ trình, đánh giá). Tài khoản seed: một mỗi vai trò và một khóa (tổng 5).
</div>

<div class="report-item">
<h2 class="report-item-title" id="s66-data-model"><span class="item-badge">6.6</span> Mô hình dữ liệu prototype</h2>

<p class="diagram-caption"><strong>Hình 6.2</strong> — Thực thể mock và tham chiếu khóa chuỗi (rút gọn; danh sách collection và field đầy đủ: <a href="../03-modules/PROTOTYPE_SCHEMA.md"><code>PROTOTYPE_SCHEMA.md</code></a>, <code>src/lib/hr/types.ts</code>)</p>

<div class="diagram-panel diagram-panel--catalog">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontSize': '12px'}}}%%
erDiagram
    JobGrade {
        string id PK
        string code
        int rankOrder
    }
    JobTitle {
        string id PK
        string jobGradeId FK
    }
    ContractType {
        string id PK
        string type "probation | official"
    }
    EducationLevel {
        string id PK
        int rankOrder
    }
    OrgUnit {
        string id PK
        string parentId FK
        string type "group | company | division | factory | department | team"
        string segment "office | production_direct | production_support"
    }
    Position {
        string id PK
        string orgUnitId FK
        string jobGradeId FK
        string grade
    }
    Shift {
        string id PK
        string startTime
        string endTime
    }
    EmployeeDocument {
        string id PK
        string employeeId FK
        string documentType
    }
    Employee {
        string id PK
        string orgUnitId FK
        string positionId FK
        string jobTitleId FK
        string jobGradeId FK
        string status "active | probation | resigned"
    }
    SystemUser {
        string id PK
        string employeeId FK "optional"
        string orgUnitId FK "optional"
        string role "director | hr | manager | employee"
        string accountStatus "active | locked"
    }
    Punch {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string direction "in | out"
        string source "device | import | mobile | manual"
    }
    Workday {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string shiftId FK
        string status "present | absent | leave | holiday | off"
    }
    LeaveRequest {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string type "annual | unpaid | sick"
        string status "draft | submitted | approved | rejected | cancelled"
    }
    LeaveBalance {
        string id PK
        string employeeId FK
        int year
    }
    Assignment {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string positionId FK
        string reason "hire | transfer | promotion"
    }
    Review {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string recommendation "bonus | promote | maintain"
    }
    AuditLog {
        string id PK
        string at
        string entity
    }
    JobGrade ||--o{ JobTitle : "jobGradeId"
    JobGrade ||--o{ Position : "jobGradeId"
    JobGrade ||--o{ Employee : "jobGradeId"
    JobTitle ||--o{ Employee : "jobTitleId"
    OrgUnit ||--o{ OrgUnit : "parentId"
    OrgUnit ||--o{ Position : "orgUnitId"
    OrgUnit ||--o{ Employee : "orgUnitId"
    Position ||--o{ Employee : "positionId"
    Employee ||--o{ EmployeeDocument : "employeeId"
    Employee ||--o| SystemUser : "employeeId"
    Employee ||--o{ Punch : "employeeId"
    Employee ||--o{ Workday : "employeeId"
    Shift ||--o{ Workday : "shiftId"
    Employee ||--o{ LeaveRequest : "employeeId"
    Employee ||--o{ LeaveBalance : "employeeId"
    Employee ||--o{ Assignment : "employeeId"
    Position ||--o{ Assignment : "positionId"
    Employee ||--o{ Review : "employeeId"
```

</div>

<h3>Khóa nối</h3>

| Từ | Đến | Bậc | Khóa trên bản ghi con |
|---|---|---|---|
| OrgUnit | OrgUnit | 1:N | `orgUnit.parentId` → `orgUnit.id` |
| OrgUnit | Position | 1:N | `position.orgUnitId` → `orgUnit.id` |
| OrgUnit | Employee | 1:N | `employee.orgUnitId` → `orgUnit.id` |
| Position | Employee | 1:N | `employee.positionId` → `position.id` |
| Employee | SystemUser | 1:0..1 | `systemUser.employeeId` → `employee.id` |
| Employee | Punch | 1:N | `punch.employeeId` → `employee.id` |
| Employee | Workday | 1:N | `workday.employeeId` → `employee.id` |
| Shift | Workday | 1:N | `workday.shiftId` → `shift.id` |
| Employee | LeaveRequest | 1:N | `leaveRequest.employeeId` → `employee.id` |
| Employee | LeaveBalance | 1:N | `leaveBalance.employeeId` → `employee.id` |
| Employee | Assignment | 1:N | `assignment.employeeId` → `employee.id` |
| Position | Assignment | 1:N | `assignment.positionId` → `position.id` |
| Employee | Review | 1:N | `review.employeeId` → `employee.id` |

<div class="callout callout-warning">
<div class="callout-title">Ghi chú mô hình (đã xác minh)</div>
<ul>
<li>Tham chiếu là id chuỗi thuần, <strong>không ép khóa ngoại</strong>. Bản ghi con còn lưu tên phi chuẩn hóa (<code>department</code>, <code>employeeName</code>, <code>position</code>), nối lại qua <code>linkOrg</code> / <code>linkEmployee</code> trong <code>crud.ts</code>; đổi tên đơn vị cập nhật nhân viên và chức danh (<code>syncUnitDenormalizedName</code>) nhưng không collection khác.</li>
<li>Quy tắc toàn vẹn duy nhất trên đơn vị: đúng một công ty gốc, đơn vị không phải công ty phải có cha, không chu trình, tổ/chuyền không có con, đơn vị còn con/nhân viên/chức danh không xóa được (<code>src/lib/org/tree.ts</code>, <code>crud.ts</code>).</li>
<li><code>AuditLog</code> còn trường <code>user</code> và <code>action</code> (lược trên sơ đồ). Bản ghi mock luôn dùng user mẫu cố định.</li>
<li><code>Assignment</code> và <code>Review</code> (lộ trình, đánh giá) chưa có phân hệ tương ứng ở mục 3.</li>
</ul>
</div>
</div>

## Tự rà soát đối kháng
<!-- Hoàn thiện sau thử thách adversarial-critic. -->

| Mã câu hỏi | Loại phản hồi | Phản hồi | Thay đổi tài liệu |
|-------------|---------------|----------|------------|
| | Chỉnh / Trả lời / CHẤP NHẬN_RỦI RO | | |
