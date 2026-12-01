# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M01 `auth-rbac` | `auth` | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

None

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-4 | Tài khoản bị khóa sau 5 lần nhập sai mật khẩu liên tiếp. Người có quyền `users.manage` mở khóa. Ngưỡng 5 là mặc định cho đến khi người dùng chốt số khác. | Node «khóa tài khoản» ở technical overview mục 4.1.1. Chưa có ngưỡng trong nguồn. | chưa chốt |

# M01 — Xác thực

Cập nhật: 2026-12-01. Feature `auth`.

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Nguồn](#s1)
- [2. Luồng](#s2)
- [3. Hợp đồng](#s3)
- [4. Dữ liệu vật lý](#s4)
- [5. Quyết định riêng](#s5)
- [6. Vận hành](#s6)

## Tóm tắt

Feature này cho người cần đăng nhập một tài khoản riêng, kiểm tra mật khẩu, và giữ phiên trên server. Feature này không gán vai trò, không tính phạm vi dữ liệu, và không ghi nhật ký audit. Những việc đó thuộc Phân quyền và Giám sát.

Không có luồng tự lấy lại mật khẩu qua thư. Người quản trị tài khoản đặt mật khẩu tạm. Người dùng đổi mật khẩu khi đã đăng nhập.

## Mục 1 — Nguồn

Đúng một nhóm của technical overview mục 4.1.1: **Xác thực**.

- Overview phân hệ: [module_overview_draft.md](../../module_overview_draft.md)
- Technical overview mục 4.1.1: [technical_overview.md](../../../../02-technical-overview/technical_overview.md)

| Node trong nhóm | Việc |
|-----------------|------|
| Tài khoản | Tạo tài khoản gắn một hồ sơ nhân sự, cho người thuộc tập đã nêu ở quyết định M01-4 |
| Đăng nhập, đổi mật khẩu, khóa tài khoản | Kiểm tra mật khẩu, buộc đổi mật khẩu tạm, khóa khi nhập sai liên tiếp hoặc khi người quản trị khóa |
| Phiên và token, hết hạn, thu hồi | Mở phiên mới, gia hạn mốc không hoạt động, từ chối khi quá hạn hoặc đã thu hồi. «Token» ở sơ đồ là mã phiên ngẫu nhiên theo M01-1, không phải JWT |

## Mục 2 — Luồng

**Hình 2.1** — Đăng nhập và mở phiên.

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant Api as Tầng API
    participant Auth as Xác thực
    participant Db as PostgreSQL
    User->>Api: Tên đăng nhập và mật khẩu
    Api->>Auth: Nhờ kiểm tra tài khoản
    Auth->>Db: Đọc account theo tên, không phân biệt hoa thường
    alt Tài khoản không có, đang khóa, hoặc mật khẩu sai
        Auth->>Db: Tăng số lần sai nếu tài khoản tồn tại và chưa khóa
        Auth-->>User: Từ chối, không mở phiên
    else Mật khẩu đúng và tài khoản đang hoạt động
        Auth->>Db: Xóa số lần sai, ghi session mới
        Auth-->>User: Cookie httpOnly chứa mã phiên
    end
```

Sau khi phiên hợp lệ, request tiếp theo làm mới `idle_expires_at` theo M01-2, rồi mới sang Phân quyền. Đăng xuất ghi `revoked_at` và xóa cookie. Đổi mật khẩu yêu cầu mật khẩu hiện tại, ghi hash mới, và thu hồi mọi phiên khác của tài khoản đó.

Lỗi thường gặp: mật khẩu sai không cho biết tài khoản có tồn tại hay không. Tài khoản `locked` bị từ chối trước khi so sánh mật khẩu. Phiên quá `expires_at`, quá `idle_expires_at`, hoặc đã có `revoked_at` bị từ chối dù cookie còn gửi lên. Cookie thiếu cũng bị từ chối.

## Mục 3 — Hợp đồng

Kiểu API là HTTP REST và JSON theo P-api. Chưa có dòng P-error hay P-pagination. Bảng dưới chỉ là hợp đồng của feature này, không đặt khuôn lỗi cho cả hệ thống. Danh sách tài khoản trong giai đoạn này trả đủ các dòng, vì tập người được cấp tài khoản nhỏ.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `POST /api/auth/login` | Người dùng, qua tầng API | Tên đăng nhập, mật khẩu | Thành công: cookie httpOnly, không trả mã phiên trong JSON. Thất bại: từ chối, không cookie |
| `POST /api/auth/logout` | Người đang có phiên | Cookie | Phiên hiện tại bị thu hồi, cookie bị xóa |
| `POST /api/auth/password` | Người đang có phiên | Mật khẩu hiện tại, mật khẩu mới | Hash mới. Mọi phiên khác của tài khoản bị thu hồi |
| `GET /api/auth/session` | Tầng API, trước Phân quyền | Cookie | Tài khoản của phiên còn hiệu lực, hoặc từ chối |
| `POST /api/auth/accounts` | Người có quyền `users.manage` | Tên đăng nhập, mật khẩu tạm, mã hồ sơ nhân sự | Tài khoản `active`, cờ bắt buộc đổi mật khẩu |
| `POST /api/auth/accounts/{id}/lock` | Người có quyền `users.manage` | Mã tài khoản | Trạng thái `locked`, mọi phiên của tài khoản bị thu hồi |
| `POST /api/auth/accounts/{id}/unlock` | Người có quyền `users.manage` | Mã tài khoản | Trạng thái `active`, số lần sai về không |
| `POST /api/auth/accounts/{id}/temporary-password` | Người có quyền `users.manage` | Mật khẩu tạm | Hash mới, cờ bắt buộc đổi mật khẩu, mọi phiên bị thu hồi |

`GET /api/auth/session` không trả `password_hash` và không trả mã thô của phiên.

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| không phát sự kiện | Nhóm này không phát sự kiện. Đăng nhập là gọi đồng bộ | — |

## Mục 4 — Dữ liệu vật lý

Feature này sở hữu `account` và `session`. Hai bảng đã có trên mục lục của overview.

**Hình 4.1** — Bảng của Xác thực.

```mermaid
erDiagram
    account ||--o{ session : "mở"
    account {
        uuid id PK
        text username UK
        text password_hash
        text status
        uuid employee_id
        int failed_attempt_count
        timestamptz locked_at
        boolean must_change_password
        timestamptz created_at
        timestamptz updated_at
    }
    session {
        uuid id PK
        uuid account_id FK
        text secret_hash
        timestamptz created_at
        timestamptz expires_at
        timestamptz idle_expires_at
        timestamptz revoked_at
    }
```

### Cột `account`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `id` | uuid | khóa chính | không | |
| `username` | text | duy nhất theo dạng chữ thường | không | So khớp không phân biệt hoa thường |
| `password_hash` | text | | không | Argon2id. Không lưu mật khẩu gốc |
| `status` | text | | không | `active` hoặc `locked` |
| `employee_id` | uuid | | không | Tham chiếu logic sang hồ sơ ở M04. Không phải khóa ngoại trong cơ sở này |
| `failed_attempt_count` | integer | | không | Về không khi đăng nhập đúng hoặc khi mở khóa |
| `locked_at` | timestamptz | | có | Có giá trị khi `status` là `locked` |
| `must_change_password` | boolean | | không | Đúng khi mật khẩu do người quản trị đặt |
| `created_at` | timestamptz | | không | |
| `updated_at` | timestamptz | | không | |

### Cột `session`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `id` | uuid | khóa chính | không | Không đưa giá trị này ra cookie |
| `account_id` | uuid | khóa ngoại sang `account` | không | |
| `secret_hash` | text | | không | Hash của mã ngẫu nhiên nằm trong cookie. Không lưu mã gốc |
| `created_at` | timestamptz | | không | Mốc tính 12 giờ |
| `expires_at` | timestamptz | | không | Hết hạn tuyệt đối theo M01-2 |
| `idle_expires_at` | timestamptz | | không | Gia hạn khi request hợp lệ |
| `revoked_at` | timestamptz | | có | Có giá trị thì phiên chết dù chưa tới hạn |

### Chỉ mục

| Bảng | Chỉ mục | Vai trò |
|------|---------|---------|
| `account` | duy nhất trên `lower(username)` | Một tên đăng nhập |
| `session` | `account_id` | Thu hồi mọi phiên của một tài khoản |
| `session` | `expires_at` | Dọn phiên quá hạn tuyệt đối |

### Khóa ngoại sang feature khác

| Bảng nguồn | Cột | Bảng đích | Feature đích |
|------------|-----|-----------|--------------|
| `session` | `account_id` | `account` | `auth` |

`employee_id` không nằm ở bảng này vì M04 không phải feature của M01 và chưa có bảng trong mục lục phân hệ này.

## Mục 5 — Quyết định riêng

Các dòng dưới chưa được P-auth hay mục 3 của overview chốt. Thời hạn phiên và cách chứa mã phiên lấy từ M01-1 và M01-2, không chọn lại.

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| AUTH-1 | Cách lưu mật khẩu | Argon2id trong `password_hash` | Lưu mật khẩu dạng văn bản thuần | P-auth dùng mật khẩu nội bộ nhưng chưa chỉ thuật toán. Prototype đang so sánh văn bản thuần. Chỉ feature này lưu mật khẩu |
| AUTH-2 | Khi nào khóa vì nhập sai | Khóa khi đủ ngưỡng ở giả định A-4. Mở khóa bằng thao tác của người có `users.manage`, không tự mở theo giờ | Không khóa. Chỉ trả lỗi sai mật khẩu | Node khóa tài khoản cần một cách dừng dò mật khẩu. Tự mở theo giờ chưa có trong nguồn |
| AUTH-3 | Tên dùng để đăng nhập | `username` duy nhất, không phân biệt hoa thường | Bắt buộc dùng email làm tên đăng nhập | Nguồn không yêu cầu thư cho việc đăng nhập. Feature này không có lấy lại mật khẩu qua thư |
| AUTH-4 | Mật khẩu do người quản trị đặt | Lần đăng nhập kế tiếp phải đổi mật khẩu. Đổi xong mới gọi Phân quyền | Mật khẩu người quản trị đặt được dùng lâu dài | Business overview, thẻ P1, có việc đổi mật khẩu và bỏ tài khoản dùng chung |

## Mục 6 — Vận hành

Ranh giới tin cậy nằm ở server. Trình duyệt và mạng phía trước không được tin. Mã phiên chỉ đi trong cookie httpOnly, server đặt cờ Secure và SameSite Lax. JavaScript trên trang không đọc được cookie đó.

Bí mật nằm ở PostgreSQL: `password_hash` và `secret_hash`. JSON của API không trả hai cột này và không trả mã phiên gốc. Mật khẩu gốc chỉ có trong body của request đăng nhập hoặc đổi mật khẩu, rồi bị loại khỏi bộ nhớ sau khi băm.

Feature từ chối các trường hợp sau, trước khi Phân quyền chạy:

- Tài khoản không tồn tại hoặc mật khẩu sai, với cùng một kiểu trả lời.
- `status` là `locked`.
- Cookie thiếu, mã không khớp `secret_hash`, phiên đã thu hồi, quá `expires_at`, hoặc quá `idle_expires_at`.
- `must_change_password` còn đúng mà request không phải thao tác đổi mật khẩu hoặc đăng xuất.
- Tạo tài khoản cho người ngoài tập M01-4, hoặc tạo tài khoản không có `employee_id`.

Thu hồi là lui lại của một phiên đang sống: ghi `revoked_at`. Khóa tài khoản thu hồi mọi phiên của tài khoản đó. Không có bước bù sang phân hệ khác vì feature này không phát sự kiện.

## Xử lý feedback

Lần viết đầu, chưa có finding.

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|
