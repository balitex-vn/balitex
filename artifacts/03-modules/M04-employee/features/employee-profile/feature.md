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
| (mở rộng lõi) | Đơn vị (`orgUnitId`), chức danh, cấp quản lý, QL trực tiếp/gián tiếp, địa điểm làm việc, loại/trạng thái lao động, mốc ngày, ảnh chụp lương &amp; phụ cấp &amp; BHXH, tài khoản ngân hàng, MST/BHXH |
| Tài liệu đính kèm | Nhiều file / loại (CCCD nhiều ảnh, HĐLĐ, giấy tờ khác); metadata `employee_documents` |

Chọn đơn vị: client gửi `orgUnitId` (uuid M02); hiển thị `org_units.code` (ví dụ <code>BL6-MAY01</code>). Kiểm tra đơn vị active. Cấp khối/nhà máy/bộ phận trả trong `orgPlacementLabels` (read-only).

M01: `users.employeeId` tùy chọn = chuỗi `employees.code`. Quyền: `employees.view`, `employees.manage`; trường lương/BHXH chỉ vai trò HR/C&amp;B đọc hoặc `employees.manage`.

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Tạo hồ sơ (wizard)</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["POST /employees"]
    CODE["Allocate next BL-xxxx"]
    V1["Validate identity and nationalId"]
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
    UPD["Update row; touch updatedAt"]
    OK["Return employee"]

    REQ --> VAL -->|reject| ERR["400 or 409"]
    VAL --> UPD --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.3</strong> — Lưu trữ</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
flowchart TB
    REQ["PATCH ... employmentStatus terminated or isActive false"]
    UPD["Set lastWorkingOn if missing; isActive false"]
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
    V1["Validate documentType and file"]
    STO["Store blob on uploads volume"]
    INS["Insert employee_documents"]
    OK["Return document metadata"]

    REQ --> V1 -->|reject| ERR["400 emp_004 or emp_005"]
    V1 --> STO --> INS --> OK
