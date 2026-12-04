---
source: "ho_so_nhan_su_balitex_database_v4.xlsx"
source_sha256: "b264ee77ab627e7ce0b4ea5ce57bc9adfd989c109921792353d735a61b06efa8"
---

## 0_HuongDan_CauTruc

| HƯỚNG DẪN & KIẾN TRÚC CƠ SỞ DỮ LIỆU NHÂN SỰ - CÔNG TY BALITEX |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| Cập nhật đầy đủ: Ban Giám đốc, Khối Sản xuất (Nhà máy BL6, BL7, BL8) và Khối Phi sản xuất (5 Phòng ban chức năng). |  |  |  |  |  |
| table_name | relation_type | primary_key | foreign_key | description | field_count |
| Tên Bảng (Sheet) | Loại quan hệ DB | Khóa chính (PK) | Khóa ngoại (FK) | Mục đích & Hướng dẫn nhập liệu (Công ty Balitex) | Số trường dữ liệu |
| 1_HoSo_NhanSu | Bảng Gốc (1) | employee_id | org_unit_id, line_manager_id | Bảng trung tâm lưu thông tin định danh, cơ cấu tổ chức Balitex (Ban Giám đốc, 3 Nhà máy BL6/BL7/BL8 & 5 Phòng ban chức năng), lương, thuế, BHXH. | 52 |
| 2_CoCau_ToChuc | Bảng Danh Mục Cây | org_unit_id | N/A | Cây tổ chức chuẩn của Balitex: Khối Điều hành (Ban Giám đốc), Khối Sản xuất (BL6, BL7, BL8) & Khối Phi sản xuất (5 Phòng ban). | 5 |
| 3_HopDong_LaoDong | 1 - Nhiều (1:N) | contract_id | employee_id | Quản lý lịch sử ký kết hợp đồng lao động (Thử việc, 12 tháng, Không xác định thời hạn) và phụ lục điều chỉnh lương. | 11 |
| 4_Nguoi_PhuThuoc | 1 - Nhiều (1:N) | dependent_id | employee_id | Danh sách người phụ thuộc giảm trừ gia cảnh thuế TNCN theo từng nhân viên. | 10 |
| 5_BangCap_ChungChi | 1 - Nhiều (1:N) | cert_id | employee_id | Quản lý bằng cấp, chứng chỉ chuyên môn / tay nghề và cảnh báo ngày hết hạn. | 9 |
| 6_TaiSan_CapPhat | 1 - Nhiều (1:N) | asset_assign_id | employee_id | Theo dõi tài sản, công cụ dụng cụ, bảo hộ lao động cấp phát phục vụ bàn giao khi nghỉ việc. | 8 |
| 7_DanhMuc_Chuan | Bảng Danh Mục | lookup_code | N/A | Chứa các danh mục chuẩn hóa của Balitex (Danh sách Ban Giám đốc/Nhà máy/Phòng ban, Vị trí công việc, Chức vụ quản lý, Trạng thái...). | 11 |
| TỔNG CỘNG |  |  |  | Tổng số trường dữ liệu toàn hệ thống HRM Balitex: |  |

1 formula cell had no cached value and was left blank.

## 1_HoSo_NhanSu

