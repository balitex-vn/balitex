# M01 — Xác thực — Test scenarios (draft)

| Project | Locale | Module | Feature | Nguồn |
|---------|--------|--------|---------|-------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M01 auth-rbac | auth | `features/auth/feature.md` |

<p class="report-meta">
  <strong>Version:</strong> 0.1 &nbsp;|&nbsp;
  <strong>Status:</strong> Draft — test scenarios &nbsp;|&nbsp;
  <strong>Audience:</strong> QA, người implement &nbsp;|&nbsp;
  <strong>Last updated:</strong> 2026-12-03 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M01 <code>auth-rbac</code> &nbsp;|&nbsp;
  <strong>Feature:</strong> <code>auth</code> &nbsp;|&nbsp;
  <strong>Nguồn:</strong> <code>features/auth/feature.md</code>
</p>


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
<p class="conclusion-lead">4 Main flow, 7 Minor flow, 4 Edge case cho nhóm 4.1.1 Xác thực: tài khoản, đăng nhập, phiên và token.</p>
</div>
</div>

## Mục 1 — Truy vết

| Neo trong feature.md | Lớp | Mã |
|----------------------|-----|-----|
| Mục 1, node Tài khoản | Main flow | AUTH-MF-01 |
| Mục 1, node Phiên và token | Main flow | AUTH-MF-02, AUTH-MF-03, AUTH-MF-04 |
| Mục 2, nhánh từ chối đăng nhập / khóa | Minor flow | AUTH-MN-01 … AUTH-MN-05 |
| Mục 2, refresh và thu hồi | Minor flow | AUTH-MN-06, AUTH-MN-07 |
| Mục 3, đổi mật khẩu | Minor flow | AUTH-MN-06 |
| Mục 4, `username`, `account_status` | Edge case | AUTH-EC-01 … AUTH-EC-04 |
| Mục 6, ranh giới tin cậy | Edge case | AUTH-EC-04 |

## Mục 2 — Main flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MF-01</span> Admin tạo tài khoản mới</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 node Tài khoản; mục 3 `POST /users` |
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
| Neo | feature.md mục 2 node ISSUE; mục 3 `POST /sessions` |
| Vai | Người dùng cuối |
| Điều kiện trước | Tài khoản `active`, mật khẩu đúng, chưa khóa |

**Bước**

1. Gọi `POST /sessions` với `username` và `password`.
2. Kiểm tra token và bảng `users`, `refresh_tokens`.

**Kết quả đúng**

- Trả access token và refresh token.
- Access token đọc quyền theo `M-permission-check`.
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
| Neo | feature.md mục 2 node ROTATE; mục 3 `POST /sessions/refresh` |
| Vai | Người giữ refresh token hợp lệ |
| Điều kiện trước | Có cặp token sau đăng nhập; refresh chưa hết hạn và chưa thu hồi |

**Bước**

1. Gọi `POST /sessions/refresh` với refresh token hiện tại.
2. Kiểm tra cặp token mới và hàng `refresh_tokens` cũ.

**Kết quả đúng**

- Trả access token mới và refresh token mới theo `F-auth-refresh`.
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

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-06</span> Đổi mật khẩu thu hồi phiên</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 (đoạn sau hình); mục 3 `POST /users/{id}/password` |
| Vai | Chính chủ hoặc admin `users.manage` |
| Điều kiện trước | Có ít nhất một refresh đang hiệu lực |

**Bước**

1. Gọi `POST /users/{id}/password` thành công.

**Kết quả đúng**

- Mọi `refresh_tokens` của tài khoản có `revoked_at`.
- Sự kiện `session.revoked` (nhóm Giám sát hoãn).

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-MN-07</span> Khóa / mở khóa bằng API</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 3 `POST /users/{id}/lock` |
| Vai | Người có `users.manage` |
| Điều kiện trước | Tài khoản đích tồn tại |

**Bước**

1. Gọi `POST /users/{id}/lock` với `account_status`: `locked`, rồi `active`.

**Kết quả đúng**

- `users.account_status` khớp giá trị gửi; `locked_at` có khi `locked`.

</div>

## Mục 4 — Edge case

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-01</span> Trùng username</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 cột `username` |
| Vai | Admin |
| Điều kiện trước | Đã có user `demo` |

**Bước**

1. `POST /users` với `username` trùng, khác hoa thường nếu design so khớp không phân biệt hoa thường.

**Kết quả đúng**

- Từ chối tạo; không thêm dòng `users`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-02</span> Tạo tài khoản không có quyền</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 3 `POST /users`; mục 6 |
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
| Điều kiện trước | `revoked_at` đã có (sau đăng xuất) |

**Bước**

1. Gọi `POST /sessions/refresh`.

**Kết quả đúng**

- Từ chối; không phát token mới (mã lỗi theo hợp đồng refresh đã thu hồi — design gộp với hết hạn / tái sử dụng tùy triển khai).

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">AUTH-EC-04</span> Không lộ password_hash</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4, mục 6 |
| Vai | QA đọc API |
| Điều kiện trước | Có user trong DB |

**Bước**

1. Gọi các API trả thông tin tài khoản (nếu có list/get trong triển khai) hoặc kiểm tra body lỗi/thành công.

**Kết quả đúng**

- Không có trường `password_hash` trong phản hồi JSON.

</div>

## Mục 5 — Câu hỏi mở

| Mã | Neo | Thiếu gì để chốt kết quả đúng |
|----|-----|-------------------------------|
| AUTH-EC-03 | feature.md mục 6 | Design ghi nhiều lý do từ chối refresh nhưng không tách mã lỗi cho «đã thu hồi» riêng khỏi «hết hạn». |
| AUTH-MF-02 | Giả định `A-password-hash`, `A-signing-key` | Thuật toán băm và nơi giữ khóa ký còn «chưa chốt» — không kiểm chi tiết thuật toán trong bộ này. |
