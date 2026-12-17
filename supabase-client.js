/**
 * Web-Tools — Supabase Client & Backend API Layer (v4)
 * Uses `wt3_*` tables & functions to safely share a Supabase project
 * with Team-SS02-Portal (`doc_clip_ss`, `feedbacks`, `users`).
 * Enforces isolated storageKey, local signOut, 30-day session hard expiry,
 * Pending registration approval, strict Admin > Manager > User hierarchy,
 * Announcements CRUD, and synced UI personalization.
 */
(function (global) {
    'use strict';

    const TABLES = {
        users: 'wt3_users',
        moreDocuments: 'wt3_more_documents',
        moreDocRequests: 'wt3_more_document_requests',
        documentTags: 'wt3_document_tags',
        mainInterfaceLinks: 'wt3_main_interface_links',
        miniAnnouncements: 'wt3_mini_announcements',
        announcements: 'wt3_announcements',
        sharedSms: 'wt3_shared_sms',
        appSettings: 'wt3_app_settings',
        userSessions: 'wt3_user_sessions',
        onboardFetchLogs: 'wt3_onboard_fetch_logs',
        feedbacks: 'wt3_feedbacks'
    };

    const RPC = {
        approveMoreDocRequest: 'wt3_approve_more_document_request',
        registerAccount: 'wt3_register_account',
        updateGuestPassword: 'wt3_update_guest_password',
        heartbeat: 'wt3_heartbeat',
        deviceOffline: 'wt3_device_offline',
        setMemberOnboardStaff: 'wt3_set_member_onboard_staff'
    };

    const GUEST_EMAIL = 'guest@softwaresupport.net';
    const DEVICE_ID_STORAGE_KEY = 'wt4_device_id_v1';
    const GUEST_PASSWORD_SETTING_KEY = 'guest_current_password';
    const FORCE_LOGOUT_RULES_KEY = 'force_logout_rules';
    const ONBOARD_FETCH_CONFIG_KEY = 'onboard_fetch_config';
    const DEFAULT_ONBOARD_FETCH_INTERVAL_SEC = 60;
    const FORCE_LOGOUT_ACK_KEY = 'wt4_force_logout_ack_v1';
    const FRESH_LOGIN_PENDING_KEY = 'wt4_fresh_login_pending_v1';

    const AUTH_STORAGE_KEY = 'webtool3-supabase-auth';
    const LOGIN_TIMESTAMP_KEY = 'webtool3_auth_login_at';
    const SESSION_MAX_AGE_DAYS = 30;
    const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
    const FORCE_LOGOUT_RETENTION_MS = (SESSION_MAX_AGE_DAYS + 5) * 24 * 60 * 60 * 1000;

    const cfg = global.WEBTOOL_SUPABASE_CONFIG || {};
    const rawUrl = String(cfg.url || '').trim();
    const rawKey = String(cfg.anonKey || '').trim();

    const isPlaceholder = (v) => !v || v.startsWith('__') || v.includes('YOUR_SUPABASE');
    const SUPABASE_URL = isPlaceholder(rawUrl) ? '' : rawUrl;
    const SUPABASE_ANON_KEY = isPlaceholder(rawKey) ? '' : rawKey;
    const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
    let previewModeActive = false;

    function readLoginTimestamp() {
        try {
            const raw = global.localStorage.getItem(LOGIN_TIMESTAMP_KEY);
            const num = raw ? Number(raw) : NaN;
            return Number.isFinite(num) && num > 0 ? num : null;
        } catch (_) {
            return null;
        }
    }

    function writeLoginTimestamp(ts) {
        try {
            global.localStorage.setItem(LOGIN_TIMESTAMP_KEY, String(ts));
        } catch (_) { }
    }

    function clearLoginTimestamp() {
        try {
            global.localStorage.removeItem(LOGIN_TIMESTAMP_KEY);
        } catch (_) { }
    }

    function readForceLogoutAckTs(email) {
        try {
            const raw = global.localStorage.getItem(FORCE_LOGOUT_ACK_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!parsed || parsed.email !== cleanEmail) return null;
            const ts = Number(parsed.ts);
            return Number.isFinite(ts) && ts >= 0 ? ts : null;
        } catch (_) {
            return null;
        }
    }

    function writeForceLogoutAckTs(email, ts) {
        try {
            const cleanEmail = String(email || '').trim().toLowerCase();
            const safeTs = Number.isFinite(Number(ts)) && Number(ts) >= 0 ? Number(ts) : 0;
            global.localStorage.setItem(FORCE_LOGOUT_ACK_KEY, JSON.stringify({ email: cleanEmail, ts: safeTs }));
        } catch (_) { }
    }

    function clearForceLogoutAckTs() {
        try {
            global.localStorage.removeItem(FORCE_LOGOUT_ACK_KEY);
        } catch (_) { }
    }

    function markFreshLoginPending() {
        try {
            global.localStorage.setItem(FRESH_LOGIN_PENDING_KEY, String(Date.now()));
        } catch (_) { }
    }

    function consumeFreshLoginPending() {
        try {
            const raw = global.localStorage.getItem(FRESH_LOGIN_PENDING_KEY);
            global.localStorage.removeItem(FRESH_LOGIN_PENDING_KEY);
            const ts = raw ? Number(raw) : NaN;
            // Valid within 15 minutes of clicking Sign In
            return Number.isFinite(ts) && ts > 0 && (Date.now() - ts) < 15 * 60 * 1000;
        } catch (_) {
            return false;
        }
    }

    function normalizeForceLogoutRules(rawValue) {
        const fallback = { devices: {}, users: {} };
        if (!rawValue) return fallback;
        try {
            const parsed = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
            if (!parsed || typeof parsed !== 'object') return fallback;
            const devices = {};
            const users = {};
            if (parsed.devices && typeof parsed.devices === 'object') {
                Object.keys(parsed.devices).forEach((k) => {
                    const n = Number(parsed.devices[k]);
                    if (Number.isFinite(n) && n > 0) devices[String(k).trim().toLowerCase()] = n;
                });
            }
            if (parsed.users && typeof parsed.users === 'object') {
                Object.keys(parsed.users).forEach((k) => {
                    const n = Number(parsed.users[k]);
                    if (Number.isFinite(n) && n > 0) users[String(k).trim().toLowerCase()] = n;
                });
            }
            return { devices, users };
        } catch (_) {
            return fallback;
        }
    }

    function pruneForceLogoutRules(rules) {
        const cutoff = Date.now() - FORCE_LOGOUT_RETENTION_MS;
        const normalized = normalizeForceLogoutRules(rules);
        const devices = {};
        const users = {};
        Object.keys(normalized.users).forEach((k) => {
            if (normalized.users[k] >= cutoff) users[k] = normalized.users[k];
        });
        Object.keys(normalized.devices).forEach((k) => {
            if (normalized.devices[k] >= cutoff) devices[k] = normalized.devices[k];
        });
        return { devices, users };
    }

    function getEffectiveForceLogoutTs(rules, email, deviceId) {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const cleanDev = String(deviceId || '').trim().toLowerCase();
        if (!cleanEmail || !rules) return 0;
        const userTs = Number((rules.users && rules.users[cleanEmail]) || 0);
        const devTs = cleanDev ? Number((rules.devices && rules.devices[`${cleanEmail}::${cleanDev}`]) || 0) : 0;
        return Math.max(Number.isFinite(userTs) ? userTs : 0, Number.isFinite(devTs) ? devTs : 0);
    }

    let supabaseClient = null;
    if (isSupabaseConfigured && global.supabase && typeof global.supabase.createClient === 'function') {
        supabaseClient = global.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
            auth: {
                storageKey: AUTH_STORAGE_KEY,
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
    }

    let currentUserCache = null;
    let realtimeSeq = 0;
    let cachedPublicIp = '';
    let cachedPublicIpAt = 0;

    function getOrCreateDeviceId() {
        try {
            let id = global.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
            if (!id) {
                id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
                global.localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
            }
            return id;
        } catch (_) {
            return 'dev_mem_' + Math.random().toString(36).slice(2, 10);
        }
    }

    function detectDeviceLabel() {
        const ua = (global.navigator && global.navigator.userAgent) || '';
        let browser = 'Browser';
        if (/Edg\//i.test(ua)) browser = 'Edge';
        else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
        else if (/Chrome\//i.test(ua)) browser = 'Chrome';
        else if (/Firefox\//i.test(ua)) browser = 'Firefox';
        else if (/Safari\//i.test(ua)) browser = 'Safari';

        let os = 'Desktop';
        if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
        else if (/Android/i.test(ua)) os = 'Android';
        else if (/Windows/i.test(ua)) os = 'Windows';
        else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
        else if (/Linux/i.test(ua)) os = 'Linux';

        return `${browser} • ${os}`;
    }

    async function fetchClientPublicIp(forceRefresh = false) {
        if (!forceRefresh && cachedPublicIp && Date.now() - cachedPublicIpAt < 45000) {
            return cachedPublicIp;
        }
        const endpoints = [
            { url: 'https://api.ipify.org?format=json', parse: (d) => d?.ip },
            { url: 'https://api64.ipify.org?format=json', parse: (d) => d?.ip },
            { url: 'https://ipwho.is/', parse: (d) => d?.ip }
        ];
        for (const ep of endpoints) {
            try {
                const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
                const res = await fetch(ep.url, ctrl ? { signal: ctrl.signal } : undefined);
                if (timer) clearTimeout(timer);
                if (!res.ok) continue;
                const json = await res.json();
                const ip = String(ep.parse(json) || '').trim();
                if (ip) {
                    cachedPublicIp = ip;
                    cachedPublicIpAt = Date.now();
                    return ip;
                }
            } catch (_) {
                // try next endpoint
            }
        }
        return cachedPublicIp || '';
    }

    function matchIpRule(clientIp, ruleIp) {
        const ip = String(clientIp || '').trim().toLowerCase();
        const rule = String(ruleIp || '').trim().toLowerCase();
        if (!ip || !rule) return false;
        if (rule === '*') return true;
        if (rule.includes('*')) {
            const escaped = rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
            try {
                return new RegExp(`^${escaped}$`, 'i').test(ip);
            } catch (_) {
                return false;
            }
        }
        return ip === rule;
    }

    function normalizeIpWhitelistConfig(rawValue) {
        const fallback = { enabled: false, ips: [] };
        if (!rawValue) return fallback;
        try {
            const parsed = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
            if (!parsed || typeof parsed !== 'object') return fallback;
            const ips = Array.isArray(parsed.ips)
                ? parsed.ips
                    .map((item) => {
                        if (typeof item === 'string') {
                            return { ip: item.trim(), label: '', addedBy: '', addedAt: '' };
                        }
                        if (item && item.ip) {
                            return {
                                ip: String(item.ip).trim(),
                                label: String(item.label || '').trim(),
                                addedBy: String(item.addedBy || '').trim(),
                                addedAt: String(item.addedAt || '').trim()
                            };
                        }
                        return null;
                    })
                    .filter((x) => x && x.ip)
                : [];
            return { enabled: Boolean(parsed.enabled), ips };
        } catch (_) {
            return fallback;
        }
    }

    function requireClient() {
        if (!supabaseClient || !isSupabaseConfigured) {
            throw new Error(
                'Chưa cấu hình Supabase (SUPABASE_URL & SUPABASE_ANON_KEY). Vui lòng điền vào supabase-config.js hoặc GitHub Variables.'
            );
        }
        return supabaseClient;
    }

    function normalizeUser(row) {
        if (!row) return null;
        let prefs = row.ui_preferences;
        if (typeof prefs === 'string') {
            try { prefs = JSON.parse(prefs); } catch (_) { prefs = {}; }
        }
        if (!prefs || typeof prefs !== 'object') prefs = {};
        return {
            id: String(row.id),
            email: String(row.email || '').trim().toLowerCase(),
            nickname: String(row.nickname || '').trim(),
            full_name: String(row.full_name || '').trim(),
            staff_code: String(row.staff_code || '').trim(),
            role: String(row.role || 'User').trim(),
            avatar_url: row.avatar_url ? String(row.avatar_url) : null,
            personal_sms: String(row.personal_sms || ''),
            favorite_doc_ids: String(row.favorite_doc_ids || ''),
            to_do_list: String(row.to_do_list || ''),
            ui_preferences: prefs,
            created_at: row.created_at || '',
            updated_at: row.updated_at || ''
        };
    }

    function mapSupabaseError(err, fallback) {
        if (!err) return new Error(fallback);
        if (err.code === '23505') {
            return new Error('Email này đã tồn tại trong danh sách thành viên.');
        }
        if (err.code === '42501') {
            return new Error(err.message || 'Bạn không có quyền thực hiện thao tác này.');
        }
        return new Error(err.message || fallback);
    }

    const WebToolAPI = {
        supabase: supabaseClient,
        TABLES,
        SESSION_MAX_AGE_DAYS,

        isConfigured() {
            return isSupabaseConfigured && Boolean(supabaseClient);
        },

        getCurrentUser() {
            return currentUserCache;
        },

        clearCurrentUser() {
            currentUserCache = null;
        },

        getSessionDaysRemaining() {
            const loginAt = readLoginTimestamp();
            if (!loginAt) return SESSION_MAX_AGE_DAYS;
            const remainingMs = SESSION_MAX_AGE_MS - (Date.now() - loginAt);
            return Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
        },

        getSessionTiming() {
            const loginAt = readLoginTimestamp() || Date.now();
            const expiresAt = loginAt + SESSION_MAX_AGE_MS;
            const remainingMs = Math.max(0, expiresAt - Date.now());
            const daysRemaining = Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
            return {
                loginAt,
                expiresAt,
                daysRemaining,
                maxAgeDays: SESSION_MAX_AGE_DAYS
            };
        },

        isSessionExpired() {
            const loginAt = readLoginTimestamp();
            if (!loginAt) return false;
            return Date.now() - loginAt > SESSION_MAX_AGE_MS;
        },

        // ====================================================================
        // AUTH & SELF-REGISTRATION
        // ====================================================================

        async registerAccount({ email, fullName, nickname }) {
            const client = requireClient();
            const cleanedEmail = String(email || '').trim().toLowerCase();
            const cleanedFull = String(fullName || '').trim();
            const cleanedNick = String(nickname || '').trim();

            if (!cleanedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
                throw new Error('Vui lòng nhập địa chỉ Email Google hợp lệ.');
            }
            if (cleanedFull.length < 2) {
                throw new Error('Vui lòng nhập Họ và tên (tối thiểu 2 ký tự).');
            }
            if (cleanedNick.length < 2) {
                throw new Error('Vui lòng nhập Nickname (tối thiểu 2 ký tự).');
            }

            const { data, error } = await client.rpc(RPC.registerAccount, {
                p_email: cleanedEmail,
                p_full_name: cleanedFull,
                p_nickname: cleanedNick
            });

            if (error) {
                throw mapSupabaseError(error, 'Không thể gửi yêu cầu đăng ký. Vui lòng thử lại.');
            }
            return data || { status: 'created', message: 'Đăng ký thành công! Vui lòng chờ Admin hoặc Manager duyệt.' };
        },

        async signInWithGoogle() {
            const client = requireClient();
            clearLoginTimestamp();
            clearForceLogoutAckTs();
            markFreshLoginPending();
            const redirectTo = `${global.location.origin}${global.location.pathname}`;
            const { error } = await client.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo,
                    queryParams: {
                        prompt: 'select_account'
                    }
                }
            });
            if (error) {
                throw new Error(error.message || 'Không thể khởi tạo đăng nhập Google.');
            }
        },

        async signInGuestWithPassword(email, password) {
            const client = requireClient();
            const cleanedEmail = String(email || '').trim().toLowerCase();
            const rawPassword = String(password || '');
            if (cleanedEmail !== GUEST_EMAIL) {
                throw new Error(`Khu vực này chỉ hỗ trợ duy nhất tài khoản ${GUEST_EMAIL}.`);
            }
            if (!rawPassword) {
                throw new Error('Vui lòng nhập mật khẩu.');
            }
            clearLoginTimestamp();
            clearForceLogoutAckTs();
            const { data, error } = await client.auth.signInWithPassword({
                email: cleanedEmail,
                password: rawPassword
            });
            if (error) {
                const msg = String(error.message || '').toLowerCase();
                if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
                    throw new Error('Sai mật khẩu cho tài khoản guest@softwaresupport.net.');
                }
                throw mapSupabaseError(error, 'Không thể đăng nhập bằng mật khẩu.');
            }
            const rules = await this.getForceLogoutRules().catch(() => ({ devices: {}, users: {} }));
            const effectiveTs = getEffectiveForceLogoutTs(rules, cleanedEmail, getOrCreateDeviceId());
            writeForceLogoutAckTs(cleanedEmail, effectiveTs);
            writeLoginTimestamp(Date.now());
            return data;
        },

        async getGuestPassword() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value')
                .eq('key', GUEST_PASSWORD_SETTING_KEY)
                .maybeSingle();

            if (error || !data || data.value == null) return '';
            return String(data.value);
        },

        async updateGuestPassword(newPassword) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể đổi mật khẩu.');
            const client = requireClient();
            const pwd = String(newPassword || '');
            if (pwd.trim().length < 6) {
                throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự.');
            }
            const { data, error } = await client.rpc(RPC.updateGuestPassword, {
                p_new_password: pwd
            });
            if (error) {
                throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền đổi mật khẩu tài khoản Guest.');
            }
            // Persist current guest password in app_settings so Admin/Manager can view it in the user panel
            try {
                const user = currentUserCache;
                await client
                    .from(TABLES.appSettings)
                    .upsert({
                        key: GUEST_PASSWORD_SETTING_KEY,
                        value: pwd,
                        updated_by_email: user ? user.email : null
                    }, { onConflict: 'key' });
            } catch (e) {
                console.warn('Could not persist guest_current_password:', e?.message || e);
            }
            return data || { status: 'ok', password: pwd, message: 'Đã cập nhật mật khẩu cho tài khoản Guest.' };
        },

        async setMemberOnboardStaff(userId, staffId, staffName, workStartCT, workEndCT) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể gán nhân viên.');
            const client = requireClient();
            const cleanUserId = String(userId || '').trim();
            const cleanStaffId = String(staffId || '').trim();
            const cleanStaffName = String(staffName || '').trim();
            if (!cleanUserId) throw new Error('Thiếu ID thành viên cần gán.');

            // Update wt3_users.ui_preferences directly using UUID (avoids RPC uuid/bigint mismatch)
            const { data: existing, error: fetchErr } = await client
                .from(TABLES.users)
                .select('id, ui_preferences')
                .eq('id', cleanUserId)
                .single();

            if (fetchErr || !existing) {
                throw mapSupabaseError(fetchErr, 'Không tìm thấy thông tin thành viên cần gán.');
            }

            let curPrefs = existing.ui_preferences;
            if (typeof curPrefs === 'string') {
                try { curPrefs = JSON.parse(curPrefs); } catch (_) { curPrefs = {}; }
            }
            if (!curPrefs || typeof curPrefs !== 'object') curPrefs = {};

            const patch = {
                onboardStaffId: cleanStaffId,
                onboardStaffName: cleanStaffName
            };
            if (workStartCT !== undefined) patch.workStartCT = String(workStartCT || '').trim();
            if (workEndCT !== undefined) patch.workEndCT = String(workEndCT || '').trim();

            const mergedPrefs = Object.assign({}, curPrefs, patch);

            const { data: updated, error: updateErr } = await client
                .from(TABLES.users)
                .update({ ui_preferences: mergedPrefs })
                .eq('id', cleanUserId)
                .select('id, ui_preferences')
                .single();

            if (updateErr || !updated) {
                throw mapSupabaseError(updateErr, 'Chỉ Admin hoặc Manager mới có quyền gán nhân viên Lịch Onboard.');
            }
            return { status: 'ok', id: updated.id, ui_preferences: updated.ui_preferences };
        },

        async setMemberLichTrucStaff(userId, staffName, staffCode) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể gán nhân viên.');
            const client = requireClient();
            const cleanUserId = String(userId || '').trim();
            const cleanStaffName = String(staffName || '').trim();
            if (!cleanUserId) throw new Error('Thiếu ID thành viên cần gán.');

            const { data: existing, error: fetchErr } = await client
                .from(TABLES.users)
                .select('id, ui_preferences, staff_code')
                .eq('id', cleanUserId)
                .single();

            if (fetchErr || !existing) {
                throw mapSupabaseError(fetchErr, 'Không tìm thấy thông tin thành viên cần gán.');
            }

            let curPrefs = existing.ui_preferences;
            if (typeof curPrefs === 'string') {
                try { curPrefs = JSON.parse(curPrefs); } catch (_) { curPrefs = {}; }
            }
            if (!curPrefs || typeof curPrefs !== 'object') curPrefs = {};

            const mergedPrefs = Object.assign({}, curPrefs, {
                lichTrucStaffName: cleanStaffName
            });

            const updateBody = { ui_preferences: mergedPrefs };
            if (staffCode !== undefined) {
                updateBody.staff_code = String(staffCode || '').trim();
            }

            const { data: updated, error: updateErr } = await client
                .from(TABLES.users)
                .update(updateBody)
                .eq('id', cleanUserId)
                .select('id, ui_preferences, staff_code')
                .single();

            if (updateErr || !updated) {
                throw mapSupabaseError(updateErr, 'Chỉ Admin hoặc Manager mới có quyền gán nhân viên Lịch trực.');
            }
            return { status: 'ok', id: updated.id, ui_preferences: updated.ui_preferences, staff_code: updated.staff_code };
        },

        async signOut() {
            try {
                if (supabaseClient && currentUserCache) {
                    await this.markDeviceOffline();
                }
            } catch (_) {}
            currentUserCache = null;
            clearLoginTimestamp();
            clearForceLogoutAckTs();
            if (!supabaseClient) return;
            const { error } = await supabaseClient.auth.signOut({ scope: 'local' });
            if (error) {
                console.warn('Supabase signOut warning:', error);
            }
        },

        async getSession() {
            if (!this.isConfigured()) {
                return { authenticated: false, authorized: false, configured: false };
            }

            const { data, error } = await supabaseClient.auth.getSession();
            if (error || !data?.session?.user?.email) {
                currentUserCache = null;
                clearLoginTimestamp();
                return { authenticated: false, authorized: false, configured: true };
            }

            const authUser = data.session.user;
            const email = authUser.email.trim().toLowerCase();
            const isFreshLogin = consumeFreshLoginPending();

            let loginAt = readLoginTimestamp();
            const serverSignInMs = authUser.last_sign_in_at ? Date.parse(authUser.last_sign_in_at) : NaN;
            if (!loginAt || isFreshLogin) {
                loginAt = isFreshLogin ? Date.now() : (Number.isFinite(serverSignInMs) ? serverSignInMs : Date.now());
                writeLoginTimestamp(loginAt);
            }

            if (Date.now() - loginAt > SESSION_MAX_AGE_MS) {
                await this.signOut();
                return { authenticated: false, authorized: false, expired: true, configured: true };
            }

            // Remote Force-Logout check (per-device or all-devices)
            try {
                const rules = await this.getForceLogoutRules();
                const effectiveRuleTs = getEffectiveForceLogoutTs(rules, email, getOrCreateDeviceId());
                if (isFreshLogin) {
                    writeForceLogoutAckTs(email, effectiveRuleTs);
                } else {
                    const ackTs = readForceLogoutAckTs(email);
                    const isForced = effectiveRuleTs > 0 && (ackTs !== null ? effectiveRuleTs > ackTs : effectiveRuleTs >= loginAt);
                    if (isForced) {
                        await this.signOut();
                        return { authenticated: false, authorized: false, forceLoggedOut: true, configured: true };
                    }
                    if (ackTs === null) {
                        writeForceLogoutAckTs(email, effectiveRuleTs);
                    }
                }
            } catch (_) { }

            const picture =
                (authUser.user_metadata && (authUser.user_metadata.avatar_url || authUser.user_metadata.picture)) ||
                null;
            const fullName =
                (authUser.user_metadata && (authUser.user_metadata.full_name || authUser.user_metadata.name)) ||
                email;

            const googleProfile = { email, name: fullName, picture };

            const { data: userRow, error: userErr } = await supabaseClient
                .from(TABLES.users)
                .select('*')
                .ilike('email', email)
                .maybeSingle();

            if (userErr) {
                throw mapSupabaseError(userErr, 'Không thể kiểm tra quyền truy cập tài khoản.');
            }

            if (!userRow) {
                currentUserCache = null;
                return {
                    authenticated: true,
                    authorized: false,
                    reason: 'not_found',
                    googleProfile,
                    configured: true
                };
            }

            const user = normalizeUser(userRow);

            if (user.role === 'Pending') {
                currentUserCache = null;
                return {
                    authenticated: true,
                    authorized: false,
                    reason: 'pending',
                    googleProfile,
                    user,
                    configured: true
                };
            }

            if (user.role === 'Inactive') {
                currentUserCache = null;
                return {
                    authenticated: true,
                    authorized: false,
                    reason: 'inactive',
                    googleProfile,
                    user,
                    configured: true
                };
            }

            // IP Whitelist check: ONLY applies to 'User' role; Admin & Manager always bypass
            if (user.role === 'User') {
                const ipCheck = await this.checkUserIpAllowed(true);
                if (!ipCheck.allowed) {
                    currentUserCache = null;
                    return {
                        authenticated: true,
                        authorized: false,
                        reason: 'ip_blocked',
                        currentIp: ipCheck.ip || '',
                        googleProfile,
                        user,
                        configured: true
                    };
                }
            }

            // Sync Google avatar URL silently if changed
            if (picture && user.avatar_url !== picture) {
                supabaseClient
                    .from(TABLES.users)
                    .update({ avatar_url: picture })
                    .eq('id', user.id)
                    .then(() => { });
                user.avatar_url = picture;
            }

            currentUserCache = user;
            return {
                authenticated: true,
                authorized: true,
                googleProfile,
                user,
                daysRemaining: this.getSessionDaysRemaining(),
                configured: true
            };
        },

        onAuthStateChange(callback) {
            if (!supabaseClient) return () => { };
            const { data } = supabaseClient.auth.onAuthStateChange((event, session) => {
                callback(event, session);
            });
            return () => {
                if (data && data.subscription) {
                    data.subscription.unsubscribe();
                }
            };
        },

        // ====================================================================
        // PROFILE, PERSONALIZATION, PERSONAL SMS, FAVORITES, TO-DO
        // ====================================================================

        setPreviewMode(enabled) {
            previewModeActive = Boolean(enabled);
        },

        isPreviewMode() {
            return previewModeActive;
        },

        async updateOwnProfile({ nickname, full_name, staff_code }) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể chỉnh sửa hồ sơ.');
            const client = requireClient();
            const user = currentUserCache;
            if (!user) throw new Error('Bạn chưa đăng nhập.');

            const body = {};
            if (nickname !== undefined) {
                const c = String(nickname).trim();
                if (!c) throw new Error('Nickname không được để trống.');
                body.nickname = c;
            }
            if (full_name !== undefined) {
                const f = String(full_name).trim();
                if (!f) throw new Error('Họ và tên không được để trống.');
                body.full_name = f;
            }
            if (staff_code !== undefined) body.staff_code = String(staff_code).trim();

            const { data, error } = await client
                .from(TABLES.users)
                .update(body)
                .eq('id', user.id)
                .select('*')
                .single();

            if (error || !data) {
                throw mapSupabaseError(error, 'Không thể cập nhật thông tin cá nhân.');
            }
            currentUserCache = normalizeUser(data);
            return currentUserCache;
        },

        async updateUiPreferences(partialPrefs) {
            if (previewModeActive) return {};
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return {};

            const merged = Object.assign({}, user.ui_preferences || {}, partialPrefs || {});
            user.ui_preferences = merged;

            const { error } = await client
                .from(TABLES.users)
                .update({ ui_preferences: merged })
                .eq('id', user.id);

            if (error) {
                // Non-fatal if upgrade_v4.sql wasn't run yet
                console.warn('Could not persist ui_preferences:', error.message);
            }
            return merged;
        },

        async getMyUiPreferences() {
            if (previewModeActive || !supabaseClient || !currentUserCache) return null;
            const { data, error } = await supabaseClient
                .from(TABLES.users)
                .select('ui_preferences')
                .eq('id', currentUserCache.id)
                .maybeSingle();
            if (error || !data) return null;
            let prefs = data.ui_preferences;
            if (typeof prefs === 'string') {
                try { prefs = JSON.parse(prefs); } catch (_) { prefs = null; }
            }
            return prefs && typeof prefs === 'object' ? prefs : null;
        },

        async getPersonalSMS() {
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return '';

            const { data, error } = await client
                .from(TABLES.users)
                .select('personal_sms')
                .eq('id', user.id)
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể tải Personal SMS.');
            const sms = String(data?.personal_sms || '');
            user.personal_sms = sms;
            return sms;
        },

        async savePersonalSMS(personalSMS) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể chỉnh sửa SMS cá nhân.');
            const client = requireClient();
            const user = currentUserCache;
            if (!user) throw new Error('Bạn chưa đăng nhập.');

            const value = String(personalSMS || '');
            const { error } = await client
                .from(TABLES.users)
                .update({ personal_sms: value })
                .eq('id', user.id);

            if (error) throw mapSupabaseError(error, 'Không thể lưu Personal SMS.');
            user.personal_sms = value;
            return 'Đã lưu thành công';
        },

        async saveToDoList(toDoList) {
            if (previewModeActive) return;
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return;

            const value = String(toDoList || '');
            const { error } = await client
                .from(TABLES.users)
                .update({ to_do_list: value })
                .eq('id', user.id);

            if (error) throw mapSupabaseError(error, 'Không thể lưu ghi chú cá nhân.');
            user.to_do_list = value;
        },

        async getFavoriteDocs() {
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return '';

            const { data, error } = await client
                .from(TABLES.users)
                .select('favorite_doc_ids')
                .eq('id', user.id)
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách Favorite.');
            const fav = String(data?.favorite_doc_ids || '');
            user.favorite_doc_ids = fav;
            return fav;
        },

        async saveFavoriteDocs(idListString) {
            if (previewModeActive) return;
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return;

            const value = String(idListString || '').trim();
            const { error } = await client
                .from(TABLES.users)
                .update({ favorite_doc_ids: value })
                .eq('id', user.id);

            if (error) throw mapSupabaseError(error, 'Không thể lưu danh sách Favorite.');
            user.favorite_doc_ids = value;
        },

        // ====================================================================
        // MAIN INTERFACE, TAGS, SHARED SMS
        // ====================================================================

        async initMainInterface() {
            const client = requireClient();
            const [linksRes, miniRes] = await Promise.all([
                client
                    .from(TABLES.mainInterfaceLinks)
                    .select('id, link_type, name, url, description, sort_order, is_active')
                    .order('sort_order', { ascending: true }),
                client
                    .from(TABLES.miniAnnouncements)
                    .select('id, subject, from_day, to_day, content, is_active, sort_order, created_at')
                    .order('sort_order', { ascending: true })
            ]);

            if (linksRes.error) throw mapSupabaseError(linksRes.error, 'Không thể tải liên kết hệ thống.');
            if (miniRes.error) throw mapSupabaseError(miniRes.error, 'Không thể tải thông báo chạy.');

            const links = linksRes.data || [];
            return {
                profile: links.filter((l) => l.link_type === 'profile' && l.is_active !== false),
                server: links.filter((l) => l.link_type === 'server' && l.is_active !== false),
                otherDocuments: links.filter((l) => l.link_type === 'other_doc'),
                miniAnnouncements: miniRes.data || []
            };
        },

        async getDocumentTags() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.documentTags)
                .select('name')
                .order('sort_order', { ascending: true });

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách Tag.');
            return (data || []).map((r) => r.name);
        },

        async getQuickLinks() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.mainInterfaceLinks)
                .select('id, link_type, name, url, description, sort_order, is_active')
                .eq('link_type', 'other_doc')
                .order('sort_order', { ascending: true })
                .order('id', { ascending: true });

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách Liên kết nhanh.');
            return data || [];
        },

        async createQuickLink({ name, url, description, is_active = true }) {
            const client = requireClient();
            const cleanName = String(name || '').trim();
            const cleanUrl = String(url || '').trim();
            if (!cleanName || !cleanUrl) throw new Error('Vui lòng nhập tên và ít nhất 1 URL.');

            const { data: maxRow } = await client
                .from(TABLES.mainInterfaceLinks)
                .select('sort_order')
                .eq('link_type', 'other_doc')
                .order('sort_order', { ascending: false })
                .limit(1)
                .maybeSingle();

            const nextOrder = (maxRow && Number.isFinite(Number(maxRow.sort_order)) ? Number(maxRow.sort_order) : 0) + 1;

            const { data, error } = await client
                .from(TABLES.mainInterfaceLinks)
                .insert({
                    link_type: 'other_doc',
                    name: cleanName,
                    url: cleanUrl,
                    description: String(description || '').trim(),
                    sort_order: nextOrder,
                    is_active: is_active !== false
                })
                .select('id, link_type, name, url, description, sort_order, is_active')
                .single();

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền thêm Liên kết nhanh.');
            return data;
        },

        async updateQuickLink(id, { name, url, description, is_active }) {
            const client = requireClient();
            const patch = {};
            if (name !== undefined) patch.name = String(name).trim();
            if (url !== undefined) patch.url = String(url).trim();
            if (description !== undefined) patch.description = String(description).trim();
            if (is_active !== undefined) patch.is_active = Boolean(is_active);

            const { data, error } = await client
                .from(TABLES.mainInterfaceLinks)
                .update(patch)
                .eq('id', Number(id))
                .eq('link_type', 'other_doc')
                .select('id, link_type, name, url, description, sort_order, is_active')
                .single();

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền sửa Liên kết nhanh.');
            return data;
        },

        async softDeleteQuickLink(id) {
            return this.updateQuickLink(id, { is_active: false });
        },

        async restoreQuickLink(id) {
            return this.updateQuickLink(id, { is_active: true });
        },

        async deleteQuickLink(id) {
            const client = requireClient();
            const { error } = await client
                .from(TABLES.mainInterfaceLinks)
                .delete()
                .eq('id', Number(id))
                .eq('link_type', 'other_doc');

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền xóa vĩnh viễn Liên kết nhanh.');
        },

        async getExtensions() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value')
                .eq('key', 'extensions_list')
                .maybeSingle();

            if (error || !data || !data.value) return null;
            try {
                const parsed = JSON.parse(data.value);
                return Array.isArray(parsed) ? parsed : null;
            } catch (_) {
                return null;
            }
        },

        async saveExtensions(list) {
            const client = requireClient();
            const user = currentUserCache;
            const payload = Array.isArray(list) ? list : [];
            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: 'extensions_list',
                    value: JSON.stringify(payload),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền thêm/sửa Extension.');
            return payload;
        },

        async getPrivateAppConfig() {
            const client = requireClient();
            const keys = [
                'onboard_api_config',
                'onboard_v2_url',
                'onboard_v3_url',
                'lich_truc_api_base',
                'lich_truc_sheet_url',
                'passcode_api_url',
                'new_staff_doc_url'
            ];
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('key, value')
                .in('key', keys);

            if (error) throw mapSupabaseError(error, 'Không thể tải cấu hình liên kết nội bộ.');
            const map = {};
            (data || []).forEach((row) => {
                if (row && row.key) {
                    map[row.key] = String(row.value || '').trim();
                }
            });
            return map;
        },

        // ====================================================================
        // IP WHITELIST & ACTIVE DEVICE / LAST-SEEN TRACKING
        // ====================================================================

        getDeviceId() {
            return getOrCreateDeviceId();
        },

        getDeviceLabel() {
            return detectDeviceLabel();
        },

        async getClientPublicIp(forceRefresh = false) {
            return fetchClientPublicIp(forceRefresh);
        },

        async getIpWhitelistConfig() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value')
                .eq('key', 'ip_whitelist_config')
                .maybeSingle();

            if (error || !data || !data.value) {
                return { enabled: false, ips: [] };
            }
            return normalizeIpWhitelistConfig(data.value);
        },

        async saveIpWhitelistConfig(config) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể chỉnh sửa IP Whitelist.');
            const client = requireClient();
            const user = currentUserCache;
            const normalized = normalizeIpWhitelistConfig(config);
            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: 'ip_whitelist_config',
                    value: JSON.stringify(normalized),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền cập nhật IP Whitelist.');
            return normalized;
        },

        async checkUserIpAllowed(forceRefreshIp = false) {
            const cfg = await this.getIpWhitelistConfig();
            if (!cfg.enabled) {
                return { allowed: true, enabled: false, ip: cachedPublicIp || '' };
            }
            const ip = await fetchClientPublicIp(forceRefreshIp);
            if (!ip) {
                return { allowed: false, enabled: true, ip: '' };
            }
            const matched = cfg.ips.some((entry) => matchIpRule(ip, entry.ip));
            return { allowed: matched, enabled: true, ip };
        },

        async sendHeartbeat() {
            if (previewModeActive || !supabaseClient || !currentUserCache) return;
            const ip = await fetchClientPublicIp(false);
            const { error } = await supabaseClient.rpc(RPC.heartbeat, {
                p_device_id: getOrCreateDeviceId(),
                p_ip: ip || '',
                p_device_label: detectDeviceLabel()
            });
            if (error) {
                // Silently ignore if SQL migration not yet applied
                if (error.code !== 'PGRST202' && error.code !== '42883') {
                    console.warn('Heartbeat warning:', error.message);
                }
            }
            return { ip };
        },

        async markDeviceOffline() {
            if (previewModeActive || !supabaseClient) return;
            try {
                await supabaseClient.rpc(RPC.deviceOffline, {
                    p_device_id: getOrCreateDeviceId()
                });
            } catch (_) {}
        },

        async listUserSessions() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.userSessions)
                .select('user_email, device_id, device_label, ip_address, is_online, last_seen_at, created_at')
                .order('last_seen_at', { ascending: false });

            if (error) {
                // Gracefully return empty if table hasn't been created yet
                if (error.code === '42P01' || error.code === 'PGRST205') return [];
                throw mapSupabaseError(error, 'Không thể tải danh sách thiết bị đang hoạt động.');
            }
            return data || [];
        },

        async getForceLogoutRules() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value')
                .eq('key', FORCE_LOGOUT_RULES_KEY)
                .maybeSingle();

            if (error || !data || !data.value) {
                return { devices: {}, users: {} };
            }
            return normalizeForceLogoutRules(data.value);
        },

        getForceLogoutTsForSession(rules, email, deviceId) {
            return getEffectiveForceLogoutTs(rules, email, deviceId);
        },

        isCurrentDeviceForceLoggedOutSync(rules, emailOverride) {
            const email = String(emailOverride || currentUserCache?.email || '').trim().toLowerCase();
            if (!email || !rules) return { forced: false, ruleTs: 0 };
            const effectiveRuleTs = getEffectiveForceLogoutTs(rules, email, getOrCreateDeviceId());
            if (effectiveRuleTs <= 0) return { forced: false, ruleTs: 0 };
            const ackTs = readForceLogoutAckTs(email);
            const loginAt = readLoginTimestamp();
            const forced = ackTs !== null ? effectiveRuleTs > ackTs : (!loginAt || effectiveRuleTs >= loginAt);
            return { forced, ruleTs: effectiveRuleTs };
        },

        async checkCurrentDeviceForceLoggedOut(preloadedRules = null) {
            if (!currentUserCache?.email) return { forced: false, ruleTs: 0 };
            const rules = preloadedRules || await this.getForceLogoutRules().catch(() => ({ devices: {}, users: {} }));
            return this.isCurrentDeviceForceLoggedOutSync(rules, currentUserCache.email);
        },

        async forceLogoutDevice(email, deviceId) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể đăng xuất thiết bị.');
            const client = requireClient();
            const cleanEmail = String(email || '').trim().toLowerCase();
            const cleanDev = String(deviceId || '').trim();
            if (!cleanEmail || !cleanDev) throw new Error('Thiếu thông tin tài khoản hoặc thiết bị.');

            const current = await this.getForceLogoutRules().catch(() => ({ devices: {}, users: {} }));
            const nextRules = pruneForceLogoutRules(current);
            const key = `${cleanEmail}::${cleanDev.toLowerCase()}`;
            const prev = Number(nextRules.devices[key] || 0);
            nextRules.devices[key] = Math.max(Date.now(), prev + 1);

            const user = currentUserCache;
            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: FORCE_LOGOUT_RULES_KEY,
                    value: JSON.stringify(nextRules),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền đăng xuất thiết bị.');

            // Best-effort mark session offline in user_sessions if RLS permits
            try {
                await client
                    .from(TABLES.userSessions)
                    .update({ is_online: false })
                    .ilike('user_email', cleanEmail)
                    .eq('device_id', cleanDev);
            } catch (_) { }

            return nextRules;
        },

        async forceLogoutAllDevices(email) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể đăng xuất thiết bị.');
            const client = requireClient();
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!cleanEmail) throw new Error('Thiếu email tài khoản.');

            const current = await this.getForceLogoutRules().catch(() => ({ devices: {}, users: {} }));
            const nextRules = pruneForceLogoutRules(current);
            const prev = Number(nextRules.users[cleanEmail] || 0);
            const nextTs = Math.max(Date.now(), prev + 1);
            nextRules.users[cleanEmail] = nextTs;

            // Clean per-device entries for this email that are now superseded by the all-devices rule
            const prefix = `${cleanEmail}::`;
            Object.keys(nextRules.devices).forEach((k) => {
                if (k.startsWith(prefix) && nextRules.devices[k] <= nextTs) {
                    delete nextRules.devices[k];
                }
            });

            const user = currentUserCache;
            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: FORCE_LOGOUT_RULES_KEY,
                    value: JSON.stringify(nextRules),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền đăng xuất tất cả thiết bị.');

            // Best-effort mark all sessions for this user offline in user_sessions if RLS permits
            try {
                await client
                    .from(TABLES.userSessions)
                    .update({ is_online: false })
                    .ilike('user_email', cleanEmail);
            } catch (_) { }

            return nextRules;
        },

        normalizeOnboardFetchConfig(raw) {
            let parsed = raw;
            if (typeof raw === 'string') {
                try { parsed = JSON.parse(raw); } catch (_) { parsed = {}; }
            }
            const rawSec = Number(parsed?.intervalSeconds);
            let intervalSeconds = DEFAULT_ONBOARD_FETCH_INTERVAL_SEC;
            if (Number.isFinite(rawSec)) {
                if (rawSec <= 0) intervalSeconds = 0;
                else intervalSeconds = Math.max(15, Math.min(3600, Math.round(rawSec)));
            }
            return {
                intervalSeconds,
                updatedBy: String(parsed?.updatedBy || '').trim(),
                updatedAt: Number(parsed?.updatedAt || 0) || 0
            };
        },

        async getOnboardFetchConfig() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value, updated_by_email')
                .eq('key', ONBOARD_FETCH_CONFIG_KEY)
                .maybeSingle();

            if (error || !data || !data.value) {
                return { intervalSeconds: DEFAULT_ONBOARD_FETCH_INTERVAL_SEC, updatedBy: '', updatedAt: 0 };
            }
            const norm = this.normalizeOnboardFetchConfig(data.value);
            if (!norm.updatedBy && data.updated_by_email) norm.updatedBy = String(data.updated_by_email);
            return norm;
        },

        async setOnboardFetchConfig(intervalSeconds) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể lưu cấu hình.');
            const client = requireClient();
            const rawNum = Number(intervalSeconds);
            if (!Number.isFinite(rawNum) || rawNum < 0) {
                throw new Error('Khoảng cách fetch không hợp lệ.');
            }
            const cleanSec = rawNum === 0 ? 0 : Math.max(15, Math.min(3600, Math.round(rawNum)));
            const user = currentUserCache;
            const payload = {
                intervalSeconds: cleanSec,
                updatedBy: user ? (user.nickname || user.email || '') : '',
                updatedAt: Date.now()
            };

            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: ONBOARD_FETCH_CONFIG_KEY,
                    value: JSON.stringify(payload),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền chỉnh khoảng cách fetch Onboard.');
            return payload;
        },

        async getReminderGasConfig() {
            const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwwbw4TmBrNSU6IvQI66JXe2w_n1f6JYJim1lDUq2lsaC-CiAD2ZTBAUz_W2r_GJFyPeg/exec';
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value, updated_by_email')
                .eq('key', 'reminder_gas_config')
                .maybeSingle();

            if (error || !data || !data.value) {
                return { gasUrl: DEFAULT_GAS_URL, gasSecret: '', updatedBy: 'Mặc định hệ thống', updatedAt: 0 };
            }
            try {
                const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;
                return {
                    gasUrl: String(parsed?.gasUrl || '').trim() || DEFAULT_GAS_URL,
                    gasSecret: String(parsed?.gasSecret || '').trim(),
                    updatedBy: String(parsed?.updatedBy || data.updated_by_email || '').trim(),
                    updatedAt: Number(parsed?.updatedAt || 0) || 0
                };
            } catch (_) {
                return { gasUrl: DEFAULT_GAS_URL, gasSecret: '', updatedBy: 'Mặc định hệ thống', updatedAt: 0 };
            }
        },

        async setReminderGasConfig({ gasUrl = '', gasSecret = '' } = {}) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể lưu cấu hình.');
            const client = requireClient();
            const cleanUrl = String(gasUrl || '').trim();
            if (cleanUrl && !/^https:\/\/script\.google\.com\/macros\/s\/.+/.test(cleanUrl)) {
                throw new Error('URL Google Apps Script phải bắt đầu bằng https://script.google.com/macros/s/...');
            }
            const user = currentUserCache;
            const payload = {
                gasUrl: cleanUrl,
                gasSecret: String(gasSecret || '').trim(),
                updatedBy: user ? (user.nickname || user.email || '') : '',
                updatedAt: Date.now()
            };
            const { error } = await client
                .from(TABLES.appSettings)
                .upsert({
                    key: 'reminder_gas_config',
                    value: JSON.stringify(payload),
                    updated_by_email: user ? user.email : null
                }, { onConflict: 'key' });
            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền lưu Google Apps Script URL chung.');
            return payload;
        },

        async logOnboardApiFetch({ source = 'manual', endpoint = '', label = '', status = 0, ok = true, durationMs = 0 } = {}) {
            if (previewModeActive) return false;
            try {
                const client = requireClient();
                const user = currentUserCache;
                if (!user || !user.email) return false;
                const displayName = String(user.nickname || user.full_name || user.email || '').trim();
                const { error } = await client
                    .from(TABLES.onboardFetchLogs)
                    .insert({
                        user_email: String(user.email).trim().toLowerCase(),
                        user_name: displayName,
                        source: String(source || 'manual').slice(0, 32),
                        endpoint: String(endpoint || '').slice(0, 240),
                        label: String(label || '').slice(0, 120),
                        status: Number(status) || 0,
                        ok: Boolean(ok),
                        duration_ms: Math.max(0, Math.round(Number(durationMs) || 0))
                    });
                return !error;
            } catch (_) {
                return false;
            }
        },

        async getOnboardFetchLogs(limit = 200, offset = 0, userEmail = '') {
            const client = requireClient();
            const safeLimit = Math.max(1, Math.min(1000, Number(limit) || 200));
            const safeOffset = Math.max(0, Number(offset) || 0);
            let query = client
                .from(TABLES.onboardFetchLogs)
                .select('id, user_email, user_name, source, endpoint, label, status, ok, duration_ms, created_at')
                .order('id', { ascending: false })
                .range(safeOffset, safeOffset + safeLimit - 1);

            const cleanEmail = String(userEmail || '').trim().toLowerCase();
            if (cleanEmail) {
                query = query.eq('user_email', cleanEmail);
            }

            const { data, error } = await query;

            if (error) {
                const code = String(error.code || '');
                const msg = String(error.message || '').toLowerCase();
                if (code === '42P01' || code === 'PGRST205' || msg.includes('does not exist') || msg.includes('could not find the table')) {
                    return { supported: false, missingTable: true, rows: [], hasMore: false };
                }
                throw mapSupabaseError(error, 'Không thể tải lịch sử fetch API Onboard.');
            }
            const rows = data || [];
            return { supported: true, missingTable: false, rows, hasMore: rows.length >= safeLimit };
        },

        async getOnboardFetchSummary(windowSeconds = 60) {
            const client = requireClient();
            const safeWin = Math.max(1, Math.min(86400, Math.round(Number(windowSeconds) || 60)));
            const { data, error } = await client.rpc('wt3_get_onboard_fetch_summary', {
                p_window_seconds: safeWin
            });
            if (error) {
                const code = String(error.code || '');
                const msg = String(error.message || '').toLowerCase();
                if (code === '42883' || code === 'PGRST202' || msg.includes('could not find the function') || msg.includes('does not exist')) {
                    return { supported: false, summary: null };
                }
                throw mapSupabaseError(error, 'Không thể tải thống kê fetch API Onboard.');
            }
            return {
                supported: true,
                summary: {
                    total: Number(data?.total || 0),
                    inWindow: Number(data?.inWindow || 0),
                    windowSeconds: Number(data?.windowSeconds || safeWin),
                    byUser: Array.isArray(data?.byUser) ? data.byUser : []
                }
            };
        },

        async clearOnboardFetchLogs() {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể xóa lịch sử.');
            const client = requireClient();
            const { error } = await client
                .from(TABLES.onboardFetchLogs)
                .delete()
                .gt('id', 0);

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền xóa lịch sử fetch API.');
            return true;
        },

        async getSharedSMS() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.sharedSms)
                .select('id, has_input, group_name, title, content, sort_order')
                .order('sort_order', { ascending: true });

            if (error) throw mapSupabaseError(error, 'Không thể tải SMS chung.');
            return data || [];
        },

        async updateSharedSMS(id, { title, group_name, content, has_input }) {
            const client = requireClient();
            const patch = {};
            if (title !== undefined) patch.title = String(title).trim();
            if (group_name !== undefined) patch.group_name = String(group_name).trim();
            if (content !== undefined) patch.content = String(content);
            if (has_input !== undefined) patch.has_input = Boolean(has_input);

            const { data, error } = await client
                .from(TABLES.sharedSms)
                .update(patch)
                .eq('id', Number(id))
                .select('id, has_input, group_name, title, content, sort_order')
                .single();

            if (error) throw mapSupabaseError(error, 'Chỉ Admin hoặc Manager mới có quyền sửa SMS chung.');
            return data;
        },

        // ====================================================================
        // ANNOUNCEMENTS & MINI ANNOUNCEMENTS (Visible to ALL, CRUD for Manager/Admin)
        // ====================================================================

        async getAnnouncementsDetailed() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.announcements)
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách thông báo.');

            // Sort: Pinned first -> newest created_at / sort_order
            return (data || []).sort((a, b) => {
                const pinDiff = (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0);
                if (pinDiff !== 0) return pinDiff;
                const tA = Date.parse(a.created_at || 0) || 0;
                const tB = Date.parse(b.created_at || 0) || 0;
                if (tB !== tA) return tB - tA;
                return (a.sort_order || 0) - (b.sort_order || 0);
            });
        },

        async createAnnouncement({ title = '', content, priority = 'normal', is_pinned = false }) {
            const client = requireClient();
            const user = currentUserCache;
            if (!user || (user.role !== 'Admin' && user.role !== 'Manager')) {
                throw new Error('Chỉ Manager hoặc Admin mới có quyền tạo thông báo.');
            }
            const cleanedContent = String(content || '').trim();
            if (!cleanedContent) throw new Error('Nội dung thông báo không được để trống.');

            const payload = {
                title: String(title || '').trim(),
                content: cleanedContent,
                priority: ['normal', 'important', 'urgent'].includes(priority) ? priority : 'normal',
                is_pinned: Boolean(is_pinned),
                author_name: user.nickname || user.full_name || user.email,
                author_role: user.role,
                author_email: user.email,
                sort_order: 0
            };

            const { data, error } = await client
                .from(TABLES.announcements)
                .insert(payload)
                .select('*')
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể tạo thông báo mới.');
            return data;
        },

        async updateAnnouncement(id, { title, content, priority, is_pinned }) {
            const client = requireClient();
            const body = {};
            if (title !== undefined) body.title = String(title).trim();
            if (content !== undefined) {
                const c = String(content).trim();
                if (!c) throw new Error('Nội dung thông báo không được để trống.');
                body.content = c;
            }
            if (priority !== undefined) body.priority = priority;
            if (is_pinned !== undefined) body.is_pinned = Boolean(is_pinned);

            const { data, error } = await client
                .from(TABLES.announcements)
                .update(body)
                .eq('id', id)
                .select('*')
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể cập nhật thông báo.');
            return data;
        },

        async deleteAnnouncement(id) {
            const client = requireClient();
            const { error } = await client.from(TABLES.announcements).delete().eq('id', id);
            if (error) throw mapSupabaseError(error, 'Không thể xóa thông báo.');
            return true;
        },

        async getMiniAnnouncements() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.miniAnnouncements)
                .select('*')
                .order('sort_order', { ascending: true });

            if (error) throw mapSupabaseError(error, 'Không thể tải thông báo chạy.');
            return data || [];
        },

        async createMiniAnnouncement({ subject, from_day, to_day, content, is_active = true }) {
            const client = requireClient();
            const subj = String(subject || '').trim();
            const body = String(content || '').trim();
            if (!subj || !body) throw new Error('Vui lòng nhập tiêu đề và nội dung.');

            const { data, error } = await client
                .from(TABLES.miniAnnouncements)
                .insert({
                    subject: subj,
                    from_day: Number(from_day) || 1,
                    to_day: Number(to_day) || 31,
                    content: body,
                    is_active: Boolean(is_active),
                    sort_order: 0
                })
                .select('*')
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể tạo thông báo chạy.');
            return data;
        },

        async updateMiniAnnouncement(id, payload) {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.miniAnnouncements)
                .update(payload)
                .eq('id', id)
                .select('*')
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể cập nhật thông báo chạy.');
            return data;
        },

        async deleteMiniAnnouncement(id) {
            const client = requireClient();
            const { error } = await client.from(TABLES.miniAnnouncements).delete().eq('id', id);
            if (error) throw mapSupabaseError(error, 'Không thể xóa thông báo chạy.');
            return true;
        },

        // ====================================================================
        // MORE DOCUMENTS & REQUEST / APPROVAL WORKFLOW
        // ====================================================================

        async getMoreDocuments() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.moreDocuments)
                .select('id, content, updated_at')
                .order('id', { ascending: true });

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách tài liệu.');
            return data || [];
        },

        async getRequestCount() {
            const client = requireClient();
            const { count, error } = await client
                .from(TABLES.moreDocRequests)
                .select('*', { count: 'exact', head: true });

            if (error) throw mapSupabaseError(error, 'Không thể lấy số lượng yêu cầu duyệt.');
            return { count: count || 0 };
        },

        async requestAddDocument(formattedValue) {
            const client = requireClient();
            const user = currentUserCache;
            const { data, error } = await client
                .from(TABLES.moreDocRequests)
                .insert({
                    doc_id: null,
                    request_type: 'RequestAddNew',
                    content: formattedValue,
                    requested_by_email: user ? user.email : '',
                    requested_by_name: user ? user.nickname : ''
                })
                .select('id')
                .single();

            if (error) throw mapSupabaseError(error, 'Không thể gửi yêu cầu thêm tài liệu.');
            return data;
        },

        async requestEditDocument(docId, newValue) {
            const client = requireClient();
            const user = currentUserCache;
            const parsedId = Number(docId);
            if (!Number.isFinite(parsedId)) throw new Error('ID tài liệu không hợp lệ.');

            const { error } = await client
                .from(TABLES.moreDocRequests)
                .insert({
                    doc_id: parsedId,
                    request_type: 'RequestEdit',
                    content: newValue,
                    requested_by_email: user ? user.email : '',
                    requested_by_name: user ? user.nickname : ''
                });

            if (error) throw mapSupabaseError(error, 'Không thể gửi yêu cầu chỉnh sửa.');
            return true;
        },

        async getAllDocumentRequestsDetailed() {
            const client = requireClient();
            const { data: requests, error: reqErr } = await client
                .from(TABLES.moreDocRequests)
                .select('*')
                .order('created_at', { ascending: false });

            if (reqErr) throw mapSupabaseError(reqErr, 'Không thể tải danh sách yêu cầu duyệt.');
            if (!requests || requests.length === 0) return [];

            const editDocIds = Array.from(
                new Set(requests.filter((r) => r.doc_id != null).map((r) => r.doc_id))
            );

            const originMap = new Map();
            if (editDocIds.length > 0) {
                const { data: docs } = await client
                    .from(TABLES.moreDocuments)
                    .select('id, content')
                    .in('id', editDocIds);
                (docs || []).forEach((d) => originMap.set(Number(d.id), d.content));
            }

            return requests.map((r) => ({
                ...r,
                origin_content: r.doc_id != null ? originMap.get(Number(r.doc_id)) || '' : ''
            }));
        },

        async denyDocumentRequest(requestId) {
            const client = requireClient();
            const { error } = await client
                .from(TABLES.moreDocRequests)
                .delete()
                .eq('id', requestId);

            if (error) throw mapSupabaseError(error, 'Không thể từ chối yêu cầu.');
            return true;
        },

        async approveDocumentRequest(requestId, contentToSend) {
            const client = requireClient();
            const { data, error } = await client.rpc(RPC.approveMoreDocRequest, {
                p_request_id: requestId,
                p_cleaned_content: contentToSend
            });

            if (error) throw mapSupabaseError(error, 'Không thể phê duyệt yêu cầu.');
            return data;
        },

        // ====================================================================
        // REFRESH ALL TRIGGER
        // ====================================================================

        async getRefreshTimestamp() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.appSettings)
                .select('value')
                .eq('key', 'refresh_all_timestamp')
                .maybeSingle();

            if (error) throw mapSupabaseError(error, 'Không thể kiểm tra Refresh Flag.');
            return { refresh: data ? String(data.value || '').trim() : '' };
        },

        async pushRefreshAll() {
            const client = requireClient();
            const user = currentUserCache;
            const ts = String(Date.now());

            const { error } = await client
                .from(TABLES.appSettings)
                .upsert(
                    {
                        key: 'refresh_all_timestamp',
                        value: ts,
                        updated_by_email: user ? user.email : null
                    },
                    { onConflict: 'key' }
                );

            if (error) throw mapSupabaseError(error, 'Không thể gửi tín hiệu Push Refresh.');
            return ts;
        },

        // ====================================================================
        // USER MANAGEMENT (Strict Admin > Manager > User)
        // ====================================================================

        async listUsers() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.users)
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw mapSupabaseError(error, 'Không thể tải danh sách thành viên.');

            const roleRank = { Pending: 0, Admin: 1, Manager: 2, User: 3, Inactive: 4 };
            const myEmail = String(currentUserCache?.email || '').trim().toLowerCase();
            return (data || [])
                .map(normalizeUser)
                .sort((a, b) => {
                    if (myEmail) {
                        const aSelf = a.email === myEmail;
                        const bSelf = b.email === myEmail;
                        if (aSelf && !bSelf) return -1;
                        if (!aSelf && bSelf) return 1;
                    }
                    const ra = roleRank[a.role] ?? 9;
                    const rb = roleRank[b.role] ?? 9;
                    if (ra !== rb) return ra - rb;
                    return a.nickname.localeCompare(b.nickname, 'vi');
                });
        },

        async getGameLeaderboard(gameKey) {
            const client = requireClient();
            const key = String(gameKey || '').trim();
            if (!key) return [];
            const { data, error } = await client
                .from(TABLES.users)
                .select('email, nickname, full_name, ui_preferences');
            if (error) {
                console.warn('Could not load game leaderboard:', error);
                return [];
            }
            const rows = [];
            (data || []).forEach((u) => {
                const gs = u?.ui_preferences?.gameScores?.[key];
                const best = Number(gs?.best || 0);
                if (!Number.isFinite(best) || best <= 0) return;
                rows.push({
                    email: String(u.email || '').trim().toLowerCase(),
                    name: String(u.nickname || u.full_name || u.email || 'Thành viên').trim(),
                    best: Math.round(best),
                    updatedAt: Number(gs?.updatedAt || 0) || 0
                });
            });
            rows.sort((a, b) => (b.best - a.best) || (a.updatedAt - b.updatedAt));
            return rows.slice(0, 20);
        },

        async resetGameLeaderboard(gameKey) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể reset bảng xếp hạng.');
            const client = requireClient();
            const key = String(gameKey || '').trim();
            if (!key) throw new Error('Thiếu mã trò chơi.');

            const { data: users, error } = await client
                .from(TABLES.users)
                .select('id, ui_preferences');
            if (error) throw mapSupabaseError(error, 'Không thể đọc danh sách thành viên để reset điểm.');

            const toUpdate = (users || []).filter((u) => {
                const gs = u?.ui_preferences?.gameScores;
                return gs && typeof gs === 'object' && Object.prototype.hasOwnProperty.call(gs, key);
            });

            for (const u of toUpdate) {
                const nextPrefs = { ...(u.ui_preferences || {}) };
                const nextGs = { ...(nextPrefs.gameScores || {}) };
                delete nextGs[key];
                nextPrefs.gameScores = nextGs;
                const { error: upErr } = await client
                    .from(TABLES.users)
                    .update({ ui_preferences: nextPrefs })
                    .eq('id', u.id);
                if (upErr) throw mapSupabaseError(upErr, 'Chỉ Admin hoặc Manager mới có quyền reset bảng xếp hạng.');
            }
            return { ok: true, clearedCount: toUpdate.length };
        },

        // ====================================================================
        // WEBSITE FEEDBACKS (wt3_feedbacks — Base64 images)
        // ====================================================================

        async listFeedbacks() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.feedbacks)
                .select('*')
                .order('created_at', { ascending: false })
                .limit(200);
            if (error) {
                const msg = String(error.message || '').toLowerCase();
                if (error.code === '42P01' || msg.includes('does not exist') || msg.includes('schema cache')) {
                    return { missingTable: true, items: [] };
                }
                throw mapSupabaseError(error, 'Không thể tải danh sách góp ý.');
            }
            const items = (data || []).map((r) => ({
                id: r.id,
                user_email: String(r.user_email || '').trim().toLowerCase(),
                user_name: String(r.user_name || r.user_email || 'Thành viên').trim(),
                user_role: String(r.user_role || 'User').trim(),
                category: String(r.category || 'feature').trim(),
                title: String(r.title || '').trim(),
                content: String(r.content || '').trim(),
                images: Array.isArray(r.images) ? r.images.filter((x) => typeof x === 'string' && x.startsWith('data:image/')) : [],
                status: String(r.status || 'new').trim(),
                admin_reply: String(r.admin_reply || '').trim(),
                replied_by: String(r.replied_by || '').trim(),
                created_at: r.created_at,
                updated_at: r.updated_at
            }));
            return { missingTable: false, items };
        },

        async createFeedback({ category = 'feature', title = '', content = '', images = [] } = {}) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể gửi góp ý.');
            const client = requireClient();
            const user = currentUserCache;
            if (!user || !user.email) throw new Error('Phiên đăng nhập không hợp lệ.');
            const cleanTitle = String(title || '').trim();
            const cleanContent = String(content || '').trim();
            if (!cleanTitle) throw new Error('Vui lòng nhập tiêu đề góp ý.');
            if (!cleanContent) throw new Error('Vui lòng nhập nội dung góp ý.');

            const cleanImages = (Array.isArray(images) ? images : [])
                .filter((x) => typeof x === 'string' && x.startsWith('data:image/'))
                .slice(0, 4);

            const { data, error } = await client
                .from(TABLES.feedbacks)
                .insert({
                    user_email: String(user.email).trim().toLowerCase(),
                    user_name: String(user.nickname || user.full_name || user.email).trim(),
                    user_role: String(user.role || 'User').trim(),
                    category: ['feature', 'bug', 'ui', 'other'].includes(category) ? category : 'feature',
                    title: cleanTitle.slice(0, 140),
                    content: cleanContent.slice(0, 2000),
                    images: cleanImages,
                    status: 'new'
                })
                .select('*')
                .single();

            if (error) {
                const msg = String(error.message || '').toLowerCase();
                if (error.code === '42P01' || msg.includes('does not exist') || msg.includes('schema cache')) {
                    throw new Error('Bảng wt3_feedbacks chưa được tạo trên Supabase (Admin cần chạy file supabase-setup-feedbacks.sql).');
                }
                throw mapSupabaseError(error, 'Không thể gửi góp ý.');
            }
            return data;
        },

        async updateFeedback(id, { status, admin_reply } = {}) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể cập nhật.');
            const client = requireClient();
            const user = currentUserCache;
            const patch = { updated_at: new Date().toISOString() };
            if (status && ['new', 'reviewing', 'planned', 'done', 'declined'].includes(status)) {
                patch.status = status;
            }
            if (admin_reply !== undefined) {
                patch.admin_reply = String(admin_reply || '').trim().slice(0, 1500);
                patch.replied_by = user ? String(user.nickname || user.email || 'Admin').trim() : 'Admin';
            }
            const { data, error } = await client
                .from(TABLES.feedbacks)
                .update(patch)
                .eq('id', id)
                .select('*')
                .single();
            if (error) throw mapSupabaseError(error, 'Chỉ Admin mới có quyền cập nhật trạng thái / phản hồi góp ý.');
            return data;
        },

        async deleteFeedback(id) {
            if (previewModeActive) throw new Error('Đang ở chế độ xem tài khoản khác — không thể xóa.');
            const client = requireClient();
            const { error } = await client
                .from(TABLES.feedbacks)
                .delete()
                .eq('id', id);
            if (error) throw mapSupabaseError(error, 'Không thể xóa góp ý này.');
            return true;
        },

        async addUser({ email, nickname, full_name = '', staff_code = '', role = 'User' }) {
            const client = requireClient();
            const cleanedEmail = String(email || '').trim().toLowerCase();
            const cleanedNick = String(nickname || '').trim();
            if (!cleanedEmail || !cleanedEmail.includes('@')) {
                throw new Error('Vui lòng nhập email hợp lệ.');
            }
            if (!cleanedNick) throw new Error('Vui lòng nhập Nickname.');

            const { data, error } = await client
                .from(TABLES.users)
                .insert({
                    email: cleanedEmail,
                    nickname: cleanedNick,
                    full_name: String(full_name || '').trim(),
                    staff_code: String(staff_code || '').trim(),
                    role
                })
                .select('*')
                .single();

            if (error || !data) throw mapSupabaseError(error, 'Không thể thêm thành viên.');
            return normalizeUser(data);
        },

        async updateUser(userId, payload) {
            const client = requireClient();
            if (payload.role !== undefined && payload.role !== 'User') {
                const { data: targetRow } = await client
                    .from(TABLES.users)
                    .select('email')
                    .eq('id', userId)
                    .maybeSingle();
                if (targetRow && String(targetRow.email || '').trim().toLowerCase() === GUEST_EMAIL) {
                    throw new Error('Tài khoản Guest luôn cố định vai trò User và không thể thay đổi.');
                }
            }
            const body = {};
            if (payload.nickname !== undefined) body.nickname = String(payload.nickname).trim();
            if (payload.full_name !== undefined) body.full_name = String(payload.full_name).trim();
            if (payload.staff_code !== undefined) body.staff_code = String(payload.staff_code).trim();
            if (payload.role !== undefined) body.role = payload.role;
            if (payload.ui_preferences && typeof payload.ui_preferences === 'object') {
                const { data: existingRow } = await client
                    .from(TABLES.users)
                    .select('ui_preferences')
                    .eq('id', userId)
                    .maybeSingle();
                let curPrefs = existingRow?.ui_preferences;
                if (typeof curPrefs === 'string') {
                    try { curPrefs = JSON.parse(curPrefs); } catch (_) { curPrefs = {}; }
                }
                if (!curPrefs || typeof curPrefs !== 'object') curPrefs = {};
                body.ui_preferences = Object.assign({}, curPrefs, payload.ui_preferences);
            }

            const { data, error } = await client
                .from(TABLES.users)
                .update(body)
                .eq('id', userId)
                .select('*')
                .single();

            if (error || !data) throw mapSupabaseError(error, 'Không thể cập nhật thành viên.');
            return normalizeUser(data);
        },

        async updateUserRole(userId, newRole) {
            return this.updateUser(userId, { role: newRole });
        },

        async deleteUser(userId) {
            const client = requireClient();
            const { data: targetRow } = await client
                .from(TABLES.users)
                .select('email')
                .eq('id', userId)
                .maybeSingle();
            if (targetRow && String(targetRow.email || '').trim().toLowerCase() === GUEST_EMAIL) {
                throw new Error('Không thể xóa tài khoản Guest mặc định của hệ thống.');
            }
            const { error } = await client.from(TABLES.users).delete().eq('id', userId);
            if (error) throw mapSupabaseError(error, 'Không thể xóa thành viên.');
            return true;
        },

        // ====================================================================
        // REALTIME SUBSCRIPTIONS
        // ====================================================================

        subscribeRealtime({
            onRefreshTimestamp,
            onForceLogoutRules,
            onOnboardFetchConfig,
            onOnboardFetchLogInserted,
            onRequestsChanged,
            onDocumentsChanged,
            onAnnouncementsChanged,
            onUsersChanged,
            onMyUserRowChanged
        } = {}) {
            if (!supabaseClient) return () => { };
            const channelName = `webtool4-realtime-${++realtimeSeq}`;
            let channel = supabaseClient.channel(channelName);

            if (onRefreshTimestamp) {
                channel = channel.on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: TABLES.appSettings,
                        filter: 'key=eq.refresh_all_timestamp'
                    },
                    (payload) => {
                        const val = payload?.new?.value;
                        if (val != null) onRefreshTimestamp(String(val));
                    }
                );
            }

            if (onForceLogoutRules) {
                channel = channel.on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: TABLES.appSettings,
                        filter: `key=eq.${FORCE_LOGOUT_RULES_KEY}`
                    },
                    (payload) => {
                        const val = payload?.new?.value;
                        onForceLogoutRules(normalizeForceLogoutRules(val));
                    }
                );
            }

            if (onOnboardFetchConfig) {
                channel = channel.on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: TABLES.appSettings,
                        filter: `key=eq.${ONBOARD_FETCH_CONFIG_KEY}`
                    },
                    (payload) => {
                        const val = payload?.new?.value;
                        onOnboardFetchConfig(WebToolAPI.normalizeOnboardFetchConfig(val));
                    }
                );
            }

            if (onOnboardFetchLogInserted) {
                channel = channel.on(
                    'postgres_changes',
                    {
                        event: 'INSERT',
                        schema: 'public',
                        table: TABLES.onboardFetchLogs
                    },
                    (payload) => {
                        if (payload?.new) onOnboardFetchLogInserted(payload.new);
                    }
                );
            }

            if (onRequestsChanged) {
                channel = channel.on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: TABLES.moreDocRequests },
                    () => onRequestsChanged()
                );
            }

            if (onDocumentsChanged) {
                channel = channel.on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: TABLES.moreDocuments },
                    () => onDocumentsChanged()
                );
            }

            if (onAnnouncementsChanged) {
                channel = channel
                    .on(
                        'postgres_changes',
                        { event: '*', schema: 'public', table: TABLES.announcements },
                        () => onAnnouncementsChanged()
                    )
                    .on(
                        'postgres_changes',
                        { event: '*', schema: 'public', table: TABLES.miniAnnouncements },
                        () => onAnnouncementsChanged()
                    );
            }

            if (onUsersChanged) {
                channel = channel.on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: TABLES.users },
                    () => onUsersChanged()
                );
            }

            if (onMyUserRowChanged && currentUserCache && !previewModeActive) {
                channel = channel.on(
                    'postgres_changes',
                    {
                        event: 'UPDATE',
                        schema: 'public',
                        table: TABLES.users,
                        filter: `id=eq.${currentUserCache.id}`
                    },
                    (payload) => {
                        if (!payload || !payload.new) return;
                        try {
                            onMyUserRowChanged(normalizeUser(payload.new));
                        } catch (err) {
                            console.warn('onMyUserRowChanged error:', err);
                        }
                    }
                );
            }

            channel.subscribe();

            return () => {
                try {
                    supabaseClient.removeChannel(channel);
                } catch (_) { }
            };
        }
    };

    global.WebToolAPI = WebToolAPI;
})(window);
