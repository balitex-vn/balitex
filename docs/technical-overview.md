# Balitex — Tổng quan kỹ thuật

> Tài liệu này là bản kỹ thuật tương ứng với [business-overview.md](./business-overview.md).
> Nó liệt kê các phân hệ cần xây, sơ đồ kiến trúc tổng quát và quy tắc giữ cho các tài liệu nhất quán.
> Chưa chia giai đoạn. Chi tiết từng phân hệ sẽ nằm ở `docs/modules/<slug>.md`.

---

## 1. Quy tắc nhất quán giữa các tài liệu (BẮT BUỘC)

### 1.1 Nguồn sự thật duy nhất (Single Source of Truth)

| Nội dung | Nguồn sự thật | Các tài liệu khác phải |
|---|---|---|
| Tên, mã số, mục đích phân hệ (M01–M13) | **Mục 3 file này** | Chỉ dùng đúng mã và tên, không tự đặt thêm |
| Mục tiêu, nghiệp vụ, vai trò người dùng, KPI | [business-overview.md](./business-overview.md) | Liên kết tới, không chép lại |
| Kiến trúc tổng thể, công nghệ, nguyên tắc kỹ thuật | **File này** | Liên kết tới |
| Thiết kế chi tiết một phân hệ | `docs/modules/<slug>.md` | Chỉ mô tả phân hệ đó |

### 1.2 Quy tắc

1. **Một mã, một tên.** Mỗi phân hệ có mã `Mxx` và slug cố định (bảng mục 3). Mọi tài liệu dùng đúng mã và tên đó. Đổi tên hoặc mã chỉ được làm ở bảng mục 3, rồi cập nhật mọi nơi tham chiếu trong cùng một thay đổi.
2. **Không chép, chỉ liên kết.** Một thông tin chỉ được định nghĩa ở một chỗ. Chỗ khác dùng liên kết tương đối, ví dụ `[M05 Chấm công](./modules/attendance.md)`.
3. **Thứ tự ưu tiên khi mâu thuẫn:** business-overview.md (nghiệp vụ) > technical-overview.md (kỹ thuật chung) > tài liệu phân hệ. Tài liệu cấp thấp mâu thuẫn với cấp cao thì sửa cấp thấp, trừ khi đã thống nhất đổi cấp cao và sửa cấp cao trước.
4. **Thay đổi phải đồng bộ.** Sửa tên, phạm vi hoặc phụ thuộc của một phân hệ thì phải kiểm tra và cập nhật: bảng mục 3, sơ đồ mục 2 và mục 4 (kể cả 4.1) của file này, danh sách phân hệ và sơ đồ trong business-overview.md, và file `docs/modules/` của phân hệ đó.
5. **Phụ thuộc chỉ đi một chiều.** Phân hệ chỉ phụ thuộc phân hệ ở tầng thấp hơn (mục 4). Cần chiều ngược lại thì dùng sự kiện (mục 5.3), không gọi trực tiếp.
6. **Mọi file phân hệ dùng cùng khung mục** (mục 7) và ghi đầu file: mã, tên, phụ thuộc, phiên bản.
7. **Thuật ngữ thống nhất.** Dùng đúng thuật ngữ ở mục 8; không dùng đồng nghĩa khác trong tài liệu.
8. **Không đưa công nghệ ngoài danh sách ở mục 6** vào tài liệu hay mã nguồn khi chưa cập nhật mục 6 (ví dụ không thêm Next.js).
9. **Ghi ngày cập nhật cuối** ở đầu mỗi tài liệu. Chưa quyết định thì ghi vào "Câu hỏi mở", không viết như đã chốt.
10. **Sơ đồ chỉ ghi tên phân hệ, không ghi mã** (cho dễ đọc). Mã `Mxx` dùng ở bảng, tiêu đề mục và văn bản. Tên trong sơ đồ phải đúng tên ở bảng mục 3 (được phép viết gọn trong sơ đồ chi tiết nếu không gây nhầm).
11. **Checklist trước khi gộp thay đổi tài liệu:**
    - [ ] Mã và tên phân hệ khớp bảng mục 3
    - [ ] Không có thông tin trùng lặp với tài liệu khác (đã thay bằng liên kết)
    - [ ] Sơ đồ khớp với bảng phụ thuộc (mục 4 và 4.1)
    - [ ] Sơ đồ không ghi mã `Mxx`
    - [ ] Liên kết tương đối còn hoạt động
    - [ ] Thuật ngữ khớp mục 8

---

## 2. Kiến trúc tổng quát

