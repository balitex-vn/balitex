# M01 — Phân quyền — Test scenarios (draft)

| Project | Locale | Module | Feature | Nguồn |
|---------|--------|--------|---------|-------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M01 auth-rbac | permission | `features/permission/feature.md` |

<p class="report-meta">
  <strong>Version:</strong> 0.1 &nbsp;|&nbsp;
  <strong>Status:</strong> Draft — test scenarios &nbsp;|&nbsp;
  <strong>Audience:</strong> QA, người implement &nbsp;|&nbsp;
  <strong>Last updated:</strong> 2026-12-03 &nbsp;|&nbsp;
  <strong>Phân hệ:</strong> M01 <code>auth-rbac</code> &nbsp;|&nbsp;
  <strong>Feature:</strong> <code>permission</code> &nbsp;|&nbsp;
  <strong>Nguồn:</strong> <code>features/permission/feature.md</code>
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
<p class="conclusion-lead">4 Main flow, 5 Minor flow, 4 Edge case cho nhóm 4.1.1 Phân quyền: danh mục quyền, vai trò, gán vai trò và phạm vi dữ liệu.</p>
</div>
</div>

## Mục 1 — Truy vết

| Neo trong feature.md | Lớp | Mã |
|----------------------|-----|-----|
| Mục 1, Danh mục quyền | Main flow | PERM-MF-01 |
| Mục 1, Vai trò | Main flow | PERM-MF-02 |
| Mục 1, Gán vai trò / Phạm vi | Main flow | PERM-MF-03, PERM-MF-04 |
| Mục 2, ALLOW / NO | Minor flow | PERM-MN-01, PERM-MN-02 |
| Mục 2, các mã lỗi gán | Minor flow | PERM-MN-03 … PERM-MN-05 |
| Mục 4, `code` unique | Edge case | PERM-EC-01, PERM-EC-02 |
| Mục 4, `scope_type` / `self` | Edge case | PERM-EC-03, PERM-EC-04 |

## Mục 2 — Main flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-01</span> Đăng ký mã quyền</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1; mục 3 `POST /permissions` |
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
<h2 class="report-item-title"><span class="item-badge">PERM-MF-02</span> Tạo vai trò và gắn quyền</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 1 Vai trò; mục 3 `POST /roles`, `PUT /roles/{id}/permissions` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Có ít nhất một `permission_id` hợp lệ |

**Bước**

1. `POST /roles` với `code`, `name`.
2. `PUT /roles/{id}/permissions` với danh sách quyền.

**Kết quả đúng**

- Vai trò mới; các cặp `(role_id, permission_id)` trong `role_permissions`.

**Dữ liệu tối thiểu**

- `roles` + `role_permissions`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-03</span> Gán vai trò cho tài khoản</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 2 SAVE; mục 3 `PUT /users/{id}/roles` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản tồn tại trong `users`; vai trò tồn tại |

**Bước**

1. `PUT /users/{id}/roles` với danh sách `role_id`.

**Kết quả đúng**

