# M01 — Xác thực — Test scenarios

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
  <strong>Feature:</strong> <code>auth</code> &nbsp;|&nbsp;
  <strong>Nguồn:</strong> <code>features/auth/feature.md</code>
</p>

| | |
|---|---|
| Project | Balitex ERP — Quản trị sản xuất may mặc |
| Locale | vi |
| Module | M01 auth-rbac |
| Feature id | auth |
| Nguồn | `artifacts/03-modules/M01-auth-rbac/features/auth/feature.md` |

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
<p class="conclusion-lead">6 Main flow, 5 Minor flow, 5 Edge case cho nhóm 4.1.1 Xác thực: tài khoản, đăng nhập, đổi mật khẩu, khóa tài khoản, phiên và token.</p>
</div>
</div>

## Mục 1 — Truy vết

| Neo trong feature.md | Lớp | Mã |
|----------------------|-----|-----|
| Mục 1, node Tài khoản | Main flow | AUTH-MF-01, AUTH-MF-06 |
| Mục 1, node Đăng nhập, đổi mật khẩu, khóa tài khoản | Main flow | AUTH-MF-02, AUTH-MF-05 |
| Mục 1, node Đăng nhập, đổi mật khẩu, khóa tài khoản | Minor flow | AUTH-MN-01 … AUTH-MN-03 |
| Mục 1, node Phiên và token | Main flow | AUTH-MF-02, AUTH-MF-03, AUTH-MF-04 |
| Mục 2, refresh và thu hồi | Minor flow | AUTH-MN-04, AUTH-MN-05 |
| Mục 3, từng thao tác | Main flow | AUTH-MF-01 … AUTH-MF-06 |
| Mục 4, `username`, `password_hash` | Edge case | AUTH-EC-01, AUTH-EC-04 |
| Mục 5, `F-auth-access-ttl`, `F-auth-refresh`, `F-auth-lockout` | Main flow / Minor flow | AUTH-MF-02, AUTH-MF-03, AUTH-MN-02 |
| Mục 6, ranh giới tin cậy; `M-permission-check` | Edge case / Main flow | AUTH-EC-02 … AUTH-EC-05, AUTH-MF-01 |

## Mục 2 — Main flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-01</span> Admin tạo tài khoản mới</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 node Tài khoản; mục 3 `POST /users`; `M-permission-check` với `users.manage` |
| Vai | Người có quyền `users.manage` |
| Điều kiện trước | Có tài khoản admin với `users.manage`; tên đăng nhập chưa tồn tại |

**Bước**

1. Gọi `POST /users` với `username`, mật khẩu ban đầu, `employee_id` tùy chọn.
2. Đọc phản hồi và bảng `users`.

**Kết quả đúng**

- API thành công; trả tài khoản mới.
- Phản hồi không chứa `password_hash`.
- `account_status` là `active`; `failed_attempt_count` là 0.

**Dữ liệu tối thiểu**

- Một dòng `users` mới với `username` đã gửi.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-02</span> Đăng nhập thành công</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 2 node ISSUE; mục 3 `POST /sessions`; mục 5 `F-auth-access-ttl`; `M-permission-check` |
| Vai | Người dùng cuối |
| Điều kiện trước | Tài khoản `active`, mật khẩu đúng, chưa khóa |

**Bước**

1. Gọi `POST /sessions` với `username` và `password`.
2. Kiểm tra token, thời hạn access token, và bảng `users`, `refresh_tokens`.

**Kết quả đúng**

- Trả access token và refresh token.
- Access token hết hạn theo `F-auth-access-ttl` (15 phút); JWT chỉ mang mã tài khoản; quyền đọc trên yêu cầu theo `M-permission-check` (tra cứu DB).
- `failed_attempt_count` về 0.
- Có dòng `refresh_tokens` mới (lưu `token_hash`, không lưu token gốc).

**Dữ liệu tối thiểu**

- `users.failed_attempt_count = 0` sau lần gọi.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-03</span> Làm mới phiên</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 2 node ROTATE; mục 3 `POST /sessions/refresh`; mục 5 `F-auth-refresh` |
| Vai | Người giữ refresh token hợp lệ |
| Điều kiện trước | Có cặp token sau đăng nhập; refresh chưa hết hạn và chưa thu hồi |