```

</div>

**UI (sau đăng nhập):** route **`/hr`** — danh sách nhân viên (`CrudDataTable`: tìm kiếm global, bộ lọc facet trên cột, chọn hiển thị cột; phân trang server). **Thêm** / **Sửa hồ sơ** mở **dialog** trên cùng màn; form = **wizard 5 tab** trong dialog (`profile` → `placement` → `employment` → `payroll` → `attachments`: hồ sơ/định danh+liên hệ, vị trí, lao động, lương &amp; BHXH, tài liệu). Footer: **Quay lại** / **Tiếp** theo tab; **Lưu** luôn hiện (POST/PATCH `balitex-api`). Chuyển tab / **Tiếp** không chặn field bắt buộc; **Lưu** ở mọi bước — nếu thiếu required thì mở đúng tab, toast theo nhóm và focus field đầu tiên (thứ tự wizard). **Xem chi tiết**: click hàng hoặc sau lưu → dialog cố định, **tab** cùng nhóm (đọc-only; nút **Sửa hồ sơ** khi có `employees.manage`). Cột thao tác: menu **⋮** (luôn hiện khi có quyền quản lý). Tài liệu đính kèm: upload trong form (presigned R2), toast khi lưu. URL cũ `/hr/new`, `/hr/{id}`, `/hr/{id}/edit` chỉ chuyển về `/hr` và mở dialog. Preview HTML: `ui-preview/employee-profile/`; map app ↔ artifact: [`APP_UI_MAP.md`](../../APP_UI_MAP.md). Dữ liệu mẫu: BL-0001…BL-0003 từ inputs. **Nghỉ việc / lưu trữ** trong prototype: đổi trạng thái **Nghỉ việc** trong form (không dialog lưu trữ riêng). Che lương theo vai trò: spec §6; app prototype hiện hiển thị đủ tab lương.

<a id="s3"></a>

## Mục 3 — Hợp đồng

Theo [`api_contract.md`](../../../A-foundation/api_contract.md). Phân trang `page`, `pageSize`, `total`.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `GET /employees` | `employees.view` | `q`, `orgUnitId`, `status`, `divisionFilter` (production \| non_production), `activeOnly` | Trang + `orgPlacementLabels` mỗi dòng |
| `GET /employees/{id}` | `employees.view` | — | Một nhân viên đầy đủ |
| `POST /employees` | `employees.manage` | Nhóm trường §4 (tối thiểu: `name`, `gender`, `birthDate`, `phone`, `orgUnitId`, `jobTitle`, `employmentType`, `status`, `hireDate`, `workLocation`, `salaryType`, `baseSalaryGross`, `socialInsuranceMode`) | Bản ghi mới có `code` |
| `PATCH /employees/{id}` | `employees.manage` | Một hoặc nhiều nhóm trường; không `code` | Bản ghi cập nhật |
| `GET /employees/{id}/documents` | `employees.view` | `documentType` (optional) | Danh sách tài liệu đính kèm |
| `POST /employees/{id}/documents` | `employees.manage` | `multipart`: `file`, `documentType` (`national_id_scan` | `labor_contract` | `other`), `title` (bắt buộc khi `other`) | Metadata + link tải; không giới hạn 1 file / loại |
| `DELETE /employees/{id}/documents/{documentId}` | `employees.manage` | — | Xóa metadata và file trên volume |

| Mã | HTTP | Ý nghĩa |
|----|------|---------|
| `emp_001` | 400 | Dữ liệu/enum không hợp lệ hoặc tham chiếu org/manager không active |
| `emp_002` | 409 | Trùng `nationalId` |
| `emp_003` | 400 | `managerEmployeeId` / `dottedManagerEmployeeId` không hợp lệ |
| `emp_004` | 400 | File tài liệu: MIME/loại không cho phép |
| `emp_005` | 400 | File tài liệu vượt dung lượng tối đa |

Không phát domain event (`M-employee-changed-event`).

Response mở rộng (trong `data`):

```json
{
  "orgPlacementLabels": {
    "divisionType": "production",
    "unitName": "Nhà máy BL6",
    "subDepartment": "Chuyền May 01"
  }
}
```

Giá trị map từ metadata M02 (segment/unitType/name), không lưu trên `employees`.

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
        uuid employeeId FK
        text documentType
        text storageKey
        text originalFilename
        text contentType
        bigint byteSize
    }
    employees {
        uuid id PK
        text code UK
        text fullName
        text preferredName
        text gender
        date dateOfBirth
        uuid orgUnitId FK
        uuid lineManagerId FK
        text employmentStatus
        bigint baseSalaryAmount
        boolean isActive
    }
```

### Bảng `employees`

(Nhóm cột ánh xạ từ inputs sheet <code>1_HoSo_NhanSu</code> — kiểu PostgreSQL; cột <strong>Mô tả</strong> theo dòng tiêu đề Excel, <strong>Ghi chú kỹ thuật</strong> theo quyết định feature và API.)

