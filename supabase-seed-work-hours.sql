-- ============================================================================
-- WebTool 4.0: Nạp giờ làm việc (Central Time - CT) cho nhân viên vào wt3_users
-- Chạy toàn bộ file này trong Supabase SQL Editor, sau đó gọi:
--   SELECT * FROM public.wt_seed_staff_work_hours();
-- ============================================================================

CREATE OR REPLACE FUNCTION public.wt_seed_staff_work_hours()
RETURNS TABLE (
    user_id uuid,
    email text,
    nickname text,
    matched_pattern text,
    work_start_ct text,
    work_end_ct text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    rec record;
BEGIN
    FOR rec IN
        SELECT * FROM (VALUES
            ('loc nguyen',    '07:00', '14:00'),
            ('phong nguyen',  '08:00', '15:00'),
            ('minh ngvd',     '08:00', '15:00'),
            ('long ngo',      '09:00', '16:00'),
            ('hanh an',       '09:00', '16:00'),
            ('phuc phan',     '09:00', '16:00'),
            ('tho nguyen',    '09:00', '16:00'),
            ('vinh dang',     '10:00', '17:00'),
            ('khoi le',       '10:00', '17:00'),
            ('huyen ngo',     '10:00', '17:00'),
            ('derek',         '10:00', '17:00'),
            ('tra le',        '11:00', '18:00'),
            ('thanh le',      '11:00', '18:00'),
            ('lan anh',       '11:00', '18:00'),
            ('phuong pham',   '11:00', '18:00'),
            ('triet vu',      '12:00', '19:00'),
            ('oliver',        '13:00', '20:00'),
            ('nhu tran',      '13:00', '20:00'),
            ('thuan ho',      '13:00', '20:00'),
            ('triet huynh',   '14:00', '21:00'),
            ('tien vo',       '14:00', '21:00'),
            ('thong tran',    '15:00', '22:00'),
            ('dung pham',     '15:00', '22:00'),
            ('dai phan',      '16:00', '23:00'),
            ('tai tran',      '16:00', '23:00'),
            ('long bui',      '10:00', '17:00'),
            ('nhat nguyen',   '10:00', '17:00')
        ) AS t(pat, start_ct, end_ct)
    LOOP
        RETURN QUERY
        UPDATE public.wt3_users u
        SET ui_preferences = COALESCE(u.ui_preferences, '{}'::jsonb) || jsonb_build_object(
            'workStartCT', rec.start_ct,
            'workEndCT', rec.end_ct,
            'workHoursTz', 'CT'
        )
        WHERE
            LOWER(COALESCE(u.ui_preferences->>'onboardStaffName', '')) LIKE '%' || rec.pat || '%'
            OR LOWER(COALESCE(u.nickname, '')) LIKE '%' || rec.pat || '%'
            OR LOWER(COALESCE(u.full_name, '')) LIKE '%' || rec.pat || '%'
            OR LOWER(REPLACE(COALESCE(u.email, ''), '_', ' ')) LIKE '%' || rec.pat || '%'
        RETURNING
            u.id,
            u.email::text,
            u.nickname::text,
            rec.pat::text,
            rec.start_ct::text,
            rec.end_ct::text;
    END LOOP;
END;
$$;

-- Chạy ngay để nạp giờ làm việc và xem danh sách các tài khoản đã được cập nhật:
SELECT * FROM public.wt_seed_staff_work_hours();
