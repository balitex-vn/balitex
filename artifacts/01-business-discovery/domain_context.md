# Domain context — Balitex (sản xuất may mặc)

**Job**: `balitex-garment-erp`  
**Ngày**: 2026-11-30  
**Vai trò pipeline**: R (Research)

---

## 1. Tóm tắt bối cảnh

Balitex là doanh nghiệp **sản xuất may mặc** tại Việt Nam. Dữ liệu vận hành (nhân sự, đơn hàng, sản xuất, vật tư, tài chính) đang phân tán qua Excel, giấy tờ và trao đổi miệng. Lãnh đạo khó có số liệu đồng nhất và kịp thời để kiểm soát chi phí (tăng ca, hao hụt vải, hàng lỗi, giao trễ) và ra quyết định.

Mục tiêu hệ thống: **số hóa**, **chuẩn hóa quy trình** (ai làm gì, ai duyệt), **kiểm soát chi phí**, **báo cáo KPI** cho điều hành.

**Trạng thái dự án phần mềm**: Repository `balitex` đã có prototype web (React + mock API) phủ một phần khối **Nền tảng** và **Con người** (5/13 phân hệ). Chi tiết kiến trúc mục tiêu 13 phân hệ nằm trong `docs/business-overview.md` và `docs/technical-overview.md`.

---

## 2. Phạm vi phân hệ (nguồn nội bộ)

| Khối | Phân hệ | Câu hỏi business |
|------|---------|------------------|
| Nền tảng | M01 Auth/RBAC, M02 Tổ chức, M03 Phê duyệt & thông báo | Ai vào hệ thống, thuộc đơn vị nào, duyệt thế nào |
| Con người | M04 HR, M05 Chấm công, M06 Lương | Hồ sơ, công, lương thời gian / sản phẩm |
| SX–KD | M07 Đơn hàng, M08 Sản xuất, M09 Kho, M10 QC | Đơn → chuyền → vật tư → chất lượng |
| Tài chính | M11 Kế toán, M12 Giá thành | Thu chi, lãi/lỗ từng đơn |
| Lãnh đạo | M13 Báo cáo | Dashboard, KPI, cảnh báo |

Luồng xuyên suốt: **Nhận đơn → định mức → kho / kế hoạch chuyền → SX & công → QC → giao hàng → thu tiền → giá thành → báo cáo**.

---

## 3. Đối tượng sử dụng

| Nhóm | Nhu cầu chính | Phạm vi dữ liệu |
|------|---------------|-----------------|
| Ban giám đốc | KPI, duyệt việc lớn | Toàn công ty |
| Quản lý NM / quản đốc | Điều hành SX, tăng ca | Nhà máy |
| Tổ trưởng / chuyền trưởng | Sản lượng, công tổ | Tổ/chuyền |
| HCNS | Hồ sơ, công, lương | Toàn công ty (HR) |
| Kế toán | Thu chi, giá thành | Tài chính |
| KD / kế hoạch | Đơn hàng, kế hoạch | Đơn hàng |
| Thủ kho, QC | Nhập xuất, lỗi | Kho / công đoạn |
| Công nhân xưởng | **Không đăng nhập**; HCNS/ tổ trưởng tra cứu hoặc in phiếu lương | Hồ sơ gắn M04 (không user M01) |
| NV văn phòng | Công, phép, phiếu lương (nếu có account) | Bản thân |

Prototype hiện có 4 vai trò: `director`, `hr`, `manager`, `employee` — chưa map đủ nhóm nghiệp vụ (thủ kho, QC, kế toán).

---

## 4. Đặc thù ngành may (glossary)

| Thuật ngữ | Định nghĩa trong ngữ cảnh Balitex |
|-----------|-----------------------------------|
| **Chuyền / tổ** | Đơn vị sản xuất nhỏ nhất trên xưởng; ghi sản lượng và năng suất theo ngày |
| **BOM / định mức vật tư** | Danh sách vải, phụ liệu theo mã hàng/size; chuẩn so sánh thực dùng để phát hiện hao hụt |
| **Định mức thời gian may** | Thời gian chuẩn theo công đoạn; đầu vào kế hoạch chuyền và so sánh năng suất |
| **Lương thời gian** | NV văn phòng / quản lý: tính theo công chốt từ chấm công |
| **Lương sản phẩm** | Công nhân chuyền: đơn giá × sản lượng công đoạn (từ M08 → M06) |
| **CMT (Cut–Make–Trim)** | Gia công: khách cung vải hoặc định mức khác FOB; ảnh hưởng trách nhiệm kho và giá thành |
| **FOB** | Bán đứt đoạn: DN mua vật tư, chịu rủi ro tồn kho và BOM |
| **WIP** | Bán thành phẩm đang trên chuyền giữa các công đoạn |
| **Chốt kỳ công / lương** | Khóa dữ liệu sau khi đối soát; M06 chỉ nhận công đã chốt |
| **Phạm vi dữ liệu** | Lọc bản ghi theo cây tổ chức hoặc bản thân (M01 + M02) |

---