<table class="schema-table">
<thead><tr><th>Cột</th><th>Kiểu</th><th>Khóa</th><th>Rỗng</th><th>Mô tả</th><th>Ghi chú kỹ thuật</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td><code>uuid</code></td><td>PK</td><td>không</td><td>Định danh nội bộ của bản ghi hồ sơ</td><td>Ổn định cho FK cross-module; khác <code>code</code> hiển thị</td></tr>
<tr><td><code>code</code></td><td><code>text</code></td><td>UK</td><td>không</td><td>Mã nhân viên Balitex (sheet <code>employee_id</code>)</td><td><code>BL-{4-digit}</code> tự sinh, immutable; M01 <code>users.employeeId</code> có thể trỏ chuỗi này</td></tr>
<tr><td><code>fullName</code></td><td><code>text</code></td><td></td><td>không</td><td>Họ và tên khai sinh theo giấy tờ</td><td>Tab Định danh</td></tr>
<tr><td><code>preferredName</code></td><td><code>text</code></td><td></td><td>có</td><td>Tên gọi khác / biệt danh</td><td>Tab Định danh</td></tr>
<tr><td><code>gender</code></td><td><code>text</code></td><td></td><td>không</td><td>Giới tính</td><td><code>male</code>, <code>female</code>, <code>other</code>; map danh mục sheet 7</td></tr>
<tr><td><code>dateOfBirth</code></td><td><code>date</code></td><td></td><td>không</td><td>Ngày sinh</td><td>Tab Định danh</td></tr>
<tr><td><code>placeOfBirth</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi sinh / quê quán</td><td>Tab Định danh</td></tr>
<tr><td><code>nationality</code></td><td><code>text</code></td><td></td><td>có</td><td>Quốc tịch</td><td>Mặc định <code>VN</code></td></tr>
<tr><td><code>ethnicity</code></td><td><code>text</code></td><td></td><td>có</td><td>Dân tộc</td><td>Tab Định danh</td></tr>
<tr><td><code>nationalId</code></td><td><code>text</code></td><td></td><td>không</td><td>Số CCCD / hộ chiếu</td><td>Unique (<code>emp_002</code>); không log đầy đủ</td></tr>
<tr><td><code>nationalIdIssuedOn</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày cấp CCCD</td><td>Sheet <code>id_issue_date</code></td></tr>
<tr><td><code>nationalIdIssuedAt</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi cấp CCCD</td><td>Sheet <code>id_issue_place</code></td></tr>
<tr><td><code>personalPhone</code></td><td><code>text</code></td><td></td><td>không</td><td>SĐT cá nhân</td><td>Tab Liên hệ</td></tr>
<tr><td><code>workEmail</code></td><td><code>text</code></td><td></td><td>có</td><td>Email công việc</td><td>Tab Liên hệ</td></tr>
<tr><td><code>personalEmail</code></td><td><code>text</code></td><td></td><td>có</td><td>Email cá nhân</td><td>Tab Liên hệ</td></tr>
<tr><td><code>permanentAddress</code></td><td><code>text</code></td><td></td><td>có</td><td>Địa chỉ thường trú</td><td>Tab Liên hệ</td></tr>
<tr><td><code>currentAddress</code></td><td><code>text</code></td><td></td><td>có</td><td>Địa chỉ tạm trú hiện tại</td><td>Tab Liên hệ</td></tr>
<tr><td><code>emergencyContact</code></td><td><code>text</code></td><td></td><td>có</td><td>Liên hệ khẩn cấp</td><td>Định dạng gợi ý: Tên — quan hệ — SĐT</td></tr>
<tr><td><code>orgUnitId</code></td><td><code>uuid</code></td><td>FK mềm</td><td>không</td><td>Mã đơn vị tổ chức (chọn danh sách M02)</td><td>→ <code>org_units.id</code>; hiển thị <code>org_units.code</code> (ví dụ <code>BL6-MAY01</code>); đơn vị phải active (<code>emp_001</code>)</td></tr>
<tr><td><code>positionId</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Liên kết chức danh chuẩn (nếu dùng danh mục M02)</td><td>→ <code>positions.id</code>; bổ sung cho <code>jobTitle</code> tự do</td></tr>
<tr><td><code>jobTitle</code></td><td><code>text</code></td><td></td><td>không</td><td>Vị trí công việc (chuyên môn)</td><td>Sheet <code>job_title_list</code>; tab Vị trí</td></tr>
<tr><td><code>managementRole</code></td><td><code>text</code></td><td></td><td>có</td><td>Chức vụ / cấp bậc quản lý</td><td>Sheet <code>mgmt_role_list</code>; tab Vị trí</td></tr>
<tr><td><code>jobGrade</code></td><td><code>text</code></td><td></td><td>có</td><td>Ngạch / bậc lương</td><td>Ví dụ E1, M2, S3 trong inputs</td></tr>
<tr><td><code>lineManagerId</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Quản lý trực tiếp</td><td>→ <code>employees.id</code>; mã BL hiển thị từ <code>code</code>; <code>emp_003</code> nếu không tồn tại</td></tr>
<tr><td><code>dottedLineManagerId</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Quản lý gián tiếp</td><td>→ <code>employees.id</code>; sheet <code>dotted_manager_id</code></td></tr>
<tr><td><code>workLocation</code></td><td><code>text</code></td><td></td><td>không</td><td>Địa điểm làm việc</td><td>Ví dụ Văn phòng chính, Nhà máy BL6</td></tr>
<tr><td><code>employmentType</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại hình làm việc</td><td><code>full_time</code>, <code>part_time</code>, <code>contractor</code>, …; map <code>emp_type_list</code></td></tr>
<tr><td><code>employmentStatus</code></td><td><code>text</code></td><td></td><td>không</td><td>Trạng thái làm việc hiện tại</td><td><code>probation</code>, <code>official</code>, <code>terminated</code>, …; map <code>emp_status_list</code></td></tr>
<tr><td><code>joinedOn</code></td><td><code>date</code></td><td></td><td>không</td><td>Ngày gia nhập công ty</td><td>Sheet <code>join_date</code>; tab Lao động</td></tr>
<tr><td><code>probationEndsOn</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày kết thúc thử việc</td><td>Sheet <code>probation_end_date</code></td></tr>
<tr><td><code>madeOfficialOn</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày vào chính thức</td><td>Sheet <code>official_date</code></td></tr>
<tr><td><code>lastWorkingOn</code></td><td><code>date</code></td><td></td><td>có</td><td>Ngày nghỉ việc chính thức</td><td>Sheet <code>last_working_date</code>; điền khi lưu trữ</td></tr>
<tr><td><code>terminationReason</code></td><td><code>text</code></td><td></td><td>có</td><td>Lý do nghỉ việc</td><td>Tab Lao động / lưu trữ</td></tr>
<tr><td><code>salaryType</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại lương (thời gian / khoán)</td><td><code>time_gross</code>, <code>piece_rate</code>, …; map <code>salary_type_list</code>; ảnh chụp hiện tại (<code>F-employee-profile-comp-snapshot</code>)</td></tr>
<tr><td><code>baseSalaryAmount</code></td><td><code>bigint</code></td><td></td><td>không</td><td>Mức lương cơ bản / định mức</td><td>VND; sheet <code>base_salary</code>; quyền HR/C&amp;B</td></tr>
<tr><td><code>socialInsuranceSalaryAmount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Mức lương đóng BHXH</td><td>VND; sheet <code>si_salary</code></td></tr>
<tr><td><code>allowanceLunchAmount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp ăn trưa</td><td>VND; sheet <code>allowance_lunch</code></td></tr>
<tr><td><code>allowanceTransportAmount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp xăng xe / đi lại</td><td>VND; sheet <code>allowance_transport</code></td></tr>
<tr><td><code>allowancePhoneAmount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp điện thoại</td><td>VND; sheet <code>allowance_phone</code></td></tr>
<tr><td><code>allowanceOtherAmount</code></td><td><code>bigint</code></td><td></td><td>có</td><td>Phụ cấp khác (độc hại, trách nhiệm, …)</td><td>VND; sheet <code>allowance_other</code></td></tr>
<tr><td><code>bankAccountNo</code></td><td><code>text</code></td><td></td><td>không</td><td>Số tài khoản ngân hàng nhận lương</td><td>Không log đầy đủ; tab Lương &amp; BHXH</td></tr>
<tr><td><code>bankName</code></td><td><code>text</code></td><td></td><td>không</td><td>Tên ngân hàng</td><td>Tab Lương &amp; BHXH</td></tr>
<tr><td><code>bankBranch</code></td><td><code>text</code></td><td></td><td>có</td><td>Chi nhánh ngân hàng</td><td>Tab Lương &amp; BHXH</td></tr>
<tr><td><code>personalTaxId</code></td><td><code>text</code></td><td></td><td>có</td><td>Mã số thuế cá nhân</td><td>Sheet <code>personal_tax_id</code></td></tr>
<tr><td><code>socialInsuranceNo</code></td><td><code>text</code></td><td></td><td>có</td><td>Mã số BHXH</td><td>Sheet <code>social_insurance_no</code></td></tr>
<tr><td><code>hospitalRegistrationCode</code></td><td><code>text</code></td><td></td><td>có</td><td>Nơi đăng ký KCB ban đầu</td><td>Sheet <code>hospital_reg_code</code></td></tr>
<tr><td><code>insuranceRegime</code></td><td><code>text</code></td><td></td><td>không</td><td>Chế độ đóng BHXH</td><td><code>full</code>, …; map <code>insurance_list</code></td></tr>
<tr><td><code>isActive</code></td><td><code>boolean</code></td><td></td><td>không</td><td>Hồ sơ còn hiệu lực (chưa lưu trữ)</td><td><code>false</code> khi nghỉ / lưu trữ; lọc <code>active_only</code></td></tr>
<tr><td><code>createdAt</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm tạo bản ghi</td><td>Hệ thống</td></tr>
<tr><td><code>updatedAt</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm cập nhật gần nhất</td><td>Touch mỗi PATCH hợp lệ</td></tr>
</tbody>
</table>

