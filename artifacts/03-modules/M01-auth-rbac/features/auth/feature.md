# M01 — Xác thực



**Version:** 0.1  |  **Status:** Draft — thiết kế feature  |  **Audience:** Tech lead, người implement  |  **Last updated:** 2026-12-02  |  **Phân hệ:** M01 `auth-rbac`  |  **Feature:** `auth`

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Nguồn](#s1)
- [2. Luồng](#s2)
- [3. Hợp đồng](#s3)
- [4. Dữ liệu vật lý](#s4)
- [5. Quyết định riêng](#s5)
- [6. Vận hành](#s6)

## Tóm tắt

Việc của nhóm này

Nhóm Xác thực tạo và khóa tài khoản, kiểm tra mật khẩu, phát và thu hồi phiên. Nhóm không giữ vai trò, quyền chức năng hay phạm vi dữ liệu. Nhóm không ghi nhật ký giám sát.

Tài khoản chỉ cấp cho người cần đăng nhập. Không cấp hàng loạt cho công nhân.



## Mục 1 — Nguồn

Đúng một nhóm mục 4.1.1: Xác thực.

- [Tổng quan phân hệ](../../module_overview.md)
- [Tổng quan kỹ thuật, mục 4.1.1](../../../../02-technical-overview/technical_overview.md#s41-1)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`. Quyết định phân hệ dùng khi phát access token: `M-permission-check`.

| Node trong nhóm | Việc |
|-----------------|------|
| Tài khoản | Tạo tài khoản, gắn mã hồ sơ nhân sự khi có, khóa và mở khóa. |
| Đăng nhập, đổi mật khẩu, khóa tài khoản | Kiểm tra mật khẩu, đổi mật khẩu, khóa sau các lần đăng nhập sai. |
| Phiên và token | Phát phiên, hết hạn, làm mới và thu hồi. |



## Mục 2 — Luồng

**Hình 2.1** — Đăng nhập, làm mới và thu hồi

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 200, 'useMaxWidth': true}}}%%
flowchart TB
    START["Sign in: username and password"]
    LOCK{"Account locked?"}
    PASS{"Password correct?"}
    ISSUE["Issue access token per M-permission-check and issue refresh token"]
    COUNT["Increase failed-attempt count"]
    THRESH{"F-auth-lockout threshold reached?"}
    LOCKACC["Set account_status to locked"]
    DENY["Reject sign-in"]
    USE["Refresh: send refresh token"]
    ROTATE["Revoke the refresh token just used and issue a new pair per F-auth-refresh"]
    OUT["Sign out: send the current refresh token"]
    REVOKED["Set revoked_at and issue no new token"]

    START --> LOCK
    LOCK -->|yes| DENY
    LOCK -->|no| PASS
    PASS -->|yes| ISSUE
    PASS -->|no| COUNT
    COUNT --> THRESH
    THRESH -->|yes| LOCKACC --> DENY
    THRESH -->|no| DENY
    USE --> ROTATE
    OUT --> REVOKED
```



Đăng nhập sai trả `auth.invalid_credentials` và không nói tên đăng nhập có tồn tại hay không. Tài khoản khóa trả `auth.account_locked`. Refresh hết hạn trả `auth.refresh_expired`. Dùng lại refresh đã bị thay trả `auth.refresh_reused`, thu hồi các refresh còn hiệu lực của tài khoản đó, và không phát access token mới. Đổi mật khẩu thành công thu hồi mọi refresh token của tài khoản.



## Mục 3 — Hợp đồng

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `POST /sessions` | Người dùng | `username`, `password` | Access token và refresh token, hoặc một mã lỗi |
| `POST /sessions/refresh` | Người giữ refresh token | Refresh token | Access token mới và refresh token mới, hoặc một mã lỗi |
| `DELETE /sessions` | Người đã đăng nhập | Refresh token hiện tại | Phiên bị thu hồi |
| `POST /users` | Người được phép quản lý tài khoản | `username`, mật khẩu ban đầu, `employee_id` có thể trống | Tài khoản mới, không có `password_hash` |
| `POST /users/{id}/password` | Chính chủ, hoặc người được phép quản lý tài khoản | Mật khẩu mới. Chính chủ gửi thêm mật khẩu hiện tại | Thành công. Mọi refresh token của tài khoản bị thu hồi |
| `POST /users/{id}/lock` | Người được phép quản lý tài khoản | `account_status`: `active` hoặc `locked` | Tài khoản ở trạng thái đã gửi |

Kiểm tra người gọi được phép quản lý tài khoản theo `M-permission-check`, với mã quyền `users.manage`. Mã quyền đó thuộc feature Phân quyền.

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| `account.locked` | Khóa do ngưỡng đăng nhập sai hoặc do thao tác khóa | Nhóm Giám sát. Nhóm này đang hoãn, chưa có hợp đồng nhận |
| `session.revoked` | Thu hồi phiên, đổi mật khẩu, hoặc phát hiện dùng lại refresh đã thay | Nhóm Giám sát. Nhóm này đang hoãn, chưa có hợp đồng nhận |



## Mục 4 — Dữ liệu vật lý

**Hình 4.1** — Bảng do Xác thực sở hữu

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 72, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    users {
        uuid id PK
        text username
        text password_hash
        text account_status
        uuid employee_id
        int failed_attempt_count
        timestamptz locked_at
        timestamptz password_changed_at
        timestamptz created_at
        timestamptz updated_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        text token_hash
        timestamptz expires_at
        timestamptz revoked_at
        uuid replaced_by_id FK
        timestamptz created_at
    }
    users ||--o{ refresh_tokens : issues
```



### Bảng `users`

| Cột                    | Kiểu          | Khóa | Rỗng  | Ghi chú                                                             |
| ---------------------- | ------------- | ---- | ----- | ------------------------------------------------------------------- |
| `id`                   | `uuid`        | PK   | không |                                                                     |
| `username`             | `text`        |      | không | So khớp không phân biệt hoa thường                                  |
| `password_hash`        | `text`        |      | không | Không trả ra ngoài API                                              |
| `account_status`       | `text`        |      | không | `active` hoặc `locked`                                              |
| `employee_id`          | `uuid`        |      | có    | Mã hồ sơ bên Hồ sơ nhân sự. Không phải khóa ngoại trong phân hệ này |
| `failed_attempt_count` | `integer`     |      | không | Về 0 khi đăng nhập đúng                                             |
| `locked_at`            | `timestamptz` |      | có    | Có giá trị khi `account_status` là `locked`                         |
| `password_changed_at`  | `timestamptz` |      | có    |                                                                     |
| `created_at`           | `timestamptz` |      | không |                                                                     |
| `updated_at`           | `timestamptz` |      | không |                                                                     |

### Bảng `refresh_tokens`

| Cột              | Kiểu          | Khóa                     | Rỗng  | Ghi chú                                                |
| ---------------- | ------------- | ------------------------ | ----- | ------------------------------------------------------ |
| `id`             | `uuid`        | PK                       | không |                                                        |
| `user_id`        | `uuid`        | FK → `users.id`          | không |                                                        |
| `token_hash`     | `text`        |                          | không | Chỉ lưu băm. Access token không có dòng trong bảng này |
| `expires_at`     | `timestamptz` |                          | không |                                                        |
| `revoked_at`     | `timestamptz` |                          | có    | Có giá trị khi đã thu hồi hoặc đã được thay            |
| `replaced_by_id` | `uuid`        | FK → `refresh_tokens.id` | có    | Dòng thay thế sau lần làm mới                          |
| `created_at`     | `timestamptz` |                          | không |                                                        |

### Chỉ mục

| Bảng             | Chỉ mục                          | Cột               | Mục đích                   |
| ---------------- | -------------------------------- | ----------------- | -------------------------- |
| `users`          | `users_username_uidx`            | `lower(username)` | Một tên đăng nhập          |
| `users`          | `users_employee_id_idx`          | `employee_id`     | Tìm tài khoản theo hồ sơ   |
| `refresh_tokens` | `refresh_tokens_token_hash_uidx` | `token_hash`      | Tìm đúng một refresh token |
| `refresh_tokens` | `refresh_tokens_user_id_idx`     | `user_id`         | Thu hồi theo tài khoản     |

Khóa ngoại sang feature khác: không có. `employee_id` là mã bên ngoài, không trỏ tới bảng của phân hệ này.

| Bảng nguồn | Cột | Bảng đích | Feature đích |
| ---------- | --- | --------- | ------------ |
| không có   | —   | —         | —            |



## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| F-auth-access-ttl | Thời hạn access token | 15 phút | 8 giờ | Node phiên của mục 4.1.1 có hết hạn. Thời hạn ngắn giới hạn token bị lấy cắp. |
| F-auth-refresh | Refresh token | Có refresh token, 8 giờ, xoay mỗi lần dùng | Không có refresh token | Cùng node đó có thu hồi. Refresh giữ access token ngắn và là thứ có thể thu hồi. Dùng lại token đã xoay thì thu hồi cả chuỗi. |
| F-auth-lockout | Khóa sau đăng nhập sai | Khóa tài khoản sau 5 lần sai | Không khóa tự động | Node đăng nhập của mục 4.1.1 có khóa tài khoản. Ngưỡng không nằm trên `P-auth`. |

Các dòng `P-runtime`, `P-database`, `P-api`, `P-auth` và `M-permission-check` không lặp ở bảng này.



## Mục 6 — Vận hành

Ranh giới tin cậy nằm ở dịch vụ của phân hệ. Trình duyệt và thiết bị không được tin. Mật khẩu gốc và refresh token gốc không ghi vào nhật ký và không lưu ở bảng. Bảng chỉ giữ băm.

Từ chối khi tài khoản đang `locked`, mật khẩu sai, refresh hết hạn, refresh đã thu hồi, hoặc refresh đã được thay mà bị dùng lại. Access token được đọc theo `M-permission-check`. Hết hạn access token theo `F-auth-access-ttl`.

Khóa ký không nằm trong tài liệu này.
