# Platform decisions

| ID | Area | Chosen | Rejected | Status | Date |
|----|------|--------|----------|--------|------|
| P-runtime | runtime | Node.js và TypeScript cho tầng ứng dụng phía server | Giữ mock API trong bộ nhớ làm runtime vận hành | accepted | 2026-12-01 |
| P-database | database | PostgreSQL — một cơ sở dữ liệu quan hệ, bảng tách theo phân hệ | Không có cơ sở dữ liệu quan hệ; giữ store trong bộ nhớ của prototype | accepted | 2026-12-01 |
| P-api | api | HTTP REST, JSON, một tầng API là điểm vào duy nhất; kiểm tra đăng nhập và quyền trước khi vào phân hệ | GraphQL, hoặc để client đọc thẳng cơ sở dữ liệu | accepted | 2026-12-01 |
| P-auth | auth | Tài khoản nội bộ (tên đăng nhập và mật khẩu), phiên do server giữ (cookie httpOnly), có hết hạn và thu hồi. Không dùng SSO ở giai đoạn 1 | SSO bắt buộc ngay giai đoạn 1 | accepted | 2026-12-01 |
