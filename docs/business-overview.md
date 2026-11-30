# Balitex — Tổng quan nghiệp vụ & kiến trúc các phân hệ chính

> Phạm vi tài liệu: **phân tích business**, chỉ nêu các phân hệ chính và mối quan hệ giữa chúng.
> Chưa chia giai đoạn, chưa đi vào kiến trúc kỹ thuật (mỗi phân hệ sẽ có file `.md` riêng sau).

---

## 1. Bối cảnh & mục tiêu

Balitex là doanh nghiệp **sản xuất may mặc**. Hiện thông tin nằm rải rác (Excel, giấy, trao đổi miệng) nên lãnh đạo khó nắm số liệu thật.

| Mục tiêu | Ý nghĩa |
|---|---|
| **Số hóa** | Mọi dữ liệu nhân sự, đơn hàng, sản xuất, tiền bạc nằm trên một hệ thống |
| **Chuẩn hóa quy trình** | Ai làm gì, ai duyệt, theo thứ tự nào đều được định nghĩa và lưu vết |
| **Kiểm soát chi phí** | Phát hiện sớm lãng phí: tăng ca, hao hụt nguyên liệu, hàng lỗi, giao trễ |
| **Hỗ trợ quyết định** | Lãnh đạo xem số liệu thời gian thực để quyết định nhanh và đúng |

---

## 2. Bức tranh tổng thể

Hệ thống chia thành **4 khối**: Nền tảng, Con người, Sản xuất – Kinh doanh, Tài chính – Quản trị. Khối Nền tảng phục vụ tất cả các khối còn lại.

```mermaid
flowchart TB
    subgraph LD["👔 LÃNH ĐẠO — Ra quyết định"]
        DB["Thống kê & Báo cáo điều hành"]
    end

    subgraph FIN["💰 TÀI CHÍNH – QUẢN TRỊ"]
        ACC["Kế toán"]
        COST["Giá thành & Lãi/lỗ"]
    end

    subgraph BIZ["🏭 SẢN XUẤT – KINH DOANH"]
        ORD["Quản lý đơn hàng"]
        PRD["Quản lý sản xuất"]
        MAT["Kho & Vật tư"]
        QC["Chất lượng"]
    end

    subgraph HR["👥 CON NGƯỜI"]
        EMP["Hồ sơ nhân sự"]
        ATT["Chấm công"]
        PAY["Tính lương"]
    end

    subgraph BASE["🧱 NỀN TẢNG"]
        USR["Người dùng & Phân quyền"]
        ORG["Cơ cấu tổ chức"]
        WF["Quy trình phê duyệt & Thông báo"]
    end

    BASE --> HR
    BASE --> BIZ
    BASE --> FIN
    HR --> BIZ
    BIZ --> FIN
    HR --> FIN
    FIN --> LD
    BIZ --> LD
    HR --> LD
```

**Cách đọc:** mũi tên là hướng dữ liệu chảy. Nền tảng cấp "ai, thuộc đâu, được làm gì". Nhân sự cấp "người và công". Sản xuất cấp "sản lượng và vật tư". Tài chính tổng hợp thành tiền. Lãnh đạo nhìn kết quả cuối cùng.

---

## 3. Danh sách phân hệ chính