| BẢNG 1: DỮ LIỆU GỐC HỒ SƠ NHÂN SỰ - CÔNG TY BALITEX |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chọn Mã Đơn Vị (cột R), 3 cấp Khối -> Ban GĐ / Nhà máy (BL6/BL7/BL8) / Phòng ban -> Bộ phận (cột S, T, U) sẽ tự động nhảy dữ liệu. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| employee_id | full_name | preferred_name | gender | date_of_birth | place_of_birth | nationality | ethnicity | national_id | id_issue_date | id_issue_place | personal_phone | work_email | personal_email | permanent_address | current_address | emergency_contact | org_unit_id | division_type | unit_name | sub_department | job_title | management_role | job_grade | line_manager_id | dotted_manager_id | work_location | employment_type | employment_status | join_date | probation_end_date | official_date | last_working_date | termination_reason | salary_type | base_salary | si_salary | allowance_lunch | allowance_transport | allowance_phone | allowance_other | bank_account_no | bank_name | bank_branch | personal_tax_id | social_insurance_no | hospital_reg_code | insurance_regime | timekeeper_id | shift_policy | annual_leave_quota | carry_over_leave |
| Mã nhân viên (PK)* | Họ và tên khai sinh* | Tên gọi khác / Biệt danh | Giới tính* | Ngày sinh* | Nơi sinh / Quê quán | Quốc tịch | Dân tộc | Số CCCD / Hộ chiếu* | Ngày cấp CCCD | Nơi cấp CCCD | SĐT cá nhân* | Email công việc | Email cá nhân | Địa chỉ thường trú | Địa chỉ tạm trú hiện tại | Liên hệ khẩn cấp (Tên - QH - SĐT) | Mã Đơn Vị Tổ Chức (FK)* [Chọn danh sách] | Cấp 1: Khối Hoạt Động [Tự động điền] | Cấp 2: Ban GĐ / Nhà Máy / Phòng Ban [Tự động điền] | Cấp 3: Bộ Phận / Xưởng / Tổ [Tự động điền] | Vị trí công việc (Chuyên môn)* | Chức vụ / Cấp bậc quản lý* | Ngạch / Bậc lương | Mã Quản lý trực tiếp (FK) | Mã Quản lý gián tiếp (FK) | Địa điểm làm việc* | Loại hình làm việc* | Trạng thái làm việc* | Ngày gia nhập* | Ngày kết thúc thử việc | Ngày vào chính thức | Ngày nghỉ việc chính thức | Lý do nghỉ việc | Loại lương (Thời gian/Khoán)* | Mức lương cơ bản / Định mức (VNĐ)* | Mức lương đóng BHXH (VNĐ) | Phụ cấp ăn trưa (VNĐ) | Phụ cấp xăng xe/đi lại (VNĐ) | Phụ cấp điện thoại (VNĐ) | Phụ cấp khác / Độc hại / Trách nhiệm | Số tài khoản ngân hàng* | Tên ngân hàng* | Chi nhánh ngân hàng | Mã số thuế cá nhân | Mã số BHXH | Nơi ĐK KCB ban đầu | Chế độ đóng BHXH* | Mã máy chấm công | Chính sách ca làm việc* | Định mức phép năm (Ngày) | Phép tồn năm trước (Ngày) |
| BL-0001 | Trần Quốc Bảo | Bảo Trần | Nam | 12/04/1982 | Hà Nội | Việt Nam | Kinh | 001082001122 | 05/06/2021 | Cục CSQLHC về TTXH | 0903111222 | bao.tq@balitex.vn | quocbao82@gmail.com | Quận Hoàn Kiếm, Hà Nội | Quận Hoàn Kiếm, Hà Nội | Nguyễn Thu Trang - Vợ - 0903334455 | BGD-DH |  |  |  | Điều hành chung doanh nghiệp | Tổng Giám đốc | E1 |  |  | Văn phòng Chính | Toàn thời gian | Chính thức | 01/01/2018 |  | 01/01/2018 |  |  | Lương thời gian (Gross) | 80000000 | 46800000 | 730000 | 3000000 | 1000000 | 5000000 | 19031122334455 | Techcombank | Chi nhánh Hà Nội | 8001122334 | 0108112233 | BV Việt Pháp | Đóng đầy đủ | 0001 | Hành chính (08:00 - 17:30) | 15 | 3 |
| BL-0002 | Nguyễn Văn Minh | Minh Nguyễn | Nam | 15/05/1992 | Hà Nội | Việt Nam | Kinh | 001092004589 | 10/08/2021 | Cục CSQLHC về TTXH | 0912345678 | minh.nv@balitex.vn | minhnguyen92@gmail.com | Số 12 Phố Huế, Hai Bà Trưng, Hà Nội | Hai Bà Trưng, Hà Nội | Trần Thị Lan - Vợ - 0987654321 | VP-TCKT-KTTH |  |  |  | Kế toán tổng hợp | Trưởng phòng | M2 | BL-0001 |  | Văn phòng Chính | Toàn thời gian | Chính thức | 01/03/2023 | 30/04/2023 | 01/05/2023 |  |  | Lương thời gian (Gross) | 32000000 | 25000000 | 730000 | 1000000 | 500000 | 2000000 | 19034567890123 | Techcombank | Chi nhánh Hà Nội | 8012345678 | 0112345678 | BV Đa khoa Xanh Pôn | Đóng đầy đủ | 1001 | Hành chính (08:00 - 17:30) | 12 | 2 |
| BL-0003 | Trần Thị Mai | Mai Trần | Nữ | 10/03/1995 | Ninh Bình | Việt Nam | Kinh | 037195003456 | 20/05/2021 | Cục CSQLHC về TTXH | 0977112233 |  | maitran95@gmail.com | Huyện Ý Yên, Tỉnh Ninh Bình | Gần Nhà máy BL6 | Trần Văn Nam - Chồng - 0912998877 | BL6-MAY01 |  |  |  | Công nhân may công nghiệp | Tổ trưởng sản xuất | S3 | BL-0010 |  | Nhà máy BL6 | Toàn thời gian | Chính thức | 15/06/2022 | 14/07/2022 | 15/07/2022 |  |  | Lương khoán sản phẩm | 6500000 | 6500000 | 730000 | 500000 | 200000 | 1000000 | 0011009988776 | Vietcombank | Chi nhánh Ninh Bình | 8234567890 | 3798765432 | BV Đa khoa Tỉnh Ninh Bình | Đóng đầy đủ | 6015 | Ca sản xuất (07:30 - 16:30) | 14 | 0 |

