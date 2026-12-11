# Báo Cáo Hệ Thống & Các Luồng Hoạt Động — SciLab Rent

> **Dự án:** Laboratory Equipment Rental Management System (SciLab Rent)
> **Kiến trúc:** React 19 + TypeScript + Vite (Mock-first, sẵn sàng tích hợp Java Spring Boot + SQL Server + JWT)

---

## 1. Tài khoản Demo dành cho Giảng viên kiểm thử

Trên trang **Sign In (`/login`)**, giảng viên có thể nhập trực tiếp hoặc bấm 2 nút điền nhanh (**Fill Admin Demo** / **Fill Student Demo**):

| Vai trò | Email | Mật khẩu | Mục đích test nhanh |
|---|---|---|---|
| **ADMIN** | `admin@lab.edu.vn` | `Admin@123` | Quản lý kho thiết bị, danh mục, người dùng, duyệt đơn, bàn giao, xác nhận trả, xem biểu đồ Dashboard |
| **USER (Chính)** | `dat.tv@student.edu.vn` | `Student@123` | Duyệt catalog, gửi yêu cầu mượn, hủy đơn `PENDING`, gửi yêu cầu trả |
| **USER (Quá hạn)** | `nam.ph@student.edu.vn` | `Student@123` | Kiểm tra đơn `RNT-2026-003` đang tự động ở trạng thái `OVERDUE` |
| **USER (Bị khóa)** | `bao.tq@student.edu.vn` | `Student@123` | Kiểm tra thông báo chặn đăng nhập khi tài khoản ở trạng thái `INACTIVE` |

> **Khôi phục dữ liệu mẫu:** Vào **Admin Profile (`/admin/profile`)** → bấm **Reset Demo Data** để đưa toàn bộ tồn kho, đơn mượn và thông báo về trạng thái ban đầu.

---

## 2. Tổng quan phân quyền & 25 trang chức năng
- **Public (4 trang):** Homepage (`/`), Login (`/login`), Register (`/register`), Forgot/Reset Password (`/forgot-password`).
- **Admin (`/admin/*` — 12 trang):** Dashboard, Equipment List (Table/Grid), Add/Edit Equipment, Equipment Details, Categories, Users, User Details, Rental Requests, Rental Details, Equipment Returns, Notifications, Admin Profile.
- **User (`/user/*` — 9 trang):** Dashboard, Equipment Catalog, Equipment Details, Rental Request, My Rentals, Rental Details, Return Equipment, Notifications, User Profile.

---

## 3. Chi tiết các luồng hoạt động chính

### Luồng 1: Đăng ký, Đăng nhập & Bảo vệ phân quyền
1. Sinh viên đăng ký tài khoản tại `/register` với Full Name, Email, Student ID, Phone Number, Password và Confirm Password (hệ thống kiểm tra trùng Email/Student ID và định dạng hợp lệ).
2. Khi đăng nhập tại `/login`, hệ thống cấp mock JWT (`lab_rental_jwt_token`), kiểm tra trạng thái tài khoản (`ACTIVE`/`INACTIVE`) và điều hướng về `/admin` hoặc `/user`.
3. `ProtectedRoute` chặn người dùng chưa đăng nhập truy cập các trang nội bộ và chặn tài khoản `USER` truy cập đường dẫn `/admin/*`.

### Luồng 2: Tra cứu thiết bị & Gửi yêu cầu mượn (User)
1. Sinh viên vào **Equipment Catalog (`/user/catalog`)** để tìm kiếm theo tên, lọc theo danh mục hoặc tình trạng sẵn sàng, và sắp xếp theo tên hoặc số lượng còn trống.
2. Tại **Equipment Details (`/user/catalog/:id`)**, sinh viên xem thông số, vị trí phòng lab và hướng dẫn sử dụng an toàn. Thiết bị đang `MAINTENANCE` hoặc `UNAVAILABLE` sẽ bị khóa nút mượn.
3. Tại **Rental Request (`/user/request`)**, hệ thống kiểm tra chặt chẽ các quy tắc:
   - Số lượng mượn `>= 1` và `<= availableQuantity`.
   - Ngày mượn không nằm trong quá khứ (`borrowDate >= today`).
   - Ngày dự kiến trả phải sau ngày mượn (`expectedReturnDate > borrowDate`).