```mermaid
flowchart TB
    subgraph CLIENT["Người dùng và thiết bị"]
        direction LR
        WEB["Web văn phòng<br/>React"]
        MOB["Mobile web<br/>chấm công · xin phép · xem lương"]
        DEV["Máy chấm công"]
    end

    GW["API Layer<br/>REST · xác thực · kiểm tra quyền"]

    subgraph APP["Application — các phân hệ"]
        direction LR
        subgraph BASE["Nền tảng"]
            direction TB
            p1["Người dùng<br/>& Phân quyền"]
            p2["Cơ cấu<br/>tổ chức"]
            p3["Phê duyệt<br/>& Thông báo"]
        end
        subgraph PPL["Con người"]
            direction TB
            p4["Hồ sơ<br/>nhân sự"]
            p5["Chấm công"]
            p6["Tính lương"]
        end
        subgraph OPS["Sản xuất – Kinh doanh"]
            direction TB
            p7["Đơn hàng"]
            p8["Sản xuất"]
            p9["Kho<br/>& Vật tư"]
            p10["Chất lượng"]
        end
        subgraph FIN["Tài chính"]
            direction TB
            p11["Kế toán"]
            p12["Giá thành<br/>& Lãi/lỗ"]
        end
        subgraph MGT["Lãnh đạo"]
            direction TB
            p13["Thống kê<br/>& Báo cáo"]
        end
    end

    BUS(["Event Bus<br/>sự kiện giữa phân hệ"])

    subgraph DATA["Dữ liệu"]
        direction LR
        DB[("CSDL quan hệ<br/>bảng tách theo phân hệ")]
        FILE[("Lưu tệp<br/>ảnh · chứng từ")]
        AUD[("Nhật ký audit")]
    end

    WEB --> GW
    MOB --> GW
    DEV --> GW
    GW --> APP
    APP <-->|"phát / nhận sự kiện"| BUS
    APP --> DB
    APP --> FILE
    APP --> AUD

    classDef client fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef api fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef base fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ppl fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ops fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    classDef fin fill:#fce7f3,stroke:#db2777,color:#831843
    classDef mgt fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef store fill:#f1f5f9,stroke:#475569,color:#0f172a
    class WEB,MOB,DEV client
    class GW api
    class p1,p2,p3 base
    class p4,p5,p6 ppl
    class p7,p8,p9,p10 ops
    class p11,p12 fin
    class p13 mgt
    class BUS api
    class DB,FILE,AUD store
    style CLIENT fill:#fffbeb,stroke:#d97706
    style APP fill:#faf5ff,stroke:#7c3aed,stroke-width:2px
    style BASE fill:#eff6ff,stroke:#2563eb
    style PPL fill:#f0fdf4,stroke:#16a34a
    style OPS fill:#fff7ed,stroke:#ea580c
    style FIN fill:#fdf2f8,stroke:#db2777
    style MGT fill:#fef2f2,stroke:#dc2626
    style DATA fill:#f8fafc,stroke:#475569
```

Mô tả ngắn:
- **Người dùng và thiết bị:** web văn phòng và mobile web cho công nhân; máy chấm công đẩy dữ liệu qua API.
- **API Layer:** điểm vào duy nhất, kiểm tra đăng nhập và quyền trước khi vào phân hệ.
- **Application:** các phân hệ chia theo khối nghiệp vụ (màu theo khối), mỗi phân hệ sở hữu dữ liệu của mình. Quan hệ phụ thuộc xem mục 4.
- **Event Bus:** kênh để phân hệ thông báo sự kiện (ví dụ "đơn nghỉ được duyệt") mà không gọi trực tiếp nhau.
- **Dữ liệu:** CSDL quan hệ dùng chung hạ tầng nhưng tách bảng theo phân hệ; audit ghi mọi thao tác quan trọng.

---

## 3. Danh mục phân hệ cần xây

Danh sách này khớp 13 phân hệ trong [business-overview.md](./business-overview.md) mục 3: cột `#` ở đó chính là số của mã (`#3` = `M03`), cùng tên, cùng thứ tự. Mã chỉ xuất hiện ở bảng, tiêu đề và văn bản; sơ đồ chỉ ghi tên (quy tắc 10).

| Mã | Phân hệ | Slug (file chi tiết) | Khối | Mô tả kỹ thuật ngắn |
|---|---|---|---|---|
| M01 | Người dùng & Phân quyền | `auth-rbac` | Nền tảng | Đăng nhập, phiên, vai trò, quyền theo chức năng và phạm vi dữ liệu, audit log |
| M02 | Cơ cấu tổ chức | `organization` | Nền tảng | Cây đơn vị (công ty, nhà máy, phòng ban, tổ), chức danh, lịch sử có hiệu lực theo ngày |
| M03 | Quy trình phê duyệt & Thông báo | `workflow-notify` | Nền tảng | Máy trạng thái và luồng duyệt cấu hình được, ủy quyền, thông báo, nhắc việc |
| M04 | Hồ sơ nhân sự | `employee` | Con người | Hồ sơ, hợp đồng, điều chuyển, tay nghề, tuyển dụng và nghỉ việc |
| M05 | Chấm công | `attendance` | Con người | Ca, nhật ký giờ vào ra, tăng ca, nghỉ phép, chốt công kỳ |
| M06 | Tính lương | `payroll` | Con người | Bảng lương theo kỳ, lương thời gian và sản phẩm, bảo hiểm, thuế, phiếu lương |
| M07 | Quản lý đơn hàng | `orders` | Sản xuất – KD | Khách hàng, đơn, mã hàng, định mức (BOM, thời gian may), trạng thái đơn |
| M08 | Quản lý sản xuất | `production` | Sản xuất – KD | Kế hoạch chuyền, ghi sản lượng theo công đoạn, năng suất |
| M09 | Kho & Vật tư | `inventory` | Sản xuất – KD | Nhập, xuất, tồn, so định mức với thực dùng, hao hụt |
| M10 | Chất lượng | `quality` | Sản xuất – KD | Ghi nhận lỗi theo công đoạn, tỷ lệ lỗi, hàng làm lại |
| M11 | Kế toán | `accounting` | Tài chính | Thu chi, công nợ, hóa đơn, tích hợp hoặc thay phần mềm kế toán |
| M12 | Giá thành & Lãi/lỗ | `costing` | Tài chính | Gộp chi phí vật tư và nhân công vào đơn, tính lãi/lỗ |
| M13 | Thống kê & Báo cáo | `reporting` | Lãnh đạo | Dashboard, KPI, cảnh báo ngưỡng, so sánh kế hoạch với thực tế |

