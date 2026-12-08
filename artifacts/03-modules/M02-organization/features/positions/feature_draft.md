# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M02 Cơ cấu tổ chức (`organization`) | `positions` | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

None

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-F-positions-grade | Cấp bậc dùng danh mục chung `job_grades` | `job.yaml` — `F-positions-grade` | đã xác nhận |
| A-F-positions-headcount | Định biên tùy chọn qua `headcount_quota` | `job.yaml` — `F-positions-headcount` | đã xác nhận |

# M02 — Chức danh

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
<p class="conclusion-lead">Nhóm Chức danh duy trì danh mục cấp bậc (job grades), định nghĩa chức danh gắn một đơn vị và một cấp bậc, và ghi chỉ tiêu định biên tùy chọn. Chức danh là catalog cho Hồ sơ nhân sự và phê duyệt, không gán nhân viên cụ thể trong M02.</p>
<p class="conclusion-lead">Nhóm không thay đổi cây đơn vị hay phát <code>org_unit.changed</code>. Khi đơn vị ngưng hoạt động, chức danh thuộc đơn vị đó không tạo mới; cập nhật chức danh hiện có bị từ chối nếu đơn vị không còn hoạt động tại ngày hiện tại.</p>
</div>
</div>

<a id="s1"></a>

## Mục 1 — Nguồn

Đúng một nhóm mục 4.1.2: **Chức danh** (danh mục chức danh → cấp bậc → định biên theo chức danh).

