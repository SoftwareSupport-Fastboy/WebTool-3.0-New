/**
 * Web-Tools 3.0 — Supabase Client & Backend API Layer
 * Uses `wt3_*` tables & functions so it can safely share a Supabase project
 * with Team-SS02-Portal (`doc_clip_ss`, `feedbacks`, `users`) without conflicts.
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
        appSettings: 'wt3_app_settings'
    };

    const RPC = {
        approveMoreDocRequest: 'wt3_approve_more_document_request'
    };

    const cfg = global.WEBTOOL_SUPABASE_CONFIG || {};
    const rawUrl = String(cfg.url || '').trim();
    const rawKey = String(cfg.anonKey || '').trim();

    const isPlaceholder = (v) => !v || v.startsWith('__') || v.includes('YOUR_SUPABASE');
    const SUPABASE_URL = isPlaceholder(rawUrl) ? '' : rawUrl;
    const SUPABASE_ANON_KEY = isPlaceholder(rawKey) ? '' : rawKey;
    const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

    const AUTH_STORAGE_KEY = 'webtool3-supabase-auth';
    const LOGIN_TIMESTAMP_KEY = 'webtool3_auth_login_at';
    const SESSION_MAX_AGE_DAYS = 30;
    const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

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
        } catch (_) {}
    }

    function clearLoginTimestamp() {
        try {
            global.localStorage.removeItem(LOGIN_TIMESTAMP_KEY);
        } catch (_) {}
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

    function requireClient() {
        if (!supabaseClient || !isSupabaseConfigured) {
            throw new Error(
                'Chưa cấu hình Supabase (SUPABASE_URL & SUPABASE_ANON_KEY). Vui lòng điền vào file supabase-config.js hoặc GitHub Variables.'
            );
        }
        return supabaseClient;
    }

    function normalizeUser(row) {
        if (!row) return null;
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
            created_at: row.created_at || '',
            updated_at: row.updated_at || ''
        };
    }

    function mapSupabaseError(err, fallback) {
        if (!err) return new Error(fallback);
        if (err.code === '23505') {
            return new Error('Email này đã tồn tại trong danh sách Whitelist.');
        }
        if (err.code === '42501') {
            return new Error('Bạn không có quyền thực hiện thao tác này.');
        }
        return new Error(err.message || fallback);
    }

    const WebToolAPI = {
        supabase: supabaseClient,
        TABLES,

        isConfigured() {
            return isSupabaseConfigured && Boolean(supabaseClient);
        },

        getCurrentUser() {
            return currentUserCache;
        },

        clearCurrentUser() {
            currentUserCache = null;
        },

        // ====================================================================
        // AUTH (Google OAuth + wt3_users Whitelist + 30-Day Hard Expiry)
        // ====================================================================

        isSessionExpired() {
            const loginAt = readLoginTimestamp();
            if (!loginAt) return false;
            return Date.now() - loginAt > SESSION_MAX_AGE_MS;
        },

        async signInWithGoogle() {
            const client = requireClient();
            clearLoginTimestamp();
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

        async signOut() {
            currentUserCache = null;
            clearLoginTimestamp();
            if (!supabaseClient) return;
            // scope: 'local' để đăng xuất độc lập trên WebTool-3.0, không làm đăng xuất Team-SS02-Portal
            const { error } = await supabaseClient.auth.signOut({ scope: 'local' });
            if (error) {
                console.warn('Supabase signOut warning:', error);
            }
        },

        async getSession() {
            if (!this.isConfigured()) {
                return {
                    authenticated: false,
                    authorized: false,
                    configured: false
                };
            }

            const { data, error } = await supabaseClient.auth.getSession();
            if (error || !data?.session?.user?.email) {
                currentUserCache = null;
                clearLoginTimestamp();
                return {
                    authenticated: false,
                    authorized: false,
                    configured: true
                };
            }

            const authUser = data.session.user;

            // Kiểm tra giới hạn phiên tối đa 30 ngày kể từ lần xác thực Google gần nhất
            let loginAt = readLoginTimestamp();
            const serverSignInMs = authUser.last_sign_in_at ? Date.parse(authUser.last_sign_in_at) : NaN;
            if (!loginAt) {
                loginAt = Number.isFinite(serverSignInMs) ? serverSignInMs : Date.now();
                writeLoginTimestamp(loginAt);
            } else if (Number.isFinite(serverSignInMs) && serverSignInMs > loginAt) {
                // Cập nhật mốc mới nếu người dùng vừa đăng nhập Google lại
                loginAt = serverSignInMs;
                writeLoginTimestamp(loginAt);
            }

            if (Date.now() - loginAt > SESSION_MAX_AGE_MS) {
                await this.signOut();
                return {
                    authenticated: false,
                    authorized: false,
                    expired: true,
                    configured: true
                };
            }

            const email = authUser.email.trim().toLowerCase();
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

            // Silently sync Google avatar URL if changed
            if (picture && user.avatar_url !== picture) {
                supabaseClient
                    .from(TABLES.users)
                    .update({ avatar_url: picture })
                    .eq('id', user.id)
                    .then(() => {});
                user.avatar_url = picture;
            }

            currentUserCache = user;
            return {
                authenticated: true,
                authorized: true,
                googleProfile,
                user,
                configured: true
            };
        },

        onAuthStateChange(callback) {
            if (!supabaseClient) return () => {};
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
        // PROFILE & PERSONAL DATA (Nickname, Personal SMS, Favorites)
        // ====================================================================

        async updateOwnNickname(newNickname) {
            const client = requireClient();
            const user = currentUserCache;
            if (!user) throw new Error('Bạn chưa đăng nhập.');

            const cleaned = String(newNickname || '').trim();
            if (!cleaned) throw new Error('Nickname không được để trống.');

            const { data, error } = await client
                .from(TABLES.users)
                .update({ nickname: cleaned })
                .eq('id', user.id)
                .select('*')
                .single();

            if (error || !data) {
                throw mapSupabaseError(error, 'Không thể cập nhật Nickname.');
            }
            currentUserCache = normalizeUser(data);
            return currentUserCache;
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

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải Personal SMS.');
            }
            const sms = String(data?.personal_sms || '');
            user.personal_sms = sms;
            return sms;
        },

        async savePersonalSMS(personalSMS) {
            const client = requireClient();
            const user = currentUserCache;
            if (!user) throw new Error('Bạn chưa đăng nhập.');

            const value = String(personalSMS || '');
            const { error } = await client
                .from(TABLES.users)
                .update({ personal_sms: value })
                .eq('id', user.id);

            if (error) {
                throw mapSupabaseError(error, 'Không thể lưu Personal SMS.');
            }
            user.personal_sms = value;
            return 'Đã lưu thành công';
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

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải danh sách Favorite.');
            }
            const fav = String(data?.favorite_doc_ids || '');
            user.favorite_doc_ids = fav;
            return fav;
        },

        async saveFavoriteDocs(idListString) {
            const client = requireClient();
            const user = currentUserCache;
            if (!user) return;

            const value = String(idListString || '').trim();
            const { error } = await client
                .from(TABLES.users)
                .update({ favorite_doc_ids: value })
                .eq('id', user.id);

            if (error) {
                throw mapSupabaseError(error, 'Không thể lưu danh sách Favorite.');
            }
            user.favorite_doc_ids = value;
            return 'Personal Favorite Row updated successfully.';
        },

        // ====================================================================
        // MAIN INTERFACE, TAGS, ANNOUNCEMENTS, SHARED SMS
        // ====================================================================

        async initMainInterface() {
            const client = requireClient();
            const [linksRes, miniRes] = await Promise.all([
                client
                    .from(TABLES.mainInterfaceLinks)
                    .select('link_type, name, url, description, sort_order')
                    .eq('is_active', true)
                    .order('sort_order', { ascending: true }),
                client
                    .from(TABLES.miniAnnouncements)
                    .select('subject, from_day, to_day, content, sort_order')
                    .eq('is_active', true)
                    .order('sort_order', { ascending: true })
            ]);

            if (linksRes.error) {
                throw mapSupabaseError(linksRes.error, 'Không thể tải Main Interface links.');
            }
            if (miniRes.error) {
                throw mapSupabaseError(miniRes.error, 'Không thể tải Mini Announcements.');
            }

            const links = linksRes.data || [];
            const profile = links
                .filter((l) => l.link_type === 'profile')
                .map((l) => [l.name, l.url, l.description || '']);
            const server = links
                .filter((l) => l.link_type === 'server')
                .map((l) => [l.name, l.url, l.description || '']);
            const otherDocuments = links
                .filter((l) => l.link_type === 'other_doc')
                .map((l) => [l.name, l.url]);

            const miniAnnouncement = (miniRes.data || []).map((m) => [
                m.subject,
                m.from_day,
                m.to_day,
                m.content
            ]);

            return {
                profile,
                server,
                otherDocuments,
                miniAnnouncement
            };
        },

        async getDocumentTags() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.documentTags)
                .select('name')
                .order('sort_order', { ascending: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải danh sách Tag.');
            }
            return (data || []).map((row) => row.name);
        },

        async getAnnouncements() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.announcements)
                .select('content')
                .order('sort_order', { ascending: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải Announcements.');
            }
            return (data || []).map((row) => [row.content]);
        },

        async getSharedSMS() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.sharedSms)
                .select('has_input, group_name, title, content')
                .order('sort_order', { ascending: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải SMS chung.');
            }
            return (data || []).map((row) => [
                row.has_input ? 'Có' : 'Không',
                row.group_name,
                row.title,
                row.content
            ]);
        },

        // ====================================================================
        // MORE DOCUMENTS & REQUEST / APPROVAL WORKFLOW
        // ====================================================================

        async getMoreDocuments() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.moreDocuments)
                .select('id, content')
                .order('id', { ascending: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải More Documents.');
            }
            return (data || []).map((row) => [row.id, row.content]);
        },

        async getRequestCount() {
            const client = requireClient();
            const { count, error } = await client
                .from(TABLES.moreDocRequests)
                .select('*', { count: 'exact', head: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể lấy số lượng request.');
            }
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

            if (error) {
                throw mapSupabaseError(error, 'Không thể gửi yêu cầu thêm dòng mới.');
            }
            return `New row request added (${data.id})`;
        },

        async requestEditDocument(docId, newValue) {
            const client = requireClient();
            const user = currentUserCache;
            const parsedId = Number(docId);
            if (!Number.isFinite(parsedId)) {
                throw new Error('ID dòng không hợp lệ.');
            }

            const { error } = await client
                .from(TABLES.moreDocRequests)
                .insert({
                    doc_id: parsedId,
                    request_type: 'RequestEdit',
                    content: newValue,
                    requested_by_email: user ? user.email : '',
                    requested_by_name: user ? user.nickname : ''
                });

            if (error) {
                throw mapSupabaseError(error, 'Không thể gửi yêu cầu chỉnh sửa.');
            }
            return 'Row updated successfully!';
        },

        async getAllDocumentRequests() {
            const client = requireClient();
            const { data: requests, error: reqErr } = await client
                .from(TABLES.moreDocRequests)
                .select('id, doc_id, request_type, content, created_at')
                .order('created_at', { ascending: true });

            if (reqErr) {
                throw mapSupabaseError(reqErr, 'Không thể tải danh sách request.');
            }
            if (!requests || requests.length === 0) return [];

            const editDocIds = Array.from(
                new Set(
                    requests
                        .filter((r) => r.request_type === 'RequestEdit' && r.doc_id != null)
                        .map((r) => r.doc_id)
                )
            );

            const originMap = new Map();
            if (editDocIds.length > 0) {
                const { data: docs, error: docErr } = await client
                    .from(TABLES.moreDocuments)
                    .select('id, content')
                    .in('id', editDocIds);

                if (docErr) {
                    throw mapSupabaseError(docErr, 'Không thể tải nội dung gốc của tài liệu.');
                }
                (docs || []).forEach((d) => {
                    originMap.set(String(d.id), d.content);
                });
            }

            const results = [];
            const addedOriginFor = new Set();

            requests.forEach((req, idx) => {
                if (req.request_type === 'RequestAddNew' || req.doc_id == null) {
                    const groupId = `NEW-${idx + 1}`;
                    results.push({
                        id: groupId,
                        status: 'RequestAddNew',
                        content: req.content,
                        cell: req.id
                    });
                } else {
                    const docIdStr = String(req.doc_id);
                    if (!addedOriginFor.has(docIdStr)) {
                        addedOriginFor.add(docIdStr);
                        results.push({
                            id: req.doc_id,
                            status: 'ORIGIN (GỐC)',
                            content: originMap.get(docIdStr) || '',
                            cell: `ORIGIN-${docIdStr}`
                        });
                    }
                    results.push({
                        id: req.doc_id,
                        status: 'RequestEdit',
                        content: req.content,
                        cell: req.id
                    });
                }
            });

            return results;
        },

        async denyDocumentRequest(requestId) {
            const client = requireClient();
            const { error } = await client
                .from(TABLES.moreDocRequests)
                .delete()
                .eq('id', requestId);

            if (error) {
                throw mapSupabaseError(error, 'Không thể xóa request.');
            }
            return `Success: Erased request ${requestId}`;
        },

        async approveDocumentRequest(requestId, contentToSend) {
            const client = requireClient();
            const { data, error } = await client.rpc(RPC.approveMoreDocRequest, {
                p_request_id: requestId,
                p_cleaned_content: contentToSend
            });

            if (error) {
                throw mapSupabaseError(error, 'Không thể duyệt request.');
            }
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

            if (error) {
                throw mapSupabaseError(error, 'Không thể kiểm tra Refresh Flag.');
            }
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

            if (error) {
                throw mapSupabaseError(error, 'Không thể gửi tín hiệu Push Refresh.');
            }
            return ts;
        },

        // ====================================================================
        // USER MANAGEMENT (Admin & Manager Whitelist — wt3_users)
        // ====================================================================

        async listUsers() {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.users)
                .select('*')
                .order('nickname', { ascending: true });

            if (error) {
                throw mapSupabaseError(error, 'Không thể tải danh sách người dùng.');
            }

            const roleRank = { Admin: 0, Manager: 1, User: 2, Inactive: 3 };
            return (data || [])
                .map(normalizeUser)
                .sort((a, b) => {
                    const ra = roleRank[a.role] ?? 9;
                    const rb = roleRank[b.role] ?? 9;
                    if (ra !== rb) return ra - rb;
                    return a.nickname.localeCompare(b.nickname, 'vi');
                });
        },

        async addUser({ email, nickname, full_name = '', staff_code = '', role = 'User' }) {
            const client = requireClient();
            const cleanedEmail = String(email || '').trim().toLowerCase();
            const cleanedNick = String(nickname || '').trim();
            if (!cleanedEmail || !cleanedEmail.includes('@')) {
                throw new Error('Vui lòng nhập email hợp lệ.');
            }
            if (!cleanedNick) {
                throw new Error('Vui lòng nhập Nickname.');
            }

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

            if (error || !data) {
                throw mapSupabaseError(error, 'Không thể thêm nhân viên vào Whitelist.');
            }
            return normalizeUser(data);
        },

        async updateUserRole(userId, newRole) {
            const client = requireClient();
            const { data, error } = await client
                .from(TABLES.users)
                .update({ role: newRole })
                .eq('id', userId)
                .select('*')
                .single();

            if (error || !data) {
                throw mapSupabaseError(error, 'Không thể cập nhật quyền người dùng.');
            }
            return normalizeUser(data);
        },

        async deleteUser(userId) {
            const client = requireClient();
            const { error } = await client.from(TABLES.users).delete().eq('id', userId);
            if (error) {
                throw mapSupabaseError(error, 'Không thể xóa người dùng.');
            }
            return true;
        },

        // ====================================================================
        // REALTIME SUBSCRIPTIONS (wt3_* tables only)
        // ====================================================================

        subscribeRealtime({
            onRefreshTimestamp,
            onRequestsChanged,
            onDocumentsChanged,
            onUsersChanged
        } = {}) {
            if (!supabaseClient) return () => {};
            const channelName = `webtool3-realtime-${++realtimeSeq}`;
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

            if (onUsersChanged) {
                channel = channel.on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: TABLES.users },
                    () => onUsersChanged()
                );
            }

            channel.subscribe();

            return () => {
                try {
                    supabaseClient.removeChannel(channel);
                } catch (_) {}
            };
        }
    };

    global.WebToolAPI = WebToolAPI;
})(window);