- `user_roles` khớp danh sách gửi.
- Sự kiện `role_assignment.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Các dòng `user_roles` cho `user_id` đích.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MF-04</span> Gán phạm vi dữ liệu</h2>

| | |
|---|---|
| Lớp | Main flow |
| Neo | feature.md mục 2 SAVE; mục 3 `PUT /users/{id}/data-scopes` |
| Vai | Người có `roles.manage` |
| Điều kiện trước | Tài khoản tồn tại |

**Bước**

1. `PUT /users/{id}/data-scopes` với `scope_type` `department` và `org_unit_id` hợp lệ.

**Kết quả đúng**

- `user_data_scopes` phản ánh các dòng gửi.
- Sự kiện `data_scope.changed` (nhóm Giám sát hoãn).

**Dữ liệu tối thiểu**

- Một dòng `user_data_scopes` với `scope_type` không phải `self`.

</div>

## Mục 3 — Minor flow

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-01</span> Yêu cầu được phép</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 READ → ALLOW → OK |
| Vai | Người gọi có access token |
| Điều kiện trước | Token mang đủ mã quyền và phạm vi cho thao tác |

**Bước**

1. Gọi một API được bảo vệ (ví dụ `GET /permissions` nếu có `roles.manage`).

**Kết quả đúng**

- Thao tác thành công; không có `permission.denied`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-02</span> Thiếu quyền</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 NO |
| Vai | Người gọi có access token |
| Điều kiện trước | Token không có mã quyền cần thiết |

**Bước**

1. Gọi API yêu cầu `roles.manage`.

**Kết quả đúng**

- Mã lỗi `permission.denied`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-03</span> Gán cho user không tồn tại</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 (đoạn sau hình) |
| Vai | Admin |
| Điều kiện trước | `user_id` không có trong `users` |

**Bước**

1. `PUT /users/{id}/roles` với id ngẫu nhiên.

**Kết quả đúng**

- `permission.user_not_found`; không ghi `user_roles`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-04</span> Vai trò hoặc quyền không có trong danh mục</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2 |
| Vai | Admin |
| Điều kiện trước | `role_id` hoặc `permission_id` không tồn tại |

**Bước**

1. Gán `role_id` không tồn tại qua `PUT /users/{id}/roles`.

**Kết quả đúng**

- `permission.not_found`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-MN-05</span> Phạm vi self không có employee_id</h2>

| | |
|---|---|
| Lớp | Minor flow |
| Neo | feature.md mục 2, mục 6 |
| Vai | Admin |
| Điều kiện trước | Tài khoản đích có `users.employee_id` null |

**Bước**

1. `PUT /users/{id}/data-scopes` với chỉ `scope_type`: `self`.

**Kết quả đúng**

- `permission.scope_incomplete`.

</div>

## Mục 4 — Edge case

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-01</span> Trùng mã quyền</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 chỉ mục `permissions_code_uidx` |
| Vai | Admin |
| Điều kiện trước | Đã có `users.manage` trong `permissions` |

**Bước**

1. `POST /permissions` với cùng `code`.

**Kết quả đúng**

- Từ chối; không thêm dòng thứ hai.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-02</span> Trùng mã vai trò</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 chỉ mục `roles_code_uidx` |
| Vai | Admin |

**Bước**

1. `POST /roles` với `code` đã tồn tại.

**Kết quả đúng**

- Từ chối tạo vai trò trùng `code`.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-03</span> Gán trùng vai trò trên user</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 khóa chính `user_roles` |
| Vai | Admin |

**Bước**

1. `PUT /users/{id}/roles` gửi cùng `role_id` hai lần trong danh sách (nếu API cho phép) hoặc gán hai lần liên tiếp.

**Kết quả đúng**

- Không có hai dòng trùng `(user_id, role_id)`; một vai trò không gắn hai lần.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">PERM-EC-04</span> Phạm vi self với org_unit_id</h2>

| | |
|---|---|
| Lớp | Edge case |
| Neo | feature.md mục 4 cột `org_unit_id` |
| Vai | Admin |

**Bước**

1. Gán `scope_type` `self` với `org_unit_id` điền giá trị.

**Kết quả đúng**

- Lưu `org_unit_id` trống khi `scope_type` là `self` (hoặc từ chối nếu triển khai validate theo ghi chú cột).

</div>

## Mục 5 — Câu hỏi mở

| Mã | Neo | Thiếu gì để chốt kết quả đúng |
|----|-----|-------------------------------|
| PERM-MN-01 | `M-permission-check` | Claim trong access token chỉ cập nhật khi phát token mới; test «đổi vai trò rồi gọi API ngay» phụ thuộc thời điểm claim — design nói token không tra lại DB. |
| PERM-MF-04 | Giả định `A-org-tree` | Không kiểm `org_unit_id` vào cây tổ chức trong phân hệ này. |