---

## 4. Phụ thuộc giữa các phân hệ

Mũi tên `A --> B` nghĩa là **B phụ thuộc A** (B dùng dữ liệu hoặc dịch vụ của A). Nhãn trên mũi tên là dữ liệu được dùng.

```mermaid
flowchart TB
    subgraph BASE["Nền tảng"]
        direction LR
        auth["Người dùng<br/>& Phân quyền"]
        org["Cơ cấu<br/>tổ chức"]
        wf["Phê duyệt<br/>& Thông báo"]
    end
    subgraph PPL["Con người"]
        hr["Hồ sơ<br/>nhân sự"]
        att["Chấm công"]
        pay["Tính lương"]
    end
    subgraph OPS["Sản xuất – Kinh doanh"]
        ord["Đơn hàng"]
        prod["Sản xuất"]
        inv["Kho<br/>& Vật tư"]
        qc["Chất lượng"]
    end
    subgraph FIN["Tài chính"]
        acc["Kế toán"]
        cost["Giá thành<br/>& Lãi/lỗ"]
    end
    subgraph MGT["Lãnh đạo"]
        rpt["Thống kê<br/>& Báo cáo"]
    end

    auth -->|"tài khoản, quyền"| org
    org -->|"cây đơn vị"| wf
    org -->|"đơn vị, chức danh"| hr
    wf -->|"luồng duyệt nghỉ, tăng ca"| att
    hr -->|"nhân viên, hợp đồng"| att
    att -->|"công chuẩn đã chốt"| pay
    hr -->|"công nhân, tay nghề"| prod
    ord -->|"kế hoạch đơn, định mức thời gian"| prod
    prod -->|"sản lượng"| pay
    ord -->|"định mức vật tư"| inv
    prod -->|"sản phẩm cần kiểm"| qc
    inv -->|"vật tư thực dùng"| cost
    pay -->|"nhân công"| cost
    qc -->|"chi phí làm lại"| cost
    ord -->|"giá bán"| cost
    pay -->|"chi phí lương"| acc
    inv -->|"nhập xuất kho"| acc
    cost -->|"giá thành, lãi/lỗ"| rpt
    acc -->|"thu chi, công nợ"| rpt
    att -->|"công, tăng ca"| rpt
    prod -->|"năng suất, tiến độ"| rpt

    classDef base fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ppl fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ops fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    classDef fin fill:#fce7f3,stroke:#db2777,color:#831843
    classDef mgt fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    class auth,org,wf base
    class hr,att,pay ppl
    class ord,prod,inv,qc ops
    class acc,cost fin
    class rpt mgt
    style BASE fill:#eff6ff,stroke:#2563eb
    style PPL fill:#f0fdf4,stroke:#16a34a
    style OPS fill:#fff7ed,stroke:#ea580c
    style FIN fill:#fdf2f8,stroke:#db2777
    style MGT fill:#fef2f2,stroke:#dc2626
```

Tầng thực thi: **M01 → M02 → M03/M04 → M05 → M06** (nền tảng và nhân sự), song song **M07 → M08/M09 → M10** (sản xuất), hội tụ ở **M12 → M13**. Phân hệ nào cần M01–M03 đều dùng chung, không tự viết lại đăng nhập, phân quyền hay duyệt.

### 4.1. Cấu trúc chi tiết từng phân hệ

Cách đọc các sơ đồ dưới:
- Khung **xanh đậm** là phân hệ đang xét; bên trong là các nhóm thành phần con (sub-module) và chức năng.
- Ô **xám nét đứt** là phân hệ liên quan hoặc đối tượng bên ngoài; ô **vàng** là người dùng, thiết bị hoặc tổ chức bên ngoài hệ thống.
- Mũi tên liền `-->` là **phụ thuộc đúng như mục 4** (nhãn là dữ liệu truyền). Mũi tên đứt `-.->` là **sự kiện** phát ra (ngược chiều phụ thuộc, không gọi trực tiếp).
- Sơ đồ chỉ ghi tên phân hệ; mã nằm ở tiêu đề.

