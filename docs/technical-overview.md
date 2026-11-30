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
  <strong>Cập nhật:</strong> 2026-11-30 &nbsp;|&nbsp;
  <strong>Ngôn ngữ:</strong> Tiếng Việt &nbsp;|&nbsp;
  <strong>Tài liệu liên quan:</strong> <a href="./business-overview.md">business-overview.md</a> (phạm vi nghiệp vụ)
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
    - [M01](#m01) · [M02](#m02) · [M03](#m03) · [M04](#m04) · [M05](#m05) · [M06](#m06) · [M07](#m07) · [M08](#m08) · [M09](#m09) · [M10](#m10) · [M11](#m11) · [M12](#m12) · [M13](#m13)
- [5. Nguyên tắc kiến trúc (mục tiêu)](#s5-principles)
- [6. Công nghệ và prototype hiện trạng](#s6-technology)
  - [6.1 Stack công nghệ](#s61-stack)
  - [6.5 Xác thực, vai trò và phạm vi dữ liệu](#s65-auth)
  - [6.6 Mô hình dữ liệu prototype](#s66-data-model)
  - [6.7 Trạng thái client và i18n](#s67-state)
- [7. Khung chuẩn tài liệu phân hệ](#s7-module-template)
- [8. Bảng thuật ngữ](#s8-glossary)
- [9. Câu hỏi mở](#s9-open-questions)
- [10. Độ phủ prototype so với mục tiêu](#s10-coverage)
- [11. Nhật ký xác minh](#s11-verification)
- [Tự rà soát đối kháng](#adversarial-self-revision)


## Tóm tắt điều hành

<div class="stats-wrap">
<table class="stats-table">
<thead><tr><th colspan="2">Thiết kế mục tiêu (mục 2–5)</th></tr></thead>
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
<tr><th>Phân hệ có prototype một phần</th><td>5/13</td></tr>
<tr><th>Phân hệ chưa có mã</th><td>8/13</td></tr>
<tr><th>Tài nguyên Mock API (GET)</th><td>13 + <code>health</code></td></tr>
<tr><th>Bộ sưu tập CRUD Mock API</th><td>11</td></tr>
<tr><th>Route (đăng nhập + văn phòng + mobile)</th><td>1 + 9 + 2</td></tr>
<tr><th>Vai trò / quyền</th><td>4 / 14</td></tr>
</tbody>
</table>
</div>

<div class="conclusion-panel">
<div class="conclusion-header">Tình trạng kỹ thuật tóm lược</div>
<div class="conclusion-body">
<p class="conclusion-lead">Tài liệu mô tả <strong>kiến trúc mục tiêu 13 phân hệ</strong> cho doanh nghiệp may mặc, nhưng repository hiện là <strong>prototype frontend</strong> (React 19 + Vite 7) với <strong>mock API in-memory</strong>; chỉ phủ một phần khối con người, chưa có backend, CSDL, xác thực phía server hay bus sự kiện. Xem <a href="#s10-coverage">mục 10</a> cho từng phân hệ và <a href="#s11-verification">mục 11</a> cho mục chưa xác minh.</p>
</div>
</div>

<div class="change-box">
<h3>Cách đọc tài liệu</h3>
Mục 1–5 và 7–9 mô tả <strong>thiết kế mục tiêu</strong> (cần xây). Mục 6 (6.1, 6.5–6.7) và 10 mô tả <strong>prototype hiện trạng</strong>, đã xác minh qua <code>package.json</code>, <code>vite.config.ts</code>, <code>vercel.json</code>, <code>src/router.tsx</code>, <code>src/lib/**</code> và mock API trong <code>src/lib/mock/</code>. Tóm tắt prototype: <a href="#executive-summary">phần tóm tắt</a> và <a href="#s66-data-model">mục 6.6</a>.
<div class="unchanged">
Ký hiệu trong bảng: <span class="tag-ok">Đã xác minh</span> = khớp mã nguồn; <span class="tag-review">Thiết kế</span> = thiết kế mục tiêu, chưa triển khai; <span class="tag-skip">Chưa xác minh</span> = không xác nhận được từ repository (tổng hợp ở <a href="#s11-verification">mục 11</a>).
</div>
</div>

<div class="callout callout-warning">
<div class="callout-title">Cảnh báo độ chính xác tài liệu</div>
Bản tiếng Việt trước đây của file này mô tả thiết kế mục tiêu như kiến trúc đang chạy. Nhiều ý không đúng với mã hiện tại, ví dụ: «tầng API … xác thực và kiểm tra quyền», «bus sự kiện», «audit ghi mọi thao tác quan trọng», «quyền kiểm tra ở API và lặp ở tầng dữ liệu». Repository chưa có các thành phần đó; chúng được giữ bên dưới là <strong>thiết kế mục tiêu</strong> và gắn nhãn rõ. Tên phân hệ tiếng Việt trong <a href="./business-overview.md">business-overview.md</a> là chuẩn nghiệp vụ.
</div>

<div class="section-header"><h2 id="s1-consistency-rules">Mục 1 — Quy tắc nhất quán giữa các tài liệu (BẮT BUỘC)</h2></div>

<p class="section-desc">Các quy tắc giữ file này, <code>business-overview.md</code> và tài liệu phân hệ tương lai (<code>docs/modules/&lt;slug&gt;.md</code>) nhất quán. Ý định giữ như bản trước; tham chiếu mục đã cập nhật theo bố cục mới.</p>

<div class="callout callout-warning">
<div class="callout-title">Cảnh báo độ chính xác — <code>docs/modules/</code> chưa tồn tại</div>
Tài liệu từng phân hệ chưa được tạo; thư mục <code>docs/</code> hiện chỉ có <code>business-overview.md</code> và file này. Liên kết như <code>./modules/attendance.md</code> chỉ minh họa cho đến khi có file.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s11-ssot"><span class="item-badge">1.1</span> Nguồn sự thật duy nhất</h2>

| Nội dung | Nguồn sự thật | Các tài liệu khác phải |
|---|---|---|
| Tên, mã, mục đích phân hệ (M01–M13) | **Mục 3 file này** | Dùng đúng mã và tên; không tự đặt thêm |
| Mục tiêu, quy trình nghiệp vụ, vai trò người dùng, KPI | [business-overview.md](./business-overview.md) | Liên kết tới; không chép lại |
| Kiến trúc tổng thể, công nghệ, nguyên tắc kỹ thuật | **File này** | Liên kết tới |
| Thiết kế chi tiết một phân hệ | `docs/modules/<slug>.md` | Chỉ mô tả phân hệ đó |

</div>

<div class="report-item">
<h2 class="report-item-title" id="s12-rules"><span class="item-badge">1.2</span> Quy tắc</h2>

1. **Một mã, một tên.** Mỗi phân hệ có mã `Mxx` và slug cố định (bảng mục 3). Mọi tài liệu dùng đúng mã và tên. Đổi tên hoặc mã chỉ ở bảng mục 3, rồi cập nhật mọi tham chiếu trong cùng một thay đổi.
2. **Không chép, chỉ liên kết.** Một thông tin chỉ được định nghĩa ở một chỗ. Chỗ khác dùng liên kết tương đối, ví dụ `[M05 Chấm công](./modules/attendance.md)`.
3. **Thứ tự ưu tiên khi mâu thuẫn:** business-overview.md (nghiệp vụ) > technical-overview.md (kỹ thuật chung) > tài liệu phân hệ. Tài liệu cấp thấp mâu thuẫn với cấp cao thì sửa cấp thấp, trừ khi đã thống nhất đổi cấp cao trước.
4. **Thay đổi phải đồng bộ.** Sửa tên, phạm vi hoặc phụ thuộc của một phân hệ thì kiểm tra và cập nhật: bảng mục 3, sơ đồ mục 2 và 4 (kể cả 4.1) của file này, danh sách phân hệ và sơ đồ trong business-overview.md, và file `docs/modules/` của phân hệ đó.
5. **Phụ thuộc chỉ đi một chiều.** Phân hệ chỉ phụ thuộc phân hệ ở tầng thấp hơn (mục 4). Chiều ngược lại dùng sự kiện (mục 5.3), không gọi trực tiếp.
6. **Mọi file phân hệ dùng cùng khung mục** (mục 7) và ghi đầu file: mã, tên, phụ thuộc, phiên bản.
7. **Thuật ngữ thống nhất.** Dùng đúng thuật ngữ ở mục 8; không dùng đồng nghĩa khác trong tài liệu.
8. **Không đưa công nghệ ngoài danh sách ở mục 6.1** vào tài liệu hoặc mã nguồn khi chưa cập nhật mục 6.1 (ví dụ không thêm Next.js).
9. **Ghi ngày cập nhật cuối** ở đầu mỗi tài liệu. Chưa quyết định thì ghi vào "Câu hỏi mở", không viết như đã chốt.
10. **Sơ đồ chỉ ghi tên phân hệ, không ghi mã** (cho dễ đọc). Mã `Mxx` dùng ở bảng, tiêu đề và văn bản. Tên trong sơ đồ phải khớp bảng mục 3 (được phép viết gọn nếu không gây nhầm).
11. **Checklist trước khi gộp thay đổi tài liệu:**
    - [ ] Mã và tên phân hệ khớp bảng mục 3
    - [ ] Không có thông tin trùng lặp với tài liệu khác (đã thay bằng liên kết)
    - [ ] Sơ đồ khớp bảng phụ thuộc (mục 4 và 4.1)
    - [ ] Sơ đồ không ghi mã `Mxx`
    - [ ] Liên kết tương đối còn hoạt động
    - [ ] Thuật ngữ khớp mục 8

</div>

<div class="section-header"><h2 id="s2-target-architecture">Mục 2 — Kiến trúc mục tiêu</h2></div>

<div class="callout callout-warning">
<div class="callout-title">Thiết kế mục tiêu — chưa triển khai</div>
Tầng API, bus sự kiện, CSDL quan hệ, lưu tệp và kho audit trong Hình 2.1 là ý định thiết kế. Repository chưa có (xem <a href="#executive-summary">tóm tắt điều hành</a> và <a href="#s66-data-model">mục 6.6</a> cho mô hình dữ liệu prototype). Web văn phòng và mobile web có tuyến đường (route); chưa tích hợp máy chấm công.
</div>

<p class="diagram-caption"><strong>Hình 2.1</strong> — Kiến trúc mục tiêu: client, tầng API, phân hệ theo khối, bus sự kiện, kho dữ liệu</p>

<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart TB
    subgraph CLIENT["Người dùng và thiết bị"]
        direction LR
        WEB["Web văn phòng<br/>React"]
        MOB["Mobile web<br/>chấm công · xin phép · xem lương"]
        DEV["Máy chấm công"]
    end

    GW["Tầng API<br/>REST · xác thực · kiểm tra quyền"]

    subgraph APP["Ứng dụng — các phân hệ"]
        direction LR
        subgraph BASE["Nền tảng"]
            direction TB
            p1["Người dùng<br/>& Phân quyền"]
            p2["Cơ cấu<br/>tổ chức"]
            p3["Phê duyệt<br/>& Thông báo"]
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
            p9["Kho<br/>& Vật tư"]
            p10["Chất lượng"]
        end
        subgraph FIN["Tài chính"]
            direction TB
            p11["Kế toán"]
            p12["Giá thành<br/>& Lãi/lỗ"]
        end
        subgraph MGT["Lãnh đạo"]
            direction TB
            p13["Thống kê<br/>& Báo cáo"]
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

<p class="section-desc">13 phân hệ, khớp <a href="./business-overview.md">business-overview.md</a> mục 3: cột <code>#</code> là số mã (<code>#3</code> = <code>M03</code>), cùng tên và thứ tự. Mã chỉ ở bảng, tiêu đề, văn bản; sơ đồ chỉ ghi tên (quy tắc 10). Tên tiếng Việt trong business-overview.md là chuẩn.</p>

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

<p class="section-desc">Cột «Ghi chú prototype»: <span class="tag-review">Một phần</span> = đã có màn hình/dữ liệu trong mã; <span class="tag-skip">Không có</span> = chưa thấy trong <code>src/</code>. Chi tiết từng phân hệ ở <a href="#s10-coverage">mục 10</a>.</p>

<div class="section-header"><h2 id="s4-dependencies">Mục 4 — Phụ thuộc giữa các phân hệ</h2></div>

<p class="section-desc">Mũi tên <code>A --&gt; B</code> nghĩa là <strong>B phụ thuộc A</strong> (B dùng dữ liệu hoặc dịch vụ của A). Nhãn cạnh là dữ liệu truyền. Đây là thiết kế mục tiêu; prototype là một mock API, chưa có ranh giới phân hệ.</p>

<p class="diagram-caption"><strong>Hình 4.1</strong> — Phụ thuộc giữa các phân hệ (21 cạnh)</p>

<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart TB
    subgraph BASE["Nền tảng"]
        direction LR
        auth["Người dùng<br/>& Phân quyền"]
        org["Cơ cấu<br/>tổ chức"]
        wf["Phê duyệt<br/>& Thông báo"]
    end
    subgraph PPL["Con người"]
        hr["Hồ sơ<br/>nhân sự"]
        att["Chấm công"]
        pay["Tính lương"]
    end
    subgraph OPS["Sản xuất – KD"]
        ord["Đơn hàng"]
        prod["Sản xuất"]
        inv["Kho<br/>& Vật tư"]
        qc["Chất lượng"]
    end
    subgraph FIN["Tài chính"]
        acc["Kế toán"]
        cost["Giá thành<br/>& Lãi/lỗ"]
    end
    subgraph MGT["Lãnh đạo"]
        rpt["Thống kê<br/>& Báo cáo"]
    end

    auth -->|"tài khoản, quyền"| org
    org -->|"cây đơn vị"| wf
    org -->|"đơn vị, chức danh"| hr
    wf -->|"luồng duyệt nghỉ, tăng ca"| att
    hr -->|"nhân viên, hợp đồng"| att
    att -->|"công chuẩn đã chốt"| pay
    hr -->|"công nhân, tay nghề"| prod
    ord -->|"kế hoạch đơn, định mức thời gian"| prod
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
</ul>
</div>

<div class="report-item">
<h2 class="report-item-title" id="m01"><span class="item-badge">M01</span> Người dùng &amp; Phân quyền (<code>auth-rbac</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.1</strong> — M01 Người dùng &amp; Phân quyền: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    USER(["Người dùng<br/>công nhân · quản lý · giám đốc"]):::act
    ORG["Cơ cấu tổ chức"]:::ext
    ALL["Mọi phân hệ"]:::ext

    subgraph SELF["Người dùng & Phân quyền"]
        subgraph AUTH["Xác thực"]
            a1["Tài khoản"] --> a2["Đăng nhập<br/>đổi mật khẩu · khóa tài khoản"] --> a3["Phiên & token<br/>hết hạn · thu hồi"]
        end
        subgraph AUTHZ["Phân quyền"]
            b1["Danh mục quyền<br/>theo chức năng"] --> b2["Vai trò"] --> b3["Gán vai trò<br/>cho tài khoản"]
            b4["Phạm vi dữ liệu<br/>công ty · nhà máy · phòng ban · bản thân"] --> b3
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
    SELF -->|"xác thực & kiểm tra quyền"| ALL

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

**Prototype (đã xác minh):** đăng nhập phía client với danh sách người dùng lưu cục bộ, 4 vai trò, 14 quyền, lọc menu điều hướng và lọc dòng theo phạm vi dữ liệu — xem [6.5](#s65-auth). Chưa có phiên/token, chưa kiểm tra phía server, chưa audit theo từng người dùng.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m02"><span class="item-badge">M02</span> Cơ cấu tổ chức (<code>organization</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.2</strong> — M02 Cơ cấu tổ chức: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    AUTH["Người dùng & Phân quyền"]:::ext
    WF["Quy trình phê duyệt & Thông báo"]:::ext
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
    SELF -->|"cây đơn vị, trưởng đơn vị"| WF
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

**Prototype (đã xác minh):** cây đơn vị với kiểu `company | division | department | team`, kiểm tra cây, chức danh và ca trong `/catalog`. Chưa có lịch sử theo ngày hiệu lực, trưởng đơn vị, định biên — xem [6.6](#s66-data-model).
</div>

<div class="report-item">
<h2 class="report-item-title" id="m03"><span class="item-badge">M03</span> Quy trình phê duyệt &amp; Thông báo (<code>workflow-notify</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.3</strong> — M03 Quy trình phê duyệt &amp; Thông báo: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Quy trình phê duyệt & Thông báo"]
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
            c2 --> c3["Hộp thư & nhắc việc"]
        end
        a1 --> a2
        a2 --> b2
        a3 --> b2
        b2 --> c1
        b3 --> c1
    end

    ORG -->|"cây đơn vị, trưởng đơn vị"| SELF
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

**Prototype (đã xác minh):** chưa có bộ máy phê duyệt. Enum trạng thái (`draft | submitted | approved | rejected | cancelled`) trong `src/lib/schemas/common.ts`; đơn nghỉ có `status`. `approvalStepSchema` và component `approval-timeline` có định nghĩa nhưng không trang nào dùng.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m04"><span class="item-badge">M04</span> Hồ sơ nhân sự (<code>employee</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.4</strong> — M04 Hồ sơ nhân sự: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Hồ sơ nhân sự"]
        core["Hồ sơ lõi<br/>cá nhân · liên hệ · CCCD"]
        subgraph WORK["Quá trình công tác"]
            b1["Hợp đồng lao động<br/>loại · thời hạn · mức lương"]
            b2["Điều chuyển<br/>& thăng chức"]
            b3["Khen thưởng<br/>& kỷ luật"]
        end
        subgraph SKILL["Năng lực"]
            c1["Tay nghề<br/>công đoạn thành thạo · bậc thợ"]
            c2["Chứng chỉ & đào tạo"]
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

**Prototype (đã xác minh):** CRUD nhân viên tại `/hr` (mã, tên, giới tính, hôn nhân, ngày vào, quê, địa chỉ, điện thoại, đơn vị, chức danh, trạng thái `active | probation | resigned`); `assignments` (lý do `hire | transfer | promotion`, hiệu lực từ/đến) trên trang lộ trình. Chưa có hợp đồng, tay nghề, tuyển dụng, quy trình nghỉ việc.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m05"><span class="item-badge">M05</span> Chấm công (<code>attendance</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.5</strong> — M05 Chấm công: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    WF["Quy trình phê duyệt & Thông báo"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    DEV["Máy chấm công<br/>& mobile"]:::act
    PAY["Tính lương"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Chấm công"]
        subgraph CFG["Cấu hình"]
            a1["Ca làm việc"]
            a2["Lịch làm việc<br/>& ngày nghỉ"]
            a3["Loại phép<br/>& quy tắc được hưởng"]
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
        d2["Đối soát<br/>& xử lý ngoại lệ"]
        d3["Chốt kỳ<br/>khóa dữ liệu"]
        CFG --> d1
        b2 --> d1
        REQ --> d1
        d1 --> d2 --> d3
    end

    WF -->|"luồng duyệt nghỉ và tăng ca"| REQ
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

**Prototype (đã xác minh):** `shifts`, `punches` (hướng `in | out`; nguồn `device | import | mobile | manual`), `workdays` (trạng thái `present | absent | leave | holiday | off`; phút công, trễ, tăng ca), `leave-requests` (loại `annual | unpaid | sick`), `leave-balances`. Mobile `/mobile/clock` và `/mobile/leave` gọi API. Trang office `/attendance`, `/leave` có route nhưng ẩn menu. Chưa tích hợp thiết bị, đăng ký tăng ca, đổi ca, chốt kỳ.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m06"><span class="item-badge">M06</span> Tính lương (<code>payroll</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.6</strong> — M06 Tính lương: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    BANK["Ngân hàng"]:::act
    WORKER["Người lao động"]:::act

    subgraph SELF["Tính lương"]
        subgraph CFG["Cấu hình"]
            a1["Thang lương"]
            a2["Phụ cấp & khấu trừ"]
            a3["Đơn giá sản phẩm<br/>theo công đoạn"]
            a4["Tham số BHXH & thuế"]
        end
        subgraph CALC["Tính toán"]
            b1["Lương thời gian"]
            b2["Lương sản phẩm"]
            b3["Tăng ca & phụ cấp"]
            b4["BHXH<br/>& thuế TNCN"]
        end
        subgraph OUT["Kết quả"]
            c1["Bảng lương kỳ"] --> c2["Duyệt & chốt kỳ lương"]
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
    ATT -->|"overtime hours"| b3
    PROD -->|"output per operation"| b2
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

**Prototype (đã xác minh):** không có. Menu mobile chỉ có chấm công và xin nghỉ; chưa có màn phiếu lương.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m07"><span class="item-badge">M07</span> Quản lý đơn hàng (<code>orders</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.7</strong> — M07 Quản lý đơn hàng: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    CUS["Khách hàng"]:::act
    PROD["Quản lý sản xuất"]:::ext
    INV["Kho & Vật tư"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext

    subgraph SELF["Quản lý đơn hàng"]
        a1["Khách hàng<br/>& liên hệ"] --> a2["Đơn hàng<br/>số lượng · giá bán · hạn giao"]
        a2 --> a3["Mã hàng"]
        a3 --> a4["Size · màu<br/>số lượng chi tiết"]
        subgraph NORM["Định mức"]
            n1["BOM vật tư"]
            n2["Thời gian may<br/>theo công đoạn"]
        end
        a3 --> NORM
        subgraph STAT["Theo dõi đơn"]
            s1["Trạng thái<br/>mới · đang SX · hoàn thành · đã giao"]
            s2["Hạn giao & cảnh báo trễ"]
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

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m08"><span class="item-badge">M08</span> Quản lý sản xuất (<code>production</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.8</strong> — M08 Quản lý sản xuất: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Quản lý sản xuất"]
        subgraph PLAN["Kế hoạch"]
            a1["Danh mục chuyền & công đoạn"] --> a2["Kế hoạch chuyền<br/>đơn nào · chuyền nào · khi nào"]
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

    ORD -->|"kế hoạch đơn, định mức thời gian"| a2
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

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m09"><span class="item-badge">M09</span> Kho &amp; Vật tư (<code>inventory</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.9</strong> — M09 Kho &amp; Vật tư: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    SUP["Nhà cung cấp"]:::act

    subgraph SELF["Kho & Vật tư"]
        subgraph MASTER["Danh mục"]
            a1["Vật tư<br/>vải · phụ liệu · bao bì"]
            a2["Kho & vị trí"]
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
            c4["Hao hụt<br/>& cảnh báo vượt định mức"]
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

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m10"><span class="item-badge">M10</span> Chất lượng (<code>quality</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.10</strong> — M10 Chất lượng: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    PROD["Quản lý sản xuất"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    BUS(["Bus sự kiện"]):::ext

    subgraph SELF["Chất lượng"]
        subgraph STD["Tiêu chuẩn"]
            a1["Danh mục lỗi<br/>& mức độ"]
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

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m11"><span class="item-badge">M11</span> Kế toán (<code>accounting</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.11</strong> — M11 Kế toán: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    PAY["Tính lương"]:::ext
    INV["Kho & Vật tư"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext
    OLD["Phần mềm kế toán hiện có<br/>câu hỏi mở"]:::act

    subgraph SELF["Kế toán"]
        subgraph MASTER["Danh mục"]
            a1["Hệ thống tài khoản"]
            a2["Đối tượng<br/>khách · NCC"]
            a3["Ngân hàng & quỹ tiền mặt"]
        end
        subgraph TX["Giao dịch"]
            b1["Thu chi<br/>tiền mặt · ngân hàng"]
            b2["Phải thu"]
            b3["Phải trả"]
            b4["Hóa đơn mua / bán"]
            b5["Hạch toán tự động<br/>từ lương và kho"]
        end
        subgraph BOOK["Sổ sách"]
            c1["Bút toán & sổ cái"] --> c2["Khóa kỳ kế toán"]
            c1 --> c3["Báo cáo tài chính & thuế"]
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

Hạch toán tiền, công nợ và hóa đơn; nhận số liệu lương và kho. Tích hợp phần mềm kế toán sẵn có là câu hỏi mở ([mục 9](#s9-open-questions)).

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m12"><span class="item-badge">M12</span> Giá thành &amp; Lãi/lỗ (<code>costing</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.12</strong> — M12 Giá thành &amp; Lãi/lỗ: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ORD["Quản lý đơn hàng"]:::ext
    INV["Kho & Vật tư"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Giá thành & Lãi/lỗ"]
        subgraph COLLECT["Thu thập chi phí"]
            a1["Vật tư trực tiếp"]
            a2["Nhân công trực tiếp"]
            a3["Làm lại & hao hụt"]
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

**Prototype (đã xác minh):** không có.
</div>

<div class="report-item">
<h2 class="report-item-title" id="m13"><span class="item-badge">M13</span> Thống kê &amp; Báo cáo (<code>reporting</code>)</h2>

<p class="diagram-caption"><strong>Hình 4.1.13</strong> — M13 Thống kê &amp; Báo cáo: cấu trúc và láng giềng (thiết kế mục tiêu)</p>

<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#57606a'}}}%%
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Quản lý sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    LD["Lãnh đạo<br/>trưởng phòng ban"]:::act

    subgraph SELF["Thống kê & Báo cáo"]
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

**Prototype (đã xác minh):** `GET /api/v1/dashboard` trả headcount, có mặt hôm nay, đang nghỉ, đơn chờ duyệt, chuỗi chấm công 7 ngày, top 5 đánh giá, 8 audit gần nhất; hiển thị tại `/dashboard`. Trang đánh giá (`/performance`) có route nhưng ẩn. Chưa có bộ KPI, cảnh báo, so kế hoạch, xuất báo cáo.
</div>

<div class="section-header"><h2 id="s5-principles">Mục 5 — Nguyên tắc kiến trúc (mục tiêu)</h2></div>

<div class="callout callout-warning">
<div class="callout-title">Thiết kế mục tiêu — mức đáp ứng</div>
Các nguyên tắc dưới đây là yêu cầu hệ thống production. Prototype chỉ đáp ứng một phần 5.3–5.5 (xem dòng «Hiện trạng»). Một mock API nên 5.1 và 5.3 chưa được kiểm chứng.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s51"><span class="item-badge">5.1</span> Tách phân hệ</h2>

- Mỗi phân hệ sở hữu bảng dữ liệu và logic của mình; phân hệ khác chỉ đọc qua giao diện công bố (service hoặc API), không truy cập thẳng bảng của nhau.
- Phân hệ tầng thấp không biết phân hệ tầng cao.

**Hiện trạng:** một object in-memory (`MockDatabase`) dùng chung cho mọi handler trong `src/lib/mock/`; không có ranh giới phân hệ.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s52"><span class="item-badge">5.2</span> Phân quyền</h2>

- Hai lớp: **quyền chức năng** (được làm gì) và **phạm vi dữ liệu** (công ty, nhà máy, phòng ban, bản thân) dựa vào cây M02.
- Kiểm tra quyền ở tầng API và lặp lại ở tầng dữ liệu; UI chỉ ẩn nút để thân thiện.

**Hiện trạng:** quyền chức năng và phạm vi dữ liệu chỉ được đánh giá **trên trình duyệt** (`src/lib/auth/permissions.ts`, `scope.ts`); mock API không xác thực. Xem [6.5](#s65-auth).
</div>

<div class="report-item">
<h2 class="report-item-title" id="s53"><span class="item-badge">5.3</span> Giao tiếp giữa phân hệ</h2>

- Truy vấn: gọi giao diện công bố của phân hệ tầng thấp.
- Thông báo ngược chiều: phát sự kiện (ví dụ `LeaveApproved`, `ProductionRecorded`, `PayrollClosed`) để phân hệ tầng cao và M13 lắng nghe.

**Hiện trạng:** chưa có bus sự kiện. Tín hiệu liên thành phần duy nhất là map listener phía client (`src/hooks/api-resource-events.ts`) refetch tài nguyên sau mutation.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s54"><span class="item-badge">5.4</span> Dữ liệu</h2>

- Mọi bản ghi quan trọng có người tạo, người sửa, thời gian; thay đổi nhạy cảm ghi audit.
- Dữ liệu có hiệu lực theo thời gian (cơ cấu tổ chức, lương, hợp đồng) lưu kèm ngày hiệu lực, không ghi đè.
- Xóa mềm cho dữ liệu nghiệp vụ; kỳ công và kỳ lương đã chốt thì khóa.

**Hiện trạng:** bản ghi không có trường người tạo/sửa; mock API append audit khi create/update/delete với tên user mẫu cố định; xóa cứng (`splice`); `assignments` có `effectiveFrom`/`effectiveTo`; chưa khóa kỳ.
</div>

<div class="report-item">
<h2 class="report-item-title" id="s55"><span class="item-badge">5.5</span> Phi chức năng</h2>

- Bảo mật: mật khẩu băm, phiên có hạn, nhật ký truy cập dữ liệu nhạy cảm (lương, CCCD).
- Hiệu năng: báo cáo nặng đọc từ bảng tổng hợp, không quét bảng nghiệp vụ.
- Sao lưu và khôi phục định kỳ.
- Giao diện: dùng được trên máy văn phòng và điện thoại công nhân.

**Hiện trạng:** mật khẩu văn bản thuần trong dữ liệu demo (mật khẩu demo dùng chung trong `src/lib/auth/demo-credentials.ts`); không có phiên; không backup. Giao diện thích ứng: `OfficeShell` tự thu thanh bên dưới 1024 px, `MobileShell` cột `max-w-lg`.
</div>

<div class="section-header"><h2 id="s6-technology">Mục 6 — Công nghệ và prototype hiện trạng</h2></div>

<p class="section-desc">Đã xác minh với repository ngày 2026-11-30. Backend và CSDL thật <strong>chưa chốt</strong> (<a href="#s9-open-questions">mục 9</a>).</p>

<div class="report-item">
<h2 class="report-item-title" id="s61-stack"><span class="item-badge">6.1</span> Stack công nghệ</h2>

| Tầng | Công nghệ | Nguồn | Trạng thái |
|---|---|---|---|
| Ngôn ngữ / build | TypeScript ^5, Vite ^7.2.2, `@vitejs/plugin-react` ^5.1.0; `pnpm` 10.23.0 | `package.json`, `vite.config.ts` | <span class="tag-ok">Đã xác minh</span> |
| Khung UI | React 19.3.0 (ghim phiên bản), React Router ^7.9.4 (`BrowserRouter` + `<Routes>`) | `package.json`, `src/App.tsx`, `src/router.tsx` | <span class="tag-ok">Đã xác minh</span> |
| Giao diện (CSS) | Tailwind CSS 4.3.3 (`@tailwindcss/vite`), `tw-animate-css`, `class-variance-authority`, `clsx`, `tailwind-merge` | `package.json`, `vite.config.ts` | <span class="tag-ok">Đã xác minh</span> |
| Thành phần UI | `@base-ui/react` ^1.9.0, `cmdk` (menu lệnh), `lucide-react`, `sonner` (thông báo toast) | `package.json`, `src/components/ui/*` | <span class="tag-ok">Đã xác minh</span> |
| Bảng / biểu đồ | `@tanstack/react-table` ^9.3.1 (`src/components/data-table/*`), `recharts` ^3.11.1 (bảng điều khiển) | `package.json`, `src/pages/dashboard-page.tsx` | <span class="tag-ok">Đã xác minh</span> |
| Trạng thái client | `zustand` ^5.1.0 kèm middleware `persist` | `src/stores/*` | <span class="tag-ok">Đã xác minh</span> |
| Kiểm tra dữ liệu | `zod` ^4.6.7 — chỉ dùng cho `roleSchema`, `documentStatusSchema`, `approvalStepSchema` | `src/lib/schemas/common.ts` | <span class="tag-ok">Đã xác minh</span> |
| Phát triển | `pnpm dev`: mock API (`server/dev-api.ts`, cổng 5001) + Vite (cổng 5000, proxy `/api` tới mock); cổng mock cấu hình qua `MOCK_API_PORT` | `package.json`, `vite.config.ts`, `server/dev-api.ts` | <span class="tag-ok">Đã xác minh</span> |
| Dữ liệu mock | `src/lib/mock/*`; xử lý request trong `src/lib/mock/http.ts` | mã nguồn | <span class="tag-ok">Đã xác minh</span> |
| Cấu hình hosting | `vercel.json`: hàm serverless `api/v1/[...path].ts` (gồm `src/lib/**`) và rewrite SPA cho path không phải `/api/` | `vercel.json`, `api/v1/[...path].ts` | <span class="tag-ok">Đã xác minh cấu hình</span> · <span class="tag-skip">Chưa xác minh triển khai</span> |
| Công cụ chất lượng | ESLint 9 + `typescript-eslint`; `tsc --noEmit` trong `pnpm build`; Playwright (`e2e/smoke.spec.ts`) | `package.json`, `playwright.config.ts` | <span class="tag-ok">Đã xác minh</span> |
| Không dùng | Next.js (`next`, App Router, `NEXT_PUBLIC_*`) | `package.json`, `AGENTS.md` | <span class="tag-ok">Đã xác minh</span> |
| Backend và CSDL thật | **Chưa chốt** — xem [mục 9](#s9-open-questions) | — | <span class="tag-review">Thiết kế</span> |

</div>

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

<p class="diagram-caption"><strong>Hình 6.2</strong> — Thực thể cơ sở dữ liệu mock và tham chiếu khóa chuỗi (rút gọn tên trường và enum trạng thái; nguồn: <code>src/lib/mock/seed.ts</code>, <code>src/lib/org/types.ts</code>)</p>

<div class="diagram-panel diagram-panel--catalog">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontSize': '14px'}}}%%
erDiagram
    OrgUnit {
        string id PK
        string parentId FK
        string type "company division department team"
        string segment "office production_direct production_support"
    }
    Position {
        string id PK
        string orgUnitId FK
        string grade
    }
    Shift {
        string id PK
        string startTime
        string endTime
    }
    Employee {
        string id PK
        string orgUnitId FK
        string positionId FK
        string status "active probation resigned"
    }
    SystemUser {
        string id PK
        string employeeId FK "optional"
        string orgUnitId FK "optional"
        string role "director hr manager employee"
        string accountStatus "active locked"
    }
    Punch {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string direction "in out"
        string source "device import mobile manual"
    }
    Workday {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string shiftId FK
        string status "present absent leave holiday off"
    }
    LeaveRequest {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string type "annual unpaid sick"
        string status "draft submitted approved rejected cancelled"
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
        string reason "hire transfer promotion"
    }
    Review {
        string id PK
        string employeeId FK
        string orgUnitId FK
        string recommendation "bonus promote maintain"
    }
    AuditLog {
        string id PK
        string at
        string entity
    }
    OrgUnit ||--o{ OrgUnit : "parentId"
    OrgUnit ||--o{ Position : "orgUnitId"
    OrgUnit ||--o{ Employee : "orgUnitId"
    Position ||--o{ Employee : "positionId"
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

<div class="report-item">
<h2 class="report-item-title" id="s67-state"><span class="item-badge">6.7</span> Trạng thái client và i18n</h2>

| Hạng mục | Triển khai | Khóa lưu trữ |
|---|---|---|
| Người dùng đã đăng nhập | `useAuthStore` (`auth-store.ts`) có cờ `hasHydrated` | `balitex-hr-auth` |
| Ngôn ngữ giao diện | `useLocaleStore`; locale `vi` (mặc định) và `en` | `balitex-hr-locale` |
| Tùy chọn UI | `useUiStore`: thu gọn thanh bên, giao diện `light` hoặc `dark` | `balitex-hr-ui` |
| Người dùng hệ thống | `useSystemUsersStore`, khởi tạo từ `createSeedData()` | `balitex-system-users-prototype` |
| Dữ liệu server | `useApiResource` (đọc, refetch khi có sự kiện thay đổi) và `useCrudResource` (tạo/sửa/xóa kèm toast); `src/services/api.ts` bọc `fetch` | — (không lớp cache client) |
| Bản dịch | `src/lib/i18n/messages.ts` (từ điển `en` và `vi`), `useI18n()`, `enumLabel(t, group, value)` | — |

</div>

<div class="section-header"><h2 id="s7-module-template">Mục 7 — Khung chuẩn tài liệu phân hệ</h2></div>

Mỗi `docs/modules/<slug>.md` phải bắt đầu bằng:

```text
# Mxx — Module name
Mã: Mxx | Slug: <slug> | Phụ thuộc: Mxx, Mxx | Cập nhật: YYYY-MM-DD
```

và gồm các mục theo thứ tự:

1. Mục tiêu và phạm vi (liên kết business-overview.md; không chép)
2. Người dùng và quyền
3. Mô hình dữ liệu
4. Chức năng và luồng xử lý
5. API / giao diện công bố
6. Sự kiện phát và nhận
7. Quy tắc nghiệp vụ và ràng buộc
8. Màn hình
9. Phi chức năng riêng phân hệ
10. Kiểm thử
11. Câu hỏi mở

<div class="section-header"><h2 id="s8-glossary">Mục 8 — Bảng thuật ngữ</h2></div>

<p class="section-desc">Dùng thuật ngữ ở cột đầu. Cột tiếng Việt là thuật ngữ trong tài liệu VN để hai ngôn ngữ đồng bộ.</p>

| Dùng | Không dùng | Thuật ngữ tiếng Việt |
|---|---|---|
| Module (phân hệ) | subsystem, component (trừ khi chỉ mã nguồn ES module) | Phân hệ |
| Organization structure | company tree, org chart | Cơ cấu tổ chức |
| Unit | node, organizational unit (một nút trên cây M02) | Đơn vị |
| Role | group of permissions, permission group | Vai trò |
| Phạm vi dữ liệu | scope | Phạm vi dữ liệu |
| Norm | BOM (BOM chỉ cho danh sách vật tư) | Định mức |
| Attendance period, payroll period | work month, pay month | Kỳ công, kỳ lương |
| Period close | period lock, book closing | Chốt kỳ |

<div class="section-header"><h2 id="s9-open-questions">Mục 9 — Câu hỏi mở</h2></div>

1. Backend dùng ngôn ngữ và framework nào? CSDL nào?
2. Triển khai tại chỗ hay cloud? (khớp câu hỏi 7 trong business-overview.md). `vercel.json` có cho prototype nhưng chưa chốt hosting production.
3. Kiến trúc triển khai: một khối (modular monolith) hay tách dịch vụ? Gợi ý ban đầu: modular monolith, tách sau nếu cần.
4. Giao thức kết nối máy chấm công cụ thể (phụ thuộc câu hỏi 4 trong business-overview.md).
5. Tích hợp phần mềm kế toán nào (phụ thuộc câu hỏi 5 trong business-overview.md)?
6. *(mới)* Phân hệ nào sở hữu lộ trình nghề (`assignments`) và đánh giá KPI (`reviews`) — có trong prototype nhưng chưa trong mục 3? Ứng viên: lộ trình trong M04, review trong phân hệ mới hoặc hiện có.
7. *(mới)* Có khôi phục các trang office ẩn (`/attendance`, `/leave`, `/career`, `/performance`) lên menu không? `navigation.ts` ghi «tạm ẩn».

<div class="section-header"><h2 id="s10-coverage">Mục 10 — Độ phủ prototype so với mục tiêu</h2></div>

<p class="section-desc">Ánh xạ từng phân hệ mục tiêu với mã trong repository. «Một phần» = có thực thể/màn hình; không đồng nghĩa đủ năng lực mục 3.</p>

<table class="impact-table">
<colgroup>
<col style="width:6%"><col style="width:17%"><col style="width:20%"><col style="width:27%"><col style="width:30%">
</colgroup>
<thead>
<tr><th>Mã</th><th>Phân hệ</th><th>Mã tìm thấy</th><th>Đã có</th><th>Thiếu so với mục tiêu</th></tr>
</thead>
<tbody>
<tr><td class="col-num">M01</td><td>Người dùng &amp; Phân quyền</td><td><code>lib/auth/*</code>, <code>stores/auth-store.ts</code>, <code>stores/system-users-store.ts</code>, <code>pages/users-page.tsx</code></td><td>Đăng nhập client, 4 vai trò, 14 quyền, lọc menu, lọc dòng theo phạm vi, CRUD người dùng</td><td>Phiên/token, băm mật khẩu, kiểm tra server, audit theo user, nhật ký truy cập</td></tr>
<tr><td class="col-num">M02</td><td>Cơ cấu tổ chức</td><td><code>lib/org/*</code>, <code>pages/catalog-page.tsx</code>, <code>components/org/*</code></td><td>Cây đơn vị có kiểm tra, chức danh, danh mục ca</td><td>Lịch sử ngày hiệu lực, trưởng đơn vị, định biên</td></tr>
<tr><td class="col-num">M03</td><td>Quy trình phê duyệt &amp; Thông báo</td><td><code>lib/schemas/common.ts</code>, <code>components/shared/approval-timeline.tsx</code> (chưa dùng)</td><td>Enum trạng thái trên đơn nghỉ</td><td>Bộ máy phê duyệt, luồng duyệt, ủy quyền, thông báo</td></tr>
<tr><td class="col-num">M04</td><td>Hồ sơ nhân sự</td><td><code>pages/hr-page.tsx</code>, <code>pages/career-page.tsx</code></td><td>CRUD nhân viên, lịch sử phân công</td><td>Hợp đồng, tay nghề, tuyển dụng, nghỉ việc, tài liệu</td></tr>
<tr><td class="col-num">M05</td><td>Chấm công</td><td><code>pages/attendance-page.tsx</code>, <code>leave-page.tsx</code>, <code>mobile-*.tsx</code></td><td>Chấm công, ngày công, ca, đơn nghỉ và số dư phép, mobile chấm công và xin nghỉ</td><td>Tích hợp thiết bị, đăng ký tăng ca/đổi ca, đối soát, chốt kỳ</td></tr>
<tr><td class="col-num">M06</td><td>Tính lương</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M07</td><td>Quản lý đơn hàng</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M08</td><td>Quản lý sản xuất</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M09</td><td>Kho &amp; Vật tư</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M10</td><td>Chất lượng</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M11</td><td>Kế toán</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M12</td><td>Giá thành &amp; Lãi/lỗ</td><td>—</td><td>—</td><td>Toàn bộ</td></tr>
<tr><td class="col-num">M13</td><td>Thống kê &amp; Báo cáo</td><td><code>pages/dashboard-page.tsx</code>, <code>buildDashboard</code> in <code>seed.ts</code></td><td>Bảng điều khiển nhân sự, trang xếp hạng đánh giá (ẩn)</td><td>KPI, cảnh báo, kế hoạch so thực tế, xuất báo cáo, dữ liệu liên phân hệ</td></tr>
</tbody>
</table>

<div class="section-header"><h2 id="s11-verification">Mục 11 — Nhật ký xác minh và mục chưa xác minh</h2></div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">V1</span> Phát biểu bản trước, đã đối chiếu</h2>

| Phát biểu trước | Kết quả | Bằng chứng |
|---|---|---|
| Stack: React 19, TypeScript, Vite 7, React Router 7, Tailwind CSS 4 | <span class="tag-ok">Đã xác minh</span> | `package.json` |
| `pnpm dev` chạy mock API cổng 5001 và Vite cổng 5000 với proxy `/api` | <span class="tag-ok">Đã xác minh</span> | `package.json` script `dev`, `vite.config.ts`, `server/dev-api.ts` |
| Dữ liệu mock trong `src/lib/mock/*`, xử lý tại `src/lib/mock/http.ts` | <span class="tag-ok">Đã xác minh</span> | cây file, `http.ts` |
| Không dùng Next.js | <span class="tag-ok">Đã xác minh</span> | không có dependency `next`; `AGENTS.md` |
| Chưa chốt backend và CSDL thật | <span class="tag-ok">Đã xác minh</span> | không có mã backend ngoài `server/dev-api.ts` và `api/` lớp bọc mock |
| Kiến trúc mục tiêu có tầng API với xác thực và kiểm tra quyền | <span class="tag-review">Chỉ thiết kế</span> | `handleMockApi` không có logic xác thực |
| Bus sự kiện và sự kiện `LeaveApproved`, `ProductionRecorded`, `PayrollClosed` | <span class="tag-review">Chỉ thiết kế</span> | không thấy trong `src/` |
| Audit ghi mọi thao tác quan trọng | <span class="tag-review">Chỉ thiết kế</span> | mock chỉ ghi khi tạo/sửa/xóa, user mẫu cố định |
| Quyền kiểm tra ở tầng API và dữ liệu | <span class="tag-review">Chỉ thiết kế</span> | chỉ phía client |
| Mobile web chấm công, xin nghỉ, phiếu lương | <span class="tag-skip">Xác minh một phần</span> | có chấm công và xin nghỉ; chưa có phiếu lương |

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">V2</span> Mục chưa xác minh hoặc ngoài phạm vi</h2>

<div class="callout callout-warning">
<div class="callout-title">Chưa xác minh</div>
<ol>
<li><strong>Triển khai Vercel:</strong> có <code>vercel.json</code> và file hàm; không xác nhận được triển khai đang chạy và hành vi mock giữa các lần gọi chỉ từ repository.</li>
<li><strong>Tài liệu/test phụ lỗi thời:</strong> <code>README.md</code> mô tả đăng nhập «chọn user mẫu» và <code>e2e/smoke.spec.ts</code> click nút user trên <code>/login</code>, nhưng đăng nhập hiện là form user/mật khẩu. Đã đọc chưa chạy; chưa chạy e2e nên chưa biết pass hay không. README còn nhắc đối soát/import CCCD — chưa truy vết trong mã.</li>
<li><strong>Truy cập route khi không có menu:</strong> không thấy chặn tuyến (route guard); chưa thử trình duyệt với <code>employee</code> mở URL office trực tiếp.</li>
<li><strong>Cạnh phụ thuộc mục 4, sơ đồ 4.1, mục 5.1–5.5:</strong> kế thừa bản trước là thiết kế mục tiêu; không đối chiếu được với mã, nghĩa không đổi. Số cạnh 21 trong tóm tắt đếm từ Hình 4.1.</li>
<li><strong>Mã không dùng:</strong> <code>approval-timeline.tsx</code>, <code>approvalStepSchema</code>, <code>document-upload.tsx</code>, <code>org-page.tsx</code> không được trang route tham chiếu (đã grep); ý định chưa rõ.</li>
<li><strong>Tên phân hệ tiếng Anh</strong> trong bản gốc EN là bản dịch; chủ nghiệp vụ chưa xác nhận.</li>
</ol>
</div>

</div>

## Tự rà soát đối kháng
<!-- Hoàn thiện sau thử thách adversarial-critic. -->

| Mã câu hỏi | Loại phản hồi | Phản hồi | Thay đổi tài liệu |
|-------------|---------------|----------|------------|
| | Chỉnh / Trả lời / CHẤP NHẬN_RỦI RO | | |
