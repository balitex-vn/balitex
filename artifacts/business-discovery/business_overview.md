# Tài liệu phân tích nghiệp vụ (BRD)

<style>
/* ── Report layout ── */
.report-meta { color: #57606a; font-size: 0.95rem; line-height: 1.6; margin: 0 0 1.25rem; }
.report-meta strong { color: #24292f; }
.brd-subtitle { font-size: 1.05rem; color: #57606a; font-weight: 400; margin: -0.25rem 0 1.25rem; }
.deadline { color: #cf222e; font-weight: 700; }

/* ── Callouts ── */
.callout { border-left: 4px solid #0969da; background: #f6f8fa; padding: 12px 16px; margin: 1rem 0; border-radius: 0 6px 6px 0; font-size: 0.97rem; line-height: 1.55; }
.callout-success { border-left-color: #1a7f37; background: #f0fff4; }
.callout-warning { border-left-color: #bf8700; background: #fffbeb; }
.callout-danger  { border-left-color: #cf222e; background: #fff5f5; }
.callout-title   { font-weight: 700; margin-bottom: 6px; color: #24292f; }

/* ── Overall conclusion panel ── */
.conclusion-panel { border: 1px solid #c6e6c6; border-radius: 8px; overflow: hidden; margin: 1.5rem 0 2rem; box-shadow: 0 2px 10px rgba(26, 127, 55, 0.08); }
.conclusion-header { display: flex; align-items: center; gap: 10px; background: linear-gradient(180deg, #1a472a 0%, #216e3a 100%); color: #fff; padding: 12px 20px; font-weight: 700; font-size: 0.92rem; letter-spacing: 0.04em; text-transform: uppercase; }
.conclusion-header::before { content: "✓"; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; background: rgba(255, 255, 255, 0.18); border-radius: 50%; font-size: 0.78rem; flex-shrink: 0; }
.conclusion-body { background: linear-gradient(180deg, #fafffe 0%, #f6fbf7 100%); padding: 18px 22px; }
.conclusion-lead { font-size: 1.02rem; line-height: 1.55; color: #1f2328; margin: 0; }

.stats-wrap { display: flex; flex-wrap: wrap; gap: 1.5rem; margin: 1rem 0; }
.stats-table { width: auto; font-size: 0.95rem; border-collapse: collapse; }
.stats-table th { background: #f6f8fa; font-weight: 600; text-align: left; padding: 6px 14px; border: 1px solid #d0d7de; }
.stats-table td { padding: 6px 14px; border: 1px solid #d0d7de; text-align: center; }

table { border-collapse: collapse; width: 100%; font-size: 0.92rem; margin: 0.75rem 0; }
th { background: #f6f8fa; font-weight: 600; text-align: left; }
th, td { border: 1px solid #d0d7de; padding: 6px 10px; vertical-align: top; }
code { font-size: 0.88em; background: #eff1f3; padding: 1px 5px; border-radius: 4px; }

.impact-table { width: 100%; table-layout: fixed; font-size: 0.85rem; line-height: 1.45; border-collapse: collapse; margin: 0.5rem 0 1.5rem; }
.impact-table th { background: #24292f; color: #fff; font-weight: 600; font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.02em; padding: 8px 6px; border: 1px solid #57606a; }
.impact-table td { border: 1px solid #d0d7de; padding: 7px 6px; vertical-align: top; word-wrap: break-word; }
.impact-table tr:nth-child(even) td { background: #f6f8fa; }

h2 { border-bottom: 1px solid #d0d7de; padding-bottom: 0.35em; margin-top: 2em; }
h3 { margin-top: 1.25em; color: #24292f; }
.change-box { background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 6px; padding: 12px 16px; margin: 10px 0; font-size: 0.95rem; line-height: 1.55; }
.change-box h3 { margin: 0 0 8px; font-size: 1.02rem; }

.section-header { background: linear-gradient(135deg, #24292f 0%, #424a53 100%); color: #fff; padding: 12px 18px; border-radius: 6px; margin: 2.5rem 0 1.25rem; }
.section-header h2 { color: #fff; border: none; margin: 0; padding: 0; font-size: 1.12rem; }

.report-item, .test-case { border: 1px solid #b8c5d0; border-radius: 8px; margin: 2.25rem 0; padding: 0 20px 1.5rem; background: #fff; box-shadow: 0 2px 8px rgba(27, 31, 36, 0.07); }
.report-item-title, .test-case-title { margin: 0 -20px 1.25rem !important; padding: 14px 20px !important; background: linear-gradient(180deg, #eef3f7 0%, #e2eaf0 100%); color: #1f2328 !important; border: none !important; border-bottom: 1px solid #c5d0da !important; border-left: 5px solid #3d6b8a !important; border-radius: 8px 8px 0 0; font-size: 1.06rem !important; }
.item-badge, .tc-badge { display: inline-block; background: #3d6b8a; border: 1px solid #2f5570; color: #fff; padding: 3px 11px; border-radius: 4px; font-weight: 700; margin-right: 12px; font-size: 0.85em; }

.diagram-panel { border: 1px solid #c5d0da; border-radius: 8px; background: #fafbfc; padding: 16px 12px 8px; margin: 0 0 1.25rem; overflow-x: auto; }
.diagram-caption { font-size: 0.88rem; color: #57606a; text-align: center; margin: 0.75rem 0 0.5rem; font-style: italic; }
.diagram-panel--context { background: linear-gradient(180deg, #f8fbff 0%, #fffcf5 100%); border-color: #c5d0da; border-left: 4px solid #3d6b8a; }
.diagram-panel--flow { background: linear-gradient(180deg, #fafbfc 0%, #f6f8fa 100%); border-color: #c5d0da; border-left: 4px solid #424a53; }

.benefit-pillar { margin: 1.25rem 0; padding: 12px 16px; background: #f6f8fa; border-radius: 6px; border: 1px solid #d0d7de; }
.benefit-pillar h4 { margin: 0 0 8px; color: #24292f; }
</style>

<p class="brd-subtitle">Business Requirements Document</p>

<p class="report-meta">
  <strong>Dự án:</strong> Balitex ERP — Quản trị sản xuất may mặc &nbsp;|&nbsp;
  <strong>Khách hàng:</strong> Balitex &nbsp;|&nbsp;
  <strong>Lĩnh vực:</strong> Sản xuất may mặc &nbsp;|&nbsp;
  <strong>Phiên bản:</strong> v1.3.2 &nbsp;|&nbsp;
  <strong>Trạng thái:</strong> Bản giao khách &nbsp;|&nbsp;
  <strong>Ngày lập:</strong> 30/11/2026 &nbsp;|&nbsp;
  <strong>Bảo mật:</strong> Confidential
</p>

## Mục lục

- [Tóm tắt điều hành](#tóm-tắt-điều-hành)
- [Phần 1 — Bối cảnh & vấn đề](#phần-1--bối-cảnh--vấn-đề)
- [Phần 2 — Tổng quan giải pháp](#phần-2--tổng-quan-giải-pháp)
- [Phần 3 — Chi tiết phân hệ](#phần-3--chi-tiết-phân-hệ)
- [Phần 4 — Lợi ích tổng thể](#phần-4--lợi-ích-tổng-thể)
- [Phần 5 — Phụ lục](#phần-5--phụ-lục)

## Tóm tắt điều hành

<div class="stats-wrap">
<table class="stats-table">
<tr><th>Chỉ số</th><th>Giá trị</th></tr>
<tr><td>Số phân hệ đề xuất</td><td>13 (M01–M13)</td></tr>
<tr><td>Phase 1 (MVP)</td><td>M01–M06 nền tảng + HR; M13 dashboard HR cơ bản</td></tr>
<tr><td>Quy mô (Q1)</td><td>Lớn — đa nhà máy, 800+ nhân sự</td></tr>
<tr><td>Điểm review nội bộ</td><td>93/100 (PASS_WITH_NOTES)</td></tr>
</table>
</div>

<div class="conclusion-panel">
  <div class="conclusion-header">Đề xuất tóm tắt</div>
  <div class="conclusion-body">
    <p class="conclusion-lead">Balitex cần một hệ thống quản trị tích hợp thay thế Excel và giấy tờ rời rạc, phù hợp quy mô đa nhà máy. Giải pháp đề xuất gồm 13 phân hệ, triển khai theo ba phase, ưu tiên nền tảng phân quyền, HR, chấm công và lương với mô hình tổ trưởng nhập thay công nhân. Kỳ vọng: dữ liệu thống nhất, kiểm soát phê duyệt và KPI lãnh đạo theo thời gian thực trong phạm vi từng phase.</p>
  </div>
</div>

<div class="change-box">
<h3>Cách đọc tài liệu</h3>
<p><strong>Sơ đồ → bảng → 1 dòng chú thích.</strong> Các mục <code>[cần xác nhận]</code> cần làm rõ với khách trước thiết kế chi tiết.</p>
</div>

<div class="callout callout-success">
<div class="callout-title">Đã xác nhận (BLOCKING)</div>
<table>
<tr><th>ID</th><th>Kết luận</th></tr>
<tr><td>Q1</td><td>Quy mô <strong>lớn</strong>: trên 800 nhân sự và/hoặc từ 3 nhà máy trở lên</td></tr>
<tr><td>Q2</td><td><strong>Tổ trưởng / quản đốc</strong> nhập thay; công nhân <strong>không</strong> có tài khoản riêng</td></tr>
<tr><td>Q3</td><td>Lương <strong>hỗn hợp theo vị trí</strong> (tạm theo giả định A3) — [cần xác nhận chi tiết đơn giá]</td></tr>
<tr><td>Q4</td><td>Đơn hàng mô hình <strong>FOB</strong> — tạm theo A4 — [cần xác nhận nếu có đơn CMT]</td></tr>
</table>
</div>

<div class="section-header"><h2 id="phần-1--bối-cảnh--vấn-đề">Phần 1 — Bối cảnh & vấn đề</h2></div>



### 1.1. Giới thiệu doanh nghiệp khách hàng

| Khía cạnh | Tóm tắt |
|-----------|---------|
| Ngành / quy mô | Sản xuất may mặc — **lớn** (800+ nhân sự, đa nhà máy, chuyền/tổ) |
| Mô hình vận hành | Nhận đơn → SX chuyền → giao hàng (FOB tạm A4) |
| Hệ thống hiện tại | Excel, giấy, trao đổi miệng — dữ liệu HR/SX/kho/tài chính lệch nhau |
| Mục tiêu dự án | Số hóa, phân quyền, phê duyệt có vết, KPI lãnh đạo theo phase |
| Mô hình user (Q2) | Công nhân **không** account; tổ trưởng/HCNS nhập & phát hành phiếu lương |

### 1.2. Thực trạng & Điểm đau (Pain Points)

| # | Lĩnh vực | Vấn đề hiện tại |
|---|---|---|
| 1 | Nhân sự & tổ chức | Hồ sơ và sơ đồ tổ chức (nhiều nhà máy, chuyền) khó cập nhật đồng bộ; thiếu lịch sử điều chuyển khi quy mô lớn |
| 2 | Chấm công & phép | Chốt công cuối kỳ tốn thời gian; tăng ca chưa kiểm soát chặt; rủi ro sai lệch khi tổ trưởng nhập hộ cho nhiều người |
| 3 | Lương | Tách bạch lương thời gian (văn phòng) và lương theo sản phẩm (xưởng) khó khi dữ liệu sản lượng và công nằm rải rác |
| 4 | Đơn hàng & định mức | BOM theo mã/size/màu không gắn chặt với thực tế xuất kho và SX |
| 5 | Sản xuất | Khó biết chuyền nào làm mã nào, tiến độ và năng suất theo ngày |
| 6 | Kho & vật tư | Không so được **định mức — thực dùng** để phát hiện hao hụt vải/phụ liệu |
| 7 | Chất lượng | Tỷ lệ lỗi và chi phí làm lại thiếu số liệu theo công đoạn |
| 8 | Tài chính & điều hành | Không biết kịp đơn nào lỗ; báo cáo lãnh đạo phải chờ tổng hợp thủ công |

### 1.3. Mục tiêu dự án

| # | Mục tiêu | Chỉ số / kỳ vọng |
|---|----------|------------------|
| 1 | Một nguồn dữ liệu | Đa nhà máy; phân quyền theo đơn vị |
| 2 | Quy trình rõ ràng | Tạo / duyệt / xem có lưu vết (M03) |
| 3 | Kiểm soát chi phí | Tăng ca, hao hụt, lỗi QC, đơn lỗ |
| 4 | Lương hỗn hợp (A3) | VP: công chốt; xưởng: sản lượng M08 |
| 5 | Dashboard M13 | KPI theo phase 1→3 |

### 1.4. Đối tượng sử dụng (có tài khoản hệ thống)

<p class="diagram-caption">Hình 1 — Các bên liên quan</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart TB
  ERP[Hệ thống Balitex ERP]
  BGD[Ban giám đốc] --> ERP
  QD[Quản đốc / NM] --> ERP
  TT[Tổ trưởng] --> ERP
  HCNS[HCNS] --> ERP
  KT[Kế toán / KD / kho / QC] --> ERP
  VP[NV văn phòng] --> ERP
  CN[Công nhân xưởng]
  TT -. nhập hộ .-> CN
  HCNS -. phiếu lương .-> CN
```

</div>

| Nhóm | Nhu cầu chính | Phạm vi dữ liệu | Account |
|------|---------------|-----------------|---------|
| Ban giám đốc | KPI, duyệt việc lớn | Toàn công ty | Có |
| Quản lý NM / quản đốc | Điều hành SX, tăng ca, đối soát công | Nhà máy | Có |
| Tổ trưởng / chuyền trưởng | Nhập công & sản lượng tổ; xin phép hộ (nếu được giao) | Tổ/chuyền | Có |
| HCNS | Hồ sơ, công, lương, chốt kỳ | HR toàn công ty | Có |
| Kế toán, KD, thủ kho, QC | Nghiệp vụ phân hệ tương ứng | Theo vai trò | Có |
| NV văn phòng | Công, phép, xem phiếu lương | Bản thân / phòng ban | Có (tùy chính sách) |
| **Công nhân xưởng** | Công, lương, phép — **gián tiếp** qua tổ trưởng/HCNS | Hồ sơ M04, **không** user M01 | **Không** |

Phiếu lương công nhân: xem/in qua **HCNS hoặc tổ trưởng** theo quyền — không portal tự phục vụ hàng loạt ở giai đoạn đầu.

<div class="callout">
<div class="callout-title">Tra cứu & phát hành phiếu lương (công nhân không tài khoản)</div>
<table><tr><th>Đối tượng</th><th>Phát hành phiếu lương (sau chốt M06)</th></tr><tr><td>NV văn phòng</td><td>Tự xem trên hệ thống (nếu được cấp quyền)</td></tr><tr><td>Công nhân xưởng</td><td><strong>HCNS / tổ trưởng</strong> tra cứu, in/PDF tại tổ — <strong>không</strong> portal self-service hàng loạt</td></tr></table>
</div>

---

<div class="section-header"><h2 id="phần-2--tổng-quan-giải-pháp">Phần 2 — Tổng quan giải pháp</h2></div>



### 2.1. Sơ đồ kiến trúc phân hệ tổng thể



<p class="diagram-caption">Hình 2 — Tổng quan phân hệ (khung nghiệp vụ)</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart TB
  M13[M13 — Báo cáo điều hành]
  subgraph FIN["Tài chính"]
    M11[M11 Kế toán]
    M12[M12 Giá thành]
    M06[M06 Lương]
  end
  subgraph SX["SX — KD"]
    M07[M07 Đơn hàng]
    M08[M08 Sản xuất]
    M09[M09 Kho]
    M10[M10 QC]
  end
  subgraph PEOPLE["Con người"]
    M04[M04 HR]
    M05[M05 Chấm công]
  end
  subgraph CORE["Nền tảng"]
    M01[M01 User & RBAC]
    M02[M02 Tổ chức]
    M03[M03 Workflow]
  end
  SX --> FIN
  PEOPLE --> FIN
  CORE --> PEOPLE
  CORE --> SX
  FIN --> M13
  SX --> M13
  PEOPLE --> M13
```

</div>


### 2.2. Danh sách phân hệ tổng thể

| STT | Tên phân hệ | Mô tả một dòng | Nhóm | Phase |
|---|---|---|---|---|
| 1 | M01 — Người dùng & phân quyền | Tài khoản, vai trò, phạm vi dữ liệu đa nhà máy, nhật ký thao tác | Nền tảng | 1 |
| 2 | M02 — Cơ cấu tổ chức | Cây công ty → nhà máy → phòng ban → tổ/chuyền; lịch sử thay đổi | Nền tảng | 1 |
| 3 | M03 — Phê duyệt & thông báo | Luồng duyệt đa cấp dùng chung (phép, tăng ca, …); inbox & nhắc việc | Nền tảng | 1 |
| 4 | M04 — Hồ sơ nhân sự | Hồ sơ, hợp đồng, điều chuyển, tay nghề phục vụ xếp chuyền | Con người | 1 |
| 5 | M05 — Chấm công | Ca, vào/ra, tăng ca, phép; **nhập theo tổ** (tổ trưởng); chốt kỳ | Con người | 1 |
| 6 | M06 — Tính lương | Lương thời gian + lương sản phẩm; phiếu lương; từ công/sản lượng đã chốt | Con người | 1 |
| 7 | M07 — Quản lý đơn hàng | Khách, đơn, SKU, BOM (FOB), hạn giao | SX–KD | 2 |
| 8 | M08 — Quản lý sản xuất | Kế hoạch chuyền, sản lượng/ngày, năng suất, WIP | SX–KD | 2 |
| 9 | M09 — Kho & vật tư | Nhập/xuất/tồn; so định mức — thực dùng | SX–KD | 2 |
| 10 | M10 — Chất lượng | Ghi lỗi công đoạn, làm lại, tỷ lệ lỗi | SX–KD | 2 |
| 11 | M11 — Kế toán | Thu chi, công nợ; **tích hợp/export** phần mềm kế toán hiện có [giả định A6] | Tài chính | 3 |
| 12 | M12 — Giá thành & lãi/lỗ | Ghép vật tư + nhân công theo đơn FOB | Tài chính | 3 |
| 13 | M13 — Thống kê & báo cáo | Dashboard KPI, cảnh báo ngưỡng | Lãnh đạo | 1 (HR/SX cơ bản) → 3 (đủ tài chính) |

**Ghi chú quy mô (Q1):** Thiết kế phân quyền và báo cáo phải hỗ trợ **lọc theo nhà máy / chuyền** và tổng hợp cấp tập đoàn; số lượng user chủ yếu là quản lý, HCNS, kế hoạch, tổ trưởng — **không** cấp tài khoản hàng loạt cho công nhân (Q2).

**Ghi chú M13:** **Phase 1** — dashboard: headcount, chấm công, phép, việc chờ duyệt. **Phase 2** — thêm SX, WIP, hao hụt, QC. **Phase 3** — KPI tài chính, giá thành, lãi/lỗ đơn khi M11/M12 có dữ liệu.

### 2.3. Luồng dữ liệu tổng thể



<p class="diagram-caption">Hình 3 — Luồng nghiệp vụ tổng quát</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  M07[Nhận đơn M07] --> M09[Xuất kho M09]
  M07 --> M08[Kế hoạch SX M08]
  M08 --> M10[QC M10]
  M10 --> Giao[Giao hàng]
  M08 --> M05[Chấm công M05]
  M08 --> M06[Lương M06]
  M05 --> M06
  M09 --> M12[Giá thành M12]
  M06 --> M12
  M11[Thu chi M11] --> M12
  M12 --> M13[Báo cáo M13]
  subgraph APR["Phê duyệt"]
    M03[M03 Workflow]
  end
  M03 -.-> M05
  M03 -.-> M11
```

</div>


<div class="callout"><div class="callout-title">M03 & đối soát nhập hộ (Q2)</div>
<p>Phép/tăng ca/chi → <strong>M03</strong> trước M05/M11. Tổ trưởng nhập hộ: phạm vi M01, audit, quản đốc đối soát trước chốt M05; HCNS mở khóa có lý do.</p></div>

---

<div class="section-header"><h2 id="phần-3--chi-tiết-phân-hệ">Phần 3 — Chi tiết từng phân hệ</h2></div>



<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P1</span> M01 — Người dùng & phân quyền</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Với hàng trăm tổ trưởng và quản lý nhiều nhà máy, việc “ai được xem đơn nào, ai sửa công tổ nào” không thể quản bằng file.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Mỗi người dùng gắn nhân viên và **phạm vi dữ liệu** (toàn công ty / nhà máy / phòng ban / tổ / bản thân).</p></div>



<p class="diagram-caption">Hình 3.1 — Luồng phân hệ P1</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[File Excel quyền] --> TB[M01 RBAC + audit]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Đăng nhập; đổi mật khẩu; khóa tài khoản khi nghỉ việc | Giảm truy cập trái phạm vi khi scale nhiều nhà máy |
| Vai trò: giám đốc, HCNS, quản đốc, tổ trưởng, kế hoạch, kế toán, thủ kho, QC, … | Truy vết khi có tranh chấp công hoặc sản lượng |
| Phạm vi: lọc danh sách theo cây M02 | Truy vết khi có tranh chấp công hoặc sản lượng |
| Ma trận quyền theo chức năng (xem / tạo / sửa / duyệt) | Truy vết khi có tranh chấp công hoặc sản lượng |
| Nhật ký thao tác (đối tượng, hành động, thời gian, người) | Truy vết khi có tranh chấp công hoặc sản lượng |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P2</span> M02 — Cơ cấu tổ chức</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Sơ đồ tổ chức thay đổi thường xuyên (tách/gộp chuyền) nhưng không có lịch sử; báo cáo theo đơn vị sai khi cấu trúc cũ vẫn nằm trong Excel.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Một **cây đơn vị** chuẩn: công ty → nhà máy → khối/phòng → tổ/chuyền.</p></div>



<p class="diagram-caption">Hình 3.2 — Luồng phân hệ P2</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Sơ đồ giấy] --> TB[Cây M02 có lịch sử]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| CRUD đơn vị tổ chức (có hiệu lực theo ngày) | Nền cho phân quyền M01 và báo cáo M13 theo đúng cấu trúc thực tế |
| Gắn nhân viên vào đơn vị và chức danh | Nền cho phân quyền M01 và báo cáo M13 theo đúng cấu trúc thực tế |
| Catalog chức danh / cấp bậc | Nền cho phân quyền M01 và báo cáo M13 theo đúng cấu trúc thực tế |
| Xem sơ đồ cây; tìm đơn vị | Nền cho phân quyền M01 và báo cáo M13 theo đúng cấu trúc thực tế |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P3</span> M03 — Quy trình phê duyệt & thông báo</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Xin nghỉ, tăng ca, mua vật tư… mỗi nơi một kiểu; người duyệt không biết việc chờ; quá hạn không nhắc.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>**Engine phê duyệt chung**: cấu hình bước duyệt theo loại yêu cầu và đơn vị; hộp thư duyệt; thông báo trạng thái; ủy quyền tạm thời.</p></div>



<p class="diagram-caption">Hình 3.3 — Luồng phân hệ P3</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Zalo / miệng] --> TB[M03 inbox duyệt]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Định nghĩa loại workflow (nghỉ phép, tăng ca, …) | Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt |
| Luồng nhiều cấp (tổ trưởng → quản đốc → HCNS) | Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt |
| Inbox: chờ tôi duyệt / đã gửi / đã xử lý | Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt |
| Thông báo (in-app; email/SMS [cần xác nhận] sau) | Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt |
| Ủy quyền duyệt khi vắng mặt | Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P4</span> M04 — Hồ sơ nhân sự</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Hồ sơ 800+ người khó tra cứu; hợp đồng sắp hết hạn hay tay nghề máy may không được dùng khi xếp chuyền.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Hồ sơ tập trung từ tuyển đến nghỉ; cảnh báo hợp đồng; tay nghề/bậc thợ; lịch điều chuyển giữa tổ/chuyền.</p></div>



<p class="diagram-caption">Hình 3.4 — Luồng phân hệ P4</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Hồ sơ rời] --> TB[Hồ sơ M04 + điều chuyển]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Thông tin cá nhân, liên hệ, trạng thái làm việc | HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí sản xuất |
| Hợp đồng lao động (loại, ngày, cảnh báo) | HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí sản xuất |
| Điều chuyển, thăng chức (gắn M02) | HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí sản xuất |
| Tay nghề, chứng chỉ (phục vụ M08) | HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí sản xuất |
| Tích hợp tài khoản M01 (chỉ nhân viên cần đăng nhập — không mass account công nhân) | HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí sản xuất |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P5</span> M05 — Chấm công</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Chốt công kỳ phức tạp; tăng ca khó đối soát; công nhân không tự chấm nhưng tổ trưởng phải nhập cho cả tổ — dễ sai và thiếu giám sát.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Ghi nhận công theo **tổ/chuyền**: tổ trưởng nhập hoặc đồng bộ máy chấm công; quản đốc đối soát; **chốt kỳ** khóa sửa; phép đi qua M03.</p></div>



<p class="diagram-caption">Hình 3.5 — Luồng phân hệ P5</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Chốt giấy] --> TB[Tổ trưởng nhập → chốt kỳ]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Ca làm việc, lịch ca theo nhà máy | Chuẩn hóa ca làm trước khi chốt công đa nhà máy |
| Giờ vào/ra: mobile/web cho tổ trưởng nhập theo nhân viên hoặc theo tổ [chi tiết UX cần chốt] | Phù hợp Q2 — nhập tập trung; đối soát + audit thay vì app từng công nhân |
| Tăng ca: đề xuất → duyệt M03 | Chi phí tăng ca được duyệt trước khi vào bảng lương |
| Nghỉ phép: số dư phép, xin nghỉ (NV văn phòng / tổ trưởng nhập hộ xưởng) | Số dư phép nhất quán; xưởng qua tổ trưởng/HCNS nhập hộ |
| Chốt kỳ công; mở sửa có quyền HCNS | Khóa số liệu sau đối soát; chỉ HCNS mở sửa có lý do |
| Đối soát quản đốc: tổ chưa đối soát không được chốt kỳ | Giảm tranh cãi khi tổ chưa xác nhận đã bị chốt |
| Báo cáo bất thường: sửa công sau giờ làm, vượt ngưỡng tăng ca theo tổ | Cảnh báo sớm gian lận hoặc sai sót nhập hộ |
| Tích hợp máy chấm công: import file/API [Q5 — giai đoạn sau, giả định A7] | Giảm nhập tay khi IT bật tích hợp |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P6</span> M06 — Tính lương</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Tính lương thủ công, dễ nhầm giữa lương giờ và lương sản phẩm; thiếu liên kết sản lượng chuyền.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Bảng lương theo kỳ: **lương thời gian** từ công chốt M05; **lương sản phẩm** từ sản lượng M08 × đơn giá công đoạn **[phụ thuộc xác nhận bảng đơn giá — §5.1]**.</p></div>



<p class="diagram-caption">Hình 3.6 — Luồng phân hệ P6</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Tách file HR/SX] --> TB[Lương từ M05/M08]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Kỳ lương; chính sách theo loại hợp đồng / vị trí | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| Thành phần: lương cơ bản, phụ cấp, tăng ca, khấu trừ | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| Lương sản phẩm: đơn giá theo công đoạn/mã [cần bảng đơn giá từ khách] | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| BHXH, thuế TNCN (mức cơ bản giai đoạn 1 — chi tiết luật [cần xác nhận]) | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| Phiếu lương (xem theo quyền); export kế toán | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| Phát hành công nhân xưởng: HCNS/tổ trưởng in hoặc xuất PDF sau chốt kỳ; bàn giao tại tổ | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |
| Chỉ tính trên dữ liệu **đã chốt** M05/M08 | Đúng mô hình **hỗn hợp** (Q3); minh bạch với công nhân qua tổ trưởng/HCNS |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P7</span> M07 — Quản lý đơn hàng</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Đơn và BOM nằm file riêng; khó biết hạn giao và trạng thái từng mã hàng.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Quản lý khách, đơn, dòng sản phẩm (mã, size, màu, SL), **BOM vật tư** và định mức thời gian may — thiết kế **FOB làm mặc định** (Q4); **[cần xác nhận]** nếu có tỷ lệ đơn CMT song song.</p></div>



<p class="diagram-caption">Hình 3.7 — Luồng phân hệ P7</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[BOM Excel] --> TB[Đơn FOB + BOM version]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Master khách hàng | Chuẩn cho M09 so hao hụt và M12 giá thành |
| Đơn hàng & chi tiết SKU | Chuẩn cho M09 so hao hụt và M12 giá thành |
| BOM / định mức NVL theo mã và biến thể | Chuẩn cho M09 so hao hụt và M12 giá thành |
| Định mức thời gian (routing sơ bộ) | Chuẩn cho M09 so hao hụt và M12 giá thành |
| Trạng thái đơn: nhận → lập kế hoạch → SX → giao | Chuẩn cho M09 so hao hụt và M12 giá thành |
| [Out of scope giai đoạn 1] Pricing CMT riêng — chỉ khi khách xác nhận thêm CMT | Chuẩn cho M09 so hao hụt và M12 giá thành |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P8</span> M08 — Quản lý sản xuất</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Không có số sản lượng/ngày/chuyền đáng tin; năng suất và WIP mù.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Phân đơn cho chuyền; **tổ trưởng ghi sản lượng** theo ngày/công đoạn; so kế hoạch — thực tế; feed M06 lương sản phẩm.</p></div>



<p class="diagram-caption">Hình 3.8 — Luồng phân hệ P8</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Tiến độ miệng] --> TB[Sản lượng/ngày M08]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Kế hoạch SX theo chuyền và tuần/ngày | Dữ liệu SX thật cho điều hành và lương xưởng |
| Ghi sản lượng (tổ trưởng/quản đốc) | Dữ liệu SX thật cho điều hành và lương xưởng |
| WIP giữa công đoạn (mức đơn giản) | Dữ liệu SX thật cho điều hành và lương xưởng |
| Năng suất: sản lượng / giờ công / người [khi có M05] | Dữ liệu SX thật cho điều hành và lương xưởng |
| Cảnh báo chậm tiến độ so với hạn M07 | Dữ liệu SX thật cho điều hành và lương xưởng |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P9</span> M09 — Kho & vật tư</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Hao hụt vải/phụ liệu phát hiện muộn; tồn không khớp giữa kho và xưởng.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Nhập/xuất/tồn; xuất theo đơn/BOM; **báo cáo định mức vs thực dùng** (FOB).</p></div>



<p class="diagram-caption">Hình 3.9 — Luồng phân hệ P9</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Tồn không đối soát] --> TB[Định mức vs thực dùng]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Danh mục vật tư (vải, phụ liệu) | Giảm thất thoát NVL — một trong các khoản tiết kiệm lớn của ngành may |
| Phiếu nhập / xuất / điều chuyển kho | Giảm thất thoát NVL — một trong các khoản tiết kiệm lớn của ngành may |
| Tồn theo kho nhà máy | Giảm thất thoát NVL — một trong các khoản tiết kiệm lớn của ngành may |
| Xuất cho lệnh SX (từ M07/M08) | Giảm thất thoát NVL — một trong các khoản tiết kiệm lớn của ngành may |
| Báo cáo hao hụt so BOM | Giảm thất thoát NVL — một trong các khoản tiết kiệm lớn của ngành may |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P10</span> M10 — Chất lượng (QC)</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Lỗi ghi chép không hệ thống; không biết công đoạn nào kém.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Ghi nhận lỗi tại công đoạn: loại lỗi, số lượng, làm lại; tỷ lệ lỗi feed M12/M13.</p></div>



<p class="diagram-caption">Hình 3.10 — Luồng phân hệ P10</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Lỗi không ghi] --> TB[QC theo công đoạn]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Danh mục loại lỗi | Giảm chi phí làm lại; dữ liệu cải tiến quy trình |
| Biên bản QC inline hoặc cuối chuyền | Giảm chi phí làm lại; dữ liệu cải tiến quy trình |
| Hàng làm lại (liên kết M08) | Giảm chi phí làm lại; dữ liệu cải tiến quy trình |
| Báo cáo tỷ lệ lỗi theo chuyền/mã hàng | Giảm chi phí làm lại; dữ liệu cải tiến quy trình |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P11</span> M11 — Kế toán</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Nhập lại số liệu từ lương và kho; công nợ khách/NCC rời rạc.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Quản lý thu chi cơ bản và **xuất dữ liệu** sang phần mềm kế toán hiện có [A6] — không thay thế toàn bộ ngay.</p></div>



<p class="diagram-caption">Hình 3.11 — Luồng phân hệ P11</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Nhập lại tay] --> TB[Export sang kế toán]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Phiếu thu/chi (có thể qua M03) | Giảm double-entry thủ công |
| Công nợ khách (từ đơn) / NCC (giai đoạn sau) | Giảm double-entry thủ công |
| Export định dạng phần mềm kế toán [Q6] | Giảm double-entry thủ công |
| Đối soát với M06, M09 | Giảm double-entry thủ công |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P12</span> M12 — Giá thành & lãi/lỗ</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Không biết đơn nào lỗ khi chi phí NVL và công không gom theo đơn.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Tập hợp chi phí vật tư (M09) và nhân công (M06 + sản lượng M08) theo **đơn hàng FOB**.</p></div>



<p class="diagram-caption">Hình 3.12 — Luồng phân hệ P12</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Không biết đơn lỗ] --> TB[Lãi/lỗ theo đơn FOB]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| Định mức giá thành kế hoạch từ BOM | Lãnh đạo thấy đơn lỗ sớm; điều chỉnh giá hoặc quy trình |
| Giá thành thực tế theo kỳ | Lãnh đạo thấy đơn lỗ sớm; điều chỉnh giá hoặc quy trình |
| Lãi/lỗ theo đơn (doanh thu từ M07/M11) | Lãnh đạo thấy đơn lỗ sớm; điều chỉnh giá hoặc quy trình |
| Phân tích chênh lệch (hao hụt, lỗi, tăng ca) | Lãnh đạo thấy đơn lỗ sớm; điều chỉnh giá hoặc quy trình |

</div>

---


---

<div class="report-item">
<h3 class="report-item-title"><span class="item-badge">P13</span> M13 — Thống kê & báo cáo điều hành</h3>

<div class="callout callout-warning"><div class="callout-title">Vấn đề hiện tại</div><p>Báo cáo tổng hợp cuối tháng; không có cảnh báo sớm.</p></div>



<div class="callout callout-success"><div class="callout-title">Giải pháp hệ thống</div><p>Dashboard theo vai trò: tổng quan công ty + drill-down nhà máy/chuyền.</p></div>



<p class="diagram-caption">Hình 3.13 — Luồng phân hệ P13</p>
<div class="diagram-panel diagram-panel--flow">

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e8f0fe', 'primaryTextColor': '#1f2328', 'lineColor': '#57606a'}}}%%
flowchart LR
  AS[Báo cáo cuối tháng] --> TB[Dashboard theo phase]
```

</div>

<h4>Tính năng & lợi ích</h4>

| Tính năng | Lợi ích (1 dòng) |
|-----------|------------------|
| **Phase 1:** KPI nhân sự, chấm công, phép, việc chờ duyệt | Ban điều hành có số HR/kỳ không chờ tổng hợp Excel |
| **Phase 2:** Thêm SX, WIP, hao hụt, QC | Theo dõi tiến độ và chất lượng trước khi giao trễ |
| **Phase 3:** KPI tài chính, giá thành, lãi/lỗ đơn | Liên kết vận hành với lãi/lỗ từng đơn FOB |
| So sánh kế hoạch — thực tế | Drill-down nhà máy/chuyền khi lệch kế hoạch |
| Cảnh báo ngưỡng (tăng ca, hao hụt, tỷ lệ lỗi, giao trễ) | Phản ứng sớm thay vì báo cáo cuối tháng |
| Xuất báo cáo kỳ (Excel/PDF [cần xác nhận]) | Chia sẻ kỳ họp điều hành với định dạng quen thuộc |

</div>

---


---

<div class="section-header"><h2 id="phần-4--lợi-ích-tổng-thể">Phần 4 — Lợi ích tổng thể khi triển khai</h2></div>



### 4.1. Bảng so sánh Trước / Sau

<table class="impact-table">
<thead>
<tr><th>Lĩnh vực</th><th>Trước khi có hệ thống</th><th>Sau khi có hệ thống</th></tr>
</thead>
<tbody>
<tr><td>Tổ chức & quyền</td><td>File Excel từng nhà máy</td><td>Một cây tổ chức + phân quyền thống nhất</td></tr>
<tr><td>Chấm công</td><td>Chốt kỳ thủ công, tăng ca lỏng</td><td>Chốt kỳ + duyệt tăng ca; tổ trưởng nhập có kiểm soát</td></tr>
<tr><td>Lương</td><td>Tách file HR và SX</td><td>Tự động từ công chốt và sản lượng chuyền</td></tr>
<tr><td>Đơn & BOM</td><td>Phiên bản BOM không kiểm soát</td><td>BOM FOB gắn đơn, phiên bản rõ ràng</td></tr>
<tr><td>Kho</td><td>Không so định mức</td><td>Cảnh báo hao hụt sớm</td></tr>
<tr><td>Điều hành</td><td>Báo cáo trễ</td><td>Dashboard KPI đa nhà máy</td></tr>
</tbody>
</table>

### 4.2. Lợi ích chiến lược

| Trụ cột | Tác động (1 dòng) |
|---------|-------------------|
| 🚀 Năng suất | Tổ trưởng nhập một lần trên hệ thống thay vì nhiều mẫu giấy; HCNS giảm thời gian chốt công và tính lương hàng trăm người mỗi kỳ. |
| 🎯 Minh bạch | Phê duyệt tập trung (M03), nhật ký thao tác, phạm vi dữ liệu theo nhà máy — phù hợp quy mô lớn. |
| 📊 Dữ liệu | KPI thời gian thực (trong phạm vi hệ thống) thay vì chờ tổng hợp Excel. |
| 💰 Chi phí | Kiểm soát hao hụt vải, lỗi QC, tăng ca và lỗ đơn — các điểm thất thoát đã liệt kê trong tài liệu business Balitex. |

---

<div class="section-header"><h2 id="phần-5--phụ-lục">Phần 5 — Phụ lục</h2></div>



### 5.1. Danh sách câu hỏi cần làm rõ

| # | Câu hỏi | Người trả lời | Ghi chú |
|---|---|---|---|
| 1 | Số nhà máy, số chuyền/tổ **chính xác** (Q1 đã xác nhận “lớn” nhưng chưa số liệu) | Ban GĐ / HCNS | Ảnh hưởng sizing |
| 2 | Bảng **đơn giá công đoạn** lương sản phẩm | HCNS / SX | Q3 tạm A3 |
| 3 | Có tỷ lệ đơn **CMT** song song FOB không? | KD | Q4 tạm FOB |
| 4 | Loại máy chấm công, API, giai đoạn bắt buộc (Q5) | HCNS / IT | A7 |
| 5 | Phần mềm kế toán cần tích hợp (Q6) | Kế toán | A6 |
| 6 | Triển khai cloud hay on-prem (Q7) | IT / Ban GĐ | A1 |
| 7 | Sau HR: ưu tiên **lương (M06)** hay **đơn hàng (M07)** trước (Q8) | Ban GĐ | Lộ trình |
| 8 | Công nhân không account: **phép** do ai tạo (NV văn phòng, tổ trưởng, HCNS)? | HCNS | Chi tiết Q2 |
| 9 | Kênh thông báo duyệt (email/Zalo/…) | IT | M03 |

### 5.2. Lịch sử thay đổi tài liệu (Change Log)

| Phiên bản | Ngày | Người thay đổi | Nội dung thay đổi |
|---|---|---|---|
| v0.1-draft | 30/11/2026 | BA | Bản thảo nội bộ từ domain_context + BLOCKING Q1–Q4 |
| v1.0 | 30/11/2026 | Writer | Phát hành BRD For Review sau review 89/100 (PASS_WITH_NOTES) |
| v1.1 | 30/11/2026 | Writer | Cập nhật từ BA v0.2: §1.4, đối soát tổ trưởng, M13 phasing; review 93/100 |
| v1.2 | 30/11/2026 | Writer | Áp dụng template styled (§C); quy trình phát hành phiếu lương; trạng thái bản giao khách |
| v1.3 | 30/11/2026 | Writer | Visual-first §B.1: Mermaid thay ASCII; sơ đồ stakeholder; mỗi Pn có luồng; bảng tính năng |
| v1.3.1 | 30/11/2026 | Writer | Sửa bảng P13; lợi ích P5; đóng `report-item` P13 (re-V cycle 3) |

### 5.3. Glossary — Giải thích thuật ngữ

| Thuật ngữ | Giải thích |
|---|---|
| BOM | Bill of Materials — định mức nguyên vật liệu theo mã hàng |
| FOB | Công ty tự mua và quản vật tư, chịu rủi ro tồn kho |
| CMT | Gia công — khách thường cung vải hoặc điều kiện kho khác FOB |
| WIP | Bán thành phẩm đang trên chuyền |
| Chốt kỳ | Khóa dữ liệu công/lương sau đối soát |
| Phase | Giai đoạn triển khai phân hệ (1: nền+HR, 2: SX, 3: tài chính) |
| Dashboard | Màn hình tổng quan KPI cho lãnh đạo |

---

<p><em>Tài liệu lập bởi Balitex / đối tác triển khai — Confidential.</em></p>