150 formula cells had no cached value and were left blank.

## 2_CoCau_ToChuc

| BẢNG 2: DANH MỤC CÂY CƠ CẤU TỔ CHỨC CÔNG TY BALITEX |  |  |  |  |
| --- | --- | --- | --- | --- |
| Bao gồm Ban Giám đốc, 3 Nhà máy (BL6, BL7, BL8) và 5 Phòng ban chức năng. Bảng Hồ sơ nhân sự chỉ cần chọn Mã Đơn Vị ở cột A. |  |  |  |  |
| org_unit_id | division_type | unit_name | sub_department | unit_description |
| Mã Đơn Vị Tổ Chức (PK)* | Cấp 1: Khối Hoạt Động* | Cấp 2: Ban GĐ / Nhà Máy / Phòng Ban* | Cấp 3: Bộ Phận / Xưởng / Tổ* | Ghi chú chức năng đơn vị |
| BGD-DH | Khối Điều hành | Ban Giám đốc | Ban Giám đốc Điều hành | Tổng Giám đốc, Giám đốc Điều hành, Phó Tổng Giám đốc |
| BGD-TL | Khối Điều hành | Ban Giám đốc | Trợ lý & Thư ký Ban Giám đốc | Bộ phận trợ lý, thư ký tổng hợp trực thuộc Ban Giám đốc |
| BL6-CAT | Khối Sản xuất | Nhà máy BL6 | Xưởng Cắt | Cắt rập, trải vải và kiểm bán thành phẩm - Nhà máy BL6 |
| BL6-MAY01 | Khối Sản xuất | Nhà máy BL6 | Chuyền May 01 | May lắp ráp sản phẩm - Chuyền 01 (BL6) |
| BL6-MAY02 | Khối Sản xuất | Nhà máy BL6 | Chuyền May 02 | May lắp ráp sản phẩm - Chuyền 02 (BL6) |
| BL6-KCS | Khối Sản xuất | Nhà máy BL6 | Bộ phận KCS / QC | Kiểm tra chất lượng sản phẩm trên chuyền & cuối chuyền (BL6) |
| BL6-HOAN | Khối Sản xuất | Nhà máy BL6 | Xưởng Hoàn thiện & Đóng gói | Là ủi, gắn thẻ bài, đóng thùng xuất hàng (BL6) |
| BL6-KHO | Khối Sản xuất | Nhà máy BL6 | Kho Nguyên Phụ Liệu & Thành phẩm | Quản lý nhập xuất tồn kho tại Nhà máy BL6 |
| BL6-CODIEN | Khối Sản xuất | Nhà máy BL6 | Tổ Cơ điện & Bảo trì | Sửa chữa máy may, bảo dưỡng hệ thống điện nhà xưởng (BL6) |
| BL7-CAT | Khối Sản xuất | Nhà máy BL7 | Xưởng Cắt | Cắt rập, trải vải và kiểm bán thành phẩm - Nhà máy BL7 |
| BL7-MAY01 | Khối Sản xuất | Nhà máy BL7 | Chuyền May 01 | May lắp ráp sản phẩm - Chuyền 01 (BL7) |
| BL7-MAY02 | Khối Sản xuất | Nhà máy BL7 | Chuyền May 02 | May lắp ráp sản phẩm - Chuyền 02 (BL7) |
| BL7-KCS | Khối Sản xuất | Nhà máy BL7 | Bộ phận KCS / QC | Kiểm tra chất lượng sản phẩm trên chuyền & cuối chuyền (BL7) |
| BL7-HOAN | Khối Sản xuất | Nhà máy BL7 | Xưởng Hoàn thiện & Đóng gói | Là ủi, gắn thẻ bài, đóng thùng xuất hàng (BL7) |
| BL7-KHO | Khối Sản xuất | Nhà máy BL7 | Kho Nguyên Phụ Liệu & Thành phẩm | Quản lý nhập xuất tồn kho tại Nhà máy BL7 |
| BL7-CODIEN | Khối Sản xuất | Nhà máy BL7 | Tổ Cơ điện & Bảo trì | Sửa chữa máy may, bảo dưỡng hệ thống điện nhà xưởng (BL7) |
| BL8-CAT | Khối Sản xuất | Nhà máy BL8 | Xưởng Cắt | Cắt rập, trải vải và kiểm bán thành phẩm - Nhà máy BL8 |
| BL8-MAY01 | Khối Sản xuất | Nhà máy BL8 | Chuyền May 01 | May lắp ráp sản phẩm - Chuyền 01 (BL8) |
| BL8-MAY02 | Khối Sản xuất | Nhà máy BL8 | Chuyền May 02 | May lắp ráp sản phẩm - Chuyền 02 (BL8) |
| BL8-KCS | Khối Sản xuất | Nhà máy BL8 | Bộ phận KCS / QC | Kiểm tra chất lượng sản phẩm trên chuyền & cuối chuyền (BL8) |
| BL8-HOAN | Khối Sản xuất | Nhà máy BL8 | Xưởng Hoàn thiện & Đóng gói | Là ủi, gắn thẻ bài, đóng thùng xuất hàng (BL8) |
| BL8-KHO | Khối Sản xuất | Nhà máy BL8 | Kho Nguyên Phụ Liệu & Thành phẩm | Quản lý nhập xuất tồn kho tại Nhà máy BL8 |
| BL8-CODIEN | Khối Sản xuất | Nhà máy BL8 | Tổ Cơ điện & Bảo trì | Sửa chữa máy may, bảo dưỡng hệ thống điện nhà xưởng (BL8) |
| VP-TCKT-KTTH | Khối Phi sản xuất | Phòng Tài chính - Kế toán | Bộ phận Kế toán Tổng hợp & Thuế | Hạch toán sổ sách, báo cáo tài chính, kê khai thuế |
| VP-TCKT-KTSX | Khối Phi sản xuất | Phòng Tài chính - Kế toán | Bộ phận Kế toán Giá thành & Kho | Tính giá thành sản xuất các nhà máy BL6, BL7, BL8 |
| VP-NSHC-CB | Khối Phi sản xuất | Phòng Nhân sự & Hành chính | Bộ phận C&B (Lương & Phúc lợi) | Chấm công, tính lương sản phẩm/thời gian, BHXH |
| VP-NSHC-TD | Khối Phi sản xuất | Phòng Nhân sự & Hành chính | Bộ phận Tuyển dụng & Hành chính | Tuyển dụng nhân sự, quản trị hành chính văn phòng & nhà xưởng |
| VP-KT-RAP | Khối Phi sản xuất | Phòng Kỹ thuật & Phát triển mẫu | Bộ phận Thiết kế Rập & Giác sơ đồ | Thiết kế rập, nhảy size, giác sơ đồ định mức vải |
| VP-KT-MAU | Khối Phi sản xuất | Phòng Kỹ thuật & Phát triển mẫu | Bộ phận May mẫu & Quy trình công nghệ | May mẫu đối, lập bảng hướng dẫn may & định mức công đoạn |
| VP-KH-DIEUDO | Khối Phi sản xuất | Phòng Kế hoạch | Bộ phận Kế hoạch & Điều độ sản xuất | Lập kế hoạch sản xuất, phân bổ đơn hàng cho BL6, BL7, BL8 |
| VP-KH-VATTU | Khối Phi sản xuất | Phòng Kế hoạch | Bộ phận Cung ứng Nguyên phụ liệu | Theo dõi tiến độ nguyên phụ liệu đầu vào cho sản xuất |
| VP-KD-MER | Khối Phi sản xuất | Phòng Kinh doanh & XNK | Bộ phận Quản lý Đơn hàng (Merchandiser) | Làm việc với khách hàng, theo dõi tiến độ đơn hàng |
| VP-KD-XNK | Khối Phi sản xuất | Phòng Kinh doanh & XNK | Bộ phận Xuất nhập khẩu (Logistics) | Làm thủ tục hải quan, đặt tàu, chứng từ xuất nhập khẩu |

