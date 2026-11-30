# Balitex — Lộ trình triển khai phân hệ

**Phiên bản**: 0.1  
**Ngày**: 2026-11-30  
**Liên quan**: [business-overview.md](./business-overview.md), [technical-overview.md](./technical-overview.md), [artifacts/business-discovery/domain_context.md](../artifacts/business-discovery/domain_context.md)

---

## Hiện trạng (as-built)

| Giai đoạn mục tiêu | Phân hệ | Trạng thái prototype |
|-------------------|---------|----------------------|
| 1a — Nền tảng | M01, M02 | ~60%: login, RBAC client, org tree |
| 1b — Con người | M04, M05 | ~50%: HR, attendance, leave (chưa engine M03) |
| — | M03, M06 | 0% |
| 2 — SX–KD | M07–M10 | 0% |
| 3 — Tài chính | M11, M12 | 0% |
| — | M13 | Dashboard tối thiểu |

---

## Giai đoạn đề xuất

### Giai đoạn 1 — “Con người & nền tảng” (đang làm)

**Mục tiêu**: HCNS và quản lý chạy được hồ sơ, công, phép, chốt công → lương cơ bản.

| Tuần tới (ưu tiên) | Hạng mục | Deliverable |
|--------------------|----------|-------------|
| P0 | **M03** — Workflow phê duyệt | Luồng duyệt nghỉ/tăng ca dùng chung; nối `LeaveRequest` |
| P0 | **M05** — Chốt kỳ | Trạng thái khóa workday theo kỳ; manager đối soát |
| P1 | **M04** — HR đầy đủ hơn | Hợp đồng, cảnh báo hết hạn, tay nghề (mock → form) |
| P1 | **M06** — Lương v1 | Bảng lương kỳ từ công chốt; chưa BHXH phức tạp |
| P2 | **M01** — Cứng hóa | Audit log thật; chuẩn bị auth server (sau) |

**Tiêu chí xong giai đoạn 1**: Xin nghỉ → duyệt → trừ phép; chấm công → chốt kỳ → phiếu lương xem được (director/hr).

### Giai đoạn 2 — “Từ đơn đến chuyền”

**Mục tiêu**: KD nhập đơn; xưởng có kế hoạch và sản lượng; kho xuất theo định mức.

| Phân hệ | Deliverable chính |
|---------|-------------------|
| **M07** | Khách hàng, đơn, SKU (mã/size/màu), BOM vật tư, hạn giao |
| **M08** | Kế hoạch chuyền, ghi sản lượng/ngày, năng suất |
| **M09** | Nhập/xuất/tồn, so định mức–thực dùng |
| **M10** | Ghi lỗi QC, tỷ lệ lỗi |

**Phụ thuộc**: M02 (chuyền trên cây org), M04 (tay nghề → phân công).

### Giai đoạn 3 — “Tiền & điều hành”

| Phân hệ | Deliverable chính |
|---------|-------------------|
| **M12** | Giá thành & lãi/lỗ theo đơn |
| **M11** | Export / tích hợp kế toán |
| **M13** | KPI đủ nguồn (công, SX, tài chính) |

---

## Việc làm ngay (sau khi trả lời Q1–Q4 trong BRD)

1. Tạo `docs/modules/workflow-notify.md` (M03) — spec ngắn trước khi code.  
2. Implement M03 trên mock API + UI inbox duyệt.  
3. Song song hoặc tiếp: scaffold `docs/modules/orders.md` (M07) khi giai đoạn 1 ổn **hoặc** nếu khách ưu tiên đơn hàng (Q8).

---

## Rủi ro lộ trình

| Rủi ro | Giảm thiểu |
|--------|------------|
| Chưa chốt CMT/FOB | Giữ BOM và kho linh hoạt trong M07; feature flag |
| Lương sản phẩm phức tạp | M06 v1 chỉ thời gian; piece rate sau khi M08 có sản lượng |
| Không có backend thật | Tiếp tục mock nhưng tách API contract để đổi DB sau |