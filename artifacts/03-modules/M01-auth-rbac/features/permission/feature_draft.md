# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M01 `auth-rbac` | `permission` | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

None

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-3 | Mức `department` trỏ tới một đơn vị trên cây Cơ cấu tổ chức. Đơn vị đó có thể là phòng, xưởng, tổ hoặc chuyền. Không thêm mức thứ năm ngoài bốn mức của mục 4.1.1. | Technical overview hình 4.1.1 liệt kê công ty, nhà máy, phòng ban, bản thân. Business overview thẻ P1 yêu cầu tổ trưởng chỉ thấy tổ hoặc chuyền được giao. | đã xác nhận |

# M01 — Phân quyền

Cập nhật: 2026-12-01. Feature `permission`.

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Nguồn](#s1)
- [2. Luồng](#s2)
- [3. Hợp đồng](#s3)
- [4. Dữ liệu vật lý](#s4)
- [5. Quyết định riêng](#s5)
- [6. Vận hành](#s6)

## Tóm tắt

Feature này trả lời hai câu sau khi phiên đã hợp lệ: tài khoản được làm thao tác nào, và được thấy những dòng nào. Feature này không kiểm tra mật khẩu, không mở phiên, và không ghi nhật ký audit.

Bốn mức phạm vi giữ đúng hình 4.1.1. Mức phòng ban dùng nút trên cây đơn vị, nên tổ trưởng vẫn bị giới hạn ở tổ được gán mà không cần một mức mới.

## Mục 1 — Nguồn

Đúng một nhóm của technical overview mục 4.1.1: **Phân quyền**.

- Overview phân hệ: [module_overview_draft.md](../../module_overview_draft.md)
- Technical overview mục 4.1.1: [technical_overview.md](../../../../02-technical-overview/technical_overview.md)

| Node trong nhóm | Việc |
|-----------------|------|
| Danh mục quyền theo chức năng | Mỗi quyền là một mã. Phân hệ khác đăng ký mã của mình vào bảng này, không giữ ma trận riêng |
| Vai trò | Một vai trò gom một tập quyền. Vai trò là dữ liệu, không gắn cứng bốn vai trò của prototype |
| Phạm vi dữ liệu | `company`, `factory`, `department`, hoặc `self` |
| Gán vai trò cho tài khoản | Một dòng gán nối tài khoản, vai trò và một phạm vi |

## Mục 2 — Luồng

**Hình 2.1** — Kiểm tra quyền trên một request đã có phiên.

```mermaid
sequenceDiagram
    participant Api as Tầng API
    participant Auth as Xác thực
    participant Perm as Phân quyền
    participant Org as Cơ cấu tổ chức
    Api->>Auth: Cookie của request
    Auth-->>Api: Tài khoản của phiên còn hiệu lực
    Api->>Perm: Mã tài khoản, mã quyền, đơn vị hoặc hồ sơ của dòng dữ liệu
    Perm->>Perm: Đọc các gán vai trò còn hiệu lực
    alt Mức bản thân
        Perm-->>Api: Cho phép khi hồ sơ của dòng trùng hồ sơ trên tài khoản
    else Mức theo đơn vị
        Perm->>Org: Hỏi đơn vị của dòng có nằm trong đơn vị được gán hoặc đơn vị con hay không
        Org-->>Perm: Có hoặc không
        Perm-->>Api: Cho phép hoặc từ chối
    end
```

Thứ tự bám M01-3. Feature này không chạy khi Xác thực đã từ chối phiên.

Lỗi thường gặp: tài khoản không có dòng gán nào thì mọi thao tác nghiệp vụ bị từ chối. Mã quyền không nằm trong các vai trò đã gán thì bị từ chối dù phạm vi đúng. Dòng dữ liệu nằm ngoài đơn vị được gán thì bị từ chối dù vai trò có mã quyền. Khi Cơ cấu tổ chức không trả lời được câu hỏi cây đơn vị, mức `company`, `factory` và `department` bị từ chối. Không mặc định cho phép.

Sự kiện «đổi đơn vị» từ Cơ cấu tổ chức không sửa các dòng gán. Lần kiểm tra sau đọc cây mới. Nếu đơn vị đã gán không còn trên cây, lần kiểm tra đó từ chối các phạm vi trỏ vào đơn vị đó.

## Mục 3 — Hợp đồng

Kiểu API là HTTP REST và JSON theo P-api. Mọi thao tác ghi dưới đây đòi hỏi phiên hợp lệ và chính quyền được nêu. Chưa có dòng P-pagination. Danh sách vai trò và quyền của phân hệ này trả đủ các dòng quản trị.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `POST /api/permissions` | Người có `roles.manage` | Mã quyền, mã phân hệ đăng ký, mô tả | Một dòng `permission` |
| `GET /api/permissions` | Người có `roles.manage` | Không | Danh sách quyền |
| `POST /api/roles` | Người có `roles.manage` | Mã vai trò, tên hiển thị | Một dòng `role` |
| `PUT /api/roles/{id}/permissions` | Người có `roles.manage` | Tập mã quyền thay cho tập cũ | Vai trò và tập quyền mới |
| `POST /api/role-assignments` | Người có `users.manage` | Mã tài khoản, mã vai trò, `scope_level`, mã đơn vị khi mức không phải `self` | Một dòng `role_assignment` |
| `DELETE /api/role-assignments/{id}` | Người có `users.manage` | Mã dòng gán | Dòng gán không còn được dùng |
| `POST /api/access/check` | Tầng API, sau khi phiên hợp lệ | Mã tài khoản, mã quyền, và một trong hai: mã đơn vị của dòng hoặc mã hồ sơ của dòng | Cho phép, hoặc từ chối |

`POST /api/access/check` là cửa duy nhất để phân hệ khác hỏi. Phân hệ khác không đọc bảng vai trò để tự kết luận.

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| không phát sự kiện | Nhóm này không phát sự kiện. Nhóm có nhận sự kiện «đổi đơn vị» từ Cơ cấu tổ chức | — |

## Mục 4 — Dữ liệu vật lý

Feature này sở hữu `permission`, `role`, `role_permission` và `role_assignment`. Bốn bảng đã có trên mục lục của overview. Feature này không tạo bảng cho Giám sát.

**Hình 4.1** — Bảng của Phân quyền và khóa sang tài khoản.

```mermaid
erDiagram
    role ||--o{ role_permission : "gồm"
    permission ||--o{ role_permission : "nằm trong"
    role ||--o{ role_assignment : "được gán"
    account ||--o{ role_assignment : "nhận"
    permission {
        uuid id PK
        text code UK
        text module_id
        text description
    }
    role {
        uuid id PK
        text code UK
        text name
    }
    role_permission {
        uuid role_id PK
        uuid permission_id PK
    }
    role_assignment {
        uuid id PK
        uuid account_id FK
        uuid role_id FK
        text scope_level
        uuid scope_org_unit_id
        timestamptz created_at
    }
```

`account` thuộc feature `auth`. Hình chỉ vẽ khóa ngoại tới bảng đó, không kê lại cột của `account`.

### Cột `permission`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `id` | uuid | khóa chính | không | |
| `code` | text | duy nhất | không | Ví dụ `users.manage`, `roles.manage`. Mã tiếng Anh |
| `module_id` | text | | không | Mã phân hệ đăng ký quyền, ví dụ `M01` |
| `description` | text | | không | Một câu cho người quản trị |

### Cột `role`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `id` | uuid | khóa chính | không | |
| `code` | text | duy nhất | không | Mã ổn định |
| `name` | text | | không | Tên hiển thị |

### Cột `role_permission`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `role_id` | uuid | khóa chính, một phần | không | Khóa ngoại sang `role` |
| `permission_id` | uuid | khóa chính, một phần | không | Khóa ngoại sang `permission` |

### Cột `role_assignment`

| Tên | Kiểu | Khóa | Rỗng | Ghi chú |
|-----|------|------|------|---------|
| `id` | uuid | khóa chính | không | |
| `account_id` | uuid | khóa ngoại sang `account` | không | Tài khoản do Xác thực sở hữu |
| `role_id` | uuid | khóa ngoại sang `role` | không | |
| `scope_level` | text | | không | `company`, `factory`, `department`, hoặc `self` |
| `scope_org_unit_id` | uuid | | có | Bắt buộc khi mức không phải `self`. Tham chiếu logic sang đơn vị của M02, không phải khóa ngoại trong cơ sở này. Rỗng khi mức là `self` |
| `created_at` | timestamptz | | không | |

Ràng buộc: một tài khoản không có hai dòng cùng `role_id`, cùng `scope_level` và cùng `scope_org_unit_id`.

### Chỉ mục

| Bảng | Chỉ mục | Vai trò |
|------|---------|---------|
| `permission` | duy nhất trên `code` | Một mã quyền |
| `role` | duy nhất trên `code` | Một mã vai trò |
| `role_permission` | khóa chính `(role_id, permission_id)` | Một quyền trong một vai trò chỉ một lần |
| `role_assignment` | `account_id` | Lấy mọi gán của một tài khoản khi kiểm tra |
| `role_assignment` | duy nhất `(account_id, role_id, scope_level, scope_org_unit_id)` | Không gán trùng |

### Khóa ngoại sang feature khác

| Bảng nguồn | Cột | Bảng đích | Feature đích |
|------------|-----|-----------|--------------|
| `role_permission` | `role_id` | `role` | `permission` |
| `role_permission` | `permission_id` | `permission` | `permission` |
| `role_assignment` | `role_id` | `role` | `permission` |
| `role_assignment` | `account_id` | `account` | `auth` |

`scope_org_unit_id` và `account.employee_id` là tham chiếu logic. Chưa tạo khóa ngoại vì bảng đơn vị và bảng hồ sơ không thuộc mục lục của M01.

## Mục 5 — Quyết định riêng

M01-3 đã chốt là kiểm tra trên server. Các dòng dưới không đổi quyết định đó.

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| PERM-1 | Nơi giữ vai trò và quyền | Bảng `permission`, `role`, `role_permission`. Phân hệ khác đăng ký mã vào `permission` | Gắn cứng bốn vai trò `director`, `hr`, `manager`, `employee` trong mã, như prototype mục 6.5 | Mục 4.1.1 có danh mục quyền và vai trò như dữ liệu. Bốn vai trò prototype không đủ cho nhiều nhà máy |
| PERM-2 | Cách hiểu bốn mức phạm vi | `company`, `factory` và `department` trỏ một đơn vị M02. `department` gồm cả tổ hoặc chuyền khi nút được gán là tổ hoặc chuyền. `self` so hồ sơ trên tài khoản với hồ sơ của dòng | Thêm mức `team` ngoài bốn mức đã vẽ | Giữ đúng hình 4.1.1 và vẫn khóa tổ trưởng vào đúng tổ. Xem giả định A-3 |
| PERM-3 | Khi không đọc được cây đơn vị | Từ chối request có phạm vi theo đơn vị | Cho phép nếu Cơ cấu tổ chức lỗi hoặc chưa có | Mất phụ thuộc không được nới phạm vi. Mức `self` vẫn xét được vì không cần cây |

## Mục 6 — Vận hành

Ranh giới tin cậy nằm ở server, sau bước phiên của Xác thực. Trình duyệt không gửi danh sách quyền để server tin. Menu trên trình duyệt chỉ là hiển thị. `POST /api/access/check` mới là quyết định.

Feature này không giữ mật khẩu và không đọc cookie. Nó nhận mã tài khoản mà Xác thực đã xác minh. Bí mật của phiên nằm ở feature `auth`.

Feature từ chối khi:

- Phiên không được Xác thực công nhận. Trường hợp này dừng ở feature `auth`.
- Không có dòng `role_assignment` cho tài khoản.
- Không vai trò nào của tài khoản chứa mã quyền được hỏi.
- Dòng dữ liệu nằm ngoài đơn vị được gán, hoặc hồ sơ của dòng không trùng hồ sơ trên tài khoản ở mức `self`.
- Mức theo đơn vị mà cây Cơ cấu tổ chức không đọc được, hoặc đơn vị đã gán không còn trên cây.
- Gán vai trò cho tài khoản `locked`, hoặc cho người ngoài tập M01-4.

Lui lại một gán sai là xóa dòng `role_assignment`. Lui lại một quyền sai trong vai trò là thay tập quyền bằng `PUT /api/roles/{id}/permissions`. Không sửa dữ liệu của phân hệ đã lỡ trả về. Việc đó thuộc phân hệ sở hữu dữ liệu và, sau này, thuộc Giám sát.

## Xử lý feedback

Lần viết đầu, chưa có finding.

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|
