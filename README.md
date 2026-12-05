# Web-Tools 4.0 — Modern Personalized Workbench (Supabase + Google OAuth)

Phiên bản thiết kế mới hiện đại, bảo mật cao và cá nhân hóa cho **Fastboy Software Support**, dùng chung Supabase Project với `Team-SS02-Portal` hoàn toàn an toàn qua prefix **`wt3_*`** (không chạm tới `doc_clip_ss`, `feedbacks`, `users`).

### Điểm nổi bật của Web-Tools 4.0
- **Bảo mật Zero-Leak trước khi đăng nhập:** Khi chưa login, DOM hoàn toàn không chứa bất kỳ thành phần hay script nào của màn hình làm việc. Chỉ sau khi xác thực Google OAuth + duyệt Whitelist thành công thì `app-workspace.css` và `app-workspace.js` mới được tải động và gắn vào `#app-mount`.
- **Phiên 30 ngày & Đăng xuất độc lập:** Tự động giữ phiên tối đa 30 ngày, hết 30 ngày yêu cầu xác thực Google lại. Dùng `storageKey` riêng và `signOut({ scope: 'local' })` nên không ảnh hưởng phiên của `Team-SS02-Portal`.
- **Theme Hệ thống / Sáng / Tối + 6 Màu chủ đạo (Accent) + Compact Mode:** Đồng bộ tự động theo từng tài khoản.
- **Thông báo cho mọi vai trò & Realtime:** Tất cả thành viên đều nhận thông báo tức thời; **Manager** và **Admin** có thể tạo / sửa / ghim / xóa thông báo chung và thông báo chạy theo ngày.
- **Đăng ký thành viên mới ngay tại màn hình Login:** Người mới điền Họ tên, Email Google, Nickname → vào trạng thái `Pending` chờ **Admin** hoặc **Manager** phê duyệt.
- **Phân cấp quản lý chặt chẽ `Admin > Manager > User`:** Được bảo vệ đồng thời cả trên giao diện và PostgreSQL trigger (`wt3_guard_users_mutation`).
- **Nút quay về phiên bản cũ dễ thấy** (`https://softwaresupport-fastboy.github.io/WebTool-3.0/`) ở cả màn hình Login và màn hình sau Login.
- **Trang `/policy.html`** chuẩn kiểm duyệt Google Cloud Console OAuth Consent Screen.

---

## 1. Cập nhật Supabase SQL

### Nếu bạn ĐÃ chạy `schema.sql` và `seed_data.sql` trước đó:
Chỉ cần chạy thêm 1 file duy nhất trong **Supabase SQL Editor**:
- `SUPABASE/upgrade_v4.sql` *(giữ nguyên 100% dữ liệu cũ, chỉ bổ sung role `Pending`, cột `ui_preferences`, cột thông báo mới, hàm `wt3_register_account` và siết chặt phân cấp `Admin > Manager > User`)*.

### Nếu bạn cài mới hoàn toàn trên Supabase:
1. Chạy `SUPABASE/schema.sql`
2. Chạy `SUPABASE/seed_data.sql`

---

## 2. Cấu hình Google Cloud Console & Supabase Redirect URLs

1. **Supabase → Authentication → URL Configuration → Redirect URLs:** thêm URL trang web mới (giữ nguyên `Site URL` của `Team-SS02-Portal`).
2. **Google Cloud Console → OAuth consent screen → Privacy Policy link:** gắn link `https://<domain-cua-ban>/policy.html`.

---

## 3. Deploy lên GitHub Pages

Đẩy toàn bộ nội dung bên trong thư mục **`GITHUB/`** (bao gồm `.github/workflows/deploy.yml` và `policy.html`) lên nhánh `main`.
- Nếu dùng GitHub Actions Variables: thêm `SUPABASE_URL` và `SUPABASE_ANON_KEY` vào **Settings → Secrets and variables → Actions → Variables**.
- Nếu chạy trực tiếp / local: điền trực tiếp vào `GITHUB/supabase-config.js`.