<p class="diagram-caption"><strong>Bảng 4.1</strong> — Cột Excel không lưu trên <code>employees</code> (chỉ đọc qua M02)</p>

<table class="schema-table">
<thead><tr><th>Cột inputs (sheet 1)</th><th>Mô tả</th><th>Nguồn runtime</th></tr></thead>
<tbody>
<tr><td><code>division_type</code></td><td>Cấp 1: Khối hoạt động (sản xuất / phi sản xuất)</td><td><code>orgPlacementLabels.divisionType</code></td></tr>
<tr><td><code>unit_name</code></td><td>Cấp 2: Ban GĐ / nhà máy / phòng ban</td><td><code>orgPlacementLabels.unitName</code></td></tr>
<tr><td><code>sub_department</code></td><td>Cấp 3: Bộ phận / xưởng / tổ</td><td><code>orgPlacementLabels.subDepartment</code></td></tr>
</tbody>
</table>

<p class="diagram-caption"><strong>Bảng 4.2</strong> — Cột sheet 1 không map vào <code>employees</code> (phân hệ khác)</p>

<table class="schema-table">
<thead><tr><th>Cột inputs (sheet 1)</th><th>Mô tả</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td><code>timekeeper_id</code></td><td>Mã máy / thẻ chấm công</td><td>M05 khi backend chốt — app có <code>timekeeperId</code>, <code>shiftId</code> trên <code>employees</code></td></tr>
<tr><td><code>shift_policy</code></td><td>Chính sách ca</td><td>M05/M06 — app dùng <code>shiftId</code> tham chiếu <code>shifts</code></td></tr>
<tr><td><code>annual_leave_quota</code>, <code>carry_over_leave</code></td><td>Định mức / phép tồn</td><td>M06 khi backend chốt — app: <code>annualLeaveQuota</code>, <code>carryOverLeave</code> trên row nhân viên</td></tr>
</tbody>
</table>