## 3_HopDong_LaoDong

| BẢNG 3: LỊCH SỬ HỢP ĐỒNG LAO ĐỘNG - BALITEX |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quan hệ 1-Nhiều với bảng Hồ sơ nhân sự. Cột Họ tên tự động tra cứu từ Mã nhân viên. |  |  |  |  |  |  |  |  |  |  |
| contract_id | employee_id | full_name | contract_no | contract_type | sign_date | effective_date | expiry_date | contract_salary | contract_status | notes |
| Mã bản ghi HĐ (PK)* | Mã nhân viên (FK)* | Họ tên nhân viên (Tự động) | Số hợp đồng pháp lý* | Loại hợp đồng* | Ngày ký kết | Ngày hiệu lực* | Ngày hết hạn | Mức lương trên HĐ (VNĐ)* | Trạng thái hợp đồng* | Ghi chú / Phụ lục đính kèm |
| HD-0001 | BL-0001 |  | 01/2018/HĐLĐ-BGD | HĐLĐ Không xác định thời hạn | 01/01/2018 | 01/01/2018 |  | 80000000 | Đang hiệu lực | Hợp đồng Tổng Giám đốc |
| HD-0002 | BL-0002 |  | 22/2024/HĐLĐ-KTH | HĐLĐ Không xác định thời hạn | 25/04/2024 | 01/05/2024 |  | 32000000 | Đang hiệu lực | Trưởng phòng Tài chính - Kế toán |
| HD-0003 | BL-0003 |  | 88/2022/HĐLĐ | HĐLĐ Không xác định thời hạn | 14/07/2022 | 15/07/2022 |  | 6500000 | Đang hiệu lực | Tổ trưởng tổ may BL6 |

