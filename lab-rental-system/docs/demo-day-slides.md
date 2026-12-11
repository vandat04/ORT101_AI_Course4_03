# Slide Thuyết Trình Demo Day — SciLab Rent
> **Laboratory Equipment Rental Management System** (Tối đa 8 slide)

---

## Slide 1: Giới thiệu dự án
- **Tên hệ thống:** SciLab Rent — Hệ thống Quản lý Thuê/Mượn Thiết bị Phòng Thí Nghiệm
- **Mục tiêu:** Số hóa toàn bộ quy trình tìm kiếm, đăng ký mượn, phê duyệt, bàn giao, theo dõi quá hạn và nghiệm thu trả thiết bị thí nghiệm trong trường đại học.
- **Nhóm thực hiện:** Team 03 — Truong Van Dat (`SE180245`), Le Thi Mai Anh (`SE180312`), Pham Hoang Nam (`EE180119`), Tran Quoc Bao (`BT180088`).

---

## Slide 2: Bài toán & Nỗi đau người dùng
- **Hiện trạng:** Quản lý mượn trả bằng sổ giấy hoặc file Excel rời rạc tại từng phòng lab.
- **Vấn đề của Sinh viên:** Không biết thiết bị nào còn sẵn sàng trước khi đến phòng lab; khó theo dõi hạn trả và lý do bị từ chối.
- **Vấn đề của Quản trị viên (Admin):** Tốn thời gian kiểm đếm tồn kho thủ công, dễ sót đơn quá hạn, khó quy trách nhiệm khi thiết bị hư hỏng/thiếu phụ kiện lúc trả.

---

## Slide 3: Kiến trúc & Công nghệ
- **Frontend:** React 19 + TypeScript + Vite (`lab-rental-system/`), giao diện khoa học Navy Blue / White / Light Blue, responsive Desktop / Tablet / Mobile.
- **Quản lý trạng thái & Quy tắc nghiệp vụ:** `AuthContext`, `LabContext`, `ToastContext` + lớp kiểm tra thuần (`src/utils/validation.ts`).
- **Sẵn sàng tích hợp Backend:** Tách riêng `src/services/apiClient.ts` (hỗ trợ `VITE_API_BASE_URL` & JWT `Authorization: Bearer <token>`) và tài liệu `docs/API_INTEGRATION.md` cho **Java Spring Boot + SQL Server + JWT**.
- **Triển khai:** Vercel SPA (`vercel.json`) & Docker (`Dockerfile`).

---

## Slide 4: Tổng quan 25 trang & Phân quyền vai trò
- **4 Public Pages:** Homepage (`/`), Login (`/login`), Register (`/register`), Forgot/Reset Password (`/forgot-password`).
- **9 User Pages (`/user/*`):** Dashboard, Equipment Catalog, Equipment Details, Rental Request, My Rentals, Rental Details, Return Equipment, Notifications, Profile.
- **12 Admin Pages (`/admin/*`):** Dashboard (KPI + Biểu đồ), Equipment Management (Table/Grid), Add/Edit Equipment, Equipment Details, Category Management, User Management, User Details, Rental Requests, Rental Details, Equipment Returns, Notifications, Profile.
- **Bảo vệ Route:** `ProtectedRoute` chặn truy cập trái phép giữa `ADMIN` và `USER`.

---

## Slide 5: Các luồng hoạt động chính trong hệ thống
1. **Luồng Xác thực & Phân quyền:** Đăng ký / Đăng nhập / Quên mật khẩu → chuyển hướng theo vai trò (`ADMIN` → `/admin`, `USER` → `/user`).
2. **Luồng Mượn thiết bị (User):** Tìm kiếm/Lọc Catalog → Xem chi tiết & hướng dẫn an toàn → Gửi đơn mượn (validate tồn kho `qty <= available`, ngày trả > ngày mượn, chặn thiết bị `MAINTENANCE`) → Hủy đơn `PENDING` nếu cần.
3. **Luồng Duyệt & Bàn giao (Admin):** Xem đơn `PENDING` → **Approve** (hoặc **Reject** kèm lý do bắt buộc) → **Handover** (`BORROWED`, tự động trừ `availableQuantity`).
4. **Luồng Phát hiện Quá hạn & Trả thiết bị:**
   - Hệ thống tự động gắn `OVERDUE` nếu `expectedReturnDate < today`.
   - User gửi yêu cầu trả (`/user/returns`) kèm ghi chú & ảnh tình trạng (PNG/JPG/WebP ≤ 2MB).
   - Admin kiểm tra (`/admin/returns`), ghi nhận hư hỏng/thiếu, bấm **Confirm Return** → `RETURNED` và tự động hoàn tồn kho.
5. **Luồng Thông báo & Nhật ký:** Tự động bắn thông báo hai chiều (đơn mới, duyệt/từ chối, nhắc hạn, quá hạn, xác nhận trả).

---

## Slide 6: Chất lượng, Kiểm thử & Bảo mật
- **Kiểm thử tự động:** `npm test` (Vitest + React Testing Library) — **10/10 tests pass** kiểm tra quy tắc mượn, tính `OVERDUE`, phân quyền route và luồng đăng nhập.
- **Kiểm soát tĩnh & CI:** `tsc --noEmit` (0 lỗi), `oxlint` (0 lỗi), GitHub Actions CI chạy tự động trên mỗi push/PR.
- **Bảo mật (Lab 07):** Làm sạch chuỗi đầu vào (`sanitizeText`), kiểm tra định dạng/dung lượng ảnh upload (`validateImageFile`), khóa hành động Admin ở cả UI lẫn tầng state (`LabContext`).

---

## Slide 7: Tài khoản Demo cho Giảng viên kiểm thử trực tiếp
> Truy cập trang **`/login`** (hoặc bấm nút **Fill Admin Demo** / **Fill Student Demo** có sẵn trên màn hình đăng nhập):

| Vai trò | Email | Mật khẩu | Ghi chú kiểm thử |
|---|---|---|---|
| **ADMIN** | `admin@lab.edu.vn` | `Admin@123` | Toàn quyền Dashboard, Kho, User, Duyệt/Bàn giao, Xác nhận trả |
| **USER (Student)** | `dat.tv@student.edu.vn` | `Student@123` | Có sẵn đơn `BORROWED`, `PENDING`, `REJECTED` |
| **USER (Overdue)** | `nam.ph@student.edu.vn` | `Student@123` | Đang giữ đơn `RNT-2026-003` quá hạn (`OVERDUE`) |
| **USER (Locked)** | `bao.tq@student.edu.vn` | `Student@123` | Tài khoản `INACTIVE` (test chặn đăng nhập) |

- *Mẹo:* Sau khi test xong, vào **Admin Profile (`/admin/profile`) → Reset Demo Data** để khôi phục dữ liệu mẫu ban đầu.

---

## Slide 8: Kết quả & Hướng phát triển
- **Kết quả đạt được:** Hoàn thiện 100% giao diện & luồng nghiệp vụ Frontend (25 trang), đóng gói đầy đủ tài liệu từ Session 01 → Session 10 và deploy thành công lên Internet.
- **Hướng phát triển tiếp theo:**
  - Kết nối `apiClient.ts` tới Backend **Java Spring Boot + SQL Server + JWT** (`VITE_USE_MOCK=false`).
  - Bổ sung xuất báo cáo PDF/Excel và quét mã QR khi bàn giao/nhận trả thiết bị tại phòng lab.
