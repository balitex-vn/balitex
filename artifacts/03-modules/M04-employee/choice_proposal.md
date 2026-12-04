# Choice proposal

Open: 4

Does not ask runtime, database, API style, or the auth mechanism. Those are the accepted platform rows.

## Module

| ID | Decision | Recommended | Rejected | Why | Features |
|----|----------|-------------|----------|-----|----------|
| M-employee-changed-event | How other modules learn that an employee record changed | Publish domain event `employee.changed` after commit on create or update of core profile (payload: `employee_id`, `change_type`, `occurred_at`). | No event in M04: consumers poll `GET /employees` or read on demand only. | Technical overview links Hồ sơ nhân sự to Chấm công, Sản xuất, and the event bus for điều chuyển / nghỉ việc. | employee-profile |

## Feature: employee-profile

| ID | Decision | Recommended | Rejected | Why |
|----|----------|-------------|----------|-----|
| F-employee-profile-code | Business employee code (`employees.code`) | System-generated `NV-{4-digit}` sequence on create; immutable; shown in UI and linked from M01 `users.employee_id` by matching this code string. | Caller supplies `code` on `POST /employees`; no auto sequence. | Giảm trùng mã và khớp mẫu `NV-1024` đã dùng ở M01 preview; HR không cần tự đặt mã khi tạo nhanh. |
| F-employee-profile-placement | Current org unit and position on the profile | Nullable `org_unit_id` and `position_id` on `employees` for the current assignment; updated via `PATCH /employees/{id}` in this feature. | Leave both null in M04; placement only in deferred `employment` feature. | Danh sách nhân sự và phân quyền phạm vi cần biết đơn vị hiện tại trước khi thiết kế hợp đồng / điều chuyển chi tiết. |
| F-employee-profile-national-id | National ID (CCCD) uniqueness | Unique partial index on `national_id` where not null; API rejects duplicate with client-safe message. | No uniqueness constraint in M04; duplicates allowed until a later pass. | CCCD là định danh pháp lý; trùng trên hồ sơ là lỗi nghiệp vụ thường gặp. |