### Bảng `employee_documents`

Metadata file đính kèm. Một nhân viên có nhiều dòng cùng `documentType` (ví dụ CCCD mặt trước và mặt sau). **App:** upload presigned qua `balitex-api` / R2; metadata `employee-documents`. Lịch sử HĐLĐ bảng `employment_contracts` vẫn feature `employment`; tab **Tài liệu** cho scan CCCD, bằng cấp và bản HĐLĐ đính kèm.

<table class="schema-table">
<thead><tr><th>Cột</th><th>Kiểu</th><th>Khóa</th><th>Rỗng</th><th>Mô tả</th><th>Ghi chú kỹ thuật</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td><code>uuid</code></td><td>PK</td><td>không</td><td>Định danh bản ghi tài liệu</td><td></td></tr>
<tr><td><code>employeeId</code></td><td><code>uuid</code></td><td>FK</td><td>không</td><td>Nhân viên sở hữu file</td><td>→ <code>employees.id</code></td></tr>
<tr><td><code>documentType</code></td><td><code>text</code></td><td></td><td>không</td><td>Loại tài liệu</td><td><code>national_id_scan</code>, <code>labor_contract</code>, <code>other</code>; nhiều bản ghi / loại</td></tr>
<tr><td><code>title</code></td><td><code>text</code></td><td></td><td>có</td><td>Tên hiển thị / mô tả ngắn</td><td>Bắt buộc khi <code>other</code>; gợi ý CCCD: Mặt trước / Mặt sau</td></tr>
<tr><td><code>storageKey</code></td><td><code>text</code></td><td></td><td>không</td><td>Đường dẫn trên volume</td><td>Không URL public trần</td></tr>
<tr><td><code>originalFilename</code></td><td><code>text</code></td><td></td><td>không</td><td>Tên file gốc</td><td></td></tr>
<tr><td><code>contentType</code></td><td><code>text</code></td><td></td><td>không</td><td>MIME đã kiểm tra</td><td>jpeg, png, pdf</td></tr>
<tr><td><code>byteSize</code></td><td><code>bigint</code></td><td></td><td>không</td><td>Kích thước (byte)</td><td>Tối đa 10 MB — <code>emp_005</code></td></tr>
<tr><td><code>uploadedByUserId</code></td><td><code>uuid</code></td><td>FK mềm</td><td>có</td><td>Người upload</td><td>M01 <code>users.id</code></td></tr>
<tr><td><code>uploadedAt</code></td><td><code>timestamptz</code></td><td></td><td>không</td><td>Thời điểm upload</td><td></td></tr>
</tbody>
</table>


