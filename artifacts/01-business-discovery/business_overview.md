# TÀI LIỆU PHÂN TÍCH NGHIỆP VỤ

Tài liệu này nói việc đang kẹt ở đâu và từng mảng việc gỡ việc đó ra sao.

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


## THÔNG TIN TÀI LIỆU

| Thông tin | Nội dung |
|---|---|
| Tên dự án | Balitex ERP — Quản trị sản xuất may mặc |
| Khách hàng | Balitex |
| Lĩnh vực | Sản xuất may mặc |
| Phiên bản | v2.0.0 |
| Ngày lập | 01/12/2026 |
| Người lập | BA (business-discovery) |
| Trạng thái | Bản giao khách |
| Mức độ bảo mật | Mật |

## Mục lục

- [Phần 1 — Bối cảnh và vấn đề](#phần-1--bối-cảnh-và-vấn-đề)
- [Phần 2 — Tổng quan giải pháp](#phần-2--tổng-quan-giải-pháp)
- [Phần 3 — Chi tiết từng phân hệ](#phần-3--chi-tiết-từng-phân-hệ)
- [Phần 4 — Lợi ích tổng thể khi triển khai](#phần-4--lợi-ích-tổng-thể-khi-triển-khai)
- [Phần 5 — Phụ lục](#phần-5--phụ-lục)

<div class="section-header"><h2 id="phần-1--bối-cảnh-và-vấn-đề">Phần 1 — Bối cảnh và vấn đề</h2></div>

### 1.1. Giới thiệu doanh nghiệp khách hàng

Balitex là doanh nghiệp sản xuất may mặc tại Việt Nam, quy mô lớn với trên 800 nhân sự và từ ba nhà máy trở lên, tổ chức theo chuyền và tổ trên xưởng. Khách hàng xuất khẩu và nội địa; đơn hàng chủ yếu theo mô hình FOB — công ty tự mua và quản vật tư, chịu rủi ro tồn kho. Hiện nhân sự, đơn hàng, sản xuất, kho và tài chính nằm rải rác trên Excel, giấy tờ và trao đổi miệng, nên lãnh đạo khó có một bức tranh thống nhất đa nhà máy. Công nhân xưởng không dùng tài khoản riêng; tổ trưởng và quản đốc nhập công, sản lượng thay cho cả tổ.

### 1.2. Thực trạng và điểm đau

<p class="diagram-caption">Hình 1 — Ai đang làm gì, bằng công cụ gì (một đơn FOB từ nhận đến báo cáo)</p>

| Bước | Ai | Đang làm bằng gì | Hệ quả |
|------|----|------------------|--------|
| 1 | Kinh doanh | Excel, email khách | Kế hoạch và kho không thấy đơn và hạn giao kịp thời |
| 2 | Kế hoạch sản xuất | File BOM Excel riêng | Phiên bản định mức lệch với thực tế xuất kho |
| 3 | Thủ kho | Sổ giấy, điện thoại | Xuất vải chậm, tồn không khớp xưởng |
| 4 | Quản đốc | Ghi chú, họp miệng | Khó biết chuyền nào làm mã nào và tiến độ ngày |
| 5 | Tổ trưởng | Phiếu sản lượng, bảng công giấy | Số công và sản lượng tách rời, dễ sai khi nhập hộ nhiều người |
| 6 | QC | Biên bản rời | Lỗi không gắn đơn và công đoạn để tính làm lại |
| 7 | HCNS / kế toán | Chờ chứng từ, tổng hợp tay | Chốt công và lương kéo dài; lương sản phẩm lệch sản lượng xưởng |
| 8 | Ban giám đốc | Báo cáo Excel cuối kỳ | Không biết kịp đơn nào lỗ, hao hụt hay giao trễ |

| # | Lĩnh vực | Vấn đề hiện tại |
|---|----------|-----------------|
| 1 | Nhân sự và tổ chức | Hồ sơ và sơ đồ đa nhà máy khó cập nhật đồng bộ; thiếu lịch sử điều chuyển |
| 2 | Chấm công và phép | Chốt công cuối kỳ tốn thời gian; tăng ca chưa kiểm soát; rủi ro sai khi tổ trưởng nhập hộ |
| 3 | Lương | Tách lương thời gian và lương sản phẩm khi dữ liệu công và sản lượng rải rác |
| 4 | Đơn hàng và định mức | BOM theo mã, size, màu không gắn chặt xuất kho và sản xuất FOB |
| 5 | Sản xuất | Không có sản lượng và năng suất theo ngày, chuyền đáng tin |
| 6 | Kho và vật tư | Không so định mức với thực dùng để phát hiện hao hụt vải, phụ liệu |
| 7 | Chất lượng | Tỷ lệ lỗi và chi phí làm lại thiếu số liệu theo công đoạn |
| 8 | Tài chính và điều hành | Không biết kịp đơn nào lỗ; báo cáo phải chờ tổng hợp thủ công |

### 1.3. Mục tiêu dự án

- Một nguồn dữ liệu thống nhất đa nhà máy, kèm phân quyền theo đơn vị và vai trò.
- Quy trình tạo, duyệt, xem có lưu vết — phù hợp quy mô lớn và nhập hộ qua tổ trưởng.
- Kiểm soát chi phí: tăng ca, hao hụt vật tư, lỗi QC, đơn lỗ — có số sớm thay vì cuối kỳ.
- Lương hỗn hợp theo vị trí: văn phòng theo công chốt, xưởng theo sản lượng công đoạn đã chốt.
- Báo cáo điều hành theo giai đoạn: nhân sự và công trước, sau mở rộng sản xuất và tài chính FOB.

<div class="section-header"><h2 id="phần-2--tổng-quan-giải-pháp">Phần 2 — Tổng quan giải pháp</h2></div>

### 2.1. Các mảng việc

<p class="diagram-caption">Hình 2 — Các mảng việc của công ty</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
mindmap
  root((Điều hành may Balitex))
    Con người
      Quản lý hồ sơ
      Chấm công theo tổ
      Tính lương hỗn hợp
    Đơn và sản xuất
      Nhận đơn FOB
      Kế hoạch chuyền
      Ghi sản lượng ngày
    Kho và chất lượng
      Xuất theo định mức
      So hao hụt vải
      Ghi lỗi công đoạn
    Tiền và báo cáo
      Thu chi cơ bản
      Giá thành đơn FOB
      Xem KPI lãnh đạo
    Quy tắc chung
      Ai thuộc phòng nào
      Ai được duyệt
      Ai được xem số nào
```

</div>

### 2.2. Danh sách phân hệ tổng thể

| STT | Tên phân hệ | Mô tả một dòng | Nhóm | Giai đoạn |
|-----|-------------|----------------|------|-----------|
| 1 | M01 — Người dùng và phân quyền | Tài khoản, vai trò, phạm vi đa nhà máy, nhật ký thao tác | Quy tắc chung | 1 |
| 2 | M02 — Cơ cấu tổ chức | Cây công ty → nhà máy → phòng → tổ/chuyền; lịch sử thay đổi | Quy tắc chung | 1 |
| 3 | M03 — Phê duyệt và thông báo | Luồng duyệt chung; hộp thư và nhắc việc | Quy tắc chung | 1 |
| 4 | M04 — Hồ sơ nhân sự | Hồ sơ, hợp đồng, điều chuyển, tay nghề phục vụ xếp chuyền | Con người | 1 |
| 5 | M05 — Chấm công | Ca, công, tăng ca, phép; tổ trưởng nhập theo tổ; chốt kỳ | Con người | 1 |
| 6 | M06 — Tính lương | Lương thời gian và sản phẩm; phiếu lương từ dữ liệu đã chốt | Con người | 1 |
| 7 | M07 — Quản lý đơn hàng | Khách, đơn, SKU, BOM FOB, hạn giao | Đơn và sản xuất | 2 |
| 8 | M08 — Quản lý sản xuất | Kế hoạch chuyền, sản lượng ngày, năng suất, WIP | Đơn và sản xuất | 2 |
| 9 | M09 — Kho và vật tư | Nhập, xuất, tồn; so định mức với thực dùng | Kho và chất lượng | 2 |
| 10 | M10 — Chất lượng | Ghi lỗi công đoạn, làm lại, tỷ lệ lỗi | Kho và chất lượng | 2 |
| 11 | M11 — Kế toán | Thu chi, công nợ; xuất sang phần mềm kế toán hiện có | Tiền và báo cáo | 3 |
| 12 | M12 — Giá thành và lãi lỗ | Ghép vật tư và nhân công theo đơn FOB | Tiền và báo cáo | 3 |
| 13 | M13 — Thống kê và báo cáo | KPI điều hành, cảnh báo ngưỡng, drill-down nhà máy | Tiền và báo cáo | 1 → 3 |

Thiết kế phân quyền và báo cáo hỗ trợ lọc theo nhà máy, chuyền và tổng hợp cấp tập đoàn; user chủ yếu là quản lý, HCNS, kế hoạch, tổ trưởng — không cấp tài khoản hàng loạt cho công nhân.

### 2.3. Một việc đi từ đầu đến báo cáo

<p class="diagram-caption">Hình 3 — Cùng việc ở Hình 1, đi qua từng bộ phận (đơn FOB)</p>

| Thứ tự | Bộ phận | Việc bàn giao |
|--------|---------|---------------|
| 1 | Kinh doanh | Nhận đơn khách, mã hàng, số lượng, hạn giao |
| 2 | Kế hoạch | BOM và kế hoạch chuyền cho đơn |
| 3 | Thủ kho | Xuất vải, phụ liệu theo định mức đơn |
| 4 | Quản đốc | Giao việc chuyền, theo dõi tiến độ |
| 5 | Tổ trưởng | Ghi sản lượng ngày và công tổ cho HCNS |
| 6 | QC | Bàn giao kết quả kiểm, lỗi và làm lại |
| 7 | HCNS / kế toán | Chốt công, lương, chứng từ liên quan đơn |
| 8 | Ban giám đốc | Xem báo cáo tiến độ, hao hụt, lãi lỗ đơn |

<div class="section-header"><h2 id="phần-3--chi-tiết-từng-phân-hệ">Phần 3 — Chi tiết từng phân hệ</h2></div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P1</span> M01 — Người dùng và phân quyền</h2>

<p class="diagram-caption">Hình 3.1 — Nhóm việc quy tắc chung gắn với phân hệ nền</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
mindmap
  root((Quy tắc chung của công ty))
    Sơ đồ tổ chức
      Công ty, nhà máy
      Phòng ban
      Tổ, chuyền
      Chức danh
    Phê duyệt và nhắc việc
      Duyệt nhiều cấp
      Ủy quyền khi vắng
      Nhắc người giữ việc
    Ai được làm gì
      Mỗi người một danh tính
      Ai xem số nhà máy nào
      Biết ai duyệt, ai sửa
      Việc từng chức danh
```

</div>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Quyền xem và sửa nằm file Excel từng nhà máy, không đồng nhất | HCNS và IT cấp tài khoản gắn nhân viên và phạm vi trên một danh mục |
| Không biết ai đã sửa công hay sản lượng tổ nào | Mọi thao tác quan trọng có nhật ký: ai, lúc nào, trên dữ liệu nào |
| Tổ trưởng nhập hộ nhưng không ràng buộc phạm vi tổ | Tổ trưởng chỉ thấy và sửa dữ liệu tổ, chuyền được giao |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Tạo và khóa tài khoản khi vào hoặc nghỉ | HCNS thay việc gửi list Excel cho IT từng nhà máy |
| Gán vai trò và phạm vi theo cây tổ chức | HCNS thay file ma trận quyền tách từng xưởng |
| Đăng nhập an toàn; đổi mật khẩu | Người dùng thay chia sẻ tài khoản chung trên máy tổ |
| Xem nhật ký khi tranh chấp công, sản lượng | Quản đốc và HCNS thay đối chất miệng không có bằng chứng |
| Giới hạn công nhân không có tài khoản | Ban hành chính sách Q2 — chỉ cấp user cho tổ trưởng, quản lý, văn phòng |

<h4>Lợi ích đạt được</h4>

- Giảm truy cập trái phạm vi khi scale nhiều nhà máy và hàng trăm tổ trưởng.
- Truy vết rõ khi đối soát chấm công và sản lượng nhập hộ.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P2</span> M02 — Cơ cấu tổ chức</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Sơ đồ tổ chức trên giấy hoặc file, cập nhật chậm | Một cây đơn vị chuẩn: công ty → nhà máy → phòng → tổ/chuyền |
| Tách, gộp chuyền không lưu lịch sử | Mỗi thay đổi có ngày hiệu lực để báo cáo đúng kỳ |
| Báo cáo theo đơn vị sai khi cấu trúc cũ còn trong Excel | Lọc báo cáo theo đúng cây tại thời điểm chốt |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Tạo và sửa đơn vị tổ chức | HCNS thay vẽ lại sơ đồ giấy và gửi file mới |
| Gắn nhân viên vào đơn vị và chức danh | HCNS thay cập nhật nhiều sheet hồ sơ rời |
| Danh mục chức danh, cấp bậc | HCNS thay list tự phát trên từng nhà máy |
| Xem cây tổ chức và tìm đơn vị | Quản đốc thay hỏi HCNS hoặc đi tìm bảng treo tường |
| Lịch sử điều chuyển đơn vị | HCNS thay hồ sơ giấy không đồng bộ với báo cáo |

<h4>Lợi ích đạt được</h4>

- Nền cho phân quyền và báo cáo M13 theo đúng cấu trúc thực tế đa nhà máy.
- Giảm sai số khi headcount và năng suất gom theo tổ, chuyền.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P3</span> M03 — Phê duyệt và thông báo</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Xin nghỉ, tăng ca, chi tiêu mỗi nơi một kiểu — Zalo, giấy | Tạo đề xuất một chỗ; người duyệt thấy hàng chờ rõ |
| Người duyệt không biết việc chờ; quá hạn không nhắc | Hộp thư duyệt và nhắc việc theo cấp |
| Không có ủy quyền khi quản lý vắng | Cấu hình ủy quyền tạm thời trên cùng luồng |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Định nghĩa loại đề xuất: phép, tăng ca, chi, … | HCNS và ban GĐ thay quy ước miệng từng phòng |
| Luồng nhiều cấp: tổ trưởng → quản đốc → HCNS | Người duyệt thay ký giấy hoặc nhắn tin không lưu vết |
| Hộp thư: chờ tôi duyệt, đã gửi, đã xử lý | Quản lý thay theo dõi việc trên nhiều kênh |
| Thông báo trong ứng dụng khi trạng thái đổi | Người gửi thay gọi điện hỏi đã duyệt chưa |
| Ủy quyền duyệt khi vắng mặt | Quản đốc thay nhờ đồng nghiệp ký hộ không kiểm soát |

<h4>Lợi ích đạt được</h4>

- Một cách làm cho mọi phê duyệt; giảm tăng ca và chi tiêu không qua duyệt.
- Phép và tăng ca xưởng đi qua duyệt trước khi vào chấm công và lương.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P4</span> M04 — Hồ sơ nhân sự</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Hồ sơ trên 800 người khó tra cứu, hợp đồng sắp hết hạn dễ sót | Hồ sơ tập trung; cảnh báo hợp đồng và trạng thái làm việc |
| Tay nghề máy may không dùng khi xếp chuyền | Ghi tay nghề, bậc thợ phục vụ bố trí sản xuất |
| Điều chuyển tổ không đồng bộ với tổ chức | Lịch sử điều chuyển gắn cây M02 |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Tạo và cập nhật hồ sơ cá nhân, liên hệ | HCNS thay tủ hồ sơ giấy và file Excel riêng |
| Quản lý hợp đồng lao động và cảnh báo | HCNS thay theo dõi ngày hết hạn bằng lịch tay |
| Ghi điều chuyển, thăng chức | HCNS thay quyết định giấy không vào báo cáo headcount |
| Danh mục tay nghề, chứng chỉ | Quản đốc thay nhớ miệng ai ngồi máy nào |
| Liên kết tài khoản chỉ cho người cần đăng nhập | HCNS thay list user tách khỏi hồ sơ nhân viên |

<h4>Lợi ích đạt được</h4>

- HCNS quản lý quy mô lớn; quản đốc có thông tin tay nghề khi bố trí chuyền.
- Hồ sơ công nhân không account vẫn đầy đủ cho công, lương và tra cứu qua tổ trưởng.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P5</span> M05 — Chấm công</h2>

<p class="diagram-caption">Hình 3.5 — Nhóm việc chấm công theo tổ</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
mindmap
  root((Chấm công theo tổ))
    Ca và lịch
      Ca nhà máy
      Lịch ca tổ
    Giờ công
      Tổ trưởng nhập hộ
      Đối soát quản đốc
    Tăng ca
      Đề xuất và duyệt
      Ghi nhận sau duyệt
    Phép
      Số dư phép
      Xin nghỉ qua duyệt
    Chốt kỳ
      Khóa sửa sau chốt
      HCNS mở sửa có lý do
```

</div>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Chốt công kỳ phức tạp; tăng ca khó đối soát | Chốt kỳ có khóa; tăng ca chỉ vào bảng sau duyệt M03 |
| Tổ trưởng nhập hộ cả tổ — dễ sai, thiếu giám sát | Nhập theo tổ trên web; quản đốc đối soát trước chốt |
| Công nhân không tự chấm nhưng dữ liệu nằm giấy | Một nguồn công cho lương; phiếu lương in tại tổ qua HCNS |

<div class="callout callout-warning">
<div class="callout-title">Vấn đề hiện tại</div>
<p>Quy mô lớn và mô hình tổ trưởng nhập hộ (Q2) đòi đối soát và nhật ký trước khi chốt kỳ.</p>
</div>

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Cấu hình ca làm theo nhà máy | HCNS thay bảng ca in treo tường từng xưởng |
| Ghi giờ vào, ra theo nhân viên trong tổ | Tổ trưởng thay phiếu chấm công giấy cả tổ |
| Đề xuất và duyệt tăng ca trước khi ghi | Quản đốc thay cho tăng ca miệng sau khi đã làm |
| Xin nghỉ và trừ phép; tổ trưởng nhập hộ xưởng | Tổ trưởng/HCNS thay đơn giấy không vào số dư phép |
| Đối soát quản đốc; chốt kỳ HCNS | HCNS thay chốt khi tổ chưa xác nhận vẫn bị tính |
| Báo cáo bất thường: sửa muộn, vượt ngưỡng tăng ca | Quản đốc thay phát hiện muộn khi đã chốt lương |
| Nhập từ máy chấm công khi có tích hợp [cần xác nhận] | IT và HCNS thay import file thủ công từng kỳ |

<h4>Lợi ích đạt được</h4>

- Chuẩn hóa ca và chốt công đa nhà máy; phù hợp Q2 không cấp account công nhân.
- Giảm tranh cãi và gian lận nhập hộ nhờ đối soát và audit.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P6</span> M06 — Tính lương</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Tính lương thủ công; dễ nhầm giữa lương giờ và lương sản phẩm | Bảng lương kỳ: thời gian từ M05, sản phẩm từ M08 × đơn giá công đoạn |
| Thiếu liên kết sản lượng chuyền | Chỉ tính trên dữ liệu đã chốt công và sản lượng |
| Phiếu lương công nhân phát hành thủ công | HCNS hoặc tổ trưởng in/PDF tại tổ sau chốt — không portal hàng loạt |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Kỳ lương và chính sách theo loại hợp đồng, vị trí | HCNS thay file công thức Excel tách VP và xưởng |
| Thành phần: cơ bản, phụ cấp, tăng ca, khấu trừ | HCNS thay tính tay từng sheet |
| Lương sản phẩm theo đơn giá công đoạn, mã [cần xác nhận bảng đơn giá] | HCNS thay ghép sản lượng giấy với bảng đơn giá riêng |
| BHXH, thuế TNCN mức cơ bản giai đoạn đầu [cần xác nhận] | HCNS thay nhập lại trên phần mềm khác |
| Phiếu lương theo quyền; xuất cho kế toán | HCNS thay gửi file không kiểm soát phiên bản |
| Phát hành công nhân xưởng qua HCNS/tổ trưởng | Tổ trưởng thay trả lời miệng số lương không có phiếu chuẩn |

<h4>Lợi ích đạt được</h4>

- Đúng mô hình lương hỗn hợp (Q3); minh bạch với công nhân qua tổ trưởng và HCNS.
- Rút ngắn thời gian tính lương hàng trăm người mỗi kỳ.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P7</span> M07 — Quản lý đơn hàng</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Đơn và BOM nằm file riêng; khó biết hạn giao và trạng thái mã hàng | Đơn FOB tập trung: khách, SKU, BOM, hạn giao, trạng thái |
| Phiên bản BOM không kiểm soát | BOM gắn đơn, phiên bản rõ cho kho và giá thành |
| Không chuẩn cho so hao hụt | Định mức vật tư theo mã, size, màu làm chuẩn M09 |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Danh mục khách hàng | Kinh doanh thay list Excel riêng từng người |
| Tạo đơn và dòng sản phẩm: mã, size, màu, số lượng | Kinh doanh thay nhập đơn không liên kết BOM |
| BOM và định mức vật tư theo biến thể | Kế hoạch thay file BOM email không version |
| Định mức thời gian may sơ bộ | Kế hoạch thay kinh nghiệm cá nhân không vào hệ thống |
| Theo dõi trạng thái: nhận → kế hoạch → sản xuất → giao | Quản đốc thay hỏi tiến độ qua điện thoại |
| Mặc định FOB; [cần xác nhận] nếu có đơn CMT song song | Kinh doanh thay quy ước không thống nhất (Q4) |

<h4>Lợi ích đạt được</h4>

- Chuẩn cho so hao hụt M09 và giá thành M12 trên đơn FOB.
- Giảm giao trễ nhờ hạn giao và trạng thái một nguồn.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P8</span> M08 — Quản lý sản xuất</h2>

<p class="diagram-caption">Hình 3.8 — Nhóm việc điều hành chuyền</p>
<div class="diagram-panel diagram-panel--context">

```mermaid
mindmap
  root((Điều hành chuyền))
    Kế hoạch
      Phân đơn chuyền
      Kế hoạch tuần ngày
    Sản lượng
      Tổ trưởng ghi ngày
      Theo công đoạn
    WIP
      Bán thành phẩm giữa đoạn
    Năng suất
      So kế hoạch thực tế
      Cảnh báo chậm hạn
```

</div>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Không có sản lượng ngày, chuyền đáng tin | Tổ trưởng ghi sản lượng ngày, công đoạn trên hệ thống |
| Năng suất và WIP mù | Theo dõi WIP đơn giản và so kế hoạch — thực tế |
| Lương sản phẩm tách khỏi tiến độ | Sản lượng đã duyệt feed lương M06 |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Lập kế hoạch sản xuất theo chuyền, tuần, ngày | Kế hoạch thay lịch bảng trắng hoặc Excel tách đơn |
| Ghi sản lượng theo ngày, công đoạn | Tổ trưởng thay phiếu sản lượng giấy |
| Theo dõi WIP giữa công đoạn | Quản đốc thay đếm thủ công bán thành phẩm trên chuyền |
| Tính năng suất khi đã có công M05 | Quản đốc thay ước lượng không có số giờ chuẩn |
| Cảnh báo chậm tiến độ so hạn M07 | Kế hoạch thay phát hiện trễ khi đã sát ngày giao |

<h4>Lợi ích đạt được</h4>

- Dữ liệu sản xuất thật cho điều hành và lương xưởng (Q3).
- Drill-down tiến độ theo nhà máy, chuyền phục vụ báo cáo M13.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P9</span> M09 — Kho và vật tư</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Hao hụt vải, phụ liệu phát hiện muộn | Xuất theo đơn, BOM; báo cáo định mức so thực dùng |
| Tồn không khớp giữa kho và xưởng | Tồn theo kho nhà máy; phiếu nhập, xuất, điều chuyển |
| Không gắn xuất với lệnh sản xuất | Xuất cho lệnh từ M07, M08 |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Danh mục vật tư: vải, phụ liệu | Thủ kho thay mã tự đặt không thống nhất |
| Phiếu nhập, xuất, điều chuyển kho | Thủ kho thay sổ kho giấy đối chiếu tay |
| Tồn theo kho từng nhà máy | Quản đốc thay hỏi tồn qua điện thoại |
| Xuất vật tư cho lệnh sản xuất | Thủ kho thay xuất không đối chiếu BOM đơn |
| Báo cáo hao hụt so BOM FOB | Ban GĐ thay biết hao hụt cuối tháng khi đã xong đơn |

<h4>Lợi ích đạt được</h4>

- Giảm thất thoát nguyên vật liệu — khoản tiết kiệm lớn của ngành may.
- Cảnh báo sớm lệch định mức trước khi đóng đơn.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P10</span> M10 — Chất lượng</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Lỗi ghi chép không hệ thống | Ghi lỗi tại công đoạn: loại, số lượng, làm lại |
| Không biết công đoạn nào kém | Báo cáo tỷ lệ lỗi theo chuyền, mã hàng |
| Chi phí làm lại không vào giá thành | Dữ liệu QC feed M12, M13 |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Danh mục loại lỗi | QC thay tự ghi chữ tự do |
| Biên bản QC trên chuyền hoặc cuối chuyền | QC thay biên bản không gắn đơn |
| Ghi hàng làm lại, liên kết tiến độ M08 | Quản đốc thay nhớ số làm lại miệng |
| Báo cáo tỷ lệ lỗi theo chuyền, mã | Ban GĐ thay không có chỉ số QC ổn định |

<h4>Lợi ích đạt được</h4>

- Giảm chi phí làm lại; dữ liệu cải tiến quy trình may.
- Liên kết chất lượng với lãi lỗ đơn FOB.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P11</span> M11 — Kế toán</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Nhập lại số liệu từ lương và kho | Thu chi cơ bản; xuất sang phần mềm kế toán hiện có |
| Công nợ khách, nhà cung cấp rời rạc | Công nợ khách từ đơn; chi có thể qua duyệt M03 |
| Không thay toàn bộ kế toán ngay | Tích hợp/export theo thỏa thuận [cần xác nhận Q6] |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Phiếu thu, chi có thể qua M03 | Kế toán thay chi tiêu giấy không duyệt tập trung |
| Công nợ khách từ đơn M07 | Kế toán thay đối chiếu Excel với kinh doanh |
| Xuất định dạng phần mềm kế toán | Kế toán thay nhập liệu lại hai lần |
| Đối soát với lương M06 và kho M09 | Kế toán thay ghép số từ nhiều file cuối tháng |

<h4>Lợi ích đạt được</h4>

- Giảm nhập liệu kép giữa vận hành và sổ kế toán.
- Công nợ và thu chi gắn đơn FOB rõ hơn.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P12</span> M12 — Giá thành và lãi lỗ</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Không biết đơn nào lỗ khi chi phí không gom theo đơn | Tập hợp vật tư M09 và nhân công M06, M08 theo đơn FOB |
| Không so kế hoạch với thực tế | Giá thành kế hoạch từ BOM; thực tế theo kỳ |
| Lệch do hao hụt, lỗi, tăng ca không tách được | Phân tích chênh lệch theo nguyên nhân |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| Định mức giá thành kế hoạch từ BOM | Kế hoạch thay tính Excel trước khi nhận đơn |
| Giá thành thực tế theo kỳ | Kế toán thay tổng hợp tay cuối quý |
| Lãi lỗ theo đơn với doanh thu M07, M11 | Ban GĐ thay họp không có một con số/đơn |
| Phân tích chênh: hao hụt, lỗi QC, tăng ca | Quản đốc thay đoán nguyên nhân không có số |

<h4>Lợi ích đạt được</h4>

- Một con số lãi lỗ cho từng đơn FOB phục vụ họp điều hành.
- Chỉ ra nguyên nhân lệch kế hoạch — hao hụt, QC hay tăng ca.

</div>

<div class="report-item">
<h2 class="report-item-title"><span class="item-badge">P13</span> M13 — Thống kê và báo cáo</h2>

| Hôm nay | Khi có hệ thống |
|---------|-----------------|
| Báo cáo tổng hợp cuối tháng; không cảnh báo sớm | Báo cáo điều hành theo vai trò; drill-down nhà máy, chuyền |
| KPI HR, SX, tài chính tách file | Giai đoạn 1: HR, công, phép, việc chờ duyệt — sau mở SX, tài chính |
| Lãnh đạo chờ HCNS và kế toán gửi Excel | Cảnh báo ngưỡng: tăng ca, hao hụt, lỗi, giao trễ |

<h4>Việc chính</h4>

| Việc trên hệ thống | Ai làm, thay cho việc gì |
|---|---|
| KPI giai đoạn 1: nhân sự, chấm công, phép, duyệt | Ban GĐ thay chờ bảng tổng hợp HR cuối kỳ |
| KPI giai đoạn 2: sản xuất, WIP, hao hụt, QC | Quản đốc thay báo cáo SX không đồng nhất giữa xưởng |
| KPI giai đoạn 3: tài chính, giá thành, lãi lỗ đơn | Ban GĐ thay không có dashboard lãi lỗ FOB |
| So sánh kế hoạch — thực tế theo đơn vị | Kế hoạch thay họp đọc số từ nhiều nguồn |
| Cảnh báo ngưỡng theo chính sách | Quản đốc thay phát hiện muộn khi đã vượt ngưỡng |
| Xuất báo cáo kỳ Excel hoặc PDF [cần xác nhận] | Thư ký ban GĐ thay copy số thủ công slide họp |

<h4>Lợi ích đạt được</h4>

- Ban điều hành có số HR và vận hành không chờ tổng hợp Excel.
- Phản ứng sớm thay vì chỉ biết cuối tháng.

</div>

<div class="section-header"><h2 id="phần-4--lợi-ích-tổng-thể-khi-triển-khai">Phần 4 — Lợi ích tổng thể khi triển khai</h2></div>

### 4.1. So sánh trước và sau

<table class="impact-table">
<thead>
<tr><th>Lĩnh vực</th><th>Trước khi có hệ thống</th><th>Sau khi có hệ thống</th></tr>
</thead>
<tbody>
<tr><td>Tổ chức và quyền</td><td>File Excel từng nhà máy</td><td>Một cây tổ chức và phân quyền thống nhất</td></tr>
<tr><td>Chấm công</td><td>Chốt kỳ thủ công, tăng ca lỏng</td><td>Chốt kỳ và duyệt tăng ca; tổ trưởng nhập có kiểm soát</td></tr>
<tr><td>Lương</td><td>Tách file HR và sản xuất</td><td>Tự động từ công chốt và sản lượng chuyền</td></tr>
<tr><td>Đơn và BOM</td><td>Phiên bản BOM không kiểm soát</td><td>BOM FOB gắn đơn, phiên bản rõ</td></tr>
<tr><td>Kho</td><td>Không so định mức</td><td>Cảnh báo hao hụt sớm</td></tr>
<tr><td>Điều hành</td><td>Báo cáo trễ</td><td>Báo cáo KPI đa nhà máy theo giai đoạn</td></tr>
</tbody>
</table>

### 4.2. Nhóm lợi ích chiến lược

<div class="benefit-pillar">
<h4>Tăng năng suất lao động</h4>
<p>Tổ trưởng nhập công và sản lượng một lần trên hệ thống thay nhiều mẫu giấy; HCNS giảm thời gian chốt công và tính lương hàng trăm người mỗi kỳ.</p>
</div>

<div class="benefit-pillar">
<h4>Minh bạch và kiểm soát</h4>
<p>Phê duyệt tập trung, nhật ký thao tác và phạm vi dữ liệu theo nhà máy — phù hợp quy mô lớn và mô hình tổ trưởng nhập hộ.</p>
</div>

<div class="benefit-pillar">
<h4>Ra quyết định dựa trên dữ liệu</h4>
<p>Chỉ số điều hành cập nhật trong phạm vi từng giai đoạn thay vì chờ tổng hợp Excel cuối kỳ.</p>
</div>

<div class="benefit-pillar">
<h4>Tối ưu chi phí vận hành</h4>
<p>Kiểm soát hao hụt vải, lỗi QC, tăng ca và đơn lỗ FOB — các điểm thất thoát đã nêu trong thực trạng Balitex.</p>
</div>

<div class="section-header"><h2 id="phần-5--phụ-lục">Phần 5 — Phụ lục</h2></div>

### 5.1. Danh sách câu hỏi cần làm rõ

| # | Câu hỏi | Người trả lời | Hạn trả lời |
|---|---------|---------------|-------------|
| 1 | Số nhà máy, chuyền, tổ chính xác (Q1 đã xác nhận quy mô lớn nhưng chưa số liệu) | Ban GĐ / HCNS | [cần xác nhận] |
| 2 | Bảng đơn giá công đoạn lương sản phẩm | HCNS / SX | [cần xác nhận] |
| 3 | Có tỷ lệ đơn CMT song song FOB không? | Kinh doanh | [cần xác nhận] |
| 4 | Loại máy chấm công, API, giai đoạn bắt buộc | HCNS / IT | [cần xác nhận] |
| 5 | Phần mềm kế toán cần tích hợp | Kế toán | [cần xác nhận] |
| 6 | Triển khai cloud hay tại chỗ | IT / Ban GĐ | [cần xác nhận] |
| 7 | Sau HR: ưu tiên lương hay đơn hàng trước | Ban GĐ | [cần xác nhận] |
| 8 | Công nhân không account: phép do ai tạo (văn phòng, tổ trưởng, HCNS)? | HCNS | [cần xác nhận] |
| 9 | Kênh thông báo duyệt (email, Zalo, …) | IT | [cần xác nhận] |

### 5.2. Lịch sử thay đổi tài liệu

| Phiên bản | Ngày | Người thay đổi | Nội dung thay đổi |
|-----------|------|----------------|-------------------|
| v2.0.0-draft | 01/12/2026 | BA | Tạo bản nháp theo template BRD mới (§B.1): mindmap và bảng bàn giao; Phần 3 P1–P13; bỏ flowchart và mục cấm §B.3 |
| v2.0.0 | 01/12/2026 | Writer | Template §B.1: mindmap + bảng Hôm nay/Khi có hệ thống; thay thế bản v1.3 flowchart |

### 5.3. Giải thích thuật ngữ

| Thuật ngữ | Giải thích |
|-----------|------------|
| BOM | Danh mục nguyên vật liệu theo mã hàng và biến thể |
| FOB | Công ty tự mua và quản vật tư, chịu rủi ro tồn kho |
| CMT | Gia công — khách thường cung vải hoặc điều kiện kho khác FOB |
| WIP | Bán thành phẩm đang trên chuyền giữa các công đoạn |
| ERP | Hệ thống quản trị tích hợp các phân hệ nghiệp vụ |
| KPI | Chỉ số đo lường hiệu quả cho lãnh đạo |

---

<p><em>Tài liệu do đối tác triển khai lập từ thông tin thu thập với khách hàng Balitex. Nội dung mật — không chia sẻ ra ngoài.</em></p>