#### M01 Người dùng & Phân quyền (`auth-rbac`)
```mermaid
flowchart LR
    USER(["Người dùng<br/>nhân viên · quản lý · lãnh đạo"]):::act
    ORG["Cơ cấu tổ chức"]:::ext
    ALL["Mọi phân hệ"]:::ext

    subgraph SELF["Người dùng & Phân quyền"]
        subgraph AUTH["Xác thực"]
            a1["Tài khoản"] --> a2["Đăng nhập<br/>đổi mật khẩu · khóa tài khoản"] --> a3["Phiên & token<br/>hết hạn · thu hồi"]
        end
        subgraph AUTHZ["Phân quyền"]
            b1["Danh mục quyền<br/>theo chức năng"] --> b2["Vai trò"] --> b3["Gán vai trò<br/>cho tài khoản"]
            b4["Phạm vi dữ liệu<br/>công ty · nhà máy · phòng ban · bản thân"] --> b3
        end
        subgraph TRACE["Giám sát"]
            c1["Audit log<br/>ai làm gì, khi nào"]
            c2["Nhật ký truy cập<br/>dữ liệu nhạy cảm"]
        end
        a3 --> b3
        b3 --> c1
    end

    USER -->|"đăng nhập"| AUTH
    ORG -.->|"sự kiện: đơn vị thay đổi"| b4
    SELF -->|"xác thực & kiểm tra quyền"| ALL

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2 me
    class AUTH,AUTHZ,TRACE grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Quản lý ai được đăng nhập, làm được gì (quyền chức năng) và thấy dữ liệu nào (phạm vi theo cây tổ chức). Audit ghi mọi thao tác quan trọng; phân hệ khác chỉ gọi để xác thực và kiểm tra quyền.

#### M02 Cơ cấu tổ chức (`organization`)
```mermaid
flowchart LR
    AUTH["Người dùng & Phân quyền"]:::ext
    WF["Phê duyệt & Thông báo"]:::ext
    HR["Hồ sơ nhân sự"]:::ext

    subgraph SELF["Cơ cấu tổ chức"]
        subgraph TREE["Cây đơn vị"]
            a1["Công ty"] --> a2["Nhà máy<br/>chi nhánh"] --> a3["Phòng ban<br/>xưởng"] --> a4["Tổ<br/>chuyền"]
        end
        subgraph POS["Chức danh"]
            b1["Danh mục chức danh"] --> b2["Cấp bậc & ngạch"]
            b1 --> b3["Định biên<br/>số người mỗi vị trí"]
        end
        c1["Người phụ trách đơn vị"]
        c2["Lịch sử hiệu lực<br/>đổi tên · sáp nhập · tách"]
        TREE --> c1
        TREE --> c2
        POS --> c2
    end

    AUTH -->|"tài khoản, quyền"| SELF
    SELF -->|"cây đơn vị, người phụ trách"| WF
    SELF -->|"đơn vị, chức danh"| HR
    SELF -.->|"sự kiện: đơn vị thay đổi"| AUTH

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,c1,c2 me
    class TREE,POS grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Nguồn duy nhất của cấu trúc doanh nghiệp; mọi phạm vi dữ liệu và luồng duyệt đều bám vào cây này. Mọi thay đổi lưu theo ngày hiệu lực nên xem lại được cơ cấu ở quá khứ.

#### M03 Quy trình phê duyệt & Thông báo (`workflow-notify`)
```mermaid
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    BUS(["Event Bus"]):::ext

    subgraph SELF["Phê duyệt & Thông báo"]
        subgraph CFG["Cấu hình"]
            a1["Loại yêu cầu<br/>nghỉ · tăng ca · điều chuyển · đề nghị mua"]
            a2["Luồng duyệt<br/>nhiều cấp · theo đơn vị · theo điều kiện"]
            a3["Ủy quyền<br/>người duyệt thay thế"]
        end
        subgraph RUN["Vận hành"]
            b1["Tạo yêu cầu"] --> b2["Máy trạng thái<br/>chờ · duyệt · từ chối · hủy"] --> b3["Xử lý quá hạn<br/>nhắc · leo thang"]
        end
        subgraph NOTI["Thông báo"]
            c1["Mẫu thông báo"] --> c2["Kênh gửi<br/>trong app · email · push"]
            c2 --> c3["Hộp thư & nhắc việc"]
        end
        a1 --> a2
        a2 --> b2
        a3 --> b2
        b2 --> c1
        b3 --> c1
    end

    ORG -->|"cây đơn vị, người phụ trách"| SELF
    SELF -->|"engine duyệt: nghỉ phép, tăng ca"| ATT
    SELF -.->|"sự kiện: đã duyệt / từ chối"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class CFG,RUN,NOTI grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Engine duyệt dùng chung cho nghỉ phép, tăng ca, đề nghị mua, điều chuyển… Phân hệ khác chỉ khai báo loại yêu cầu và luồng duyệt, không tự viết logic duyệt.

#### M04 Hồ sơ nhân sự (`employee`)
```mermaid
flowchart LR
    ORG["Cơ cấu tổ chức"]:::ext
    ATT["Chấm công"]:::ext
    PROD["Sản xuất"]:::ext
    BUS(["Event Bus"]):::ext

    subgraph SELF["Hồ sơ nhân sự"]
        core["Hồ sơ gốc<br/>cá nhân · liên hệ · CCCD"]
        subgraph WORK["Quá trình làm việc"]
            b1["Hợp đồng lao động<br/>loại · thời hạn · mức lương"]
            b2["Điều chuyển<br/>& thăng tiến"]
            b3["Khen thưởng<br/>& kỷ luật"]
        end
        subgraph SKILL["Năng lực"]
            c1["Tay nghề<br/>công đoạn thành thạo · bậc thợ"]
            c2["Chứng chỉ & đào tạo"]
        end
        subgraph LIFE["Vòng đời"]
            d1["Tuyển dụng<br/>ứng viên · phỏng vấn"] --> d2["Nhận việc<br/>onboarding"] --> d3["Nghỉ việc<br/>bàn giao · chốt hồ sơ"]
        end
        subgraph EXTRA["Hồ sơ phụ"]
            e1["Người phụ thuộc"]
            e2["Tài liệu đính kèm"]
        end
        d2 --> core
        core --> WORK
        core --> SKILL
        core --> EXTRA
        WORK --> d3
    end

    ORG -->|"đơn vị, chức danh"| SELF
    SELF -->|"nhân viên, hợp đồng"| ATT
    SELF -->|"công nhân, tay nghề"| PROD
    SELF -.->|"sự kiện: điều chuyển, nghỉ việc"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class core,b1,b2,b3,c1,c2,d1,d2,d3,e1,e2 me
    class WORK,SKILL,LIFE,EXTRA grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Một nhân viên là một hồ sơ gốc; hợp đồng, đơn vị, mức lương lưu theo hiệu lực ngày. Tay nghề phục vụ xếp công nhân vào chuyền.