45 formula cells had no cached value and were left blank.

## 4_Nguoi_PhuThuoc

| BẢNG 4: DANH SÁCH NGƯỜI PHỤ THUỘC GIẢM TRỪ GIA CẢNH |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dữ liệu đầu vào trực tiếp cho phân hệ Tính lương & Quyết toán thuế TNCN hàng năm. |  |  |  |  |  |  |  |  |  |
| dependent_id | employee_id | employee_name | dependent_name | relationship | dep_dob | dep_national_id | dep_tax_id | deduction_from | deduction_to |
| Mã NPT (PK)* | Mã nhân viên (FK)* | Họ tên nhân viên (Tự động) | Họ và tên Người phụ thuộc* | Mối quan hệ* | Ngày sinh NPT* | Số CCCD / Mã định danh NPT* | Mã số thuế NPT | Giảm trừ từ tháng (MM/YYYY)* | Giảm trừ đến tháng (MM/YYYY) |
| NPT-0001 | BL-0002 |  | Nguyễn Minh Khôi | Con ruột | 12/09/2020 | 001220001234 | 8512345678 | 05/2023 |  |
| NPT-0002 | BL-0003 |  | Trần Bảo Ngọc | Con ruột | 18/08/2018 | 037318004567 | 8612345678 | 08/2022 |  |

45 formula cells had no cached value and were left blank.

## 5_BangCap_ChungChi

| BẢNG 5: TRÌNH ĐỘ HỌC VẤN & CHỨNG CHỈ CHUYÊN MÔN / TAY NGHỀ |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Theo dõi năng lực nhân sự văn phòng và chứng chỉ tay nghề / an toàn lao động khối nhà máy. |  |  |  |  |  |  |  |  |
| cert_id | employee_id | employee_name | edu_level | cert_name | major | institution | issue_date | expiry_date |
| Mã chứng chỉ (PK)* | Mã nhân viên (FK)* | Họ tên nhân viên (Tự động) | Loại bằng cấp / Chứng chỉ* | Tên bằng cấp / Chứng chỉ* | Chuyên ngành / Tay nghề | Đơn vị cấp / Trường đào tạo* | Ngày cấp | Ngày hết hạn (Nếu có) |
| CERT-0001 | BL-0002 |  | Đại học | Cử nhân Kế toán - Kiểm toán | Kiểm toán | Học viện Tài chính | 20/06/2014 |  |
| CERT-0002 | BL-0003 |  | Chứng chỉ nghề | Chứng chỉ An toàn lao động & Vận hành máy may công nghiệp | May công nghiệp | Trung tâm Đào tạo Nghề | 10/07/2022 | 10/07/2027 |

45 formula cells had no cached value and were left blank.

## 6_TaiSan_CapPhat