## 5. Điểm đau & cơ hội (từ business overview)

| Rủi ro vận hành | Phân hệ can thiệp |
|-----------------|-------------------|
| Tăng ca không kiểm soát | M05 + M03 |
| Gian lận / chấm hộ | M05 (thiết bị, audit) |
| Hao hụt vải, phụ liệu | M09 so định mức (M07) |
| Hàng lỗi, làm lại | M10 → M12 |
| Giao trễ | M07, M08 |
| Đơn lỗ không biết | M12 |
| Chi tiêu không qua duyệt | M03 + M11 |

---

## 6. Prototype hiện trạng (đã xác minh trong repo)

| Mã | Trạng thái | Ghi chú |
|----|------------|---------|
| M01 | Một phần | Login client-side, 14 quyền, chưa audit server |
| M02 | Một phần | Cây OrgUnit, catalog, `/catalog` |
| M03 | Chưa có | Leave có trạng thái nhưng chưa engine duyệt chung |
| M04 | Một phần | `/hr`, hồ sơ, assignment trong mock |
| M05 | Một phần | Punch, workday, `/attendance`, mobile clock |
| M06–M12 | Chưa có | — |
| M13 | Một phần | `/dashboard` cơ bản |

Route văn phòng: dashboard, hr, users, catalog (org), attendance, leave, career, performance. Mobile: clock, leave.

---

## 7. Ràng buộc & giả định làm việc

| ID | Giả định | Trạng thái |
|----|----------|------------|
| A1 | Triển khai **cloud** (SaaS hoặc VPS), web + mobile cho quản lý | Chưa chốt (Q7) |
| A2 | Quy mô vừa (200–800 người, 1–2 NM) | **Thay bởi Q1** → quy mô **lớn** (>800, 3+ NM) |
| A3 | **Hỗn hợp lương**: văn phòng thời gian, xưởng sản phẩm | **Tạm chốt Q3** — cần đơn giá công đoạn §5.1 BRD |
| A4 | **FOB** — DN quản BOM và kho | **Tạm chốt Q4** — xác nhận nếu có đơn CMT |
| A5 | Công nhân có đăng nhập mobile | **Thay bởi Q2** → **không** account công nhân; tổ trưởng nhập |
| A6 | Kế toán tích hợp/export, chưa thay M11 | Chưa chốt (Q6) |
| A7 | Chấm công: mobile + nhập tay giai đoạn 1; máy chấm API sau | Chưa chốt chi tiết (Q5) |

---

## 8. Câu hỏi cần làm rõ

| ID | Mức | Câu hỏi | Ảnh hưởng BRD |
|----|-----|---------|---------------|
| Q1 | **BLOCKING** | Quy mô thực tế: bao nhiêu nhân sự, nhà máy, chuyền? | Phân quyền, hiệu năng, mô hình tổ chức |
| Q2 | **BLOCKING** | Công nhân tự đăng nhập hay chỉ tổ trưởng nhập thay? | Mobile, số user, M05 |
| Q3 | **BLOCKING** | Trả lương xưởng: thời gian, sản phẩm, hay hỗn hợp theo vị trí? | M06, M08, đơn giá công đoạn |
| Q4 | **BLOCKING** | Mô hình đơn: **CMT hay FOB** (hoặc cả hai)? | M07, M09, M12 |
| Q5 | IMPORTANT | Máy chấm công: loại, có API không, bắt buộc giai đoạn nào? | M05 tích hợp |
| Q6 | IMPORTANT | Kế toán: tích hợp phần mềm nào (MISA, Fast…)? | M11 phạm vi |
| Q7 | IMPORTANT | Triển khai cloud hay tại chỗ? | Hạ tầng, bảo mật |
| Q8 | NICE | Ưu tiên phân hệ giai đoạn 1 sau HR: **đơn hàng** hay **lương** trước? | Lộ trình release |

---

## 9. Nguồn tham chiếu

| Nguồn | Loại | Dùng cho |
|-------|------|----------|
| `docs/business-overview.md` | Nội bộ Balitex | Phạm vi 13 phân hệ, luồng, KPI, người dùng |
| `docs/technical-overview.md` | Nội bộ Balitex | Mã M01–M13, phụ thuộc, as-built prototype |
| `src/router.tsx`, `src/lib/mock/` | Mã nguồn | Xác minh hiện trạng |
| Thực hành ERP may VN (domain chung) | Kinh nghiệm ngành | BOM theo size/màu, chốt công trước lương, định mức so thực tế |

---

## 10. Gợi ý thứ tự triển khai (không phải kế hoạch dự án chính thức)

1. **Hoàn thiện nền + HR**: M03 (duyệt chung) → cứng M04/M05 → M06  
2. **Chuỗi SX**: M07 → M08 ∥ M09 → M10  
3. **Tài chính & điều hành**: M12 (sau khi có dữ liệu SX) → M11 tích hợp → M13

Prototype đã bước vào giai đoạn 1; thiếu M03 và M06 trước khi mở M07.

---

## 11. BLOCKING — gói câu hỏi (cho AskQuestion)

