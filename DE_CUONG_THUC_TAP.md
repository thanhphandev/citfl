# ĐỀ CƯƠNG THỰC TẬP CUỐI KHÓA

**Tên chủ đề:** Hệ thống quản lý KPI tại trung tâm tin học và ngoại ngữ tại trường Đại học An Giang

---

**THÔNG TIN SINH VIÊN**
- **Sinh viên thực hiện:** Phan Văn Thành
- **Mã số sinh viên:** DTH225766
- **Khoa:** Công nghệ thông tin – Trường Đại học An Giang
- **Email:** thanh_dth225766@student.agu.edu.vn
- **Số điện thoại:** 0357631034

**THÔNG TIN HƯỚNG DẪN**
- **Giáo viên hướng dẫn:** Nguyễn Thái Dư
- **Cán bộ hướng dẫn:** Phan Minh Trung
- **Đơn vị thực tập:** Trung tâm tin học và ngoại ngữ trường Đại học An Giang

---

## 1. Tổng quan dự án

### 1.1. Mục đích
**CITFL** là hệ thống quản lý KPI (Key Performance Indicators) được thiết kế dành cho các tổ chức giáo dục, giúp:
1.  **Số hóa & Đơn giản hóa:** Giảm thiểu sự phức tạp của việc quản lý thủ công (Excel, giấy tờ).
2.  **Tự động hóa:** Quy trình báo cáo và thu thập số liệu được thực hiện tự động.
3.  **Minh bạch hóa hiệu suất:** Số liệu hóa hiệu suất công việc nhanh chóng, chính xác.

### 1.2. Đối tượng người dùng
| Vai trò | Mô tả | Quyền hạn chính |
| :--- | :--- | :--- |
| **Admin** | Quản trị viên hệ thống | Toàn quyền quản lý user, department, cấu hình và thư viện KPI. |
| **Manager** | Trưởng phòng/Quản lý | Giao việc (Assignment), phê duyệt báo cáo, xem thống kê của đơn vị. |
| **Staff** | Nhân viên | Nhận nhiệm vụ, thực hiện, nộp báo cáo và theo dõi KPI cá nhân. |

### 1.3. Vấn đề giải quyết
1.  Khắc phục việc theo dõi KPI bằng Excel dễ sai sót, khó tổng hợp.
2.  Thiết lập quy trình phê duyệt rõ ràng, có hệ thống.
3.  Giải quyết vấn đề thiếu minh chứng đính kèm cho các báo cáo.
4.  Cung cấp khả năng theo dõi tiến độ theo thời gian thực (Real-time).

## 2. Cơ sở lý thuyết

Dự án sử dụng các công nghệ hiện đại (Technology Stack) để đảm bảo hiệu suất, bảo mật và khả năng mở rộng:

### 2.1. Frontend (Giao diện)
- **Next.js 16 (App Router):** Framework chính, tối ưu SEO và hiệu năng với Server Components.
- **TypeScript:** Đảm bảo an toàn kiểu dữ liệu, giảm thiểu lỗi runtime.
- **Tailwind CSS 4 & Shadcn UI:** Xây dựng giao diện hiện đại, nhất quán và tùy biến cao.

### 2.2. State Management (Quản lý trạng thái)
- **Tanstack Query v5:** Quản lý dữ liệu từ server (caching, synchronization).
- **Zustand & React Hook Form:** Quản lý trạng thái ứng dụng và tối ưu hóa xử lý biểu mẫu.

### 2.3. Backend & Logic
- **Server Actions:** Xử lý nghiệp vụ trực tiếp trên server, loại bỏ sự phức tạp của API truyền thống.
- **Better-Auth:** Hệ thống xác thực bảo mật với đầy đủ tính năng phân quyền (RBAC).
- **Zod Validation:** Kiểm soát chặt chẽ dữ liệu đầu vào.

### 2.4. Database (Cơ sở dữ liệu)
- **MongoDB:** Lưu trữ dữ liệu linh hoạt dạng Document.
- **Mongoose ODM:** Mô hình hóa dữ liệu giúp thao tác với DB dễ dàng và an toàn hơn.

## 3. Đối tượng và Phạm vi nghiên cứu

### 3.1. Phạm vi nghiên cứu
Nghiên cứu và triển khai quy trình quản lý KPI nội bộ tại Trung tâm tin học và ngoại ngữ, Đại học An Giang.

### 3.2. Đối tượng nghiên cứu
- Các quy trình nghiệp vụ: Quản lý người dùng, Giao chỉ tiêu KPI, Báo cáo thực hiện và Phê duyệt.
- Các nhóm đối tượng sử dụng hệ thống: Admin, Quản lý và Nhân viên.

