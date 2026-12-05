# Web-Tools 3.0 — Supabase + Google OAuth (Dùng chung Supabase với Team-SS02-Portal)

Phiên bản **Web-Tools 3.0** giữ nguyên toàn bộ giao diện & công cụ HTML/CSS/JS hiện tại, dùng chung **Supabase Project** hiện có của `Team-SS02-Portal` mà **tuyệt đối không ảnh hưởng** tới 3 bảng sẵn có của `Team-SS02-Portal` (`doc_clip_ss`, `feedbacks`, `users`).

Toàn bộ bảng, hàm, trigger, index, policy và Realtime của Web-Tools 3.0 đều tách biệt hoàn toàn với prefix **`wt3_`**:
- `wt3_users` *(danh sách Whitelist & dữ liệu cá nhân riêng của Web-Tools 3.0)*
- `wt3_more_documents`
- `wt3_more_document_requests`
- `wt3_document_tags`
- `wt3_main_interface_links`
- `wt3_mini_announcements`
- `wt3_announcements`
- `wt3_shared_sms`
- `wt3_app_settings`

> **Lưu ý:** Không có nút đăng nhập Guest. API **Lịch Trực** (Apps Script riêng) và **tool-pos.fast-boy.net** vẫn được giữ nguyên.

---

## 1. Nạp bảng & dữ liệu vào Supabase hiện có của `Team-SS02-Portal` (~2 phút)

1. Mở đúng Supabase Project đang chạy `Team-SS02-Portal` trên [Supabase Dashboard](https://supabase.com/dashboard).
2. Vào **SQL Editor → New query**:
   - **Bước 1:** Dán toàn bộ nội dung file `SUPABASE/schema.sql` → bấm **Run**.
     *(Chỉ tạo thêm 9 bảng `wt3_*`, hàm `wt3_*`, RLS và Realtime — hoàn toàn không sửa hay xóa `doc_clip_ss`, `feedbacks`, `users`).*
   - **Bước 2:** Mở tab query mới → dán toàn bộ nội dung file `SUPABASE/seed_data.sql` → bấm **Run**.
     Tự động nạp toàn bộ dữ liệu từ `Web-Tool 3.0.xlsx`:
     - **32 tài khoản** vào `wt3_users` (giữ nguyên role, Personal SMS, Favorite Docs).
     - **263 tài liệu** vào `wt3_more_documents` (giữ nguyên ID gốc).
     - **46 liên kết** vào `wt3_main_interface_links`, **38 tag** vào `wt3_document_tags`, **8 thông báo chạy** vào `wt3_mini_announcements`, **21 thông báo** vào `wt3_announcements`, **20 SMS chung** vào `wt3_shared_sms`, và cờ `refresh_all_timestamp` vào `wt3_app_settings`.
3. Vào **Table Editor** kiểm tra: bạn sẽ thấy 3 bảng cũ (`doc_clip_ss`, `feedbacks`, `users`) còn nguyên vẹn cùng 9 bảng mới `wt3_*`.

---

## 2. Thêm Redirect URL cho Web-Tools 3.0 (KHÔNG cần tạo lại Google OAuth)

Vì Supabase Project này đã cấu hình **Google OAuth** sẵn cho `Team-SS02-Portal`, bạn **không cần sửa Google Cloud Console**. Chỉ cần thêm URL của Web-Tools 3.0 vào Supabase:

1. Vào **Supabase Dashboard → Authentication → URL Configuration**.
2. **Site URL:** GIỮ NGUYÊN URL của `Team-SS02-Portal` (không đổi).
3. **Redirect URLs → Add URL:** thêm thêm các dòng sau (giữ nguyên các dòng cũ của `Team-SS02-Portal`):
   - `https://softwaresupport-fastboy.github.io/WebTool-3.0/**` *(hoặc domain bạn host WebTool-3.0)*
   - `http://localhost:5500/**` *(nếu bạn test local bằng Live Server)*
   - `http://127.0.0.1:5500/**`
4. Bấm **Save**.

---

## 3. Gắn cùng `SUPABASE_URL` & `SUPABASE_ANON_KEY` của `Team-SS02-Portal`

Dùng **chính xác 2 giá trị Project URL và Anon Key** của project `Team-SS02-Portal` (**Supabase → Project Settings → API**):

### Cách A — Deploy bằng GitHub Pages + GitHub Actions (Khuyên dùng)
1. Vào GitHub Repo của `WebTool-3.0` → **Settings → Secrets and variables → Actions → tab Variables**.
2. Tạo 2 biến:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
3. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Đẩy toàn bộ nội dung bên trong thư mục **`GITHUB/`** (bao gồm cả `.github/workflows/deploy.yml`) lên nhánh `main` của GitHub repo → Workflow sẽ tự gắn biến vào `supabase-config.js` và publish lên GitHub Pages.

### Cách B — Chạy trực tiếp / Local test
Điền trực tiếp 2 giá trị vào `GITHUB/supabase-config.js`:
```js
window.WEBTOOL_SUPABASE_CONFIG = {
    url: 'https://<project-ref>.supabase.co',
    anonKey: '<your-anon-key>'
};
```

---

## 4. Cấu trúc thư mục

- **`GITHUB/`** — Chỉ chứa các file sạch dùng để upload/push lên GitHub repo (không chứa dữ liệu thô hay mật khẩu cũ).
- **`SUPABASE/`** — Chứa `schema.sql` và `seed_data.sql` để chạy trong Supabase SQL Editor (giữ ở máy cá nhân, không upload lên GitHub public).
- **`BACKUP_GOOGLE_SHEET/`** — Lưu dự phòng `Web-Tool 3.0.xlsx` và `Code.gs` cũ (giữ ở máy cá nhân, không upload lên GitHub).