#### M05 Chấm công (`attendance`)
```mermaid
flowchart LR
    WF["Phê duyệt & Thông báo"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    DEV["Máy chấm công<br/>& mobile"]:::act
    PAY["Tính lương"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Chấm công"]
        subgraph CFG["Cấu hình"]
            a1["Ca làm việc"]
            a2["Lịch làm việc<br/>& ngày lễ"]
            a3["Loại nghỉ<br/>& quy tắc phép"]
        end
        subgraph RAW["Thu thập"]
            b1["Nhận dữ liệu thiết bị"] --> b2["Nhật ký giờ vào/ra"]
            b3["Chấm công mobile"] --> b2
            b4["Bổ sung công<br/>quên quẹt"] --> b2
        end
        subgraph REQ["Yêu cầu"]
            c1["Đơn nghỉ phép"]
            c2["Đăng ký tăng ca"]
            c3["Đổi ca"]
        end
        d1["Tổng hợp công ngày<br/>đi trễ · về sớm · vắng · tăng ca"]
        d2["Đối soát<br/>& xử lý ngoại lệ"]
        d3["Chốt công kỳ<br/>khóa dữ liệu"]
        CFG --> d1
        b2 --> d1
        REQ --> d1
        d1 --> d2 --> d3
    end

    WF -->|"luồng duyệt nghỉ, tăng ca"| REQ
    HR -->|"nhân viên, hợp đồng"| SELF
    DEV -->|"giờ vào/ra thô"| RAW
    SELF -->|"công chuẩn đã chốt"| PAY
    SELF -->|"công, tăng ca"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2,c3,d1,d2,d3 me
    class CFG,RAW,REQ grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Biến dữ liệu thô từ thiết bị thành công chuẩn từng ngày; chốt kỳ xong thì khóa để tính lương.

#### M06 Tính lương (`payroll`)
```mermaid
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    BANK["Ngân hàng"]:::act
    WORKER["Người lao động"]:::act

    subgraph SELF["Tính lương"]
        subgraph CFG["Cấu hình"]
            a1["Thang bảng lương"]
            a2["Phụ cấp & khấu trừ"]
            a3["Đơn giá sản phẩm<br/>theo công đoạn"]
            a4["Tham số bảo hiểm & thuế"]
        end
        subgraph CALC["Tính toán"]
            b1["Lương thời gian"]
            b2["Lương sản phẩm"]
            b3["Tăng ca & phụ cấp"]
            b4["Bảo hiểm<br/>& thuế TNCN"]
        end
        subgraph OUT["Kết quả"]
            c1["Bảng lương kỳ"] --> c2["Duyệt & chốt kỳ lương"]
            c2 --> c3["Phiếu lương"]
            c2 --> c4["File chuyển khoản"]
        end
        a1 --> b1
        a2 --> b3
        a3 --> b2
        a4 --> b4
        b1 --> b4
        b2 --> b4
        b3 --> b4
        b4 --> c1
    end

    ATT -->|"công chuẩn đã chốt"| b1
    ATT -->|"giờ tăng ca"| b3
    PROD -->|"sản lượng theo công đoạn"| b2
    SELF -->|"chi phí lương"| ACC
    SELF -->|"nhân công"| COST
    c4 --> BANK
    c3 --> WORKER

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,b4,c1,c2,c3,c4 me
    class CFG,CALC,OUT grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Gộp công và sản lượng thành lương theo kỳ; kết quả chuyển sang kế toán và giá thành nhân công, người lao động xem phiếu lương trên mobile.