| # | Phân hệ | Khối | Câu hỏi business trả lời |
|---|---|---|---|
| 1 | Người dùng & Phân quyền | Nền tảng | Ai được vào hệ thống, được xem và sửa gì? |
| 2 | Cơ cấu tổ chức | Nền tảng | Công ty có những nhà máy, phòng ban, tổ chuyền nào? Ai quản lý ai? |
| 3 | Quy trình phê duyệt & Thông báo | Nền tảng | Đề xuất đi qua những bước duyệt nào? Ai cần biết gì? |
| 4 | Hồ sơ nhân sự | Con người | Công ty có bao nhiêu người, ai làm gì, hợp đồng ra sao? |
| 5 | Chấm công | Con người | Ai đi làm, giờ nào, tăng ca bao nhiêu, nghỉ phép thế nào? |
| 6 | Tính lương | Con người | Mỗi người nhận bao nhiêu, công ty chi quỹ lương bao nhiêu? |
| 7 | Quản lý đơn hàng | Sản xuất – KD | Khách nào đặt gì, bao nhiêu, hạn giao khi nào? |
| 8 | Quản lý sản xuất | Sản xuất – KD | Chuyền nào làm mã nào, tiến độ và năng suất ra sao? |
| 9 | Kho & Vật tư | Sản xuất – KD | Vải, phụ liệu còn bao nhiêu, đã dùng bao nhiêu, hao hụt bao nhiêu? |
| 10 | Chất lượng | Sản xuất – KD | Tỷ lệ lỗi bao nhiêu, lỗi ở công đoạn nào? |
| 11 | Kế toán | Tài chính | Thu chi, công nợ, sổ sách có đúng và đủ không? |
| 12 | Giá thành & Lãi/lỗ | Tài chính | Mỗi đơn hàng lãi hay lỗ bao nhiêu? |
| 13 | Thống kê & Báo cáo | Lãnh đạo | Tình hình toàn công ty hiện nay thế nào? Điểm nào cần can thiệp? |

---

## 4. Chức năng chính từng phân hệ

### 4.1 Khối Nền tảng

```mermaid
mindmap
  root((Nền tảng))
    Người dùng & Phân quyền
      Tài khoản đăng nhập
      Vai trò
      Phạm vi dữ liệu
      Nhật ký thao tác
    Cơ cấu tổ chức
      Công ty / Nhà máy
      Phòng ban
      Tổ / Chuyền
      Chức danh, cấp bậc
    Phê duyệt & Thông báo
      Luồng duyệt nhiều cấp
      Thông báo, nhắc việc
      Ủy quyền duyệt
```

- **Người dùng & Phân quyền:** mỗi người có tài khoản gắn với nhân viên; quyền theo vai trò và theo phạm vi (cả công ty, nhà máy, phòng ban, hoặc chỉ bản thân). Ghi lại mọi thao tác quan trọng để truy vết.
- **Cơ cấu tổ chức:** sơ đồ cây công ty → nhà máy → phòng ban → tổ/chuyền. Có lịch sử thay đổi (ai chuyển phòng ban khi nào). Là gốc để phân quyền và báo cáo theo đơn vị.
- **Phê duyệt & Thông báo:** cấu hình luồng duyệt (xin nghỉ, tăng ca, mua vật tư, thay đổi lương…), báo cho người liên quan, nhắc việc quá hạn.

### 4.2 Khối Con người

```mermaid
mindmap
  root((Con người))
    Hồ sơ nhân sự
      Thông tin cá nhân
      Hợp đồng
      Điều chuyển, thăng chức
      Tay nghề, chứng chỉ
      Tuyển dụng, nghỉ việc
    Chấm công
      Ca làm việc
      Giờ vào ra
      Tăng ca
      Nghỉ phép
    Tính lương
      Lương cơ bản, phụ cấp
      Lương theo sản phẩm
      BHXH, thuế TNCN
      Phiếu lương
```

- **Hồ sơ nhân sự:** hồ sơ đầy đủ một người từ lúc vào đến lúc nghỉ; cảnh báo hợp đồng sắp hết hạn; quản lý tay nghề công nhân may (máy nào, bậc thợ nào) để xếp chuyền.
- **Chấm công:** ghi nhận giờ làm từ máy chấm công hoặc ứng dụng; quy định ca, đi trễ, tăng ca; quản lý phép; chốt công cuối kỳ.
- **Tính lương:** gộp công, sản lượng, phụ cấp, khấu trừ thành lương; hỗ trợ cả **lương thời gian** (văn phòng) và **lương sản phẩm** (công nhân chuyền).