### Chỉ mục

<table class="schema-table">
<thead><tr><th>Bảng</th><th>Chỉ mục</th><th>Cột</th></tr></thead>
<tbody>
<tr><td><code>employees</code></td><td><code>employees_code_key</code></td><td><code>code</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_national_id_uidx</code></td><td><code>nationalId</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_org_unit_idx</code></td><td><code>orgUnitId</code></td></tr>
<tr><td><code>employees</code></td><td><code>employees_active_idx</code></td><td><code>isActive</code></td></tr>
<tr><td><code>employee_documents</code></td><td><code>employee_documents_employee_idx</code></td><td><code>employeeId</code></td></tr>
<tr><td><code>employee_documents</code></td><td><code>employee_documents_type_idx</code></td><td><code>employeeId</code>, <code>documentType</code></td></tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn (đề xuất redesign) | Phương án loại | Vì sao |
|----|------------|----------------------------|----------------|--------|
| F-employee-profile-code | Mã nhân viên | <code>BL-{4-digit}</code> tự sinh immutable | <code>NV-{4-digit}</code> (job cũ) | Khớp inputs Balitex v4 và mẫu BL-0001 |
| F-employee-profile-placement | Vị trí hiện tại | <code>orgUnitId</code> bắt buộc + <code>jobTitle</code>, <code>managementRole</code>, <code>jobGrade</code>; nhãn 3 cấp chỉ đọc từ M02 | Chỉ <code>positionId</code> | Khớp sheet 1 và UX chọn mã đơn vị |
| F-employee-profile-national-id | CCCD | Unique trên <code>nationalId</code> | Không unique | Định danh pháp lý |
| F-employee-profile-documents | Tài liệu đính kèm | `employee_documents`; nhiều file / loại + `other` | Một file / loại | CCCD nhiều ảnh |
| F-employee-profile-attendance-out | Chấm công trên hồ sơ | Không cột chấm công trên `employees` | Giữ cột sheet 1 | Thuộc M05/M06 |
| F-employee-profile-comp-snapshot | Lương trên hồ sơ gốc | Cột lương/phụ cấp/BHXH trên <code>employees</code> | Chỉ feature <code>employment</code> | Khách hàng gom trên bảng gốc; lịch sử HĐ vẫn hoãn |

<a id="s6"></a>

## Mục 6 — Vận hành

Không `security_sensitive`. Token bắt buộc (`P-auth`). Log không ghi đủ CCCD, số tài khoản, MST. Trường lương/BHXH che một phần trên UI cho vai trò không phải HR/C&amp;B. Phạm vi đọc theo `M-permission-check` (M01). Upload/xóa tài liệu: `employees.manage`. Không log nội dung file.