#### M07 Quản lý đơn hàng (`orders`)
```mermaid
flowchart LR
    CUS["Khách hàng"]:::act
    PROD["Sản xuất"]:::ext
    INV["Kho & Vật tư"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext

    subgraph SELF["Quản lý đơn hàng"]
        a1["Khách hàng<br/>& liên hệ"] --> a2["Đơn hàng<br/>số lượng · giá bán · hạn giao"]
        a2 --> a3["Mã hàng / kiểu"]
        a3 --> a4["Size · màu<br/>số lượng chi tiết"]
        subgraph NORM["Định mức"]
            n1["BOM nguyên phụ liệu"]
            n2["Thời gian may<br/>theo công đoạn"]
        end
        a3 --> NORM
        subgraph STAT["Theo dõi đơn"]
            s1["Trạng thái<br/>mới · đang SX · hoàn tất · đã giao"]
            s2["Hạn giao & cảnh báo trễ"]
            s3["Thay đổi đơn<br/>lịch sử sửa"]
        end
        a2 --> STAT
    end

    CUS -->|"đặt hàng"| a2
    SELF -->|"kế hoạch đơn, định mức thời gian"| PROD
    SELF -->|"định mức vật tư"| INV
    SELF -->|"giá bán"| COST

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,n1,n2,s1,s2,s3 me
    class NORM,STAT grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Điểm khởi đầu của chuỗi sản xuất; định mức là chuẩn để đối chiếu thực tế ở kho và giá thành.

#### M08 Quản lý sản xuất (`production`)
```mermaid
flowchart LR
    ORD["Đơn hàng"]:::ext
    HR["Hồ sơ nhân sự"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Quản lý sản xuất"]
        subgraph PLAN["Kế hoạch"]
            a1["Danh mục chuyền<br/>& công đoạn"] --> a2["Kế hoạch chuyền<br/>đơn nào · chuyền nào · khi nào"]
            a2 --> a3["Giao việc<br/>công nhân"]
        end
        subgraph EXEC["Thực thi"]
            b1["Ghi sản lượng<br/>công đoạn · chuyền · công nhân · ngày"]
            b2["Bán thành phẩm<br/>theo dõi WIP"]
            b3["Ghi thời gian dừng chuyền"]
        end
        subgraph MON["Theo dõi"]
            c1["Năng suất<br/>chuyền / công nhân"]
            c2["Tiến độ so kế hoạch"]
            c3["Cảnh báo trễ đơn"]
        end
        a3 --> b1
        b1 --> b2
        b1 --> c1
        b3 --> c1
        b1 --> c2 --> c3
    end

    ORD -->|"kế hoạch đơn, định mức thời gian"| a2
    HR -->|"công nhân, tay nghề"| a3
    SELF -->|"sản lượng"| PAY
    SELF -->|"sản phẩm cần kiểm"| QC
    SELF -->|"năng suất, tiến độ"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class PLAN,EXEC,MON grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Biến đơn hàng thành kế hoạch chuyền và ghi nhận sản lượng thực; sản lượng là đầu vào của lương sản phẩm.

#### M09 Kho & Vật tư (`inventory`)
```mermaid
flowchart LR
    ORD["Đơn hàng"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    SUP["Nhà cung cấp"]:::act

    subgraph SELF["Kho & Vật tư"]
        subgraph MASTER["Danh mục"]
            a1["Vật tư<br/>vải · phụ liệu · bao bì"]
            a2["Kho & vị trí"]
            a3["Nhà cung cấp"]
        end
        subgraph FLOW["Nhập xuất"]
            b1["Đặt hàng<br/>nhà cung cấp"] --> b2["Nhập kho<br/>đối chiếu chứng từ"]
            b2 --> b3["Xuất kho theo đơn"]
            b3 --> b4["Chuyển kho<br/>trả lại"]
        end
        subgraph CTRL["Kiểm soát"]
            c1["Tồn kho<br/>theo kho · lô"]
            c2["Kiểm kê"]
            c3["Định mức vs thực dùng"]
            c4["Hao hụt<br/>& cảnh báo vượt định mức"]
        end
        MASTER --> FLOW
        b2 --> c1
        b3 --> c1
        b3 --> c3 --> c4
        c2 --> c1
    end

    ORD -->|"định mức vật tư"| c3
    SUP -->|"giao hàng"| b2
    SELF -->|"nhập xuất kho"| ACC
    SELF -->|"vật tư thực dùng"| COST

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,c1,c2,c3,c4 me
    class MASTER,FLOW,CTRL grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Kiểm soát vật tư vào/ra theo đơn; chênh lệch so định mức là điểm phát hiện thất thoát chính.

#### M10 Chất lượng (`quality`)
```mermaid
flowchart LR
    PROD["Sản xuất"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    BUS(["Event Bus"]):::ext

    subgraph SELF["Chất lượng"]
        subgraph STD["Tiêu chuẩn"]
            a1["Danh mục lỗi<br/>& mức độ"]
            a2["Tiêu chuẩn kiểm<br/>mức chấp nhận"]
        end
        subgraph CHECK["Kiểm tra"]
            b1["Kiểm tại công đoạn"] --> b2["Ghi nhận lỗi<br/>công đoạn · chuyền · công nhân"]
            b2 --> b3["Phân loại<br/>sửa được · loại bỏ"]
            b4["Kiểm hàng cuối<br/>trước khi giao"]
        end
        subgraph ANA["Phân tích"]
            c1["Tỷ lệ lỗi"]
            c2["Hàng làm lại<br/>số lượng · chi phí"]
            c3["Nguyên nhân lỗi<br/>top lỗi theo chuyền"]
        end
        STD --> CHECK
        b2 --> c1
        b3 --> c2
        b2 --> c3
    end

    PROD -->|"sản phẩm cần kiểm"| b1
    SELF -->|"chi phí làm lại"| COST
    SELF -.->|"sự kiện: tỷ lệ lỗi vượt ngưỡng"| BUS

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,b1,b2,b3,b4,c1,c2,c3 me
    class STD,CHECK,ANA grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Gắn lỗi với công đoạn, chuyền và công nhân để tìm nguyên nhân và tính chi phí làm lại vào giá thành.

#### M11 Kế toán (`accounting`)
```mermaid
flowchart LR
    PAY["Tính lương"]:::ext
    INV["Kho & Vật tư"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext
    OLD["Phần mềm kế toán sẵn có<br/>câu hỏi mở"]:::act

    subgraph SELF["Kế toán"]
        subgraph MASTER["Danh mục"]
            a1["Hệ thống tài khoản"]
            a2["Đối tượng<br/>khách hàng · nhà cung cấp"]
            a3["Ngân hàng & quỹ"]
        end
        subgraph TX["Nghiệp vụ"]
            b1["Thu chi<br/>tiền mặt · ngân hàng"]
            b2["Công nợ phải thu"]
            b3["Công nợ phải trả"]
            b4["Hóa đơn mua / bán"]
            b5["Hạch toán tự động<br/>từ lương và kho"]
        end
        subgraph BOOK["Sổ sách"]
            c1["Bút toán & sổ cái"] --> c2["Khóa kỳ kế toán"]
            c1 --> c3["Báo cáo tài chính & thuế"]
        end
        MASTER --> TX
        TX --> c1
    end

    PAY -->|"chi phí lương"| b5
    INV -->|"nhập xuất kho"| b5
    SELF -->|"thu chi, công nợ"| RPT
    SELF -.->|"tích hợp hoặc thay thế"| OLD

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,b4,b5,c1,c2,c3 me
    class MASTER,TX,BOOK grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Hạch toán tiền, công nợ và hóa đơn; nhận số liệu lương và kho. Có thể tích hợp phần mềm kế toán sẵn có (câu hỏi mở).

#### M12 Giá thành & Lãi/lỗ (`costing`)
```mermaid
flowchart LR
    ORD["Đơn hàng"]:::ext
    INV["Kho & Vật tư"]:::ext
    PAY["Tính lương"]:::ext
    QC["Chất lượng"]:::ext
    RPT["Thống kê & Báo cáo"]:::ext

    subgraph SELF["Giá thành & Lãi/lỗ"]
        subgraph COLLECT["Thu thập chi phí"]
            a1["Vật tư trực tiếp"]
            a2["Nhân công trực tiếp"]
            a3["Làm lại & hao hụt"]
            a4["Chi phí chung<br/>điện · khấu hao · quản lý<br/>nhập theo kỳ"]
        end
        subgraph CALC["Tính toán"]
            b1["Gộp chi phí theo đơn"] --> b2["Phân bổ chi phí chung"]
            b2 --> b3["Giá thành thực tế<br/>mỗi sản phẩm"]
        end
        subgraph RES["Kết quả"]
            c1["Dự toán vs thực tế"]
            c2["Lãi/lỗ theo đơn"]
            c3["Lãi/lỗ theo khách hàng<br/>và mã hàng"]
        end
        COLLECT --> b1
        b3 --> c1
        b3 --> c2 --> c3
    end

    ORD -->|"giá bán, định mức"| c1
    INV -->|"vật tư thực dùng"| a1
    PAY -->|"nhân công"| a2
    QC -->|"chi phí làm lại"| a3
    SELF -->|"giá thành, lãi/lỗ"| RPT

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,a4,b1,b2,b3,c1,c2,c3 me
    class COLLECT,CALC,RES grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Trả lời "đơn này lời hay lỗ" bằng cách gộp vật tư, nhân công, làm lại và chi phí chung vào từng đơn.

#### M13 Thống kê & Báo cáo (`reporting`)
```mermaid
flowchart LR
    ATT["Chấm công"]:::ext
    PROD["Sản xuất"]:::ext
    ACC["Kế toán"]:::ext
    COST["Giá thành & Lãi/lỗ"]:::ext
    LD["Lãnh đạo<br/>quản lý bộ phận"]:::act

    subgraph SELF["Thống kê & Báo cáo"]
        subgraph DATA["Dữ liệu"]
            a1["Thu thập số liệu<br/>sự kiện · view"] --> a2["Kho dữ liệu báo cáo<br/>bảng tổng hợp"]
            a3["Lọc theo<br/>phạm vi dữ liệu"]
        end
        subgraph MON["Giám sát"]
            c1["Bộ KPI"]
            c2["Cảnh báo ngưỡng"]
            c3["Kế hoạch vs thực tế"]
        end
        subgraph VIEW["Hiển thị"]
            b1["Dashboard lãnh đạo"]
            b2["Dashboard từng bộ phận"]
            b3["Báo cáo chi tiết<br/>xuất Excel · PDF"]
        end
        a2 --> MON
        a2 --> a3
        a3 --> VIEW
        MON --> VIEW
    end

    ATT -->|"công, tăng ca"| a1
    PROD -->|"năng suất, tiến độ"| a1
    ACC -->|"thu chi, công nợ"| a1
    COST -->|"giá thành, lãi/lỗ"| a1
    VIEW --> LD

    classDef me fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef ext fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray:4 3
    classDef act fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef grp fill:#ffffff,stroke:#93c5fd,color:#1e3a8a
    class a1,a2,a3,b1,b2,b3,c1,c2,c3 me
    class DATA,MON,VIEW grp
    style SELF fill:#eff6ff,stroke:#2563eb,stroke-width:2px
```
Chỉ đọc dữ liệu từ các phân hệ khác (qua sự kiện hoặc view), không ghi ngược; tôn trọng phạm vi dữ liệu theo vai trò của người xem.

---

## 5. Nguyên tắc kiến trúc

### 5.1 Chia module
- Mỗi phân hệ sở hữu bảng dữ liệu và logic của mình, các phân hệ khác chỉ đọc qua giao diện được công bố (service hoặc API), không truy cập thẳng bảng của nhau.
- Phân hệ thấp tầng không biết phân hệ cao tầng.

### 5.2 Phân quyền
- Hai lớp: **quyền chức năng** (được làm gì) và **phạm vi dữ liệu** (công ty, nhà máy, phòng ban, bản thân) dựa vào cây M02.
- Kiểm tra quyền ở API Layer và lặp lại ở tầng dữ liệu; giao diện chỉ ẩn nút để thân thiện.

### 5.3 Giao tiếp giữa phân hệ
- Truy vấn: gọi giao diện công bố của phân hệ tầng thấp.
- Thông báo ngược chiều: phát sự kiện (ví dụ `LeaveApproved`, `ProductionRecorded`, `PayrollClosed`) để phân hệ cao tầng và M13 lắng nghe.

### 5.4 Dữ liệu
- Mọi bản ghi quan trọng có người tạo, người sửa, thời gian; thay đổi nhạy cảm ghi vào audit.
- Dữ liệu có hiệu lực theo thời gian (cơ cấu tổ chức, lương, hợp đồng) lưu kèm ngày hiệu lực thay vì ghi đè.
- Xóa mềm cho dữ liệu nghiệp vụ; kỳ công và kỳ lương đã chốt thì khóa.

### 5.5 Phi chức năng
- Bảo mật: mật khẩu băm, phiên có hạn, nhật ký truy cập dữ liệu nhạy cảm (lương, CCCD).
- Hiệu năng: báo cáo nặng đọc từ bảng tổng hợp, không quét bảng nghiệp vụ.
- Sao lưu và khôi phục dữ liệu định kỳ.
- Giao diện: dùng được trên máy tính văn phòng và điện thoại cho công nhân.

---

## 6. Công nghệ (đã chốt theo mã nguồn hiện tại)

| Lớp | Công nghệ |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, React Router 7, Tailwind CSS 4 |
| Phát triển | `pnpm dev`: mock API (`server/dev-api.ts`, cổng 5001) và Vite (cổng 5000, proxy `/api`) |
| Dữ liệu giả | `src/lib/mock/*`, xử lý ở `src/lib/mock/http.ts` |
| Không dùng | Next.js (`next`, App Router, `NEXT_PUBLIC_*`) |
| Backend và CSDL thật | **Chưa chốt** — ghi ở "Câu hỏi mở" (mục 9) |

---

## 7. Khung chuẩn cho file chi tiết phân hệ

Mỗi `docs/modules/<slug>.md` phải có đầu file:

```
# Mxx — Tên phân hệ
Mã: Mxx | Slug: <slug> | Phụ thuộc: Mxx, Mxx | Cập nhật: YYYY-MM-DD
```

Và các mục theo thứ tự:

1. Mục tiêu và phạm vi (liên kết tới business-overview.md, không chép lại)
2. Người dùng và quyền
3. Mô hình dữ liệu
4. Chức năng và luồng xử lý
5. API / giao diện công bố
6. Sự kiện phát và nhận
7. Quy tắc nghiệp vụ và ràng buộc
8. Màn hình
9. Phi chức năng riêng
10. Kiểm thử
11. Câu hỏi mở

---

## 8. Thuật ngữ thống nhất

| Dùng | Không dùng |
|---|---|
| Phân hệ | module, mô-đun (trừ khi nói về mã nguồn) |
| Cơ cấu tổ chức | cây công ty, sơ đồ tổ chức |
| Đơn vị | node, đơn vị tổ chức (khi chỉ một nút trong cây M02) |
| Vai trò | role, nhóm quyền |
| Phạm vi dữ liệu | scope, data scope |
| Định mức | norm, BOM (BOM chỉ dùng khi nói riêng danh mục nguyên phụ liệu) |
| Kỳ công, kỳ lương | tháng công, tháng lương |
| Chốt kỳ | đóng kỳ, khóa sổ |

---

## 9. Câu hỏi mở

1. Backend dùng ngôn ngữ và framework nào? CSDL nào?
2. Triển khai tại chỗ hay cloud? (khớp câu hỏi 7 của business-overview.md)
3. Kiến trúc triển khai: một khối thống nhất (modular monolith) hay tách dịch vụ? Gợi ý ban đầu: modular monolith, tách sau nếu cần.
4. Giao thức kết nối máy chấm công cụ thể (phụ thuộc câu hỏi 4 của business-overview.md).
5. Tích hợp phần mềm kế toán nào (phụ thuộc câu hỏi 5 của business-overview.md)?
