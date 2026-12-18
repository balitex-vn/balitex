# M04 — Hồ sơ lõi

## Mục lục

- [Tóm tắt](#tom-tat)
- [1. Nguồn](#s1)
- [2. Luồng](#s2)
- [3. Hợp đồng](#s3)
- [4. Dữ liệu vật lý](#s4)
- [5. Quyết định riêng](#s5)
- [6. Vận hành](#s6)

<a id="tom-tat"></a>

## Tóm tắt

<div class="conclusion-panel">
<div class="conclusion-header">Việc của nhóm này</div>
<div class="conclusion-body">
<p class="conclusion-lead">Nhóm <strong>Hồ sơ lõi</strong> duy trì bảng <code>employees</code> theo mẫu Balitex Database v4 (sheet <code>1_HoSo_NhanSu</code>): định danh, liên hệ, CCCD, đơn vị tổ chức, chức danh/chức vụ, quản lý, mốc lao động, ảnh chụp lương-phụ cấp-BHXH, ngân hàng/thuế, và <strong>tải lên tài liệu đính kèm</strong> (bản scan CCCD, file HĐLĐ). Mã nhân viên đề xuất <code>BL-{4-digit}</code> immutable.</p>
<p class="conclusion-lead">Mục tiêu backend: tham số chấm công/phép tách M05/M06 khỏi bảng <code>employees</code> lõi. <strong>Prototype</strong> vẫn giữ <code>timekeeperId</code>, <code>shiftId</code>, <code>annualLeaveQuota</code> trên JSON nhân viên để demo. Hợp đồng lịch sử dạng bảng, người phụ thuộc, chứng chỉ, cấp phát tài sản thuộc feature hoãn.</p>
</div>
</div>

<a id="s1"></a>

## Mục 1 — Nguồn

Đúng nhóm mục 4.1.4 **Hồ sơ lõi** (cá nhân · liên hệ · CCCD) mở rộng theo tài liệu khách hàng.

- [Tổng quan phân hệ](../../module_overview.md)
- [Tổng quan kỹ thuật §4.1.4](../../../../02-technical-overview/technical_overview.md#s41-4)
- [Inputs sheet 1](../../inputs/ho_so_nhan_su_balitex_database_v4.md)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`. Phân hệ: `M-employee-changed-event`. Hợp đồng REST theo [`api_contract.md`](../../../A-foundation/api_contract.md).

| Node trong nhóm | Việc (theo inputs v4) |
|-----------------|------------------------|
| Cá nhân | Họ tên, tên gọi, giới tính, sinh, quê, quốc tịch, dân tộc, CCCD |
| Liên hệ | Điện thoại, email công/việc, địa chỉ thường trú/tạm trú, liên hệ khẩn cấp |
| CCCD | Số, ngày/nơi cấp; unique partial |
| (mở rộng lõi) | Đơn vị (`org_unit_id`), chức danh, cấp quản lý, QL trực tiếp/gián tiếp, địa điểm làm việc, loại/trạng thái lao động, mốc ngày, ảnh chụp lương &amp; phụ cấp &amp; BHXH, tài khoản ngân hàng, MST/BHXH |
| Tài liệu đính kèm | Nhiều file / loại (CCCD nhiều ảnh, HĐLĐ, giấy tờ khác); metadata `employee_documents` |

Chọn đơn vị: client gửi `org_unit_id` (uuid M02); hiển thị `org_units.code` (ví dụ <code>BL6-MAY01</code>). Kiểm tra đơn vị active. Cấp khối/nhà máy/bộ phận trả trong `org_placement_labels` (read-only).

M01: `users.employee_id` tùy chọn = chuỗi `employees.code`. Quyền: `employees.view`, `employees.manage`; trường lương/BHXH chỉ vai trò HR/C&amp;B đọc hoặc `employees.manage`.

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Tạo hồ sơ (wizard)</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["POST /employees"]
    CODE["Allocate next BL-xxxx"]
    V1["Validate identity and national_id"]
    V2["Validate org_unit and managers"]
    V3["Validate compensation and enums"]
    INS["Insert employees"]
    OK["Return employee plus org_placement_labels"]

    REQ --> CODE --> V1 --> V2 --> V3
    V1 -->|reject| ERR["400 emp_001 or 409 emp_002"]
    V2 --> ERR
    V3 --> ERR
    V3 --> INS --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.2</strong> — Cập nhật theo tab</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["PATCH /employees/id"]
    VAL["Validate patch group: identity | contact | placement | employment | compensation"]
    UPD["Update row; touch updated_at"]
    OK["Return employee"]

    REQ --> VAL -->|reject| ERR["400 or 409"]
    VAL --> UPD --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.3</strong> — Lưu trữ</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["PATCH ... employment_status terminated or is_active false"]
    UPD["Set last_working_on if missing; is_active false"]
    OK["Return employee"]
    REQ --> UPD --> OK
```

</div>

Lỗi thường gặp: trùng CCCD (`emp_002`), đơn vị không active (`emp_001`), quản lý trỏ nhân viên không tồn tại (`emp_003`), file tài liệu không hợp lệ (`emp_004`), vượt dung lượng (`emp_005`).


<p class="diagram-caption"><strong>Hình 2.4</strong> — Tải tài liệu đính kèm</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["POST /employees/id/documents"]
    V1["Validate document_type and file"]
    STO["Store blob on uploads volume"]
    INS["Insert employee_documents"]
    OK["Return document metadata"]

    REQ --> V1 -->|reject| ERR["400 emp_004 or emp_005"]
    V1 --> STO --> INS --> OK
```

</div>

**UI (sau đăng nhập):** route **`/hr`** — danh sách nhân viên (`CrudDataTable`: tìm kiếm global, bộ lọc facet trên cột, chọn hiển thị cột; mặc định ẩn `resigned` / `is_active=false` qua `rowFilter`). **Thêm** / **Sửa hồ sơ** mở **dialog** trên cùng màn; form = **wizard 5 tab** trong dialog (`profile` → `placement` → `employment` → `payroll` → `attachments`: hồ sơ/định danh+liên hệ, vị trí, lao động, lương &amp; BHXH, tài liệu). Footer: **Quay lại** / **Tiếp** theo tab; **Lưu** luôn hiện (POST/PUT mock). Chuyển tab / **Tiếp** không chặn field bắt buộc; **Lưu** ở mọi bước — nếu thiếu required thì mở đúng tab, toast theo nhóm và focus field đầu tiên (thứ tự wizard). **Xem chi tiết**: click hàng hoặc sau lưu → dialog cố định, **tab** cùng sáu nhóm (đọc-only; nút **Sửa hồ sơ** khi có `employees.manage`). Cột thao tác: menu **⋮** (luôn hiện khi có quyền quản lý). Tài liệu đính kèm: upload trong form, toast khi lưu. URL cũ `/hr/new`, `/hr/{id}`, `/hr/{id}/edit` chỉ chuyển về `/hr` và mở dialog. Preview HTML: `ui-preview/employee-profile/`; map app ↔ artifact: [`APP_UI_MAP.md`](../../APP_UI_MAP.md). Dữ liệu mẫu: BL-0001…BL-0003 từ inputs. **Nghỉ việc / lưu trữ** trong prototype: đổi trạng thái **Nghỉ việc** trong form (không dialog lưu trữ riêng). Che lương theo vai trò: spec §6; app prototype hiện hiển thị đủ tab lương.

<a id="s3"></a>

## Mục 3 — Hợp đồng

Theo [`api_contract.md`](../../../A-foundation/api_contract.md). Phân trang `page`, `page_size`, `total`.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `GET /employees` | `employees.view` | `q`, `org_unit_id`, `employment_status`, `division_filter` (production \| non_production), `active_only` | Trang + `org_placement_labels` mỗi dòng |
| `GET /employees/{id}` | `employees.view` | — | Một nhân viên đầy đủ |
| `POST /employees` | `employees.manage` | Nhóm trường §4 (tối thiểu: `full_name`, `gender`, `date_of_birth`, `personal_phone`, `org_unit_id`, `job_title`, `employment_type`, `employment_status`, `joined_on`, `work_location`, `salary_type`, `base_salary_amount`, `insurance_regime`) | Bản ghi mới có `code` |
| `PATCH /employees/{id}` | `employees.manage` | Một hoặc nhiều nhóm trường; không `code` | Bản ghi cập nhật |
| `GET /employees/{id}/documents` | `employees.view` | `document_type` (optional) | Danh sách tài liệu đính kèm |
| `POST /employees/{id}/documents` | `employees.manage` | `multipart`: `file`, `document_type` (`national_id_scan` | `labor_contract` | `other`), `title` (bắt buộc khi `other`) | Metadata + link tải; không giới hạn 1 file / loại |
| `DELETE /employees/{id}/documents/{document_id}` | `employees.manage` | — | Xóa metadata và file trên volume |

| Mã | HTTP | Ý nghĩa |
|----|------|---------|
| `emp_001` | 400 | Dữ liệu/enum không hợp lệ hoặc tham chiếu org/manager không active |
| `emp_002` | 409 | Trùng `national_id` |
| `emp_003` | 400 | `line_manager_id` / `dotted_line_manager_id` không hợp lệ |
| `emp_004` | 400 | File tài liệu: MIME/loại không cho phép |
| `emp_005` | 400 | File tài liệu vượt dung lượng tối đa |

Không phát domain event (`M-employee-changed-event`).

Response mở rộng (trong `data`):

```json
{
  "org_placement_labels": {
    "division_type": "production",
    "unit_name": "Nhà máy BL6",
    "sub_department": "Chuyền May 01"
  }
}
```

Giá trị map từ metadata M02 (segment/unit_type/name), không lưu trên `employees`.

<a id="s4"></a>

## Mục 4 — Dữ liệu vật lý

<div class="callout callout-warning">
<div class="callout-title">Hai lớp tài liệu</div>
<ul>
<li><strong>Mục tiêu PostgreSQL</strong> (bảng dưới): <code>snake_case</code>, <code>uuid</code>, volume upload — cho backend Nest chưa triển khai.</li>
<li><strong>Prototype hiện trạng</strong>: JSON <code>camelCase</code> qua mock API (<code>employees</code>, <code>employee-documents</code>); field list và collection → <a href="../../PROTOTYPE_SCHEMA.md"><code>PROTOTYPE_SCHEMA.md</code></a>, type <code>Employee</code> trong <code>src/lib/hr/types.ts</code>.</li>
</ul>
</div>

```mermaid
erDiagram
    employees ||--o{ employee_documents : has
    employee_documents {
        uuid id PK
        uuid employee_id FK
        text document_type
        text storage_key
        text original_filename
        text content_type
        bigint byte_size
    }
    employees {
        uuid id PK
        text code UK
        text full_name
        text preferred_name
        text gender
        date date_of_birth
        uuid org_unit_id FK
        uuid line_manager_id FK
        text employment_status
        bigint base_salary_amount
        boolean is_active
    }
```

### Bảng `employees`

(Nhóm cột ánh xạ từ inputs sheet <code>1_HoSo_NhanSu</code> — kiểu PostgreSQL; cột <strong>Mô tả</strong> theo dòng tiêu đề Excel, <strong>Ghi chú kỹ thuật</strong> theo quyết định feature và API.)

<table class="schema-table">
<thead><tr><th>Cột</th><th>Kiểu</th><th>Khóa</th><th>Rỗng</th><th>Mô tả</th><th>Ghi chú kỹ thuật</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td><code>uuid</code></td><td>PK</td><td>không</td><td>Định danh nội bộ của bản ghi hồ sơ</td><td>Ổn định cho FK cross-module; khác <code>code</code> hiển thị</td></tr>
<tr><td><code>code</code></td><td><code>text</code></td><td>UK</td><td>không</td><td>Mã nhân viên Balitex (sheet <code>employee_id</code>)</td><td><code>BL-{4-digit}</code> tự sinh, immutable; M01 <code>users.employee_id</code> có thể trỏ chuỗi này</td></tr>
<tr><td><code>full_name</code></td><td><code>text</code></td><td></td><td>không</td><td>Họ và tên khai sinh theo giấy tờ</td><td>Tab Định danh</td></tr>
<tr><td><code>preferred_name</code></td><td><code>text</code></td><td></td><td>có</td><td>Tên gọi khác / biệt danh</td><td>Tab Định danh</td></tr>
<tr><td><code>gender</code></td><td><code>text</code></td><td></td><td>không</td><td>Giới tính</td><td><code>male</code>, <code>female</code>, <code>other</code>; map danh mục sheet 7</td></tr>
<tr><td><code>date_of_birth</code></td><td><code>date</code></td><td></td><td>không</td><td>Ngày sinh</td><td>Tab Định danh</td></tr>
<tr><td><code>place_of_birth</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi sinh / quê quán</td><td>Tab Định danh</td></tr>
<tr><td><code>nationality</code></td><td><code>text</code></td><td></td><td>có</td><td>Quốc tịch</td><td>Mặc định <code>VN</code></td></tr>
<tr><td><code>ethnicity</code></td><td><code>text</code></td><td></td><td>có</td><td>Dân tộc</td><td>Tab Định danh</td></tr>
<tr><td><code>national_id</code></td><td><code>text</code></td><td></td><td>không</td><td>Số CCCD / hộ chiếu</td><td>Unique (<code>emp_002</code>); không log đầy đủ</td></tr>
<tr><td><code>national_id_issued_on</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày cấp CCCD</td><td>Sheet <code>id_issue_date</code></td></tr>
<tr><td><code>national_id_issued_at</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi cấp CCCD</td><td>Sheet <code>id_issue_place</code></td></tr>
<tr><td><code>personal_phone</code></td><td><code>text</code></td><td></td><td>không</td><td>SĐT cá nhân</td><td>Tab Liên hệ</td></tr>
<tr><td><code>work_email</code></td><td><code>text</code></td><td></td><td>có</td><td>Email công việc</td><td>Tab Liên hệ</td></tr>
<tr><td><code>personal_email</code></td><td><code>text</code></td><td></td><td>có</td><td>Email cá nhân</td><td>Tab Liên hệ</td></tr>
<tr><td><code>permanent_address</code></td><td><code>text</code></td><td></td><td>có</td><td>Địa chỉ thường trú</td><td>Tab Liên hệ</td></tr>
<tr><td><code>current_address</code></td><td><code>text</code></td><td></td><td>có</td><td>Địa chỉ tạm trú hiện tại</td><td>Tab Liên hệ</td></tr>
<tr><td><code>emergency_contact</code></td><td><code>text</code></td><td></td><td>có</td><td>Liên hệ khẩn cấp</td><td>Định dạng gợi ý: Tên — quan hệ — SĐT</td></tr>
<tr><td><code>org_unit_id</code></td><td><code>uuid</code></td><td>FK mềm</td><td>không</td><td>Mã đơn vị tổ chức (chọn danh sách M02)</td><td>→ <code>org_units.id</code>; hiển thị <code>org_units.code</code> (ví dụ <code>BL6-MAY01</code>); đơn vị phải active (<code>emp_001</code>)</td></tr>
<tr><td><code>position_id</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Liên kết chức danh chuẩn (nếu dùng danh mục M02)</td><td>→ <code>positions.id</code>; bổ sung cho <code>job_title</code> tự do</td></tr>
<tr><td><code>job_title</code></td><td><code>text</code></td><td></td><td>không</td><td>Vị trí công việc (chuyên môn)</td><td>Sheet <code>job_title_list</code>; tab Vị trí</td></tr>
<tr><td><code>management_role</code></td><td><code>text</code></td><td></td><td>có</td><td>Chức vụ / cấp bậc quản lý</td><td>Sheet <code>mgmt_role_list</code>; tab Vị trí</td></tr>
<tr><td><code>job_grade</code></td><td><code>text</code></td><td></td><td>có</td><td>Ngạch / bậc lương</td><td>Ví dụ E1, M2, S3 trong inputs</td></tr>
<tr><td><code>line_manager_id</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Quản lý trực tiếp</td><td>→ <code>employees.id</code>; mã BL hiển thị từ <code>code</code>; <code>emp_003</code> nếu không tồn tại</td></tr>
<tr><td><code>dotted_line_manager_id</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Quản lý gián tiếp</td><td>→ <code>employees.id</code>; sheet <code>dotted_manager_id</code></td></tr>
<tr><td><code>work_location</code></td><td><code>text</code></td><td></td><td>không</td><td>Địa điểm làm việc</td><td>Ví dụ Văn phòng chính, Nhà máy BL6</td></tr>
<tr><td><code>employment_type</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại hình làm việc</td><td><code>full_time</code>, <code>part_time</code>, <code>contractor</code>, …; map <code>emp_type_list</code></td></tr>
<tr><td><code>employment_status</code></td><td><code>text</code></td><td></td><td>không</td><td>Trạng thái làm việc hiện tại</td><td><code>probation</code>, <code>official</code>, <code>terminated</code>, …; map <code>emp_status_list</code></td></tr>
<tr><td><code>joined_on</code></td><td><code>date</code></td><td></td><td>không</td><td>Ngày gia nhập công ty</td><td>Sheet <code>join_date</code>; tab Lao động</td></tr>
<tr><td><code>probation_ends_on</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày kết thúc thử việc</td><td>Sheet <code>probation_end_date</code></td></tr>
<tr><td><code>made_official_on</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày vào chính thức</td><td>Sheet <code>official_date</code></td></tr>
<tr><td><code>last_working_on</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày nghỉ việc chính thức</td><td>Sheet <code>last_working_date</code>; điền khi lưu trữ</td></tr>
<tr><td><code>termination_reason</code></td><td><code>text</code></td><td></td><td>có</td><td>Lý do nghỉ việc</td><td>Tab Lao động / lưu trữ</td></tr>
<tr><td><code>salary_type</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại lương (thời gian / khoán)</td><td><code>time_gross</code>, <code>piece_rate</code>, …; map <code>salary_type_list</code>; ảnh chụp hiện tại (<code>F-employee-profile-comp-snapshot</code>)</td></tr>
<tr><td><code>base_salary_amount</code></td><td><code>bigint</code></td><td></td><td>không</td><td>Mức lương cơ bản / định mức</td><td>VND; sheet <code>base_salary</code>; quyền HR/C&amp;B</td></tr>
<tr><td><code>social_insurance_salary_amount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Mức lương đóng BHXH</td><td>VND; sheet <code>si_salary</code></td></tr>
<tr><td><code>allowance_lunch_amount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp ăn trưa</td><td>VND; sheet <code>allowance_lunch</code></td></tr>
<tr><td><code>allowance_transport_amount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp xăng xe / đi lại</td><td>VND; sheet <code>allowance_transport</code></td></tr>
<tr><td><code>allowance_phone_amount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp điện thoại</td><td>VND; sheet <code>allowance_phone</code></td></tr>
<tr><td><code>allowance_other_amount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp khác (độc hại, trách nhiệm, …)</td><td>VND; sheet <code>allowance_other</code></td></tr>
<tr><td><code>bank_account_no</code></td><td><code>text</code></td><td></td><td>không</td><td>Số tài khoản ngân hàng nhận lương</td><td>Không log đầy đủ; tab Lương &amp; BHXH</td></tr>
<tr><td><code>bank_name</code></td><td><code>text</code></td><td></td><td>không</td><td>Tên ngân hàng</td><td>Tab Lương &amp; BHXH</td></tr>
<tr><td><code>bank_branch</code></td><td><code>text</code></td><td></td><td>có</td><td>Chi nhánh ngân hàng</td><td>Tab Lương &amp; BHXH</td></tr>
<tr><td><code>personal_tax_id</code></td><td><code>text</code></td><td></td><td>có</td><td>Mã số thuế cá nhân</td><td>Sheet <code>personal_tax_id</code></td></tr>
<tr><td><code>social_insurance_no</code></td><td><code>text</code></td><td></td><td>có</td><td>Mã số BHXH</td><td>Sheet <code>social_insurance_no</code></td></tr>
<tr><td><code>hospital_registration_code</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi đăng ký KCB ban đầu</td><td>Sheet <code>hospital_reg_code</code></td></tr>
<tr><td><code>insurance_regime</code></td><td><code>text</code></td><td></td><td>không</td><td>Chế độ đóng BHXH</td><td><code>full</code>, …; map <code>insurance_list</code></td></tr>
<tr><td><code>is_active</code></td><td><code>boolean</code></td><td></td><td>không</td><td>Hồ sơ còn hiệu lực (chưa lưu trữ)</td><td><code>false</code> khi nghỉ / lưu trữ; lọc <code>active_only</code></td></tr>
<tr><td><code>created_at</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm tạo bản ghi</td><td>Hệ thống</td></tr>
<tr><td><code>updated_at</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm cập nhật gần nhất</td><td>Touch mỗi PATCH hợp lệ</td></tr>
</tbody>
</table>

<p class="diagram-caption"><strong>Bảng 4.1</strong> — Cột Excel không lưu trên <code>employees</code> (chỉ đọc qua M02)</p>

<table class="schema-table">
<thead><tr><th>Cột inputs (sheet 1)</th><th>Mô tả</th><th>Nguồn runtime</th></tr></thead>
<tbody>
<tr><td><code>division_type</code></td><td>Cấp 1: Khối hoạt động (sản xuất / phi sản xuất)</td><td><code>org_placement_labels.division_type</code></td></tr>
<tr><td><code>unit_name</code></td><td>Cấp 2: Ban GĐ / nhà máy / phòng ban</td><td><code>org_placement_labels.unit_name</code></td></tr>
<tr><td><code>sub_department</code></td><td>Cấp 3: Bộ phận / xưởng / tổ</td><td><code>org_placement_labels.sub_department</code></td></tr>
</tbody>
</table>

<p class="diagram-caption"><strong>Bảng 4.2</strong> — Cột sheet 1 không map vào <code>employees</code> (phân hệ khác)</p>

<table class="schema-table">
<thead><tr><th>Cột inputs (sheet 1)</th><th>Mô tả</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td><code>timekeeper_id</code></td><td>Mã máy / thẻ chấm công</td><td>M05 khi backend chốt — prototype vẫn có <code>timekeeperId</code>, <code>shiftId</code>, <code>shiftName</code> trên <code>employees</code> (demo)</td></tr>
<tr><td><code>shift_policy</code></td><td>Chính sách ca</td><td>M05/M06 — prototype dùng <code>shiftId</code> tham chiếu <code>shifts</code></td></tr>
<tr><td><code>annual_leave_quota</code>, <code>carry_over_leave</code></td><td>Định mức / phép tồn</td><td>M06 khi backend chốt — prototype: <code>annualLeaveQuota</code>, <code>carryOverLeave</code> trên row nhân viên</td></tr>
</tbody>
</table>

### Bảng `employee_documents`

Metadata file đính kèm. Một nhân viên có nhiều dòng cùng `document_type` (ví dụ CCCD mặt trước và mặt sau). **Prototype:** collection `employee-documents` với `fileName` (không volume); **mục tiêu:** file nhị phân trên volume Docker (`uploads/employees/{employee_id}/`). Lịch sử HĐLĐ bảng `employment_contracts` vẫn feature `employment`; tab **Tài liệu** cho scan CCCD và bản HĐLĐ đính kèm.

<table class="schema-table">
<thead><tr><th>Cột</th><th>Kiểu</th><th>Khóa</th><th>Rỗng</th><th>Mô tả</th><th>Ghi chú kỹ thuật</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td><code>uuid</code></td><td>PK</td><td>không</td><td>Định danh bản ghi tài liệu</td><td></td></tr>
<tr><td><code>employee_id</code></td><td><code>uuid</code></td><td>FK</td><td>không</td><td>Nhân viên sở hữu file</td><td>→ <code>employees.id</code></td></tr>
<tr><td><code>document_type</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại tài liệu</td><td><code>national_id_scan</code>, <code>labor_contract</code>, <code>other</code>; nhiều bản ghi / loại</td></tr>
<tr><td><code>title</code></td><td><code>text</code></td><td></td><td>có</td><td>Tên hiển thị / mô tả ngắn</td><td>Bắt buộc khi <code>other</code>; gợi ý CCCD: Mặt trước / Mặt sau</td></tr>
<tr><td><code>storage_key</code></td><td><code>text</code></td><td></td><td>không</td><td>Đường dẫn trên volume</td><td>Không URL public trần</td></tr>
<tr><td><code>original_filename</code></td><td><code>text</code></td><td></td><td>không</td><td>Tên file gốc</td><td></td></tr>
<tr><td><code>content_type</code></td><td><code>text</code></td><td></td><td>không</td><td>MIME đã kiểm tra</td><td>jpeg, png, pdf</td></tr>
<tr><td><code>byte_size</code></td><td><code>bigint</code></td><td></td><td>không</td><td>Kích thước (byte)</td><td>Tối đa 10 MB — <code>emp_005</code></td></tr>
<tr><td><code>uploaded_by_user_id</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Người upload</td><td>M01 <code>users.id</code></td></tr>
<tr><td><code>uploaded_at</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm upload</td><td></td></tr>
</tbody>
</table>


### Chỉ mục

<table class="schema-table">
<thead><tr><th>Bảng</th><th>Chỉ mục</th><th>Cột</th></tr></thead>
<tbody>
<tr><td><code>employees</code></td><td><code>employees_code_key</code></td><td><code>code</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_national_id_uidx</code></td><td><code>national_id</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_org_unit_idx</code></td><td><code>org_unit_id</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_active_idx</code></td><td><code>is_active</code></td></tr>
<tr><td><code>employee_documents</code></td><td><code>employee_documents_employee_idx</code></td><td><code>employee_id</code></td></tr>
<tr><td><code>employee_documents</code></td><td><code>employee_documents_type_idx</code></td><td><code>employee_id</code>, <code>document_type</code></td></tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn (đề xuất redesign) | Phương án loại | Vì sao |
|----|------------|----------------------------|----------------|--------|
| F-employee-profile-code | Mã nhân viên | <code>BL-{4-digit}</code> tự sinh immutable | <code>NV-{4-digit}</code> (job cũ) | Khớp inputs Balitex v4 và mẫu BL-0001 |
| F-employee-profile-placement | Vị trí hiện tại | <code>org_unit_id</code> bắt buộc + <code>job_title</code>, <code>management_role</code>, <code>job_grade</code>; nhãn 3 cấp chỉ đọc từ M02 | Chỉ <code>position_id</code> | Khớp sheet 1 và UX chọn mã đơn vị |
| F-employee-profile-national-id | CCCD | Unique trên <code>national_id</code> | Không unique | Định danh pháp lý |
| F-employee-profile-documents | Tài liệu đính kèm | `employee_documents`; nhiều file / loại + `other` | Một file / loại | CCCD nhiều ảnh |
| F-employee-profile-attendance-out | Chấm công trên hồ sơ | Không cột chấm công trên `employees` | Giữ cột sheet 1 | Thuộc M05/M06 |
| F-employee-profile-comp-snapshot | Lương trên hồ sơ gốc | Cột lương/phụ cấp/BHXH trên <code>employees</code> | Chỉ feature <code>employment</code> | Khách hàng gom trên bảng gốc; lịch sử HĐ vẫn hoãn |

<a id="s6"></a>

## Mục 6 — Vận hành

Không `security_sensitive`. Token bắt buộc (`P-auth`). Log không ghi đủ CCCD, số tài khoản, MST. Trường lương/BHXH che một phần trên UI cho vai trò không phải HR/C&amp;B. Phạm vi đọc theo `M-permission-check` (M01). Upload/xóa tài liệu: `employees.manage`. Không log nội dung file.
