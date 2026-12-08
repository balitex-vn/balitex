# Bản nháp thiết kế (nội bộ)

| Project | Locale | Module | Feature | Business hash | Technical hash | Platform ready |
|---------|--------|--------|---------|---------------|----------------|----------------|
| Balitex ERP — Quản trị sản xuất may mặc | vi | M02 Cơ cấu tổ chức (`organization`) | `org-units` | `853d83b5b1054c04b32d33ae32f4e7ebec72ff7c8bef2ca7f94c125d18919d9a` | `2460c4f465ae4eff751cf48667b62e5f8b1eb91baf3fd86c1c9dad38a61fd034` | true |

## Mâu thuẫn nguồn

None

## Giả định

| ID | Nội dung | Nguồn | Trạng thái |
|----|----------|-------|------------|
| A-F-org-units-manager | Một trưởng đơn vị hiện tại qua `manager_employee_id` trên `org_units` | `job.yaml` — `F-org-units-manager` | đã xác nhận |
| A-M-org-current-state | Không bảng version hay change log; cây đọc từ `org_units` hiện tại | `job.yaml` — `M-org-effective-history` | đã xác nhận |

# M02 — Cây đơn vị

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
<p class="conclusion-lead">Nhóm Cây đơn vị tạo và bảo trì cây tổ chức Balitex: một công ty gốc, các cấp nhà máy/chi nhánh, phòng ban/xưởng và tổ/chuyền. Mọi thuộc tính cấu trúc nằm trên một dòng <code>org_units</code>; PATCH cập nhật tại chỗ; ngưng dùng qua <code>is_active = false</code>. API trả danh sách phẳng hoặc cây lồng nhau từ trạng thái hiện tại. Gán trưởng đơn vị và phát sự kiện khi đơn vị đổi.</p>
<p class="conclusion-lead">Nhóm không quản lý chức danh, cấp bậc hay hồ sơ nhân sự. Không tái hiện cây tại ngày trong quá khứ trong M02.</p>
</div>
</div>

<a id="s1"></a>

## Mục 1 — Nguồn

Đúng nhóm mục 4.1.2: **Cây đơn vị**, kèm node **Trưởng đơn vị**. Node **Lịch sử theo ngày hiệu lực** hoãn ngoài M02 (xem [module overview](../../module_overview_draft.md)).

