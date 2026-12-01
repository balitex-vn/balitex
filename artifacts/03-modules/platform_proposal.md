# Đề xuất nền tảng

Dùng chung cho mọi phân hệ sau khi được chấp nhận. Chưa phải quyết định đã chốt.

## Runtime

- **Khuyến nghị:** Node.js và TypeScript cho tầng ứng dụng phía server.
- **Phương án loại:** Giữ mock API trong bộ nhớ làm runtime vận hành.
- **Lý do:** Prototype hiện là React 19, Vite 7 và TypeScript; tổng quan kỹ thuật mục 2 yêu cầu một tầng API phía server mà repository chưa có. Cùng một ngôn ngữ với client hiện có. Node.js chạy được cả trên cloud và máy chủ tại chỗ, nên không chốt câu hỏi triển khai còn mở ở tổng quan nghiệp vụ, phụ lục 5.1 mục 6.

## Database

- **Khuyến nghị:** PostgreSQL — một cơ sở dữ liệu quan hệ, bảng tách theo phân hệ.
- **Phương án loại:** Không có cơ sở dữ liệu quan hệ; giữ store trong bộ nhớ của prototype.
- **Lý do:** Tổng quan kỹ thuật mục 2 (chú giải Data) đã chọn một cơ sở dữ liệu quan hệ, bảng tách theo phân hệ. Lương, kho và tồn kho FOB cần giao dịch. Tổng quan nghiệp vụ không chỉ định engine.

## API

- **Khuyến nghị:** HTTP REST, JSON, một tầng API là điểm vào duy nhất; kiểm tra đăng nhập và quyền trước khi vào phân hệ.
- **Phương án loại:** GraphQL, hoặc để client đọc thẳng cơ sở dữ liệu.
- **Lý do:** Hình 2.1 và chú giải tầng API trong tổng quan kỹ thuật ghi REST, xác thực và kiểm tra quyền, và một điểm vào duy nhất.

## Auth

- **Khuyến nghị:** Tài khoản nội bộ (tên đăng nhập và mật khẩu), phiên do server giữ (cookie httpOnly), có hết hạn và thu hồi. Không dùng SSO ở giai đoạn 1.
- **Phương án loại:** SSO bắt buộc ngay giai đoạn 1.
- **Lý do:** `decisions.md` D-14 giữ đăng nhập tài khoản nội bộ; D-15 đã loại SSO bắt buộc giai đoạn 1. Mục 4.1.1 mô tả phiên hết hạn và thu hồi. Quy tắc công nhân không có tài khoản (tổ trưởng nhập thay) là quy tắc nghiệp vụ, không đổi cơ chế xác thực này.

Conflicts: None