### 4.3 Khối Sản xuất – Kinh doanh

```mermaid
mindmap
  root((Sản xuất – KD))
    Đơn hàng
      Khách hàng
      Mã hàng, size, màu
      Số lượng, hạn giao
      Định mức nguyên liệu
    Sản xuất
      Kế hoạch theo chuyền
      Tiến độ từng công đoạn
      Sản lượng, năng suất
    Kho & Vật tư
      Nhập, xuất, tồn
      Định mức và thực dùng
      Hao hụt
    Chất lượng
      Kiểm tra từng công đoạn
      Loại lỗi
      Hàng làm lại
```

- **Đơn hàng:** ghi nhận đơn từ khách, mã hàng, định mức nguyên liệu và thời gian may; theo dõi trạng thái từ nhận đơn đến giao hàng.
- **Sản xuất:** phân đơn cho chuyền, theo dõi sản lượng theo ngày, so với kế hoạch; tính năng suất theo người và theo chuyền.
- **Kho & Vật tư:** nhập xuất tồn vải, phụ liệu; so sánh **định mức với thực dùng** để phát hiện hao hụt.
- **Chất lượng:** ghi nhận lỗi theo công đoạn, loại lỗi, người làm; tính tỷ lệ lỗi và chi phí làm lại.

### 4.4 Khối Tài chính – Quản trị

```mermaid
mindmap
  root((Tài chính – Quản trị))
    Kế toán
      Thu chi
      Công nợ khách, nhà cung cấp
      Sổ sách, báo cáo thuế
    Giá thành & Lãi/lỗ
      Chi phí vật tư
      Chi phí nhân công
      Chi phí chung
      Lãi/lỗ từng đơn
    Thống kê & Báo cáo
      Bảng điều khiển lãnh đạo
      Cảnh báo bất thường
      So sánh kế hoạch với thực tế
```

- **Kế toán:** quản lý thu chi, công nợ, hóa đơn; lấy dữ liệu lương và vật tư từ các phân hệ khác để hạn chế nhập lại.
- **Giá thành & Lãi/lỗ:** ghép chi phí vật tư (từ kho) và nhân công (từ lương, sản lượng) vào từng đơn hàng để biết đơn nào lời, đơn nào lỗ.
- **Thống kê & Báo cáo:** bảng điều khiển tổng hợp cho lãnh đạo, có cảnh báo khi chỉ số vượt ngưỡng.

---

## 5. Luồng nghiệp vụ xuyên suốt

Từ nhận đơn đến ra tiền, các phân hệ liên kết như sau:

```mermaid
flowchart LR
    A["Nhận đơn hàng"] --> B["Tính định mức<br/>vật tư & thời gian"]
    B --> C["Mua / xuất<br/>vật tư"]
    B --> D["Lên kế hoạch<br/>cho chuyền"]
    D --> E["Sản xuất<br/>& ghi sản lượng"]
    C --> E
    E --> F["Kiểm tra<br/>chất lượng"]
    F -->|Đạt| G["Giao hàng"]
    F -->|Lỗi| E
    G --> H["Thu tiền<br/>& công nợ"]
    E --> I["Chấm công<br/>& tính lương"]
    C --> J["Giá thành<br/>đơn hàng"]
    I --> J
    H --> K["Lãi / lỗ<br/>đơn hàng"]
    J --> K
    K --> L["Báo cáo<br/>lãnh đạo"]
```

Hai điểm gặp quan trọng:
- **Định mức (bước B):** là chuẩn để so sánh với thực tế. Không có định mức thì không phát hiện được lãng phí.
- **Giá thành (bước J):** nơi vật tư, nhân công và chi phí gặp nhau, biến dữ liệu vận hành thành con số lãi/lỗ.

---

## 6. Nơi hệ thống giúp tiết kiệm chi phí