**Bước**

1. Gọi `POST /sessions/refresh` với refresh token hiện tại.
2. Kiểm tra cặp token mới và hàng `refresh_tokens` cũ.

**Kết quả đúng**

- Trả access token mới và refresh token mới theo `F-auth-refresh` (xoay mỗi lần dùng, TTL 8 giờ).
- Refresh vừa dùng có `revoked_at` và `replaced_by_id` trỏ tới dòng mới.

**Dữ liệu tối thiểu**

- Hai dòng `refresh_tokens` cùng `user_id`: một đã thu hồi, một đang hiệu lực.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-04</span> Đăng xuất</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 2 node REVOKED; mục 3 `DELETE /sessions` |
| Vai | Người đã đăng nhập |
| Điều kiện trước | Có refresh token đang hiệu lực |

**Bước**

1. Gọi `DELETE /sessions` với refresh token hiện tại.

**Kết quả đúng**

- Phiên bị thu hồi: `revoked_at` được ghi trên dòng refresh tương ứng; không phát token mới.

**Dữ liệu tối thiểu**

- `refresh_tokens.revoked_at` không null cho token đã gửi.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-05</span> Đổi mật khẩu thành công</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 node Đăng nhập, đổi mật khẩu, khóa tài khoản; mục 3 `POST /users/{id}/password` |
| Vai | Chính chủ (gửi mật khẩu hiện tại), hoặc người có `users.manage` theo `M-permission-check` |
| Điều kiện trước | Tài khoản đích `active`; mật khẩu mới hợp lệ; có ít nhất một refresh đang hiệu lực |

**Bước**

1. Gọi `POST /users/{id}/password` với mật khẩu mới (và mật khẩu hiện tại nếu là chính chủ).
2. Kiểm tra `users` và `refresh_tokens`.

**Kết quả đúng**

- Thành công; `password_changed_at` được cập nhật.
- Mọi `refresh_tokens` của tài khoản có `revoked_at`.
- Sự kiện `session.revoked` (nhóm Giám sát hoãn — không kiểm hợp đồng nhận).

**Dữ liệu tối thiểu**

- Không còn dòng `refresh_tokens` hiệu lực (`revoked_at` null) cho `user_id` đích.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-06</span> Khóa và mở khóa tài khoản bằng API</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 node Tài khoản; mục 3 `POST /users/{id}/lock`; `M-permission-check` với `users.manage` |
| Vai | Người có `users.manage` |
| Điều kiện trước | Tài khoản đích tồn tại |

**Bước**

1. Gọi `POST /users/{id}/lock` với `account_status`: `locked`.
2. Gọi lại với `account_status`: `active`.

**Kết quả đúng**

- `users.account_status` khớp giá trị gửi; `locked_at` có khi `locked`, trống hoặc không áp dụng khi `active`.

**Dữ liệu tối thiểu**

- `users.account_status` và `locked_at` phản ánh lần gọi cuối.

</div>

## Mục 3 — Minor flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-01</span> Mật khẩu sai</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 COUNT; mục 3 `POST /sessions` |
| Vai | Người dùng cuối |
| Điều kiện trước | Tài khoản tồn tại, `active` |

**Bước**

1. Gọi `POST /sessions` với mật khẩu sai.

**Kết quả đúng**

- Mã lỗi `auth.invalid_credentials`.
- `failed_attempt_count` tăng 1; không phát token.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-02</span> Khóa sau 5 lần sai</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 THRESH, LOCKACC; quyết định `F-auth-lockout` |
| Vai | Người dùng cuối |
| Điều kiện trước | `failed_attempt_count` là 4 trước lần thử |

**Bước**

1. Gọi `POST /sessions` lần thứ 5 với mật khẩu sai.

**Kết quả đúng**

