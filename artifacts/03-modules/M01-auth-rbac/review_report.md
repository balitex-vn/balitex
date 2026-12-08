# Review report

## Review Report

### Artifact Reviewed
- Type: Module Design
- Producer: architecture-agent
- Summary: Bản nháp M01 `auth-rbac` cho overview, `auth`, và `permission`. Nhóm `audit` không có file.

### Verdict
PASS_WITH_NOTES

### Critical (must fix before proceeding)
Không có.

### Warnings (should fix)
Không có.

### Suggestions (nice to have)
1. Mục lục của cả ba file dùng neo `#tom-tat` và `#s1`…`#s6` trong khi heading không gắn các id đó. Skeleton của template ghi các neo này. Writer có thể gắn id khi ghi bản giao.
2. `A-id` và `A-time` trên overview, `A-password-hash` và `A-signing-key` trên `auth`, và `A-org-tree` trên `permission` vẫn `chưa chốt`. Bản nháp không chọn giá trị thay cho người dùng. Không chặn gate.
3. Liên kết nghiệp vụ trỏ tới phần 3, vì thẻ M01 trong tổng quan nghiệp vụ không có id riêng.

### Checklist Coverage
- Module Design: 15/15
- Items failed: không có

### Re-review Criteria
Không có mục phải sửa để qua gate. Gate đã là PASS_WITH_NOTES.

### Rubric scores — module overview
| Dimension | Score (0–max) | Max | Notes |
|-----------|---------------|-----|-------|
| D1 Traceability | 24 | 25 | Đủ ba nhóm 4.1.1. Trạng thái khớp `scope.features`. Không chép đoạn nguồn. |
| D2 Platform fit | 19 | 20 | Trích `P-runtime`, `P-database`, `P-api`, `P-auth` bằng ID. Mục 3 chỉ có `M-permission-check`, một phương án loại, không chép giá trị công nghệ của các dòng `P-*`. Ba quyết định riêng của `auth` không nằm ở overview. |
| D3 Data ownership | 25 | 25 | ER có thực thể cho Xác thực, Phân quyền, và hai thực thể Giám sát không thuộc tính. Mục lục bảy bảng đang làm, mỗi bảng một chủ, không có cột. |
| D4 Scope | 15 | 15 | Không có schema cho `audit`. Láng giềng trên hình là Cơ cấu tổ chức, đúng mục 4. |
| D5 Template readiness | 14 | 15 | Có mục 1–5, locale `vi`. Lần đầu có bảng xử lý phản hồi. Neo mục lục chưa khớp heading. |
| **Overall** | **97** | **100** | |

### Rubric scores — auth
| Dimension | Score (0–max) | Max | Notes |
|-----------|---------------|-----|-------|
| D1 Traceability | 19 | 20 | Đúng nhóm Xác thực, đúng `features/auth/feature_draft.md`. Ba node của nhóm có trong mục 1. Liên kết tới overview. |
| D2 Stack | 18 | 20 | Mục 5 có `F-auth-access-ttl`, `F-auth-refresh`, `F-auth-lockout`, mỗi dòng một phương án loại, khớp `choices.accepted`. Không lặp `M-permission-check` thành một giá trị khác. Thuật toán băm và nơi giữ khóa ký để `chưa chốt`. |
| D3 Physical data | 24 | 25 | Cột, khóa, chỉ mục chỉ của `users` và `refresh_tokens`. Cả hai có trên mục lục overview. `employee_id` không khai khóa ngoại tới bảng chưa có. |
| D4 Behavior | 19 | 20 | Luồng đăng nhập, làm mới, thu hồi, và các từ chối cụ thể. Mục 6 có ranh giới tin cậy. |
| D5 Template readiness | 14 | 15 | Có mục 1–6, locale `vi`. Neo mục lục chưa khớp heading. |
| **Overall** | **94** | **100** | |

### Rubric scores — permission
| Dimension | Score (0–max) | Max | Notes |
|-----------|---------------|-----|-------|
| D1 Traceability | 19 | 20 | Đúng nhóm Phân quyền, đúng `features/permission/feature_draft.md`. Bốn node của nhóm có trong mục 1. |
| D2 Stack | 18 | 20 | Mục 5 không thêm dòng. Cách đọc quyền trích `M-permission-check`, không chép câu đã chọn và không chọn giá trị khác. |
| D3 Physical data | 24 | 25 | Năm bảng khớp mục lục, một chủ. Khóa ngoại sang `users` ghi rõ feature `auth`. `org_unit_id` không phải khóa ngoại. Sơ đồ không kê cột của `users`. |
| D4 Behavior | 18 | 20 | Hợp đồng gán vai trò và phạm vi, lỗi từ chối, ranh giới tin cậy ở mục 6. Mở rộng đơn vị con còn `A-org-tree`. |
| D5 Template readiness | 14 | 15 | Có mục 1–6, locale `vi`. Neo mục lục chưa khớp heading. |
| **Overall** | **93** | **100** | |

### Module gate
PASS_WITH_NOTES

Mỗi file đạt ngưỡng 75, không chiều nào dưới 60, không có Critical. Kiểm tra chéo: đủ draft `auth` và `permission`, không có draft `audit`, mục lục bảng khớp schema, khóa ngoại trỏ tới `users` trên mục lục.

### Retry routing
- Primary: A
- Rationale: Không retry. Gate PASS_WITH_NOTES. Bước sau là Security vì `security.required` là true.