```mermaid
flowchart LR
    subgraph Loss["Điểm thất thoát thường gặp"]
        L1["Tăng ca không kiểm soát"]
        L2["Chấm công hộ, gian lận giờ"]
        L3["Hao hụt vải, phụ liệu"]
        L4["Hàng lỗi, làm lại"]
        L5["Giao hàng trễ, bị phạt"]
        L6["Đơn lỗ mà không biết"]
        L7["Chi tiêu không qua duyệt"]
    end
    subgraph Fix["Phân hệ xử lý"]
        F1["Chấm công + Phê duyệt"]
        F2["Kho & Vật tư"]
        F3["Chất lượng"]
        F4["Sản xuất + Đơn hàng"]
        F5["Giá thành & Lãi/lỗ"]
        F6["Kế toán + Phê duyệt"]
    end
    L1 --> F1
    L2 --> F1
    L3 --> F2
    L4 --> F3
    L5 --> F4
    L6 --> F5
    L7 --> F6
```

---

## 7. Người dùng hệ thống

| Nhóm | Dùng hệ thống để | Phạm vi dữ liệu |
|---|---|---|
| **Ban giám đốc** | Xem báo cáo, duyệt việc lớn | Toàn công ty |
| **Quản lý nhà máy / Quản đốc** | Điều hành sản xuất, duyệt tăng ca | Nhà máy mình |
| **Tổ trưởng / Chuyền trưởng** | Ghi sản lượng, chấm công tổ, đề xuất | Tổ mình |
| **Nhân sự** | Quản lý hồ sơ, công, lương | Toàn công ty |
| **Kế toán** | Thu chi, công nợ, giá thành | Phần tài chính |
| **Kinh doanh / Kế hoạch** | Nhận đơn, lên kế hoạch | Đơn hàng |
| **Thủ kho** | Nhập xuất vật tư | Kho |
| **QC** | Ghi nhận lỗi | Công đoạn kiểm tra |
| **Nhân viên, công nhân** | Xem công, lương, xin nghỉ | Bản thân |

---

## 8. Chỉ số lãnh đạo cần thấy (KPI)

| Nhóm | Chỉ số |
|---|---|
| Nhân sự | Tổng nhân sự, tỷ lệ nghỉ việc, tỷ lệ vắng mặt |
| Chi phí lao động | Giờ tăng ca, quỹ lương so với doanh thu |
| Sản xuất | Sản lượng so với kế hoạch, năng suất mỗi người, tỷ lệ giao đúng hạn |
| Chất lượng | Tỷ lệ lỗi, chi phí làm lại |
| Vật tư | Hao hụt so với định mức, tồn kho chậm luân chuyển |
| Tài chính | Lãi/lỗ theo đơn, công nợ quá hạn |

---

## 9. Điều cần bổ sung sau (ngoài phạm vi hiện tại)

Mua hàng và nhà cung cấp, quản lý tài sản và bảo trì máy, giao hàng và xuất khẩu, tuyển dụng và đào tạo chuyên sâu, ATLĐ và môi trường, tích hợp phần mềm kế toán có sẵn.

---

## 10. Câu hỏi cần làm rõ

1. Quy mô: bao nhiêu nhân sự, bao nhiêu nhà máy và chuyền?
2. Công nhân có tự đăng nhập hệ thống không, hay chỉ tổ trưởng nhập thay?
3. Trả lương công nhân theo thời gian hay theo sản phẩm?
4. Đã có máy chấm công loại nào? Cần kết nối không?
5. Kế toán: dùng phần mềm hiện có (tích hợp) hay thay thế?
6. Đơn hàng là gia công (CMT) hay mua đứt bán đoạn (FOB)? Ảnh hưởng lớn đến Kho và Giá thành.
7. Triển khai tại chỗ hay trên cloud?

---

## 11. Các file tiếp theo

Mỗi phân hệ sẽ có file kiến trúc chi tiết riêng trong `docs/modules/` (ví dụ `auth-rbac.md`, `organization.md`, `employee.md`) khi bắt đầu phát triển phân hệ đó.