| BẢNG 6: QUẢN LÝ TÀI SẢN & CÔNG CỤ DỤNG CỤ CẤP PHÁT |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kiểm soát tài sản văn phòng và thiết bị bảo hộ nhà máy bàn giao cho nhân sự. |  |  |  |  |  |  |  |
| asset_assign_id | employee_id | employee_name | asset_code | asset_name | assign_date | return_date | asset_status |
| Mã cấp phát (PK)* | Mã nhân viên (FK)* | Họ tên nhân viên (Tự động) | Mã tài sản công ty* | Tên tài sản / CCDC / Bảo hộ* | Ngày bàn giao* | Ngày thu hồi | Trạng thái tài sản* |
| TS-0001 | BL-0002 |  | LAP-2023-012 | Laptop Dell Latitude 5430 | 01/03/2023 |  | Đang sử dụng |
| TS-0002 | BL-0003 |  | BHLD-2022-089 | Bộ đồng phục bảo hộ & Thẻ từ Nhà máy BL6 | 15/06/2022 |  | Đang sử dụng |

45 formula cells had no cached value and were left blank.

## 7_DanhMuc_Chuan

| BẢNG 7: DANH MỤC CHUẨN HÓA - CÔNG TY BALITEX |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nguồn dữ liệu chuẩn hóa gắn vào danh sách chọn (Dropdown) của các bảng nhập liệu. |  |  |  |  |  |  |  |  |  |  |
| unit_name_list | job_title_list | mgmt_role_list | gender_list | emp_type_list | emp_status_list | salary_type_list | insurance_list | contract_type_list | relationship_list | asset_status_list |
| Danh sách Ban GĐ / Nhà máy / Phòng ban | Vị trí công việc (Chuyên môn) | Chức vụ / Cấp bậc quản lý | Giới tính | Loại hình làm việc | Trạng thái làm việc | Loại lương | Chế độ đóng BHXH | Loại Hợp đồng lao động | Mối quan hệ NPT | Trạng thái Tài sản |
| Ban Giám đốc | Điều hành chung doanh nghiệp | Tổng Giám đốc | Nam | Toàn thời gian | Thử việc | Lương thời gian (Gross) | Đóng đầy đủ | Hợp đồng thử việc | Con ruột | Đang sử dụng |
| Nhà máy BL6 | Trợ lý / Thư ký Ban Giám đốc | Giám đốc Điều hành (COO) | Nữ | Bán thời gian | Chính thức | Lương thời gian (Net) | Không đóng (Thử việc/CTV) | HĐLĐ Xác định thời hạn (12 tháng) | Vợ / Chồng | Đã thu hồi |
| Nhà máy BL7 | Công nhân may công nghiệp | Phó Tổng Giám đốc | Khác | Thời vụ / Khoán việc | Nghỉ thai sản | Lương khoán sản phẩm | Chỉ đóng BHTNLĐ-BNN | HĐLĐ Xác định thời hạn (24-36 tháng) | Bố / Mẹ đẻ | Hư hỏng / Mất |
| Nhà máy BL8 | Công nhân cắt / là / đóng gói | Giám đốc Nhà máy |  | Thực tập sinh | Tạm hoãn HĐLĐ |  |  | HĐLĐ Không xác định thời hạn | Bố / Mẹ vợ hoặc chồng |  |
| Phòng Tài chính - Kế toán | Kỹ thuật chuyền / KCS / QC | Quản đốc phân xưởng |  | Chuyên gia / Tư vấn | Đã nghỉ việc |  |  | Hợp đồng dịch vụ / Khoán việc | Người phụ thuộc khác |  |
| Phòng Nhân sự & Hành chính | Thợ cơ điện / Bảo trì | Tổ trưởng sản xuất |  |  |  |  |  |  |  |  |
| Phòng Kỹ thuật & Phát triển mẫu | Thủ kho / Điều độ sản xuất | Trưởng phòng |  |  |  |  |  |  |  |  |
| Phòng Kế hoạch | Kế toán tổng hợp / Giá thành | Phó phòng |  |  |  |  |  |  |  |  |
| Phòng Kinh doanh & XNK | Chuyên viên C&B / Tuyển dụng | Trưởng bộ phận (Team Lead) |  |  |  |  |  |  |  |  |
|  | Chuyên viên Kế hoạch / Cung ứng | Chuyên viên / Nhân viên |  |  |  |  |  |  |  |  |
|  | Chuyên viên Kinh doanh / XNK | Công nhân / Lao động trực tiếp |  |  |  |  |  |  |  |  |
|  | Kỹ thuật thiết kế rập / May mẫu |  |  |  |  |  |  |  |  |  |
