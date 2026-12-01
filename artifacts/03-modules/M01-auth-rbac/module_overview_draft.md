# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M01 `auth-rbac` | module | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

None

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-1 | Thời hạn phiên làm việc là 12 giờ kể từ lúc đăng nhập, và 30 phút không có request hợp lệ. Hai mốc này là mặc định thiết kế cho đến khi người dùng chốt số khác. | Chưa có con số trong business overview hay technical overview. P-auth chỉ yêu cầu có hết hạn và thu hồi. | chưa chốt |
| A-2 | Slug và thư mục của phân hệ này là `auth-rbac`, theo technical overview mục 3 và mục 4.1.1. Dòng D-1 trong `decisions.md` ghi `identity-access`. Pipeline này không sửa file nguồn. | `technical_overview.md` mục 3, mục 4.1.1. `decisions.md` D-1. | đã xác nhận |

# M01 — Người dùng và Phân quyền

Cập nhật: 2026-12-01. Phân hệ `M01`, slug `auth-rbac`.

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Phạm vi](#s1)
- [2. Ranh giới](#s2)
- [3. Quyết định của phân hệ](#s3)
- [4. Dữ liệu logic](#s4)
- [5. Feature](#s5)

## Tóm tắt

| Nhóm mục 4.1 | Đang làm | Hoãn | Thực thể |
|--------------|----------|------|----------|
| 3 | 2 | 1 | 8 |

Phân hệ này sở hữu tài khoản, phiên, danh mục quyền, vai trò và việc gán vai trò kèm phạm vi dữ liệu. Phân hệ khác không tự lưu mật khẩu hay tự quyết định cho phép. Cơ cấu tổ chức cung cấp cây đơn vị để tính phạm vi. Nhật ký thao tác và nhật ký truy cập dữ liệu nhạy cảm thuộc nhóm Giám sát, hoãn ở lần thiết kế này, nên chưa có bảng.

Nền tảng đã chốt, trích `platform_decisions.md`:

| ID | Đã chọn |
|----|---------|
| P-runtime | Node.js và TypeScript cho tầng ứng dụng phía server |
| P-database | PostgreSQL — một cơ sở dữ liệu quan hệ, bảng tách theo phân hệ |
| P-api | HTTP REST, JSON, một tầng API là điểm vào duy nhất. Kiểm tra đăng nhập và quyền trước khi vào phân hệ |
| P-auth | Tài khoản nội bộ (tên đăng nhập và mật khẩu), phiên do server giữ (cookie httpOnly), có hết hạn và thu hồi. Không dùng SSO ở giai đoạn 1 |

## Mục 1 — Phạm vi

| Feature | id | Trạng thái | Đụng danh tính hoặc quyền | File |
|---------|----|------------|---------------------------|------|
| Xác thực | `auth` | đang làm | có | [features/auth/feature_draft.md](features/auth/feature_draft.md) |
| Phân quyền | `permission` | đang làm | có | [features/permission/feature_draft.md](features/permission/feature_draft.md) |
| Giám sát | `audit` | hoãn | không | không có file |

Ba liên kết nguồn:

- Business overview, phần 3, thẻ P1, và mục 2.2 dòng M01: [business_overview.md](../../01-business-discovery/business_overview.md)
- Technical overview, mục 4.1.1: [technical_overview.md](../../02-technical-overview/technical_overview.md)
- Platform: [platform_decisions.md](../platform_decisions.md)

## Mục 2 — Ranh giới

Phân hệ này sở hữu việc tạo và khóa tài khoản, kiểm tra mật khẩu, mở và thu hồi phiên, danh mục quyền theo chức năng, vai trò, và gán vai trò cùng phạm vi cho tài khoản.

Phân hệ này gọi Cơ cấu tổ chức để biết một đơn vị nằm trong cây nào khi tính phạm vi. Phân hệ này không sở hữu cây đơn vị, chức danh, hay hồ sơ nhân sự. Mã đơn vị và mã hồ sơ chỉ là tham chiếu, chưa có khóa ngoại vật lý sang bảng của phân hệ khác.

Mọi phân hệ khác gọi phân hệ này để biết phiên còn hiệu lực hay không và thao tác có được phép hay không. Các phân hệ đó không làm lại đăng nhập hay ma trận quyền.

**Hình 2.1** — Ranh giới M01. Mũi tên liền là phụ thuộc theo mục 4. Mũi tên đứt là sự kiện.

```mermaid
flowchart LR
    user["Người dùng"]
    self["Người dùng và Phân quyền"]
    org["Cơ cấu tổ chức"]
    others["Mọi phân hệ"]

    user -->|"đăng nhập"| self
    self -->|"tài khoản, quyền"| org
    org -.->|"sự kiện: đổi đơn vị"| self
    self -->|"xác thực và kiểm tra quyền"| others
```

Tên láng giềng lấy từ mục 4 và hình 4.1.1 của technical overview. Người dùng là tác nhân bên ngoài, không phải phân hệ.

## Mục 3 — Quyết định của phân hệ

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| M01-1 | Cách áp dụng P-auth cho phiên | Một bản ghi phiên trên PostgreSQL. Cookie httpOnly chỉ chứa mã phiên ngẫu nhiên. Quyền không nằm trong cookie | JWT mang danh sách quyền và để trình duyệt giữ | P-auth đã chốt phiên do server giữ, có thu hồi. Xác thực ghi bản ghi. Phân quyền đọc cùng bản ghi đó trước khi xét quyền |
| M01-2 | Thời hạn phiên, tham số của P-auth | Hết hạn tuyệt đối 12 giờ kể từ đăng nhập, và hết hạn sau 30 phút không có request hợp lệ. Request hợp lệ chỉ gia hạn mốc không hoạt động | Phiên giữ đến khi người dùng bấm đăng xuất | P-auth yêu cầu có hết hạn. Hai feature phải dùng cùng hai mốc, nếu không cửa kiểm tra quyền và cửa đăng nhập lệch nhau. Con số còn ở giả định A-1 |
| M01-3 | Cách áp dụng P-api | Với mỗi request, kiểm tra phiên trước, rồi kiểm tra quyền chức năng và phạm vi dữ liệu. Thiếu một trong hai thì từ chối, chưa gọi phân hệ đích | Chỉ ẩn mục menu trên trình duyệt | P-api yêu cầu kiểm tra đăng nhập và quyền tại tầng API. Xác thực sở hữu bước phiên. Phân quyền sở hữu bước quyền và phạm vi |
| M01-4 | Ai được có tài khoản | Cấp cho quản lý, HCNS, kế hoạch và tổ trưởng. Không cấp hàng loạt cho công nhân | Một tài khoản cho mỗi công nhân | Business overview mục 2.2 và thẻ P1. Xác thực từ chối tạo tài khoản ngoài tập này. Phân quyền chỉ gán vai trò cho tài khoản đã có |

Không có dòng cho Giám sát. Runtime, database, kiểu API và cơ chế xác thực không chọn lại.

## Mục 4 — Dữ liệu logic

**Hình 4.1** — Thực thể logic. Thực thể có hậu tố `(hoãn)` không có thuộc tính và không có bảng.

```mermaid
erDiagram
    Account ||--o{ Session : "mở"
    Account ||--o{ RoleAssignment : "nhận"
    Role ||--o{ RoleAssignment : "được gán"
    Role ||--o{ RolePermission : "gồm"
    Permission ||--o{ RolePermission : "nằm trong"
    "AuditEntry (hoãn)" ||--o{ "SensitiveAccessEntry (hoãn)" : "cùng nhóm Giám sát"
```

Hai thực thể hoãn không nối bằng cột với thực thể đang làm. Khi nhóm Giám sát được thiết kế, feature đó sẽ thêm bảng và khóa ngoại của chính nó.

| Thực thể | Feature sở hữu | Trạng thái | Ghi chú |
|----------|----------------|------------|---------|
| Account | `auth` | đang làm | Tài khoản đăng nhập |
| Session | `auth` | đang làm | Phiên do server giữ |
| Permission | `permission` | đang làm | Một quyền theo chức năng |
| Role | `permission` | đang làm | Vai trò |
| RolePermission | `permission` | đang làm | Vai trò gồm những quyền nào |
| RoleAssignment | `permission` | đang làm | Gán vai trò cho tài khoản, kèm phạm vi |
| AuditEntry (hoãn) | `audit` | hoãn | Nhật ký ai làm gì, khi nào. Không có cột |
| SensitiveAccessEntry (hoãn) | `audit` | hoãn | Nhật ký truy cập dữ liệu nhạy cảm. Không có cột |

| Bảng | Feature sở hữu | Trạng thái |
|------|----------------|------------|
| `account` | `auth` | đang làm |
| `session` | `auth` | đang làm |
| `permission` | `permission` | đang làm |
| `role` | `permission` | đang làm |
| `role_permission` | `permission` | đang làm |
| `role_assignment` | `permission` | đang làm |

Mục lục này không kê cột. Cột nằm ở file feature sở hữu bảng.

## Mục 5 — Feature

### Xác thực

Tạo và khóa tài khoản, kiểm tra mật khẩu, đổi mật khẩu, mở phiên, hết hạn và thu hồi phiên.

Bản nháp: [features/auth/feature_draft.md](features/auth/feature_draft.md). Bản giao sau này: `features/auth/feature.md`.

### Phân quyền

Giữ danh mục quyền theo chức năng, vai trò, phạm vi dữ liệu theo cây tổ chức, và việc gán vai trò cho tài khoản.

Bản nháp: [features/permission/feature_draft.md](features/permission/feature_draft.md). Bản giao sau này: `features/permission/feature.md`.

### Giám sát

| Feature | id | Trạng thái | File |
|---------|----|------------|------|
| Giám sát | `audit` | hoãn | không có file |

## Xử lý feedback

Lần viết đầu, chưa có finding.

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|