- `account_status` thành `locked`; có `locked_at`.
- Từ chối đăng nhập; sự kiện `account.locked` (nhóm Giám sát hoãn — không kiểm hợp đồng nhận).

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-03</span> Tài khoản đã khóa</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 LOCK → DENY |
| Vai | Người dùng cuối |
| Điều kiện trước | `account_status` là `locked` |

**Bước**

1. Gọi `POST /sessions` với mật khẩu đúng.

**Kết quả đúng**

- Mã lỗi `auth.account_locked`; không phát token.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-04</span> Refresh hết hạn</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2, mục 6 |
| Vai | Người giữ refresh token |
| Điều kiện trước | `expires_at` đã qua |

**Bước**

1. Gọi `POST /sessions/refresh`.

**Kết quả đúng**

- Mã lỗi `auth.refresh_expired`; không phát cặp token mới.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-05</span> Dùng lại refresh đã xoay</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2, mục 6 |
| Vai | Người giữ refresh token |
| Điều kiện trước | Đã refresh một lần; vẫn giữ refresh cũ |

**Bước**

1. Gọi `POST /sessions/refresh` với refresh token cũ.

**Kết quả đúng**

- Mã lỗi `auth.refresh_reused`.
- Mọi refresh còn hiệu lực của tài khoản bị thu hồi; không phát access token mới.
- Sự kiện `session.revoked` (nhóm Giám sát hoãn).

</div>

## Mục 4 — Edge case

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-01</span> Trùng username</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 cột `username`, chỉ mục `users_username_uidx` |
| Vai | Người có `users.manage` |
| Điều kiện trước | Đã có user `demo` |

**Bước**

1. `POST /users` với `username` trùng, khác hoa thường (so khớp không phân biệt hoa thường).

**Kết quả đúng**

- Từ chối tạo; không thêm dòng `users`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-02</span> Tạo tài khoản không có quyền</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 3 `POST /users`; mục 6; `M-permission-check` |
| Vai | Người không có `users.manage` |
| Điều kiện trước | Access token không mang quyền quản lý tài khoản |

**Bước**

1. Gọi `POST /users`.

**Kết quả đúng**

- Từ chối theo kiểm tra quyền; không ghi `users`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-03</span> Refresh đã thu hồi</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 6 |
| Vai | Người giữ refresh token |
| Điều kiện trước | `revoked_at` đã có (sau đăng xuất hoặc đổi mật khẩu) |

**Bước**

1. Gọi `POST /sessions/refresh`.

**Kết quả đúng**

- Từ chối; không phát token mới.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-04</span> Không lộ password_hash</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 cột `password_hash`, mục 6 |
| Vai | QA đọc API |
| Điều kiện trước | Có user trong DB |

**Bước**

1. Kiểm tra body phản hồi của `POST /users` và các API trả thông tin tài khoản trong phạm vi triển khai.

**Kết quả đúng**

- Không có trường `password_hash` trong phản hồi JSON.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-05</span> Access token hết hạn</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 5 `F-auth-access-ttl`; mục 6 |
| Vai | Người gọi API có access token |
| Điều kiện trước | Access token đã qua 15 phút kể từ khi phát; chưa refresh |

**Bước**

1. Gọi một API yêu cầu access token hợp lệ với token đã hết hạn.

**Kết quả đúng**

- Từ chối; không thực hiện thao tác nghiệp vụ (hành vi theo `P-auth` và `M-permission-check` ngoài phạm vi mã lỗi của feature auth).

</div>

## Mục 5 — Câu hỏi mở

| Mã | Neo | Thiếu gì để chốt kết quả đúng |
|----|-----|-------------------------------|
| AUTH-EC-03 | feature.md mục 6 | Design ghi nhiều lý do từ chối refresh nhưng không tách mã lỗi cho «đã thu hồi» riêng khỏi «hết hạn» / «tái sử dụng». |
| AUTH-EC-05 | `P-auth` | Mã lỗi cụ thể khi access token hết hạn không nằm trong danh sách lỗi feature auth. |
| AUTH-MF-02 | Giả định `A-password-hash`, `A-signing-key` | Thuật toán băm và nơi giữ khóa ký còn «chưa chốt» — không kiểm chi tiết thuật toán trong bộ này. |
