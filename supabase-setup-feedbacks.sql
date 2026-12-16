-- ============================================================================
-- WebTool 4.0 — Bảng Góp ý Website (wt3_feedbacks)
-- Chạy 1 lần trong Supabase -> SQL Editor -> Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.wt3_feedbacks (
    id BIGSERIAL PRIMARY KEY,
    user_email TEXT NOT NULL,
    user_name TEXT NOT NULL DEFAULT '',
    user_role TEXT NOT NULL DEFAULT 'User',
    category TEXT NOT NULL DEFAULT 'feature', -- 'feature' | 'bug' | 'ui' | 'other'
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    images JSONB NOT NULL DEFAULT '[]'::jsonb, -- Mảng chuỗi ảnh Base64 đã nén
    status TEXT NOT NULL DEFAULT 'new',        -- 'new' | 'reviewing' | 'planned' | 'done' | 'declined'
    admin_reply TEXT NOT NULL DEFAULT '',
    replied_by TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wt3_feedbacks_created_at ON public.wt3_feedbacks (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wt3_feedbacks_user_email ON public.wt3_feedbacks (user_email);
CREATE INDEX IF NOT EXISTS idx_wt3_feedbacks_status ON public.wt3_feedbacks (status);

-- Bật RLS
ALTER TABLE public.wt3_feedbacks ENABLE ROW LEVEL SECURITY;

-- 1. Ai đã đăng nhập đều có thể gửi góp ý của chính mình
DROP POLICY IF EXISTS "wt3_feedbacks_insert_own" ON public.wt3_feedbacks;
CREATE POLICY "wt3_feedbacks_insert_own"
ON public.wt3_feedbacks
FOR INSERT
TO authenticated
WITH CHECK (
    lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

-- 2. Thành viên xem được góp ý của chính mình; Admin xem được toàn bộ góp ý
DROP POLICY IF EXISTS "wt3_feedbacks_select_own_or_admin" ON public.wt3_feedbacks;
CREATE POLICY "wt3_feedbacks_select_own_or_admin"
ON public.wt3_feedbacks
FOR SELECT
TO authenticated
USING (
    lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    OR EXISTS (
        SELECT 1 FROM public.wt3_users u
        WHERE lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          AND u.role = 'Admin'
    )
);

-- 3. Chỉ Admin mới được cập nhật trạng thái & phản hồi góp ý
DROP POLICY IF EXISTS "wt3_feedbacks_update_admin" ON public.wt3_feedbacks;
CREATE POLICY "wt3_feedbacks_update_admin"
ON public.wt3_feedbacks
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.wt3_users u
        WHERE lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          AND u.role = 'Admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.wt3_users u
        WHERE lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          AND u.role = 'Admin'
    )
);

-- 4. Admin xóa được mọi góp ý; thành viên tự xóa được góp ý của mình khi còn ở trạng thái 'new'
DROP POLICY IF EXISTS "wt3_feedbacks_delete_own_or_admin" ON public.wt3_feedbacks;
CREATE POLICY "wt3_feedbacks_delete_own_or_admin"
ON public.wt3_feedbacks
FOR DELETE
TO authenticated
USING (
    (lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', '')) AND status = 'new')
    OR EXISTS (
        SELECT 1 FROM public.wt3_users u
        WHERE lower(u.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
          AND u.role = 'Admin'
    )
);