## 4. Yêu cầu chức năng

### 4.1. Module Xác thực & Bảo mật (Authentication)
- **Đăng nhập:** Email/Password và Google OAuth.
- **Bảo mật:** Xác thực Email (OTP), Quản lý Session, Quên mật khẩu.
- **Phân quyền (RBAC):** Phân chia quyền hạn rõ ràng cho Admin, Manager, Staff.

### 4.2. Module Quản lý Người dùng (User)
- **Quản lý:** Danh sách người dùng, Tạo mới, Chỉnh sửa, Khóa/Mở khóa tài khoản.
- **Tiện ích:** Hỗ trợ nhập liệu hàng loạt (Bulk Import) từ Excel/CSV.

### 4.3. Module Quản lý Đơn vị (Department)
- **Cấu trúc:** Quản lý phòng ban theo mô hình phân cấp (Cây thư mục).
- **Logic:** Tự động xử lý quan hệ cha-con (Ancestors) và ngăn chặn lỗi vòng lặp.

### 4.4. Module Thư viện KPI (KPI Template)
- **Thư viện:** Định nghĩa các KPI mẫu dùng chung cho toàn hệ thống.
- **Phân loại:** Quản lý theo Danh mục (Category) và Tần suất thực hiện.

### 4.5. Module Giao chỉ tiêu (Assignment)
- **Giao việc:** Tạo KPI giao cho nhân viên/đơn vị theo Năm học.
- **Trạng thái:** Theo dõi vòng đời (Chưa bắt đầu -> Đang làm -> Hoàn thành/Quá hạn).
- **Tự động hóa:** Cập nhật tiến độ tự động và nhắc nhở deadline.

### 4.6. Module Báo cáo & Phê duyệt (Report)
- **Quy trình:**
    1.  **Staff:** Nộp báo cáo + Minh chứng.
    2.  **Manager:** Duyệt (Approve) hoặc Trả lại (Return).
- **Kháng cáo:** Quy trình xử lý khi staff không đồng ý với quyết định trả lại.
- **Lưu trữ:** Lịch sử thao tác và tập tin minh chứng.

## 5. Yêu cầu phi chức năng

- **Hiệu năng:** Tải trang nhanh (< 3s), phản hồi tức thì.
- **Bảo mật:** Mã hóa mật khẩu, Validation dữ liệu chặt chẽ, Ghi nhật ký hệ thống (Audit log).
- **Mở rộng:** Kiến trúc sẵn sàng cho việc mở rộng quy mô (Scalability).
- **Trải nghiệm:** Giao diện thân thiện, hỗ trợ Dark/Light mode.

## 6. Lịch trình làm việc

| Tuần | Nội dung thực hiện | Kết quả đạt được |
| :--- | :--- | :--- |
| **1-2** | Khảo sát, Phân tích yêu cầu, Thiết kế CSDL & Use case | Tài liệu phân tích, Sơ đồ ERD |
| **3-4** | Xây dựng Framework, Authentication, User & Dept Module | Khung hệ thống, Quản lý người dùng/đơn vị |
| **5-6** | Phát triển Module KPI, Assignment, Report | Chức năng nghiệp vụ chính hoàn thiện |
| **7-8** | Kiểm thử, Tối ưu hóa, Viết báo cáo thực tập | Hệ thống hoàn chỉnh và Báo cáo tổng kết |

## 7. Kết quả mong muốn

- Hệ thống phần mềm hoàn chỉnh, hoạt động ổn định.
- Thiết kế giao diện hiện đại, chuyên nghiệp (Design System).
- Đáp ứng tốt nhu cầu quản lý thực tế tại đơn vị thực tập.

## 8. Giai đoạn phát triển

- **Phase 1: Khởi tạo (Completed)** - Setup dự án, Auth, User, Department.
- **Phase 2: KPI Core (In Progress)** - Category, Template, Assignment, Logging.
- **Phase 3: Reporting** - Report Submission, Approval Workflow, Attachments.
- **Phase 4: Analytics** - Dashboard, Exports, Email.

## 9. Tài liệu tham khảo

1.  **Next.js 16 Documentation:** [nextjs.org](https://nextjs.org)
2.  **Better-Auth:** [better-auth.com](https://www.better-auth.com)
3.  **Tanstack Query:** [tanstack.com/query](https://tanstack.com/query)
4.  **Mongoose ODM:** [mongoosejs.com](https://mongoosejs.com)
5.  **Shadcn UI:** [ui.shadcn.com](https://ui.shadcn.com)