- [Tổng quan phân hệ](../../module_overview_draft.md)
- [Tổng quan kỹ thuật, mục 4.1.2](../../../../02-technical-overview/technical_overview.md#s41-2)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Quyết định phân hệ liên quan: `M-org-effective-history` (đơn vị gắn chức danh phải tồn tại và `is_active = true` trên `org_units` khi validate). Hợp đồng REST theo [`api_contract.md`](../../../A-foundation/api_contract.md).

| Node trong nhóm | Việc |
|-----------------|------|
| Danh mục cấp bậc | CRUD `job_grades` với thứ tự `rank_order` |
| Chức danh | CRUD `positions` gắn `org_unit_id` và `job_grade_id` |
| Định biên nhân sự theo chức danh | Trường `headcount_quota` tùy chọn trên `positions` |

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Tạo chức danh</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart TB
    REQ["POST /positions"]
    GU["Resolve org unit active at today via org-units internal read"]
    GG["Load job_grade_id exists and active"]
    VAL["Validate unique code per org_unit_id"]
    INS["Insert positions row"]
    OK["Return position in data envelope"]

    REQ --> GU
    GU -->|unit missing or inactive| ERR1["404 common_004 or 400 pos_001"]
    GU --> GG
    GG -->|invalid| ERR2["400 pos_002"]
    GG --> VAL
    VAL -->|duplicate| ERR3["409 pos_003"]
    VAL --> INS --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.2</strong> — Quản lý cấp bậc rồi gán cho chức danh</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart LR
    G1["POST /job-grades"] --> G2["List grades ordered by rank_order"]
    G2 --> P1["POST /positions with job_grade_id"]
    P1 --> P2["PATCH /positions to change grade or quota"]
```

</div>

Xóa cấp bậc đang được chức danh tham chiếu trả `pos_004` (409). Xóa chức danh khi Hồ sơ nhân sự đã tham chiếu (đếm phụ thuộc cross-module) trả `pos_005` (409). `headcount_quota` null nghĩa là không theo dõi định biên trong M02; giá trị âm bị từ chối `common_001`.

<a id="s3"></a>

## Mục 3 — Hợp đồng

Phản hồi JSON theo [`api_contract.md`](../../../A-foundation/api_contract.md). Danh sách dùng `page` với `number`, `size`, `total`.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `GET /job-grades` | Người có `job_grades.read` | `page`, `page_size`, `active_only` tùy chọn | Danh sách cấp bậc |
| `POST /job-grades` | Người có `job_grades.manage` | `code`, `name`, `rank_order` | Cấp bậc mới |
| `PATCH /job-grades/{id}` | Người có `job_grades.manage` | `name`, `rank_order`, `is_active` | Cấp bậc cập nhật |
| `DELETE /job-grades/{id}` | Người có `job_grades.manage` | — | `data: null` hoặc lỗi |
| `GET /positions` | Người có `positions.read` | `page`, `page_size`, `org_unit_id` lọc tùy chọn | Danh sách chức danh |
| `GET /positions/{id}` | Người có `positions.read` | — | Một chức danh |
| `POST /positions` | Người có `positions.manage` | `code`, `name`, `org_unit_id`, `job_grade_id`, `headcount_quota` tùy chọn, `sort_order` tùy chọn | Chức danh mới |
| `PATCH /positions/{id}` | Người có `positions.manage` | Các trường trên | Chức danh cập nhật |
| `DELETE /positions/{id}` | Người có `positions.manage` | — | `data: null` hoặc lỗi |

| Mã | HTTP | Ý nghĩa |
|----|------|---------|
| `pos_001` | 400 | Đơn vị không tồn tại hoặc không hoạt động (`is_active`) |
| `pos_002` | 400 | `job_grade_id` không hợp lệ hoặc không hoạt động |
| `pos_003` | 409 | Trùng `code` trong cùng `org_unit_id` |
| `pos_004` | 409 | Không xóa cấp bậc còn chức danh |
| `pos_005` | 409 | Không xóa chức danh còn tham chiếu bên ngoài |

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| — | Feature này không phát sự kiện miền | — |

<a id="s4"></a>

## Mục 4 — Dữ liệu vật lý

<p class="diagram-caption"><strong>Hình 4.1</strong> — Bảng do feature positions sở hữu</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 160, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    job_grades {
        uuid id PK
        text code UK
        text name
        integer rank_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    positions {
        uuid id PK
        text code
        text name
        uuid org_unit_id FK
        uuid job_grade_id FK
        integer headcount_quota
        integer sort_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    job_grades ||--o{ positions : classifies
```

</div>

Tham chiếu `org_unit_id` → `org_units.id` (feature `org-units`); không tạo FK cross-feature trong migration đầu tiên nếu convention nguồn yêu cầu tham chiếu mềm — ghi ràng buộc ứng dụng và chỉ mục tra cứu.

### Bảng `job_grades`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>id</code></td>
<td><code>uuid</code></td>
<td>PK</td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>code</code></td>
<td><code>text</code></td>
<td>UK</td>
<td>không</td>
<td>Mã cấp bậc toàn công ty</td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên hiển thị</td>
</tr>
<tr>
<td><code>rank_order</code></td>
<td><code>integer</code></td>
<td></td>
<td>không</td>
<td>Số nhỏ = cấp cao hơn trong UI sắp xếp</td>
</tr>
<tr>
<td><code>is_active</code></td>
<td><code>boolean</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>created_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>updated_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Bảng `positions`

<table class="schema-table">
<thead>
<tr>
<th>Cột</th>
<th>Kiểu</th>
<th>Khóa</th>
<th>Rỗng</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>id</code></td>
<td><code>uuid</code></td>
<td>PK</td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>code</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Unique trong phạm vi <code>org_unit_id</code></td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên chức danh</td>
</tr>
<tr>
<td><code>org_unit_id</code></td>
<td><code>uuid</code></td>
<td>FK</td>
<td>không</td>
<td>→ <code>org_units.id</code></td>
</tr>
<tr>
<td><code>job_grade_id</code></td>
<td><code>uuid</code></td>
<td>FK</td>
<td>không</td>
<td>→ <code>job_grades.id</code></td>
</tr>
<tr>
<td><code>headcount_quota</code></td>
<td><code>integer</code></td>
<td></td>
<td>có</td>
<td>Null = không theo dõi định biên trong M02</td>
</tr>
<tr>
<td><code>sort_order</code></td>
<td><code>integer</code></td>
<td></td>
<td>có</td>
<td></td>
</tr>
<tr>
<td><code>is_active</code></td>
<td><code>boolean</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>created_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
<tr>
<td><code>updated_at</code></td>
<td><code>timestamptz</code></td>
<td></td>
<td>không</td>
<td></td>
</tr>
</tbody>
</table>

### Chỉ mục

<table class="schema-table">
<thead>
<tr>
<th>Bảng</th>
<th>Tên chỉ mục</th>
<th>Cột</th>
<th>Ghi chú</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>job_grades</code></td>
<td><code>job_grades_code_key</code></td>
<td><code>code</code></td>
<td>Unique</td>
</tr>
<tr>
<td><code>job_grades</code></td>
<td><code>job_grades_rank_idx</code></td>
<td><code>rank_order</code></td>
<td>Sắp xếp danh mục</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_org_code_key</code></td>
<td><code>org_unit_id</code>, <code>code</code></td>
<td>Unique composite</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_org_unit_idx</code></td>
<td><code>org_unit_id</code></td>
<td>Lọc theo đơn vị</td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>positions_job_grade_idx</code></td>
<td><code>job_grade_id</code></td>
<td>Đếm phụ thuộc khi xóa cấp bậc</td>
</tr>
</tbody>
</table>

### Khóa ngoại

<table class="schema-table">
<thead>
<tr>
<th>Bảng nguồn</th>
<th>Cột</th>
<th>Bảng đích</th>
<th>Feature đích</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>positions</code></td>
<td><code>job_grade_id</code></td>
<td><code>job_grades</code></td>
<td><code>positions</code></td>
</tr>
<tr>
<td><code>positions</code></td>
<td><code>org_unit_id</code></td>
<td><code>org_units</code></td>
<td><code>org-units</code></td>
</tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| F-positions-grade | Mô hình cấp bậc | Bảng danh mục <code>job_grades</code>; mỗi chức danh có <code>job_grade_id</code> | Trường text <code>grade</code> tự do trên từng chức danh | Subgraph Chức danh trong 4.1.2 có bước Cấp bậc trước chức danh |
| F-positions-headcount | Định biên | <code>headcount_quota</code> integer nullable trên <code>positions</code> | Không có trường quota trong M02 | Node định biên theo chức danh nằm trong phạm vi feature |

<a id="s6"></a>

## Mục 6 — Vận hành

Feature không `security_sensitive`. Route bảo vệ bởi token `P-auth` và quyền `job_grades.*` / `positions.*` do M01 định nghĩa. Không lưu PII.

Khi `org-units` từ chối vì đơn vị không hoạt động, UI hiển thị `message` từ envelope lỗi. So sánh định biên với số nhân sự thực tế thuộc M04, không tính trong M02.

## Xử lý feedback

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|