- [Tổng quan phân hệ](../../module_overview_draft.md)
- [Tổng quan kỹ thuật, mục 4.1.2](../../../../02-technical-overview/technical_overview.md#s41-2)

Nền tảng: `P-runtime`, `P-database`, `P-api`, `P-auth`, `P-frontend`, `P-frontend-build`, `P-frontend-style`. Quyết định phân hệ: `M-org-effective-history` (current state), `M-org-unit-event`. Hợp đồng REST theo [`api_contract.md`](../../../A-foundation/api_contract.md).

| Node trong nhóm | Việc |
|-----------------|------|
| Cây đơn vị | CRUD <code>org_units</code>; dựng cây từ <code>parent_org_unit_id</code> |
| Trưởng đơn vị | Gán hoặc bỏ gán <code>manager_employee_id</code> |

Quy tắc toàn vẹn cây bám logic trong `src/lib/org/tree.ts` (`validateOrgUnit`): đúng một gốc công ty, công ty không có cha, mỗi nút không phải công ty phải có cha, không chu trình, tổ/chuyền không có con, không đặt cha là hậu duệ.

Phản hồi JSON dùng snake_case; client map sang `OrgUnit` (`parentId`, `active`, …) như frontend hiện tại.

<a id="s2"></a>

## Mục 2 — Luồng

<p class="diagram-caption"><strong>Hình 2.1</strong> — Tạo đơn vị</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart TB
    REQ["POST /org-units"]
    VAL["validateOrgUnit rules; unique code"]
    INS["Insert org_units row is_active true"]
    EVT["Publish org_unit.changed change_type create"]
    OK["Return unit in data envelope"]

    REQ --> VAL
    VAL -->|reject| ERR["400 org_001 or 409 org_002"]
    VAL --> INS --> EVT --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.2</strong> — Cập nhật cấu trúc hoặc trưởng đơn vị</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart TB
    REQ["PATCH /org-units/id"]
    VAL["Validate tree if parent or type changes"]
    UPD["Update org_units; set updated_at"]
    EVT["Publish org_unit.changed with derived change_type"]
    OK["Return unit"]

    REQ --> VAL
    VAL -->|reject| ERR["400 org_001 or 409 org_002"]
    VAL --> UPD --> EVT --> OK
```

</div>

<p class="diagram-caption"><strong>Hình 2.3</strong> — Ngưng hoạt động (soft delete)</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '12px', 'lineColor': '#57606a'}, 'flowchart': {'htmlLabels': true, 'nodeSpacing': 28, 'rankSpacing': 36, 'padding': 8, 'wrappingWidth': 220, 'useMaxWidth': true}}}%%
flowchart TB
    REQ["DELETE /org-units/id or PATCH is_active false"]
    DEP["Reject if active children or active positions"]
    SOFT["Set is_active false; updated_at"]
    EVT["Publish org_unit.changed change_type deactivate"]
    OK["data null or updated unit"]

    REQ --> DEP
    DEP -->|blocked| ERR["409 org_003"]
    DEP --> SOFT --> EVT --> OK
```

</div>

Vi phạm quy tắc cây trả `org_001` (HTTP 400, `detail` theo trường). Trùng `code` trả `org_002` (HTTP 409). Soft delete hoặc vô hiệu hóa khi còn con active hoặc chức danh active tham chiếu trả `org_003` (HTTP 409). Không tìm thấy đơn vị trả `common_004`.

Tham số `active_only` (mặc định `true` trên list/tree) lọc `is_active = true`. Admin có quyền `org_units.read` có thể truyền `active_only=false` để xem đơn vị đã ngưng.

<a id="s3"></a>

## Mục 3 — Hợp đồng

Phản hồi JSON theo [`api_contract.md`](../../../A-foundation/api_contract.md). Danh sách dùng `page` với `number`, `size`, `total`.

| Thao tác | Ai gọi | Đầu vào | Đầu ra |
|----------|--------|---------|--------|
| `GET /org-units` | Người có quyền `org_units.read` | `page`, `page_size`, `active_only` tùy chọn (mặc định true) | Danh sách phẳng |
| `GET /org-units/tree` | Người có quyền `org_units.read` | `active_only` tùy chọn | Cây lồng nhau trong `data` |
| `GET /org-units/{id}` | Người có quyền `org_units.read` | — | Một đơn vị |
| `POST /org-units` | Người có quyền `org_units.manage` | `code`, `name`, `parent_org_unit_id` (trừ công ty), `unit_type`, `segment`, `sort_order`, `manager_employee_id` tùy chọn | Đơn vị mới |
| `PATCH /org-units/{id}` | Người có quyền `org_units.manage` | Các trường cấu trúc và/hoặc `manager_employee_id`, `is_active` | Đơn vị sau cập nhật |
| `DELETE /org-units/{id}` | Người có quyền `org_units.manage` | — | Soft delete: `is_active false`, `data: null` |

| Mã | HTTP | Ý nghĩa |
|----|------|---------|
| `org_001` | 400 | Vi phạm quy tắc cây |
| `org_002` | 409 | Trùng mã đơn vị |
| `org_003` | 409 | Không vô hiệu hóa/xóa được vì còn phụ thuộc active |

| Sự kiện | Khi nào phát | Ai nhận |
|---------|--------------|---------|
| `org_unit.changed` | Sau commit tạo, PATCH (cấu trúc, trưởng, `is_active`), hoặc DELETE soft | `auth-rbac` (cập nhật phạm vi/tên denormalized), subscriber khác. Payload: `org_unit_id`, `change_type` (`create` \| `update` \| `move` \| `rename` \| `deactivate` \| `reactivate` \| `manager_set` \| `delete`), `occurred_at` (ISO datetime) |

<a id="s4"></a>

## Mục 4 — Dữ liệu vật lý

<p class="diagram-caption"><strong>Hình 4.1</strong> — Bảng do feature org-units sở hữu</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ddf4ff', 'primaryBorderColor': '#0969da', 'primaryTextColor': '#1f2328', 'secondaryColor': '#eef6ff', 'tertiaryColor': '#f6f8fa', 'lineColor': '#0969da', 'fontFamily': 'Segoe UI, system-ui, sans-serif', 'fontSize': '10px'}, 'er': {'useMaxWidth': true, 'fontSize': 10, 'entityPadding': 4, 'minEntityWidth': 160, 'minEntityHeight': 24, 'diagramPadding': 6}}}%%
erDiagram
    org_units {
        uuid id PK
        text code UK
        text name
        uuid parent_org_unit_id FK
        text unit_type
        text segment
        integer sort_order
        boolean is_active
        uuid manager_employee_id
        timestamptz created_at
        timestamptz updated_at
    }
    org_units ||--o{ org_units : parent
```

</div>

### Bảng `org_units`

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
<td>Định danh ổn định cho mọi tham chiếu cross-module</td>
</tr>
<tr>
<td><code>code</code></td>
<td><code>text</code></td>
<td>UK</td>
<td>không</td>
<td>Mã đơn vị toàn công ty</td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td>Tên hiển thị hiện tại</td>
</tr>
<tr>
<td><code>parent_org_unit_id</code></td>
<td><code>uuid</code></td>
<td>FK</td>
<td>có</td>
<td>Null chỉ khi <code>unit_type</code> là <code>company</code></td>
</tr>
<tr>
<td><code>unit_type</code></td>
<td><code>text</code></td>
<td></td>
<td>không</td>
<td><code>company</code>, <code>division</code>, <code>department</code>, <code>team</code></td>
</tr>
<tr>
<td><code>segment</code></td>
<td><code>text</code></td>
<td></td>
<td>có</td>
<td><code>office</code>, <code>production_direct</code>, <code>production_support</code></td>
</tr>
<tr>
<td><code>sort_order</code></td>
<td><code>integer</code></td>
<td></td>
<td>có</td>
<td>Thứ tự anh em; mặc định 0</td>
</tr>
<tr>
<td><code>is_active</code></td>
<td><code>boolean</code></td>
<td></td>
<td>không</td>
<td><code>false</code> = soft delete / ngưng hoạt động</td>
</tr>
<tr>
<td><code>manager_employee_id</code></td>
<td><code>uuid</code></td>
<td></td>
<td>có</td>
<td>Tham chiếu mềm Hồ sơ nhân sự</td>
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
<td>Cập nhật mỗi PATCH/soft delete</td>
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
</tr>
</thead>
<tbody>
<tr>
<td><code>org_units</code></td>
<td><code>org_units_code_key</code></td>
<td><code>code</code></td>
</tr>
<tr>
<td><code>org_units</code></td>
<td><code>org_units_parent_idx</code></td>
<td><code>parent_org_unit_id</code></td>
</tr>
<tr>
<td><code>org_units</code></td>
<td><code>org_units_active_idx</code></td>
<td><code>is_active</code></td>
</tr>
</tbody>
</table>

<a id="s5"></a>

## Mục 5 — Quyết định riêng

| ID | Quyết định | Đã chọn | Phương án loại | Vì sao |
|----|------------|---------|----------------|--------|
| F-org-units-manager | Lưu trưởng đơn vị | Cột nullable <code>manager_employee_id</code> trên <code>org_units</code>; đổi trưởng qua PATCH và phát sự kiện <code>manager_set</code> | Bảng <code>unit_manager_assignments</code> riêng | Một trưởng trên đơn vị theo 4.1.2 |

<a id="s6"></a>

## Mục 6 — Vận hành

Feature không đánh dấu `security_sensitive`. Mọi route yêu cầu access token theo `P-auth` và mã quyền `org_units.read` hoặc `org_units.manage`. Không lưu dữ liệu mật.

Khi Hồ sơ nhân sự chưa có bản ghi cho `manager_employee_id`, hệ thống vẫn chấp nhận uuid (tham chiếu mềm). Khi subscriber lỗi, dữ liệu gốc vẫn nhất quán; consumer retry `GET /org-units/{id}`.

## Xử lý feedback

| Finding | Cách xử lý | Sửa ở đâu | Trích nguồn |
|---------|------------|-----------|-------------|
| Bỏ versions/changes | CRUD single-table design | Toàn file | Chat 2025-12-04 |
