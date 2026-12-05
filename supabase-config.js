/**
 * Web-Tools 3.0 — Supabase Configuration
 *
 * Cách 1 (Chạy trực tiếp / Local / GitHub Pages không dùng Actions):
 *   Điền trực tiếp Project URL và Anon (publishable) Key của Supabase Project vào bên dưới.
 *   (Anon Key an toàn để dùng ở frontend vì toàn bộ bảng đều đã bật Row Level Security).
 *
 * Cách 2 (Deploy tự động bằng GitHub Actions — giống Team-SS02-Portal):
 *   Giữ nguyên các placeholder bên dưới và tạo 2 GitHub Repository Variables:
 *     - SUPABASE_URL
 *     - SUPABASE_ANON_KEY
 *   Workflow `.github/workflows/deploy.yml` sẽ tự động thay thế khi build & deploy.
 */
window.WEBTOOL_SUPABASE_CONFIG = {
    url: 'https://wezwpdepysqfikirhsgw.supabase.co',
    anonKey: 'sb_publishable_h7r3iHSZFYZ2kHOEqGawxg_Kn6fPYFQ'
};