4. Đơn hợp lệ được tạo với trạng thái **`PENDING`**, đồng thời gửi thông báo tới Admin. Sinh viên có thể hủy đơn khi đơn vẫn còn ở trạng thái `PENDING` tại **My Rentals (`/user/rentals`)**.

### Luồng 3: Phê duyệt, Từ chối & Bàn giao thiết bị (Admin)
1. Admin theo dõi các yêu cầu mới tại **Rental Requests (`/admin/rentals`)** hoặc từ biểu tượng chuông thông báo.
2. Với đơn **`PENDING`**:
   - **Approve:** Chuyển trạng thái sang **`APPROVED`** và gửi thông báo cho sinh viên đến phòng lab nhận thiết bị.
   - **Reject:** Bắt buộc nhập lý do từ chối, chuyển trạng thái sang **`REJECTED`** và gửi thông báo kèm lý do cho sinh viên.
3. Với đơn **`APPROVED`**, khi sinh viên đến nhận thiết bị thực tế, Admin bấm **Handover**:
   - Đơn chuyển sang **`BORROWED`**.
   - Số lượng khả dụng (`availableQuantity`) của thiết bị tự động trừ đi tương ứng; nếu về `0`, trạng thái thiết bị chuyển sang `BORROWED`.

### Luồng 4: Tự động phát hiện quá hạn (`OVERDUE`) & Quy trình Trả thiết bị
1. **Tự động cập nhật quá hạn:** Hàm `computeEffectiveRentalStatus()` tự động đánh dấu **`OVERDUE`** cho mọi đơn `BORROWED` có `expectedReturnDate < today`.
2. **Sinh viên gửi yêu cầu trả (`/user/returns`):** Chọn đơn đang mượn/quá hạn, nhập ghi chú tình trạng và có thể tải ảnh minh chứng tình trạng thiết bị (chỉ nhận PNG/JPG/WebP ≤ 2MB) → trạng thái nộp trả chuyển sang `PENDING_CONFIRMATION`.
3. **Admin nghiệm thu & hoàn kho (`/admin/returns`):**
   - Kiểm tra ảnh và ghi chú của sinh viên, nhập ngày trả thực tế, đánh giá tình trạng (`EXCELLENT`, `GOOD`, `FAIR`, `DAMAGED`), ghi nhận số lượng hư hỏng hoặc thiếu (nếu có).
   - Bấm **Confirm & Restore Stock**: đơn chuyển thành **`RETURNED`**, số lượng thiết bị lành lặn được cộng trả lại vào `availableQuantity` (nếu có hư hỏng hết tồn kho thì tự động chuyển thiết bị sang `MAINTENANCE`), và gửi thông báo xác nhận cho sinh viên.

### Luồng 5: Quản trị Kho, Danh mục, Người dùng & Thống kê
- **Admin Dashboard (`/admin`):** Hiển thị 6 chỉ số tổng hợp (Tổng thiết bị, Khả dụng, Đang mượn, Quá hạn, Tổng sinh viên, Yêu cầu chờ duyệt), biểu đồ cột tần suất mượn theo danh mục, biểu đồ phân bổ trạng thái và bảng hoạt động gần đây.
- **Quản lý Thiết bị & Danh mục:** Thêm/sửa/xóa thiết bị (chặn xóa nếu đang có đơn mượn hoạt động), chuyển đổi hiển thị Table/Grid, phân trang.
- **Quản lý Người dùng:** Tìm theo tên/email/MSSV, lọc các sinh viên đang có thiết bị quá hạn, xem lịch sử mượn chi tiết từng người, kích hoạt hoặc vô hiệu hóa tài khoản.

---

## 4. Kiểm thử & Sẵn sàng tích hợp Backend
- **Kiểm thử tự động:** `npm test` chạy Vitest với 10/10 test cases đạt (kiểm tra validation nghiệp vụ, tính `OVERDUE`, làm sạch dữ liệu, phân quyền route và luồng đăng nhập).
- **Tích hợp Java Spring Boot + SQL Server + JWT:** Cấu hình trong [src/services/apiClient.ts](file:///D:/ORT/lab-rental-system/src/services/apiClient.ts) và tài liệu endpoint tại [docs/API_INTEGRATION.md](file:///D:/ORT/lab-rental-system/docs/API_INTEGRATION.md).