```yaml
blocking_question_pack:
  - id: Q1
    prompt: "Quy mô thực tế Balitex (nhân sự, nhà máy, chuyền)?"
    allow_multiple: false
    options:
      - id: scale_small
        label: "Nhỏ — dưới 200 người, 1 nhà máy, dưới 10 chuyền"
      - id: scale_mid
        label: "Vừa — 200–800 người, 1–2 nhà máy, 10–30 chuyền (giả định A2)"
      - id: scale_large
        label: "Lớn — trên 800 người hoặc 3+ nhà máy"
      - id: use_default_A2
        label: "Chưa chốt — tạm dùng giả định A2 (vừa) trong BRD"
      - id: other
        label: "Khác / chưa rõ (mô tả thêm trong chat)"

  - id: Q2
    prompt: "Công nhân chấm công / xem lương: tự đăng nhập hay tổ trưởng nhập thay?"
    allow_multiple: false
    options:
      - id: worker_self_login
        label: "Công nhân tự đăng nhập mobile (công, phép, xem lương)"
      - id: team_leader_only
        label: "Chỉ tổ trưởng/quản đốc nhập; công nhân không account"
      - id: hybrid
        label: "Hỗn hợp — một số tự login, một số tổ trưởng nhập"
      - id: use_default_A5
        label: "Chưa chốt — tạm dùng giả định A5 (có mobile cho công nhân)"
      - id: other
        label: "Khác / chưa rõ (mô tả thêm trong chat)"

  - id: Q3
    prompt: "Trả lương xưởng chủ yếu theo mô hình nào?"
    allow_multiple: false
    options:
      - id: time_based
        label: "Lương thời gian (theo công chốt)"
      - id: piece_rate
        label: "Lương sản phẩm (đơn giá × sản lượng công đoạn)"
      - id: mixed_by_position
        label: "Hỗn hợp theo vị trí — văn phòng thời gian, xưởng sản phẩm (giả định A3)"
      - id: use_default_A3
        label: "Chưa chốt — tạm dùng giả định A3 (hỗn hợp)"
      - id: other
        label: "Khác / chưa rõ (mô tả thêm trong chat)"

  - id: Q4
    prompt: "Mô hình đơn hàng chính (ảnh hưởng BOM, kho, giá thành)?"
    allow_multiple: false
    options:
      - id: fob
        label: "FOB — công ty tự mua vật tư, quản BOM/kho (giả định A4)"
      - id: cmt
        label: "CMT — khách cung vải / gia công"
      - id: both_cmt_fob
        label: "Cả hai — tùy khách/đơn"
      - id: use_default_A4
        label: "Chưa chốt — tạm dùng giả định A4 (FOB)"
      - id: other
        label: "Khác / chưa rõ (mô tả thêm trong chat)"
```

---

## 12. Phân tích tổng hợp (đọc lại — 2026-11-30)

### Vấn đề cốt lõi

Balitex cần **một hệ thống 13 phân hệ** (M01–M13) thay Excel/giấy để đồng bộ nhân sự — sản xuất — kho — tiền, với **phân quyền đa nhà máy** và **phê duyệt có vết**. Prototype repo đã có ~50–60% khối Nền tảng + Con người; **thiếu M03, M06** và toàn bộ SX–KD / tài chính.

### Quyết định đã chốt (BLOCKING)

| Chủ đề | Thiết kế bắt buộc |
|--------|-------------------|
| **Q1 — Quy mô lớn** | Org nhiều NM; báo cáo lọc/tổng hợp; user chủ yếu quản lý/HCNS/tổ trưởng — không hàng nghìn account xưởng |
| **Q2 — Không account CN** | M05/M08: nhập **theo tổ**; mobile self-service xưởng **không** ưu tiên; cần đối soát chốt kỳ chống sai lệch |
| **Q3 — Lương hỗn hợp** | M06: thời gian (VP) + sản phẩm (xưởng); phụ thuộc M08 sản lượng công đoạn |
| **Q4 — FOB** | M07 BOM + M09 kho DN; M12 giá thành theo vật tư tự mua |

### Thứ tự triển khai (khớp roadmap)

1. **Phase 1**: M03 workflow → cứng M05 chốt kỳ → M06 v1 → M04 bổ sung  
2. **Phase 2**: M07 → M08 ∥ M09 → M10  
3. **Phase 3**: M12 → M11 export → M13 đủ nguồn tài chính  

### Artifact pipeline

- Research: file này  
- Draft: `business_overview_draft.md` (re-gen cho V — 30/11/2026)  
- Review gần nhất: **93/100** PASS_WITH_NOTES (`review_report.md`)  
- Business overview khách: `business_overview.md` (v1.1, For Review)

### Chưa chốt — nên hỏi Ban GĐ / HCNS (§5.1 BRD)

Q5 máy chấm công, Q6 phần mềm kế toán, Q7 cloud/on-prem, Q8 ưu tiên M06 vs M07, **đơn giá công đoạn**, **tỷ lệ CMT** nếu có.