/**
 * Web-Tools 4.0 — Modern Personalized Post-Login Workspace
 * Dynamically mounted into #app-mount ONLY after Google OAuth + Active Whitelist verification.
 */
(function (global) {
    'use strict';

    const OLD_VERSION_URL = 'https://softwaresupport-fastboy.github.io/WebTool-3.0/';
    const LICH_TRUC_API_BASE = 'https://script.google.com/macros/s/AKfycbz9fVNN96Cu2Gu6hWtERMHXmwYeIOC8AEEDB8AMhzqZGye6w2orDtB4KU48YcLVmcrHdw/exec';
    const ONBOARD_V2_URL = 'https://apps.gocheckin.net/pages/login?id=fastboyorder&token=qJGEcWlaw79d-R8FnHGNXfztfCJh0Ul-ftFmLt7y&insight_id=136';
    const ONBOARD_V3_URL = 'https://go-booking.gocheckin.net/?token=qJGEcWlaw79d-R8FnHGNXfztfCJh0Ul-ftFmLt7y&id=fastboyorder&domain=https://gci-cloud-do-nyc1-001.gci.fast-boy.net';

    const ACCENT_META = [
        { id: 'indigo', label: 'Indigo', color: '#4f46e5' },
        { id: 'blue', label: 'Ocean Blue', color: '#2563eb' },
        { id: 'emerald', label: 'Emerald', color: '#059669' },
        { id: 'violet', label: 'Violet', color: '#7c3aed' },
        { id: 'rose', label: 'Rose', color: '#e11d48' },
        { id: 'amber', label: 'Amber', color: '#d97706' }
    ];

    const state = {
        mounted: false,
        mountEl: null,
        callbacks: {},
        session: null,
        user: null,
        activeView: 'dashboard',
        // Loaded Supabase datasets
        profileLinks: [],
        otherLinks: [],
        miniAnnouncements: [],
        announcements: [],
        documents: [],
        tags: [],
        sharedSms: [],
        personalSmsList: [],
        favoriteIds: new Set(),
        docRequests: [],
        usersList: [],
        // UI filters
        docSearch: '',
        docTagFilter: '',
        docFavOnly: false,
        docSubtab: 'list',
        annSubtab: 'general',
        userSubtab: 'all',
        userSearch: '',
        smsSearch: '',
        smsNameVn: '',
        smsNameEn: '',
        // Onboard & Schedule
        onboardTab: 'v2',
        passcode: '...',
        lichTrucSheets: [],
        lichTrucSelected: '',
        lichTrucRows: [],
        lichTrucStaffFilter: '',
        lichTrucLoading: false,
        // Tip splitter state
        tipRows: [
            { name: 'Tech 1', amount: '' },
            { name: 'Tech 2', amount: '' }
        ],
        tipTotal: '',
        // Runtime handles
        lastRefreshTs: null,
        clockTimer: null,
        pollTimer: null,
        unsubRealtime: null,
        unsubTheme: null,
        keydownHandler: null,
        lastReadAnnTs: 0
    };

    // ========================================================================
    // UTILITIES
    // ========================================================================

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function linkifyText(text) {
        const safe = esc(text);
        return safe
            .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/\n/g, '<br>');
    }

    function linkifyHtml(html) {
        if (!html) return '';
        const cleaned = String(html).replace(/\{\^p\}/g, '<br>');
        return cleaned.replace(/(^|[\s>])(https?:\/\/[^\s<"]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
    }

    function parseDocRow(doc) {
        const raw = String(doc.content || '');
        const parts = raw.split('{-}');
        let titleRaw = (parts[0] || '').trim();
        const bodyRaw = (parts.slice(1).join('{-}') || '').trim();
        let tags = [];
        const tagMatch = titleRaw.match(/\[TAG:(.*?)\]/);
        if (tagMatch) {
            tags = tagMatch[1].split(',').map((t) => t.trim()).filter(Boolean);
            titleRaw = titleRaw.replace(tagMatch[0], '').trim();
        }
        const plainText = (titleRaw + ' ' + bodyRaw + ' ' + tags.join(' ')).replace(/<[^>]+>/g, ' ').toLowerCase();
        return {
            id: Number(doc.id),
            raw,
            titleHtml: titleRaw,
            bodyHtml: bodyRaw,
            tags,
            plainText
        };
    }

    function parsePersonalSms(raw) {
        if (!raw || !raw.trim()) return [];
        return raw
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const [subj, ...rest] = line.split('{-}');
                return {
                    subject: (subj || '').trim().replace(/\{\^p\}/g, '\n'),
                    content: rest.join('{-}').trim().replace(/\{\^p\}/g, '\n')
                };
            });
    }

    function serializePersonalSms(list) {
        return list
            .filter((item) => item.subject.trim() || item.content.trim())
            .map((item) => {
                const s = item.subject.trim().replace(/\n/g, '{^p}');
                const c = item.content.trim().replace(/\n/g, '{^p}');
                return `${s}{-}${c}`;
            })
            .join('\n');
    }

    function formatDateVN(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function getGreeting() {
        const h = new Date().getHours();
        if (h < 12) return 'Chào buổi sáng';
        if (h < 18) return 'Chào buổi chiều';
        return 'Chào buổi tối';
    }

    function isManagerOrAdmin() {
        return state.user && (state.user.role === 'Admin' || state.user.role === 'Manager');
    }

    function isAdmin() {
        return state.user && state.user.role === 'Admin';
    }

    function toast(message, type = 'info') {
        let stack = document.getElementById('wt-toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 'wt-toast-stack';
            stack.className = 'wt-toast-stack';
            document.body.appendChild(stack);
        }
        const item = document.createElement('div');
        item.className = `wt-toast wt-toast-${type}`;
        const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        item.innerHTML = `<span>${icon}</span><span>${esc(message)}</span>`;
        stack.appendChild(item);
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transition = 'opacity 0.2s ease';
            setTimeout(() => item.remove(), 220);
        }, 3200);
    }

    async function copyText(text, label = 'Đã sao chép vào Clipboard!') {
        try {
            await navigator.clipboard.writeText(text);
            toast(label, 'success');
        } catch (err) {
            toast('Không thể sao chép (hãy cấp quyền Clipboard).', 'error');
        }
    }

    function getUnreadAnnouncementsCount() {
        const lastRead = state.lastReadAnnTs || 0;
        return state.announcements.filter((a) => {
            const t = Date.parse(a.created_at || 0) || 0;
            return t > lastRead;
        }).length;
    }

    function markAnnouncementsRead() {
        const now = Date.now();
        state.lastReadAnnTs = now;
        try { localStorage.setItem('wt4_last_read_ann', String(now)); } catch (_) {}
        global.WebToolAPI.updateUiPreferences({ lastReadAnnouncementAt: now });
        updateBadges();
    }

    function getActiveMiniAnnouncements() {
        const today = new Date().getDate();
        return state.miniAnnouncements.filter((m) => {
            if (m.is_active === false) return false;
            const s = Number(m.from_day);
            const e = Number(m.to_day);
            if (isNaN(s) || isNaN(e) || (s === 0 && e === 0)) return false;
            return s <= e ? (today >= s && today <= e) : (today >= s || today <= e);
        });
    }

    // ========================================================================
    // MODAL HELPER
    // ========================================================================

    function openModal(title, bodyHtml, onBind) {
        closeModal();
        const backdrop = document.createElement('div');
        backdrop.id = 'wt-modal-backdrop';
        backdrop.className = 'wt-modal-backdrop';
        backdrop.innerHTML = `
            <div class="wt-modal" role="dialog" aria-modal="true">
                <div class="wt-modal-header">
                    <h3>${esc(title)}</h3>
                    <button type="button" class="wt-icon-btn" id="wt-modal-close" title="Đóng">✕</button>
                </div>
                <div id="wt-modal-body">${bodyHtml}</div>
            </div>
        `;
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModal();
        });
        document.body.appendChild(backdrop);
        document.getElementById('wt-modal-close')?.addEventListener('click', closeModal);
        if (typeof onBind === 'function') onBind(backdrop);
    }

    function closeModal() {
        document.getElementById('wt-modal-backdrop')?.remove();
    }

    // ========================================================================
    // SHELL RENDERING
    // ========================================================================

    function getViewMeta(view) {
        const map = {
            dashboard: { title: 'Tổng quan', icon: '🏠' },
            announcements: { title: 'Thông báo', icon: '📢' },
            documents: { title: 'Kho tài liệu', icon: '📚' },
            sms: { title: 'Tin nhắn mẫu (SMS)', icon: '💬' },
            onboard: { title: 'Lịch Onboard', icon: '📅' },
            schedule: { title: 'Lịch trực cuối tuần', icon: '🗓' },
            tools: { title: 'Công cụ hỗ trợ', icon: '🛠' },
            users: { title: 'Quản lý thành viên', icon: '👥' },
            settings: { title: 'Cá nhân hóa & Cài đặt', icon: '⚙️' }
        };
        return map[view] || map.dashboard;
    }

    function renderShell() {
        const u = state.user;
        const initials = (u.nickname || u.email || 'U').slice(0, 2).toUpperCase();
        const avatarHtml = u.avatar_url
            ? `<img class="wt-avatar" src="${esc(u.avatar_url)}" alt="${esc(u.nickname)}">`
            : `<span class="wt-avatar">${esc(initials)}</span>`;

        state.mountEl.innerHTML = `
            <div class="wt-app">
                <div id="wt-sidebar-backdrop" class="wt-sidebar-backdrop"></div>

                <aside id="wt-sidebar" class="wt-sidebar">
                    <div class="wt-sidebar-header">
                        <div class="wt-brand">
                            <img src="image/logo icon/Logo192.jpg" alt="Web-Tools">
                            <div class="wt-brand-text">
                                <span class="wt-brand-title">Web-Tools <span style="color:var(--wt-accent)">4.0</span></span>
                                <span class="wt-brand-sub">Software Support</span>
                            </div>
                        </div>
                        <span class="wt-role-badge role-${esc(u.role)}">${esc(u.role)}</span>
                    </div>

                    <nav class="wt-nav">
                        <div class="wt-nav-section-label">Không gian làm việc</div>
                        ${navBtn('dashboard', '🏠', 'Tổng quan')}
                        ${navBtn('announcements', '📢', 'Thông báo', 'badge-nav-ann')}
                        ${navBtn('documents', '📚', 'Kho tài liệu', 'badge-nav-docs')}
                        ${navBtn('sms', '💬', 'Tin nhắn mẫu (SMS)')}

                        <div class="wt-nav-section-label">Vận hành &amp; Lịch</div>
                        ${navBtn('onboard', '📅', 'Lịch Onboard')}
                        ${navBtn('schedule', '🗓', 'Lịch trực')}
                        ${navBtn('tools', '🛠', 'Handy Tools')}

                        ${isManagerOrAdmin() ? `
                            <div class="wt-nav-section-label">Quản trị</div>
                            ${navBtn('users', '👥', 'Thành viên', 'badge-nav-users')}
                        ` : ''}

                        <div class="wt-nav-section-label">Hệ thống</div>
                        ${navBtn('settings', '⚙️', 'Cá nhân hóa')}
                    </nav>

                    <div class="wt-sidebar-footer">
                        <a class="wt-sidebar-old-link" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer">
                            ↩ Phiên bản cũ (WebTool 3.0)
                        </a>
                        <a class="wt-sidebar-policy-link" href="./policy.html" target="_blank" rel="noopener noreferrer">
                            Chính sách bảo mật (Policy)
                        </a>
                    </div>
                </aside>

                <div class="wt-main-col">
                    <header class="wt-topbar">
                        <div class="wt-topbar-left">
                            <button type="button" id="wt-mobile-menu" class="wt-icon-btn wt-mobile-menu-btn" title="Menu">☰</button>
                            <h1 id="wt-topbar-title" class="wt-page-heading">Tổng quan</h1>
                            <button type="button" id="wt-global-search-btn" class="wt-search-trigger" title="Tìm kiếm nhanh (Ctrl+K)">
                                <span class="wt-search-text">🔍 Tìm tài liệu, SMS, thông báo...</span>
                                <span class="wt-kbd">Ctrl K</span>
                            </button>
                        </div>

                        <div class="wt-topbar-right">
                            <div id="wt-clocks-pill" class="wt-clocks-pill" title="Bấm để xem thêm giờ Victoria (Úc)">
                                <div class="wt-clock-item"><span class="wt-clock-zone">TX</span><span id="wt-clock-tx" class="wt-clock-time">--:--</span></div>
                                <span class="wt-clock-sep">|</span>
                                <div class="wt-clock-item"><span class="wt-clock-zone">HCM</span><span id="wt-clock-hcm" class="wt-clock-time">--:--</span></div>
                            </div>

                            <a class="btn-old-version" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer" title="Quay về WebTool 3.0 cũ">
                                ↩ <span>Bản cũ 3.0</span>
                            </a>

                            <button type="button" id="wt-bell-btn" class="wt-icon-btn" title="Thông báo">
                                🔔
                                <span id="wt-bell-badge" class="wt-bell-dot hidden-el">0</span>
                            </button>

                            <div class="theme-switcher" role="group" aria-label="Chế độ giao diện">
                                <button type="button" class="theme-opt-btn" data-app-theme="system" title="Theo hệ thống">🖥</button>
                                <button type="button" class="theme-opt-btn" data-app-theme="light" title="Chế độ sáng">☀️</button>
                                <button type="button" class="theme-opt-btn" data-app-theme="dark" title="Chế độ tối">🌙</button>
                            </div>

                            <button type="button" id="wt-user-chip" class="wt-user-chip" title="Hồ sơ & Đăng xuất">
                                ${avatarHtml}
                                <span id="wt-topbar-username" class="wt-user-chip-name">${esc(u.nickname)}</span>
                            </button>
                        </div>
                    </header>

                    <div id="wt-ticker-bar" class="wt-ticker-bar hidden-el"></div>

                    <main id="wt-content" class="wt-content"></main>
                </div>
            </div>
        `;

        bindShellEvents();
        syncAppThemeButtons();
        startClocks();
    }

    function navBtn(view, icon, label, badgeId) {
        return `
            <button type="button" class="wt-nav-item ${state.activeView === view ? 'active' : ''}" data-nav="${view}">
                <span class="wt-nav-item-left">
                    <span class="wt-nav-icon">${icon}</span>
                    <span>${label}</span>
                </span>
                ${badgeId ? `<span id="${badgeId}" class="wt-nav-badge hidden-el">0</span>` : ''}
            </button>
        `;
    }

    function bindShellEvents() {
        document.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.addEventListener('click', () => {
                navigate(btn.getAttribute('data-nav'));
                closeMobileSidebar();
            });
        });

        document.getElementById('wt-mobile-menu')?.addEventListener('click', () => {
            document.getElementById('wt-sidebar')?.classList.toggle('open');
            document.getElementById('wt-sidebar-backdrop')?.classList.toggle('open');
        });
        document.getElementById('wt-sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

        document.querySelectorAll('[data-app-theme]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-app-theme');
                global.WebToolTheme.setMode(mode);
                global.WebToolAPI.updateUiPreferences({ theme: mode });
                syncAppThemeButtons();
            });
        });

        document.getElementById('wt-bell-btn')?.addEventListener('click', () => navigate('announcements'));
        document.getElementById('wt-global-search-btn')?.addEventListener('click', openGlobalSearchModal);
        document.getElementById('wt-clocks-pill')?.addEventListener('click', openWorldClocksModal);
        document.getElementById('wt-user-chip')?.addEventListener('click', openProfileMenuModal);
    }

    function closeMobileSidebar() {
        document.getElementById('wt-sidebar')?.classList.remove('open');
        document.getElementById('wt-sidebar-backdrop')?.classList.remove('open');
    }

    function syncAppThemeButtons() {
        const mode = global.WebToolTheme.getMode();
        document.querySelectorAll('[data-app-theme]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-app-theme') === mode);
        });
    }

    function updateBadges() {
        const unreadAnn = getUnreadAnnouncementsCount();
        const bellBadge = document.getElementById('wt-bell-badge');
        const navAnn = document.getElementById('badge-nav-ann');
        if (bellBadge) {
            bellBadge.textContent = unreadAnn > 99 ? '99+' : String(unreadAnn);
            bellBadge.classList.toggle('hidden-el', unreadAnn === 0);
        }
        if (navAnn) {
            navAnn.textContent = String(unreadAnn);
            navAnn.classList.toggle('hidden-el', unreadAnn === 0);
        }

        const reqCount = state.docRequests.length;
        const navDocs = document.getElementById('badge-nav-docs');
        if (navDocs) {
            navDocs.textContent = String(reqCount);
            navDocs.classList.toggle('hidden-el', !isManagerOrAdmin() || reqCount === 0);
        }

        const pendingUsers = state.usersList.filter((u) => u.role === 'Pending').length;
        const navUsers = document.getElementById('badge-nav-users');
        if (navUsers) {
            navUsers.textContent = String(pendingUsers);
            navUsers.className = 'wt-nav-badge wt-nav-badge-warn' + (pendingUsers === 0 ? ' hidden-el' : '');
        }
    }

    function renderTicker() {
        const bar = document.getElementById('wt-ticker-bar');
        if (!bar) return;
        const active = getActiveMiniAnnouncements();
        if (active.length === 0) {
            bar.classList.add('hidden-el');
            bar.innerHTML = '';
            return;
        }
        bar.classList.remove('hidden-el');
        bar.innerHTML = `<span style="font-size:12px;font-weight:700;color:var(--wt-accent);flex-shrink:0;">📣 Tin hôm nay:</span>` +
            active.map((m) => `
                <button type="button" class="wt-ticker-chip" data-mini-id="${m.id}">
                    <span>•</span><span>${esc(m.subject)}</span>
                </button>
            `).join('');

        bar.querySelectorAll('[data-mini-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = active.find((x) => String(x.id) === btn.getAttribute('data-mini-id'));
                if (!item) return;
                openModal(item.subject, `
                    <div class="wt-ann-meta" style="margin-bottom:12px;">
                        <span>Hiển thị từ ngày <b>${item.from_day}</b> đến ngày <b>${item.to_day}</b> hằng tháng</span>
                    </div>
                    <div class="wt-doc-content">${linkifyHtml(item.content)}</div>
                `);
            });
        });
    }

    function startClocks() {
        if (state.clockTimer) clearInterval(state.clockTimer);
        const tick = () => {
            const now = new Date();
            const fmt = (tz) => now.toLocaleTimeString('en-US', {
                timeZone: tz,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            });
            const tx = document.getElementById('wt-clock-tx');
            const hcm = document.getElementById('wt-clock-hcm');
            if (tx) tx.textContent = fmt('America/Chicago');
            if (hcm) hcm.textContent = fmt('Asia/Ho_Chi_Minh');
        };
        tick();
        state.clockTimer = setInterval(tick, 1000);
    }

    function openWorldClocksModal() {
        const now = new Date();
        const zones = [
            { label: 'Houston, Texas (CT)', tz: 'America/Chicago' },
            { label: 'TP. Hồ Chí Minh (ICT)', tz: 'Asia/Ho_Chi_Minh' },
            { label: 'Victoria, Australia (AEST/AEDT)', tz: 'Australia/Melbourne' },
            { label: 'New York (ET)', tz: 'America/New_York' },
            { label: 'Los Angeles (PT)', tz: 'America/Los_Angeles' }
        ];
        openModal('Giờ quốc tế (Live)', `
            <div class="wt-stack-md">
                ${zones.map((z) => `
                    <div class="wt-row-between" style="padding:10px 14px;border-radius:11px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                        <div>
                            <div style="font-weight:700;">${z.label}</div>
                            <div style="font-size:12px;color:var(--wt-text-muted);">${now.toLocaleDateString('vi-VN', { timeZone: z.tz, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</div>
                        </div>
                        <div style="font-size:18px;font-weight:800;color:var(--wt-accent);font-variant-numeric:tabular-nums;">
                            ${now.toLocaleTimeString('en-US', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                        </div>
                    </div>
                `).join('')}
            </div>
        `);
    }

    function openProfileMenuModal() {
        const u = state.user;
        const daysLeft = global.WebToolAPI.getSessionDaysRemaining();
        openModal('Tài khoản của bạn', `
            <div class="wt-stack-md">
                <div class="wt-row" style="gap:14px;">
                    ${u.avatar_url
                        ? `<img class="wt-avatar" style="width:52px;height:52px;" src="${esc(u.avatar_url)}" alt="">`
                        : `<div class="wt-avatar" style="width:52px;height:52px;font-size:20px;">${esc((u.nickname || 'U').slice(0, 2).toUpperCase())}</div>`}
                    <div>
                        <div style="font-size:16px;font-weight:800;">${esc(u.nickname)} <span class="wt-role-badge role-${esc(u.role)}">${esc(u.role)}</span></div>
                        <div style="font-size:13px;color:var(--wt-text-muted);">${esc(u.full_name || 'Chưa cập nhật họ tên')}</div>
                        <div style="font-size:12.5px;color:var(--wt-text-muted);">${esc(u.email)}</div>
                    </div>
                </div>
                <div style="padding:10px 14px;border-radius:10px;background:var(--wt-bg-subtle);font-size:12.5px;color:var(--wt-text-secondary);">
                    🔐 Phiên Google OAuth tự động hết hạn sau <b>30 ngày</b> (còn khoảng <b>${daysLeft} ngày</b>). Đăng xuất tại đây độc lập với Team-SS02-Portal.
                </div>
                <div class="wt-row-between" style="margin-top:6px;">
                    <button type="button" id="pm-open-settings" class="wt-btn">⚙️ Cá nhân hóa &amp; Hồ sơ</button>
                    <button type="button" id="pm-signout" class="wt-btn wt-btn-danger">🚪 Đăng xuất</button>
                </div>
            </div>
        `, () => {
            document.getElementById('pm-open-settings')?.addEventListener('click', () => {
                closeModal();
                navigate('settings');
            });
            document.getElementById('pm-signout')?.addEventListener('click', () => {
                closeModal();
                if (state.callbacks.onLogout) state.callbacks.onLogout();
            });
        });
    }

    function openGlobalSearchModal() {
        openModal('Tìm kiếm nhanh (Ctrl + K)', `
            <div class="wt-stack-md">
                <input id="wt-gsearch-input" class="wt-input" type="text" placeholder="Gõ từ khóa để tìm Tài liệu, Tin nhắn SMS, Thông báo..." autofocus>
                <div id="wt-gsearch-results" class="wt-stack-md" style="max-height:55vh;overflow-y:auto;"></div>
            </div>
        `, () => {
            const input = document.getElementById('wt-gsearch-input');
            const out = document.getElementById('wt-gsearch-results');
            const renderRes = () => {
                const q = (input.value || '').trim().toLowerCase();
                if (!q) {
                    out.innerHTML = `<div style="font-size:13px;color:var(--wt-text-muted);text-align:center;padding:18px;">Nhập từ khóa để tìm nhanh trong ${state.documents.length} tài liệu, ${state.sharedSms.length + state.personalSmsList.length} tin nhắn mẫu và ${state.announcements.length} thông báo.</div>`;
                    return;
                }
                const docHits = state.documents.filter((d) => d.plainText.includes(q)).slice(0, 8);
                const smsHits = [
                    ...state.personalSmsList.map((s) => ({ title: s.subject, content: s.content, group: 'SMS cá nhân' })),
                    ...state.sharedSms.map((s) => ({ title: s.title, content: s.content, group: s.group_name }))
                ].filter((s) => (s.title + ' ' + s.content).toLowerCase().includes(q)).slice(0, 6);
                const annHits = state.announcements.filter((a) => (a.title + ' ' + a.content).toLowerCase().includes(q)).slice(0, 4);

                if (!docHits.length && !smsHits.length && !annHits.length) {
                    out.innerHTML = `<div style="text-align:center;color:var(--wt-text-muted);padding:20px;">Không tìm thấy kết quả phù hợp cho "<b>${esc(q)}</b>".</div>`;
                    return;
                }
                out.innerHTML = `
                    ${docHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);">📚 TÀI LIỆU (${docHits.length})</div>` +
                        docHits.map((d) => `
                            <div class="wt-sms-card" data-jump-doc="${esc(q)}">
                                <div class="wt-sms-title"><span>#${d.id} • ${d.titleHtml.replace(/<[^>]+>/g, '').slice(0, 90)}</span></div>
                                <div class="wt-sms-preview">${esc(d.bodyHtml.replace(/<[^>]+>/g, ' ').slice(0, 140))}</div>
                            </div>
                        `).join('') : ''}
                    ${smsHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">💬 SMS (BẤM ĐỂ COPY)</div>` +
                        smsHits.map((s, idx) => `
                            <div class="wt-sms-card" data-copy-gsms="${idx}">
                                <div class="wt-sms-title"><span>${esc(s.title)}</span><span class="wt-doc-tag-pill">${esc(s.group)}</span></div>
                                <div class="wt-sms-preview">${esc(s.content)}</div>
                            </div>
                        `).join('') : ''}
                    ${annHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">📢 THÔNG BÁO</div>` +
                        annHits.map((a) => `
                            <div class="wt-sms-card" data-jump-ann="1">
                                <div class="wt-sms-title"><span>${esc(a.title || 'Thông báo')}</span></div>
                                <div class="wt-sms-preview">${esc(a.content)}</div>
                            </div>
                        `).join('') : ''}
                `;

                out.querySelectorAll('[data-jump-doc]').forEach((el) => {
                    el.addEventListener('click', () => {
                        state.docSearch = input.value.trim();
                        closeModal();
                        navigate('documents');
                    });
                });
                out.querySelectorAll('[data-copy-gsms]').forEach((el) => {
                    el.addEventListener('click', () => {
                        const hit = smsHits[Number(el.getAttribute('data-copy-gsms'))];
                        if (hit) copyText(hit.content, `Đã copy SMS: ${hit.title}`);
                    });
                });
                out.querySelectorAll('[data-jump-ann]').forEach((el) => {
                    el.addEventListener('click', () => {
                        closeModal();
                        navigate('announcements');
                    });
                });
            };
            input.addEventListener('input', renderRes);
            renderRes();
            setTimeout(() => input.focus(), 50);
        });
    }

    // ========================================================================
    // ROUTER
    // ========================================================================

    function navigate(view) {
        if (view === 'users' && !isManagerOrAdmin()) view = 'dashboard';
        state.activeView = view;
        document.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-nav') === view);
        });
        const meta = getViewMeta(view);
        const h1 = document.getElementById('wt-topbar-title');
        if (h1) h1.textContent = `${meta.icon} ${meta.title}`;

        if (view === 'announcements') {
            markAnnouncementsRead();
        }
        renderActiveView();
    }

    function renderActiveView() {
        const container = document.getElementById('wt-content');
        if (!container) return;
        switch (state.activeView) {
            case 'dashboard': renderDashboard(container); break;
            case 'announcements': renderAnnouncementsView(container); break;
            case 'documents': renderDocumentsView(container); break;
            case 'sms': renderSmsView(container); break;
            case 'onboard': renderOnboardView(container); break;
            case 'schedule': renderScheduleView(container); break;
            case 'tools': renderToolsView(container); break;
            case 'users': renderUsersView(container); break;
            case 'settings': renderSettingsView(container); break;
            default: renderDashboard(container);
        }
    }

    // ========================================================================
    // VIEW 1: DASHBOARD (PERSONALIZED HOME)
    // ========================================================================

    function extractNumericIds(text) {
        const matches = String(text || '').match(/\d{3,}/g);
        if (!matches) return [];
        return Array.from(new Set(matches));
    }

    function renderDashboard(el) {
        const u = state.user;
        const unreadAnn = getUnreadAnnouncementsCount();
        const pendingUsers = state.usersList.filter((x) => x.role === 'Pending').length;
        const latestAnn = state.announcements.slice(0, 3);
        const quickSms = [
            ...state.personalSmsList.slice(0, 3).map((s) => ({ title: s.subject || 'SMS cá nhân', content: s.content, tag: 'Cá nhân' })),
            ...state.sharedSms.slice(0, 5).map((s) => ({ title: s.title, content: s.content, tag: s.group_name }))
        ];

        el.innerHTML = `
            <div class="wt-stack-lg">
                <section class="wt-hero">
                    <div>
                        <h2>${getGreeting()}, ${esc(u.nickname)}! 👋</h2>
                        <p>Chào mừng bạn trở lại không gian làm việc Software Support • Quyền hiện tại: <b>${esc(u.role)}</b></p>
                    </div>
                    <div class="wt-hero-stats">
                        <div class="wt-hero-stat" data-go="documents">
                            <div class="wt-hero-stat-num">${state.documents.length}</div>
                            <div class="wt-hero-stat-lbl">Tài liệu</div>
                        </div>
                        <div class="wt-hero-stat" data-go="announcements">
                            <div class="wt-hero-stat-num">${unreadAnn}</div>
                            <div class="wt-hero-stat-lbl">Thông báo mới</div>
                        </div>
                        ${isManagerOrAdmin() ? `
                            <div class="wt-hero-stat" data-go="users">
                                <div class="wt-hero-stat-num">${pendingUsers}</div>
                                <div class="wt-hero-stat-lbl">Chờ duyệt TK</div>
                            </div>
                        ` : `
                            <div class="wt-hero-stat" data-go="documents">
                                <div class="wt-hero-stat-num">${state.favoriteIds.size}</div>
                                <div class="wt-hero-stat-lbl">Yêu thích</div>
                            </div>
                        `}
                    </div>
                </section>

                <div class="wt-grid-2">
                    <!-- Check ID Information -->
                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">🔎 Check ID Information (CRM / Insight / Booking)</h3>
                            <button type="button" id="dash-combo-open" class="wt-btn wt-btn-primary wt-btn-sm">⚡ Mở Combo đã tick</button>
                        </div>
                        <div class="wt-stack-md">
                            <div class="wt-row">
                                <input id="dash-store-id-input" class="wt-input" style="flex:1;" type="text" placeholder="Dán ID tiệm hoặc đoạn văn chứa ID (vd: 12345, 67890)...">
                                <button type="button" id="dash-paste-id" class="wt-btn wt-btn-sm">📋 Dán</button>
                                <button type="button" id="dash-clear-id" class="wt-btn wt-btn-sm">✕</button>
                            </div>
                            <div class="wt-row" style="font-size:12.5px;color:var(--wt-text-muted);">
                                <span>ID đã lọc:</span>
                                <span id="dash-extracted-ids" class="wt-id-pill">Chưa có ID</span>
                            </div>
                            <div class="wt-link-grid" id="dash-profile-links">
                                ${state.profileLinks.map((lnk) => {
                                    const key = 'wt4_combo_' + lnk.name.replace(/\s+/g, '_');
                                    const checked = localStorage.getItem(key) === '1' ? 'checked' : '';
                                    return `
                                        <div class="wt-check-link-card" title="${esc((lnk.description || '').replace(/<[^>]+>/g, ' '))}">
                                            <button type="button" class="wt-check-link-btn" data-open-profile-url="${esc(lnk.url)}">${esc(lnk.name)} ↗</button>
                                            <input type="checkbox" data-combo-key="${esc(key)}" data-combo-url="${esc(lnk.url)}" ${checked} title="Đưa vào Combo mở nhanh">
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </section>

                    <!-- Latest Announcements + Quick Personal Note -->
                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">📢 Thông báo mới nhất</h3>
                            <button type="button" class="wt-btn wt-btn-sm" data-go="announcements">Xem tất cả →</button>
                        </div>
                        <div class="wt-stack-md">
                            ${latestAnn.length === 0
                                ? `<div style="color:var(--wt-text-muted);font-size:13px;">Chưa có thông báo nào.</div>`
                                : latestAnn.map((a) => `
                                    <div style="padding:10px 12px;border-radius:10px;background:var(--wt-bg-subtle);border-left:3px solid ${a.priority === 'urgent' ? 'var(--wt-danger)' : a.priority === 'important' ? 'var(--wt-warning)' : 'var(--wt-accent)'};">
                                        <div style="font-weight:700;font-size:13px;margin-bottom:2px;">
                                            ${a.is_pinned ? '📌 ' : ''}${esc(a.title || 'Thông báo từ Team')}
                                        </div>
                                        <div class="wt-sms-preview">${esc(a.content)}</div>
                                    </div>
                                `).join('')}
                        </div>
                    </section>
                </div>

                <!-- Quick SMS + Personal Notes -->
                <div class="wt-grid-2">
                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">💬 Copy nhanh SMS</h3>
                            <button type="button" class="wt-btn wt-btn-sm" data-go="sms">Mở SMS Hub →</button>
                        </div>
                        <div class="wt-sms-grid">
                            ${quickSms.map((s, idx) => `
                                <div class="wt-sms-card" data-dash-sms="${idx}">
                                    <div class="wt-sms-title">
                                        <span>${esc(s.title)}</span>
                                        <span class="wt-doc-tag-pill">${esc(s.tag)}</span>
                                    </div>
                                    <div class="wt-sms-preview">${esc(s.content)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </section>

                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">📝 Ghi chú nhanh cá nhân</h3>
                            <button type="button" id="dash-save-note" class="wt-btn wt-btn-primary wt-btn-sm">💾 Lưu ghi chú</button>
                        </div>
                        <textarea id="dash-personal-note" class="wt-textarea" style="min-height:175px;" placeholder="Ghi chú nhanh công việc trong ngày của riêng bạn (đồng bộ tự động lên Supabase)...">${esc(u.to_do_list || '')}</textarea>
                    </section>
                </div>

                <!-- Other Websites + Extensions + New Staff -->
                <section class="wt-card">
                    <div class="wt-card-header">
                        <h3 class="wt-card-title">🌐 Liên kết nhanh, Extension &amp; Tài liệu Lính mới</h3>
                    </div>
                    <div class="wt-row" style="margin-bottom:14px;">
                        ${state.otherLinks.map((lnk) => `
                            <a class="wt-btn wt-btn-sm" href="${esc(lnk.url)}" target="_blank" rel="noopener noreferrer">${esc(lnk.name)} ↗</a>
                        `).join('')}
                        <a class="wt-btn wt-btn-sm" href="https://tool-pos.fast-boy.net/" target="_blank" rel="noopener noreferrer">Tools DTSMart ↗</a>
                        ${isManagerOrAdmin() ? `<a class="wt-btn wt-btn-sm" href="https://dashboard.gci-monitor.fast-boy.net/" target="_blank" rel="noopener noreferrer">Orders Dashboard ↗</a>` : ''}
                    </div>
                    <div class="wt-ext-grid">
                        <a class="wt-ext-card" href="https://docs.google.com/document/d/1QCFFWMlX3XZSy9yCys_JkpckDI8crrEfhKPO4S0h7tA/edit?usp=sharing" target="_blank" rel="noopener noreferrer">
                            <img src="image/logo icon/Linh-moi-can-doc.png" alt="Lính mới">
                            <div>
                                <h4>Lính mới cần đọc</h4>
                                <p>Hướng dẫn các công cụ nội bộ hỗ trợ công việc hằng ngày nhanh và chính xác hơn.</p>
                            </div>
                        </a>
                        <a class="wt-ext-card" href="https://chromewebstore.google.com/detail/bicanmlcahaghgekablbinhafbmecbgg?utm_source=item-share-cb" target="_blank" rel="noopener noreferrer">
                            <div style="width:42px;height:42px;border-radius:10px;background:#16a34a;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0;">P/B</div>
                            <div>
                                <h4>Giám sát Uptime POS / Bamboo</h4>
                                <p>Theo dõi trạng thái server POS &amp; Bamboo và nhận cảnh báo sự cố tức thời.</p>
                            </div>
                        </a>
                        <a class="wt-ext-card" href="https://chromewebstore.google.com/detail/ppagppfcmnfjfpkfbelhkgppbjphcggc?utm_source=item-share-cb" target="_blank" rel="noopener noreferrer">
                            <img src="image/logo icon/Logo-Extension-Tools.png" alt="Extension Tools">
                            <div>
                                <h4>Extension Tools</h4>
                                <p>Tiện ích trình duyệt hỗ trợ thao tác công việc Software Support nhanh hơn.</p>
                            </div>
                        </a>
                    </div>
                </section>
            </div>
        `;

        // Bind dashboard actions
        el.querySelectorAll('[data-go]').forEach((btn) => {
            btn.addEventListener('click', () => navigate(btn.getAttribute('data-go')));
        });

        const idInput = document.getElementById('dash-store-id-input');
        const idDisplay = document.getElementById('dash-extracted-ids');
        const updateIds = () => {
            const ids = extractNumericIds(idInput.value);
            idDisplay.textContent = ids.length ? ids.join(', ') : 'Chưa có ID';
            return ids;
        };
        idInput?.addEventListener('input', updateIds);
        idInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { idInput.value = ''; updateIds(); }
        });
        document.getElementById('dash-paste-id')?.addEventListener('click', async () => {
            try {
                idInput.value = await navigator.clipboard.readText();
                updateIds();
            } catch (_) { toast('Trình duyệt chưa cấp quyền đọc Clipboard.', 'error'); }
        });
        document.getElementById('dash-clear-id')?.addEventListener('click', () => {
            idInput.value = '';
            updateIds();
        });

        el.querySelectorAll('[data-combo-key]').forEach((cb) => {
            cb.addEventListener('change', () => {
                localStorage.setItem(cb.getAttribute('data-combo-key'), cb.checked ? '1' : '0');
            });
        });

        el.querySelectorAll('[data-open-profile-url]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ids = updateIds();
                if (!ids.length) { toast('Vui lòng nhập hoặc dán ID tiệm trước.', 'error'); return; }
                const tpl = btn.getAttribute('data-open-profile-url');
                ids.forEach((id) => window.open(tpl.replace('*****', id), '_blank', 'noopener'));
            });
        });

        document.getElementById('dash-combo-open')?.addEventListener('click', () => {
            const ids = updateIds();
            if (!ids.length) { toast('Vui lòng nhập hoặc dán ID tiệm trước.', 'error'); return; }
            const checked = Array.from(el.querySelectorAll('[data-combo-key]:checked'));
            if (!checked.length) { toast('Hãy tick ít nhất 1 mục để mở Combo.', 'error'); return; }
            checked.forEach((cb) => {
                const tpl = cb.getAttribute('data-combo-url');
                ids.forEach((id) => window.open(tpl.replace('*****', id), '_blank', 'noopener'));
            });
        });

        el.querySelectorAll('[data-dash-sms]').forEach((card) => {
            card.addEventListener('click', () => {
                const item = quickSms[Number(card.getAttribute('data-dash-sms'))];
                if (item) copyText(item.content, `Đã copy SMS: ${item.title}`);
            });
        });

        document.getElementById('dash-save-note')?.addEventListener('click', async () => {
            const val = document.getElementById('dash-personal-note').value;
            try {
                await global.WebToolAPI.saveToDoList(val);
                toast('Đã lưu ghi chú cá nhân!', 'success');
            } catch (err) { toast(err.message, 'error'); }
        });
    }

    // ========================================================================
    // VIEW 2: ANNOUNCEMENTS (ALL ROLES VIEW; MANAGER & ADMIN CREATE/EDIT/DELETE)
    // ========================================================================

    function renderAnnouncementsView(el) {
        const canManage = isManagerOrAdmin();
        el.innerHTML = `
            <div class="wt-stack-lg">
                <div class="wt-row-between">
                    <div class="wt-subtabs">
                        <button type="button" class="wt-subtab-btn ${state.annSubtab === 'general' ? 'active' : ''}" data-ann-tab="general">
                            📢 Thông báo chung (${state.announcements.length})
                        </button>
                        <button type="button" class="wt-subtab-btn ${state.annSubtab === 'mini' ? 'active' : ''}" data-ann-tab="mini">
                            📣 Thông báo chạy theo ngày (${state.miniAnnouncements.length})
                        </button>
                    </div>
                    ${canManage ? `
                        <div class="wt-row">
                            <button type="button" id="btn-new-ann" class="wt-btn wt-btn-primary">
                                ${state.annSubtab === 'general' ? '+ Tạo thông báo mới' : '+ Tạo thông báo chạy'}
                            </button>
                        </div>
                    ` : ''}
                </div>

                <div id="ann-list-container" class="wt-stack-md"></div>
            </div>
        `;

        el.querySelectorAll('[data-ann-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.annSubtab = btn.getAttribute('data-ann-tab');
                renderAnnouncementsView(el);
            });
        });

        const listEl = document.getElementById('ann-list-container');
        if (state.annSubtab === 'general') {
            if (state.announcements.length === 0) {
                listEl.innerHTML = `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);">Chưa có thông báo nào.</div>`;
            } else {
                listEl.innerHTML = state.announcements.map((a) => {
                    const pLabel = a.priority === 'urgent' ? '🚨 Khẩn cấp' : a.priority === 'important' ? '⚡ Quan trọng' : 'ℹ️ Thông thường';
                    return `
                        <article class="wt-ann-card priority-${esc(a.priority || 'normal')}">
                            <div class="wt-row-between">
                                <div class="wt-row" style="gap:8px;">
                                    ${a.is_pinned ? `<span class="wt-role-badge role-Pending">📌 Đã ghim</span>` : ''}
                                    <span class="wt-doc-tag-pill">${pLabel}</span>
                                    ${a.title ? `<strong style="font-size:15px;">${esc(a.title)}</strong>` : ''}
                                </div>
                                ${canManage ? `
                                    <div class="wt-row" style="gap:6px;">
                                        <button type="button" class="wt-btn wt-btn-sm" data-edit-ann="${a.id}">✏️ Sửa</button>
                                        <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-del-ann="${a.id}">🗑 Xóa</button>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="wt-ann-body">${linkifyText(a.content)}</div>
                            <div class="wt-ann-meta">
                                ${a.author_name ? `<span>Đăng bởi <b>${esc(a.author_name)}</b> ${a.author_role ? `<span class="wt-role-badge role-${esc(a.author_role)}">${esc(a.author_role)}</span>` : ''}</span>` : '<span>Thông báo hệ thống</span>'}
                                ${a.created_at ? `<span>• ${formatDateVN(a.created_at)}</span>` : ''}
                            </div>
                        </article>
                    `;
                }).join('');
            }

            if (canManage) {
                document.getElementById('btn-new-ann')?.addEventListener('click', () => openAnnouncementModal(null));
                listEl.querySelectorAll('[data-edit-ann]').forEach((b) => {
                    b.addEventListener('click', () => {
                        const ann = state.announcements.find((x) => String(x.id) === b.getAttribute('data-edit-ann'));
                        if (ann) openAnnouncementModal(ann);
                    });
                });
                listEl.querySelectorAll('[data-del-ann]').forEach((b) => {
                    b.addEventListener('click', async () => {
                        if (!confirm('Bạn có chắc muốn xóa thông báo này?')) return;
                        try {
                            await global.WebToolAPI.deleteAnnouncement(Number(b.getAttribute('data-del-ann')));
                            toast('Đã xóa thông báo.', 'success');
                            await reloadAnnouncements();
                        } catch (err) { toast(err.message, 'error'); }
                    });
                });
            }
        } else {
            // Mini Running Announcements tab
            if (state.miniAnnouncements.length === 0) {
                listEl.innerHTML = `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);">Chưa có thông báo chạy theo ngày nào.</div>`;
            } else {
                listEl.innerHTML = state.miniAnnouncements.map((m) => `
                    <article class="wt-ann-card priority-${m.is_active ? 'important' : 'normal'}">
                        <div class="wt-row-between">
                            <div class="wt-row">
                                <strong>${esc(m.subject)}</strong>
                                <span class="wt-doc-tag-pill">Ngày ${m.from_day} → ${m.to_day}</span>
                                <span class="wt-role-badge ${m.is_active ? 'role-User' : 'role-Inactive'}">${m.is_active ? 'Đang bật' : 'Đã tắt'}</span>
                            </div>
                            ${canManage ? `
                                <div class="wt-row" style="gap:6px;">
                                    <button type="button" class="wt-btn wt-btn-sm" data-edit-mini="${m.id}">✏️ Sửa</button>
                                    <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-del-mini="${m.id}">🗑 Xóa</button>
                                </div>
                            ` : ''}
                        </div>
                        <div class="wt-doc-content">${linkifyHtml(m.content)}</div>
                    </article>
                `).join('');
            }

            if (canManage) {
                document.getElementById('btn-new-ann')?.addEventListener('click', () => openMiniAnnouncementModal(null));
                listEl.querySelectorAll('[data-edit-mini]').forEach((b) => {
                    b.addEventListener('click', () => {
                        const item = state.miniAnnouncements.find((x) => String(x.id) === b.getAttribute('data-edit-mini'));
                        if (item) openMiniAnnouncementModal(item);
                    });
                });
                listEl.querySelectorAll('[data-del-mini]').forEach((b) => {
                    b.addEventListener('click', async () => {
                        if (!confirm('Xóa thông báo chạy này?')) return;
                        try {
                            await global.WebToolAPI.deleteMiniAnnouncement(Number(b.getAttribute('data-del-mini')));
                            toast('Đã xóa thông báo chạy.', 'success');
                            await reloadAnnouncements();
                        } catch (err) { toast(err.message, 'error'); }
                    });
                });
            }
        }
    }

    function openAnnouncementModal(existing) {
        const isEdit = Boolean(existing);
        openModal(isEdit ? 'Chỉnh sửa thông báo' : 'Tạo thông báo mới cho toàn bộ thành viên', `
            <form id="wt-ann-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề thông báo</label>
                    <input id="ann-f-title" class="wt-input" type="text" placeholder="Ví dụ: Cập nhật quy trình mới..." value="${esc(existing?.title || '')}" maxlength="160">
                </div>
                <div class="wt-grid-2">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mức độ ưu tiên</label>
                        <select id="ann-f-priority" class="wt-select">
                            <option value="normal" ${(existing?.priority || 'normal') === 'normal' ? 'selected' : ''}>ℹ️ Thông thường</option>
                            <option value="important" ${existing?.priority === 'important' ? 'selected' : ''}>⚡ Quan trọng</option>
                            <option value="urgent" ${existing?.priority === 'urgent' ? 'selected' : ''}>🚨 Khẩn cấp</option>
                        </select>
                    </div>
                    <div style="display:flex;align-items:flex-end;padding-bottom:8px;">
                        <label class="wt-row" style="cursor:pointer;font-weight:600;">
                            <input id="ann-f-pinned" type="checkbox" ${existing?.is_pinned ? 'checked' : ''}>
                            <span>📌 Ghim lên đầu danh sách</span>
                        </label>
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nội dung thông báo *</label>
                    <textarea id="ann-f-content" class="wt-textarea" style="min-height:150px;" required placeholder="Nhập nội dung thông báo (đường link https://... sẽ tự động thành liên kết bấm được)...">${esc(existing?.content || '')}</textarea>
                </div>
                <div class="wt-row" style="justify-content:flex-end;">
                    <button type="button" class="wt-btn" id="ann-f-cancel">Hủy</button>
                    <button type="submit" class="wt-btn wt-btn-primary" id="ann-f-save">${isEdit ? 'Lưu thay đổi' : 'Đăng thông báo'}</button>
                </div>
            </form>
        `, () => {
            document.getElementById('ann-f-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-ann-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const saveBtn = document.getElementById('ann-f-save');
                saveBtn.disabled = true;
                try {
                    const payload = {
                        title: document.getElementById('ann-f-title').value,
                        priority: document.getElementById('ann-f-priority').value,
                        is_pinned: document.getElementById('ann-f-pinned').checked,
                        content: document.getElementById('ann-f-content').value
                    };
                    if (isEdit) {
                        await global.WebToolAPI.updateAnnouncement(existing.id, payload);
                        toast('Đã cập nhật thông báo!', 'success');
                    } else {
                        await global.WebToolAPI.createAnnouncement(payload);
                        toast('Đã đăng thông báo mới cho mọi thành viên!', 'success');
                    }
                    closeModal();
                    await reloadAnnouncements();
                } catch (err) {
                    toast(err.message, 'error');
                    saveBtn.disabled = false;
                }
            });
        });
    }

    function openMiniAnnouncementModal(existing) {
        const isEdit = Boolean(existing);
        openModal(isEdit ? 'Sửa thông báo chạy theo ngày' : 'Tạo thông báo chạy theo ngày', `
            <form id="wt-mini-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề ngắn (chạy trên thanh ticker) *</label>
                    <input id="mini-f-subj" class="wt-input" type="text" required value="${esc(existing?.subject || '')}" placeholder="Ví dụ: Cuối tháng: Làm Monthly Report">
                </div>
                <div class="wt-grid-3">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Từ ngày (1-31)</label>
                        <input id="mini-f-from" class="wt-input" type="number" min="0" max="31" value="${existing ? existing.from_day : 1}">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Đến ngày (1-31)</label>
                        <input id="mini-f-to" class="wt-input" type="number" min="0" max="31" value="${existing ? existing.to_day : 31}">
                    </div>
                    <div style="display:flex;align-items:flex-end;padding-bottom:8px;">
                        <label class="wt-row" style="cursor:pointer;font-weight:600;">
                            <input id="mini-f-active" type="checkbox" ${existing ? (existing.is_active ? 'checked' : '') : 'checked'}>
                            <span>Đang bật</span>
                        </label>
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nội dung chi tiết *</label>
                    <textarea id="mini-f-content" class="wt-textarea" required>${esc(existing?.content || '')}</textarea>
                </div>
                <div class="wt-row" style="justify-content:flex-end;">
                    <button type="button" class="wt-btn" id="mini-f-cancel">Hủy</button>
                    <button type="submit" class="wt-btn wt-btn-primary">${isEdit ? 'Lưu' : 'Tạo mới'}</button>
                </div>
            </form>
        `, () => {
            document.getElementById('mini-f-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-mini-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    const payload = {
                        subject: document.getElementById('mini-f-subj').value,
                        from_day: Number(document.getElementById('mini-f-from').value) || 0,
                        to_day: Number(document.getElementById('mini-f-to').value) || 0,
                        is_active: document.getElementById('mini-f-active').checked,
                        content: document.getElementById('mini-f-content').value
                    };
                    if (isEdit) await global.WebToolAPI.updateMiniAnnouncement(existing.id, payload);
                    else await global.WebToolAPI.createMiniAnnouncement(payload);
                    toast('Đã lưu thông báo chạy!', 'success');
                    closeModal();
                    await reloadAnnouncements();
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    // ========================================================================
    // VIEW 3: MORE DOCUMENTS + APPROVAL WORKFLOW
    // ========================================================================

    function renderDocumentsView(el) {
        const canApprove = isManagerOrAdmin();
        el.innerHTML = `
            <div class="wt-stack-lg">
                <div class="wt-row-between">
                    <div class="wt-subtabs">
                        <button type="button" class="wt-subtab-btn ${state.docSubtab === 'list' ? 'active' : ''}" data-doc-tab="list">
                            📚 Danh sách tài liệu (${state.documents.length})
                        </button>
                        ${canApprove ? `
                            <button type="button" class="wt-subtab-btn ${state.docSubtab === 'approval' ? 'active' : ''}" data-doc-tab="approval">
                                ✅ Duyệt đề xuất (${state.docRequests.length})
                            </button>
                        ` : ''}
                    </div>
                    <div class="wt-row">
                        <button type="button" id="doc-add-btn" class="wt-btn wt-btn-primary">+ Đề xuất tài liệu mới</button>
                        <button type="button" id="doc-refresh-btn" class="wt-btn">🔄 Làm mới</button>
                    </div>
                </div>

                <div id="doc-view-body"></div>
            </div>
        `;

        el.querySelectorAll('[data-doc-tab]').forEach((b) => {
            b.addEventListener('click', () => {
                state.docSubtab = b.getAttribute('data-doc-tab');
                renderDocumentsView(el);
            });
        });
        document.getElementById('doc-add-btn')?.addEventListener('click', () => openDocRequestModal(null));
        document.getElementById('doc-refresh-btn')?.addEventListener('click', async () => {
            await reloadDocuments();
            toast('Đã cập nhật kho tài liệu!', 'success');
        });

        const body = document.getElementById('doc-view-body');
        if (state.docSubtab === 'approval' && canApprove) {
            renderDocApprovalTab(body);
        } else {
            renderDocListTab(body);
        }
    }

    function renderDocListTab(body) {
        const q = state.docSearch.trim().toLowerCase();
        const filtered = state.documents.filter((d) => {
            if (state.docFavOnly && !state.favoriteIds.has(String(d.id))) return false;
            if (state.docTagFilter && !d.tags.includes(state.docTagFilter)) return false;
            if (q && !d.plainText.includes(q)) return false;
            return true;
        });

        body.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card" style="padding:14px 16px;">
                    <div class="wt-row" style="margin-bottom:10px;">
                        <input id="doc-search-input" class="wt-input" style="flex:1;min-width:220px;" type="text" placeholder="🔍 Tìm theo tiêu đề, nội dung, đường link, tag..." value="${esc(state.docSearch)}">
                        <button type="button" id="doc-fav-toggle" class="wt-btn ${state.docFavOnly ? 'wt-btn-primary' : ''}">
                            ⭐ Yêu thích (${state.favoriteIds.size})
                        </button>
                        ${state.docTagFilter || state.docSearch || state.docFavOnly ? `<button type="button" id="doc-clear-filters" class="wt-btn wt-btn-sm">Xóa lọc</button>` : ''}
                    </div>
                    <div class="wt-tag-bar">
                        <button type="button" class="wt-tag-chip ${!state.docTagFilter ? 'active' : ''}" data-doc-tag="">Tất cả (${state.documents.length})</button>
                        ${state.tags.map((t) => `<button type="button" class="wt-tag-chip ${state.docTagFilter === t ? 'active' : ''}" data-doc-tag="${esc(t)}">${esc(t)}</button>`).join('')}
                    </div>
                </div>

                <div style="font-size:12.5px;color:var(--wt-text-muted);">Hiển thị <b>${filtered.length}</b> / ${state.documents.length} tài liệu</div>

                <div class="wt-doc-list">
                    ${filtered.length === 0
                        ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);">Không có tài liệu nào khớp bộ lọc.</div>`
                        : filtered.slice(0, 120).map((d) => {
                            const isFav = state.favoriteIds.has(String(d.id));
                            return `
                                <div class="wt-doc-card">
                                    <button type="button" class="wt-doc-star ${isFav ? 'active' : ''}" data-fav-id="${d.id}" title="Đánh dấu yêu thích">★</button>
                                    <div class="wt-doc-title">
                                        <div>${linkifyHtml(d.titleHtml)}</div>
                                        ${d.tags.length ? `<div class="wt-doc-tags">${d.tags.map((t) => `<span class="wt-doc-tag-pill">${esc(t)}</span>`).join('')}</div>` : ''}
                                    </div>
                                    <div class="wt-doc-content">${linkifyHtml(d.bodyHtml)}</div>
                                    <div class="wt-row" style="gap:5px;">
                                        <button type="button" class="wt-btn wt-btn-sm" data-edit-doc="${d.id}" title="Đề xuất chỉnh sửa / xóa">✏️</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    ${filtered.length > 120 ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);font-size:13px;">Đang hiển thị 120 kết quả đầu tiên — hãy gõ thêm từ khóa hoặc chọn Tag để thu hẹp.</div>` : ''}
                </div>
            </div>
        `;

        const searchEl = document.getElementById('doc-search-input');
        searchEl?.addEventListener('input', () => {
            state.docSearch = searchEl.value;
            renderDocListTab(body);
            const refreshed = document.getElementById('doc-search-input');
            if (refreshed) {
                refreshed.focus();
                refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
            }
        });
        document.getElementById('doc-fav-toggle')?.addEventListener('click', () => {
            state.docFavOnly = !state.docFavOnly;
            renderDocListTab(body);
        });
        document.getElementById('doc-clear-filters')?.addEventListener('click', () => {
            state.docSearch = '';
            state.docTagFilter = '';
            state.docFavOnly = false;
            renderDocListTab(body);
        });
        body.querySelectorAll('[data-doc-tag]').forEach((b) => {
            b.addEventListener('click', () => {
                state.docTagFilter = b.getAttribute('data-doc-tag');
                renderDocListTab(body);
            });
        });
        body.querySelectorAll('[data-fav-id]').forEach((b) => {
            b.addEventListener('click', async () => {
                const idStr = b.getAttribute('data-fav-id');
                if (state.favoriteIds.has(idStr)) state.favoriteIds.delete(idStr);
                else state.favoriteIds.add(idStr);
                b.classList.toggle('active', state.favoriteIds.has(idStr));
                try {
                    await global.WebToolAPI.saveFavoriteDocs(Array.from(state.favoriteIds).join(', '));
                } catch (err) { toast(err.message, 'error'); }
            });
        });
        body.querySelectorAll('[data-edit-doc]').forEach((b) => {
            b.addEventListener('click', () => {
                const doc = state.documents.find((x) => String(x.id) === b.getAttribute('data-edit-doc'));
                if (doc) openDocRequestModal(doc);
            });
        });
    }

    function openDocRequestModal(doc) {
        const isEdit = Boolean(doc);
        const selectedTags = new Set(doc ? doc.tags : []);
        openModal(isEdit ? `Đề xuất chỉnh sửa tài liệu #${doc.id}` : 'Đề xuất thêm tài liệu mới', `
            <form id="wt-doc-req-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề tài liệu *</label>
                    <input id="doc-req-title" class="wt-input" type="text" required value="${esc(doc ? doc.titleHtml.replace(/<br\s*\/?>/gi, ' ') : '')}" placeholder="Nhập tiêu đề tài liệu...">
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Chọn Tags</label>
                    <div id="doc-req-tags" class="wt-tag-bar" style="max-height:110px;overflow-y:auto;padding:8px;border:1px solid var(--wt-border);border-radius:10px;">
                        ${state.tags.map((t) => `<button type="button" class="wt-tag-chip ${selectedTags.has(t) ? 'active' : ''}" data-pick-tag="${esc(t)}">${esc(t)}</button>`).join('')}
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nội dung / Hướng dẫn / Link *</label>
                    <textarea id="doc-req-body" class="wt-textarea" style="min-height:150px;" required placeholder="Nhập nội dung chi tiết hoặc link hướng dẫn...">${esc(doc ? doc.bodyHtml.replace(/<br\s*\/?>/gi, '\n') : '')}</textarea>
                </div>
                <div class="wt-row-between">
                    ${isEdit ? `<button type="button" id="doc-req-delete" class="wt-btn wt-btn-danger">🗑 Đề xuất Xóa dòng này</button>` : '<span></span>'}
                    <div class="wt-row">
                        <button type="button" class="wt-btn" id="doc-req-cancel">Hủy</button>
                        <button type="submit" class="wt-btn wt-btn-primary">Gửi duyệt</button>
                    </div>
                </div>
            </form>
        `, () => {
            document.getElementById('doc-req-cancel')?.addEventListener('click', closeModal);
            document.querySelectorAll('[data-pick-tag]').forEach((b) => {
                b.addEventListener('click', () => {
                    const t = b.getAttribute('data-pick-tag');
                    if (selectedTags.has(t)) selectedTags.delete(t);
                    else selectedTags.add(t);
                    b.classList.toggle('active', selectedTags.has(t));
                });
            });
            document.getElementById('doc-req-delete')?.addEventListener('click', async () => {
                if (!confirm(`Gửi yêu cầu XÓA tài liệu #${doc.id} tới Leader/Admin?`)) return;
                const u = state.user;
                const payload = `[Emp:${u.nickname} (${u.email})] <font style="color:red; font-weight:bold;">DELETE</font> [TAG:DELETE]{-}<font style="color:red; font-weight:bold;">This User request DELETE this row</font>`;
                try {
                    await global.WebToolAPI.requestEditDocument(doc.id, payload);
                    toast('Đã gửi yêu cầu XÓA! Chờ Admin/Manager duyệt.', 'success');
                    closeModal();
                    await reloadDocuments();
                } catch (err) { toast(err.message, 'error'); }
            });
            document.getElementById('wt-doc-req-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const title = document.getElementById('doc-req-title').value.trim();
                const content = document.getElementById('doc-req-body').value.trim().replace(/\n/g, '<br>');
                if (!title || !content) return;
                const u = state.user;
                const tagStr = Array.from(selectedTags).join(',');
                const formatted = `[Emp:${u.nickname} (${u.email})] ${title} ${tagStr ? `[TAG:${tagStr}]` : ''}{-}${content}`;
                try {
                    if (isEdit) await global.WebToolAPI.requestEditDocument(doc.id, formatted);
                    else await global.WebToolAPI.requestAddDocument(formatted);
                    toast('Đã gửi đề xuất! Chờ Admin/Manager phê duyệt.', 'success');
                    closeModal();
                    await reloadDocuments();
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    function renderDocApprovalTab(body) {
        if (state.docRequests.length === 0) {
            body.innerHTML = `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);padding:32px;">✅ Hiện không có đề xuất chỉnh sửa/thêm mới nào đang chờ duyệt.</div>`;
            return;
        }
        body.innerHTML = `<div class="wt-stack-md">${state.docRequests.map((req) => {
            const isAdd = req.request_type === 'RequestAddNew' || req.doc_id == null;
            const cleaned = String(req.content || '').replace(/\[Emp:.*?\]/, '').trim();
            const parsedNew = parseDocRow({ id: req.doc_id || 0, content: cleaned });
            const parsedOrigin = req.origin_content ? parseDocRow({ id: req.doc_id, content: req.origin_content }) : null;
            return `
                <div class="wt-card">
                    <div class="wt-row-between" style="margin-bottom:12px;">
                        <div class="wt-row">
                            <span class="wt-role-badge ${isAdd ? 'role-User' : 'role-Pending'}">${isAdd ? '➕ Thêm mới' : `✏️ Sửa tài liệu #${req.doc_id}`}</span>
                            <span style="font-size:12.5px;color:var(--wt-text-muted);">Gửi bởi <b>${esc(req.requested_by_name || req.requested_by_email || 'Thành viên')}</b> • ${formatDateVN(req.created_at)}</span>
                        </div>
                        <div class="wt-row">
                            <button type="button" class="wt-btn wt-btn-sm wt-btn-success" data-approve-req="${req.id}">✓ Duyệt</button>
                            <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-deny-req="${req.id}">✕ Từ chối</button>
                        </div>
                    </div>
                    <div class="${parsedOrigin ? 'wt-grid-2' : ''}">
                        ${parsedOrigin ? `
                            <div style="padding:12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                                <div style="font-size:11px;font-weight:700;color:var(--wt-text-muted);margin-bottom:6px;">BẢN GỐC HIỆN TẠI</div>
                                <div style="font-weight:700;margin-bottom:4px;">${linkifyHtml(parsedOrigin.titleHtml)}</div>
                                <div class="wt-doc-content">${linkifyHtml(parsedOrigin.bodyHtml)}</div>
                            </div>
                        ` : ''}
                        <div style="padding:12px;border-radius:10px;background:var(--wt-success-soft);border:1px solid rgba(16,185,129,0.3);">
                            <div style="font-size:11px;font-weight:700;color:var(--wt-success);margin-bottom:6px;">NỘI DUNG ĐỀ XUẤT MỚI</div>
                            <div style="font-weight:700;margin-bottom:4px;">${linkifyHtml(parsedNew.titleHtml)}</div>
                            <div class="wt-doc-content">${linkifyHtml(parsedNew.bodyHtml)}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('')}</div>`;

        body.querySelectorAll('[data-approve-req]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const req = state.docRequests.find((r) => r.id === btn.getAttribute('data-approve-req'));
                if (!req) return;
                btn.disabled = true;
                const cleaned = String(req.content || '').replace(/\[Emp:.*?\]/, '').trim();
                try {
                    await global.WebToolAPI.approveDocumentRequest(req.id, cleaned);
                    toast('Đã phê duyệt và cập nhật Kho tài liệu!', 'success');
                    await reloadDocuments();
                } catch (err) {
                    toast(err.message, 'error');
                    btn.disabled = false;
                }
            });
        });

        body.querySelectorAll('[data-deny-req]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Từ chối và xóa đề xuất này?')) return;
                btn.disabled = true;
                try {
                    await global.WebToolAPI.denyDocumentRequest(btn.getAttribute('data-deny-req'));
                    toast('Đã từ chối đề xuất.', 'info');
                    await reloadDocuments();
                } catch (err) {
                    toast(err.message, 'error');
                    btn.disabled = false;
                }
            });
        });
    }

    // ========================================================================
    // VIEW 4: SMS HUB (PERSONAL SMS + SHARED SMS)
    // ========================================================================

    function renderSmsView(el) {
        const q = state.smsSearch.trim().toLowerCase();
        const groups = {};
        state.sharedSms.forEach((s) => {
            if (q && !(s.title + ' ' + s.content + ' ' + s.group_name).toLowerCase().includes(q)) return;
            if (!groups[s.group_name]) groups[s.group_name] = [];
            groups[s.group_name].push(s);
        });
        const filteredPersonal = state.personalSmsList.filter((s) => !q || (s.subject + ' ' + s.content).toLowerCase().includes(q));

        el.innerHTML = `
            <div class="wt-stack-lg">
                <div class="wt-card" style="padding:14px 16px;">
                    <div class="wt-row">
                        <input id="sms-search-input" class="wt-input" style="flex:1;min-width:220px;" type="text" placeholder="🔍 Tìm mẫu tin nhắn SMS..." value="${esc(state.smsSearch)}">
                        <input id="sms-name-vn" class="wt-input" style="max-width:190px;" type="text" placeholder="Tên VN (thay thế ***)" value="${esc(state.smsNameVn)}">
                        <input id="sms-name-en" class="wt-input" style="max-width:190px;" type="text" placeholder="Tên EN (thay thế ---)" value="${esc(state.smsNameEn)}">
                        <button type="button" id="sms-edit-personal-btn" class="wt-btn wt-btn-primary">✏️ Sửa SMS cá nhân</button>
                    </div>
                </div>

                <!-- Personal SMS -->
                <section class="wt-card">
                    <div class="wt-card-header">
                        <h3 class="wt-card-title">⭐ SMS cá nhân của bạn (${filteredPersonal.length})</h3>
                        <span style="font-size:12px;color:var(--wt-text-muted);">Bấm vào bất kỳ thẻ nào để Copy ngay</span>
                    </div>
                    ${filteredPersonal.length === 0
                        ? `<div style="color:var(--wt-text-muted);font-size:13px;">Chưa có SMS cá nhân nào. Bấm <b>Sửa SMS cá nhân</b> để thêm mới.</div>`
                        : `<div class="wt-sms-grid">${filteredPersonal.map((s, idx) => `
                            <div class="wt-sms-card" data-copy-personal="${idx}">
                                <div class="wt-sms-title"><span>${esc(s.subject || '(Không tiêu đề)')}</span><span>📋</span></div>
                                <div class="wt-sms-preview">${esc(s.content)}</div>
                            </div>
                        `).join('')}</div>`}
                </section>

                <!-- Shared SMS grouped -->
                ${Object.entries(groups).map(([gName, items]) => `
                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">💬 ${esc(gName)} (${items.length})</h3>
                        </div>
                        <div class="wt-sms-grid">
                            ${items.map((s) => `
                                <div class="wt-sms-card" data-copy-shared="${s.id}">
                                    <div class="wt-sms-title">
                                        <span>${esc(s.title)}</span>
                                        ${s.has_input ? '<span class="wt-doc-tag-pill">Điền tên</span>' : '<span>📋</span>'}
                                    </div>
                                    <div class="wt-sms-preview">${esc(s.content)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                `).join('')}
            </div>
        `;

        const sInput = document.getElementById('sms-search-input');
        sInput?.addEventListener('input', () => {
            state.smsSearch = sInput.value;
            renderSmsView(el);
            const r = document.getElementById('sms-search-input');
            if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
        });
        document.getElementById('sms-name-vn')?.addEventListener('input', (e) => { state.smsNameVn = e.target.value; });
        document.getElementById('sms-name-en')?.addEventListener('input', (e) => { state.smsNameEn = e.target.value; });
        document.getElementById('sms-edit-personal-btn')?.addEventListener('click', openEditPersonalSmsModal);

        el.querySelectorAll('[data-copy-personal]').forEach((card) => {
            card.addEventListener('click', () => {
                const item = filteredPersonal[Number(card.getAttribute('data-copy-personal'))];
                if (item) copyText(item.content, `Đã copy SMS: ${item.subject || 'Cá nhân'}`);
            });
        });

        el.querySelectorAll('[data-copy-shared]').forEach((card) => {
            card.addEventListener('click', () => {
                const item = state.sharedSms.find((x) => String(x.id) === card.getAttribute('data-copy-shared'));
                if (!item) return;
                let text = item.content;
                if (item.has_input) {
                    const vn = state.smsNameVn.trim() || state.user.nickname || '***';
                    const en = state.smsNameEn.trim() || vn.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D') || '---';
                    text = text.replace(/\*\*\*/g, vn).replace(/---/g, en);
                }
                copyText(text, `Đã copy SMS: ${item.title}`);
            });
        });
    }

    function openEditPersonalSmsModal() {
        const rows = [...state.personalSmsList];
        while (rows.length < 10) rows.push({ subject: '', content: '' });

        openModal('Chỉnh sửa SMS cá nhân', `
            <form id="wt-psms-form" class="wt-stack-md">
                <div style="font-size:12.5px;color:var(--wt-text-muted);">Điền tiêu đề và nội dung các mẫu SMS bạn hay dùng (tối đa 10 mẫu, đồng bộ riêng cho tài khoản của bạn).</div>
                <div class="wt-stack-md" style="max-height:58vh;overflow-y:auto;padding-right:4px;">
                    ${rows.map((r, i) => `
                        <div style="padding:10px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);" class="wt-stack-md">
                            <input class="wt-input" data-psms-subj="${i}" placeholder="Tiêu đề mẫu #${i + 1}" value="${esc(r.subject)}">
                            <textarea class="wt-textarea" style="min-height:66px;" data-psms-body="${i}" placeholder="Nội dung SMS #${i + 1}">${esc(r.content)}</textarea>
                        </div>
                    `).join('')}
                </div>
                <div class="wt-row" style="justify-content:flex-end;">
                    <button type="button" class="wt-btn" id="psms-cancel">Hủy</button>
                    <button type="submit" class="wt-btn wt-btn-primary" id="psms-save">💾 Lưu lên Supabase</button>
                </div>
            </form>
        `, () => {
            document.getElementById('psms-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-psms-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const saveBtn = document.getElementById('psms-save');
                saveBtn.disabled = true;
                const nextList = [];
                for (let i = 0; i < rows.length; i++) {
                    const subj = document.querySelector(`[data-psms-subj="${i}"]`).value.trim();
                    const content = document.querySelector(`[data-psms-body="${i}"]`).value.trim();
                    if (subj || content) nextList.push({ subject: subj, content });
                }
                try {
                    await global.WebToolAPI.savePersonalSMS(serializePersonalSms(nextList));
                    state.personalSmsList = nextList;
                    toast('Đã lưu SMS cá nhân thành công!', 'success');
                    closeModal();
                    renderActiveView();
                } catch (err) {
                    toast(err.message, 'error');
                    saveBtn.disabled = false;
                }
            });
        });
    }

    // ========================================================================
    // VIEW 5: ONBOARD CALENDAR (V2 + V3 GOBOOKING + PASSCODE)
    // ========================================================================

    async function fetchGoBookingPasscode() {
        try {
            const res = await fetch('https://tool-pos.fast-boy.net/api/user-info?clientId=fastboyorder');
            const data = await res.json();
            state.passcode = data?.passcode || data?.data?.passcode || 'Không lấy được';
        } catch (_) {
            state.passcode = 'Không lấy được';
        }
        const btn = document.getElementById('onboard-passcode-btn');
        if (btn) btn.textContent = `🔑 Passcode: ${state.passcode}`;
    }

    function renderOnboardView(el) {
        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-row-between">
                    <div class="wt-subtabs">
                        <button type="button" class="wt-subtab-btn ${state.onboardTab === 'v2' ? 'active' : ''}" data-ob-tab="v2">Lịch Onboard 2.0</button>
                        <button type="button" class="wt-subtab-btn ${state.onboardTab === 'v3' ? 'active' : ''}" data-ob-tab="v3">Lịch Onboard 3.0 (GoBooking)</button>
                    </div>
                    <div class="wt-row">
                        <button type="button" id="onboard-passcode-btn" class="wt-btn wt-btn-sm">🔑 Passcode: ${esc(state.passcode)}</button>
                        <a class="wt-btn wt-btn-sm" href="${state.onboardTab === 'v3' ? ONBOARD_V3_URL : ONBOARD_V2_URL}" target="_blank" rel="noopener noreferrer">Mở tab mới ↗</a>
                        <button type="button" id="onboard-reload-btn" class="wt-btn wt-btn-sm">🔄 Tải lại</button>
                    </div>
                </div>
                <div class="wt-iframe-box">
                    <iframe id="wt-onboard-iframe" src="${state.onboardTab === 'v3' ? ONBOARD_V3_URL : ONBOARD_V2_URL}"></iframe>
                </div>
            </div>
        `;

        el.querySelectorAll('[data-ob-tab]').forEach((b) => {
            b.addEventListener('click', () => {
                state.onboardTab = b.getAttribute('data-ob-tab');
                renderOnboardView(el);
            });
        });
        document.getElementById('onboard-passcode-btn')?.addEventListener('click', async () => {
            await fetchGoBookingPasscode();
            if (state.passcode && state.passcode !== 'Không lấy được') {
                copyText(String(state.passcode), `Đã copy Passcode: ${state.passcode}`);
            }
        });
        document.getElementById('onboard-reload-btn')?.addEventListener('click', () => {
            const ifr = document.getElementById('wt-onboard-iframe');
            if (ifr) ifr.src = ifr.src;
        });

        if (state.passcode === '...') fetchGoBookingPasscode();
    }

    // ========================================================================
    // VIEW 6: LỊCH TRỰC (PRESERVING LIVE APPS SCRIPT API)
    // ========================================================================

    async function loadLichTrucData(forceReloadSheets = false) {
        state.lichTrucLoading = true;
        if (state.activeView === 'schedule') renderActiveView();
        try {
            if (forceReloadSheets || state.lichTrucSheets.length === 0) {
                const res = await fetch(LICH_TRUC_API_BASE);
                const list = await res.json();
                state.lichTrucSheets = Array.isArray(list)
                    ? list.map((s) => ({ label: String(s.sheetName || '').trim(), raw: String(s.sheetName || '') })).filter((s) => s.label)
                    : [];
                if (!state.lichTrucSelected && state.lichTrucSheets.length > 0) {
                    const saved = localStorage.getItem('webtool3_lich_truc_selected_sheet');
                    state.lichTrucSelected = (saved && state.lichTrucSheets.some((x) => x.raw === saved))
                        ? saved
                        : state.lichTrucSheets[0].raw;
                }
            }
            if (state.lichTrucSelected) {
                localStorage.setItem('webtool3_lich_truc_selected_sheet', state.lichTrucSelected);
                const res2 = await fetch(`${LICH_TRUC_API_BASE}?sheet=${encodeURIComponent(state.lichTrucSelected)}`);
                const rows = await res2.json();
                state.lichTrucRows = Array.isArray(rows) ? rows : [];
            }
        } catch (err) {
            toast('Không thể tải Lịch trực: ' + err.message, 'error');
        } finally {
            state.lichTrucLoading = false;
            if (state.activeView === 'schedule') renderActiveView();
        }
    }

    function renderScheduleView(el) {
        if (!state.lichTrucLoading && state.lichTrucSheets.length === 0) {
            loadLichTrucData(true);
        }

        const q = state.lichTrucStaffFilter.trim().toLowerCase();
        const headerRow = state.lichTrucRows[0] || [];
        const bodyRows = state.lichTrucRows.slice(1).filter((r) => {
            if (!Array.isArray(r) || r.every((c) => String(c || '').trim() === '')) return false;
            if (!q) return true;
            return r.join(' ').toLowerCase().includes(q);
        });

        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card" style="padding:14px 16px;">
                    <div class="wt-row-between">
                        <div class="wt-row">
                            <select id="lt-sheet-select" class="wt-select" style="width:auto;min-width:190px;">
                                ${state.lichTrucSheets.length === 0
                                    ? `<option value="">Đang tải danh sách tháng...</option>`
                                    : state.lichTrucSheets.map((s) => `<option value="${esc(s.raw)}" ${s.raw === state.lichTrucSelected ? 'selected' : ''}>📅 Tháng ${esc(s.label)}</option>`).join('')}
                            </select>
                            <input id="lt-staff-filter" class="wt-input" style="width:220px;" type="text" placeholder="🔍 Lọc theo tên nhân viên..." value="${esc(state.lichTrucStaffFilter)}">
                        </div>
                        <div class="wt-row">
                            <button type="button" id="lt-copy-rows" class="wt-btn wt-btn-sm">📋 Copy các dòng đang hiện</button>
                            <a class="wt-btn wt-btn-sm" href="https://docs.google.com/spreadsheets/d/1s2a2QqSHId1XKQTW2dSoBcQ-aBNBiF54VtNKMMZ_ADQ" target="_blank" rel="noopener noreferrer">Google Sheet ↗</a>
                            <button type="button" id="lt-refresh" class="wt-btn wt-btn-sm">🔄 Làm mới</button>
                        </div>
                    </div>
                </div>

                ${state.lichTrucLoading
                    ? `<div class="wt-card" style="text-align:center;padding:36px;"><div class="wt-spinner" style="margin:0 auto 10px;"></div>Đang tải Lịch trực...</div>`
                    : bodyRows.length === 0
                        ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);padding:32px;">Không có dữ liệu lịch trực phù hợp.</div>`
                        : `<div class="wt-table-wrap" style="max-height:calc(100vh - 240px);overflow:auto;">
                            <table class="wt-table">
                                <thead><tr>${headerRow.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                                <tbody>
                                    ${bodyRows.map((row) => `<tr>${headerRow.map((_, idx) => `<td>${esc(row[idx] ?? '')}</td>`).join('')}</tr>`).join('')}
                                </tbody>
                            </table>
                        </div>`}
            </div>
        `;

        document.getElementById('lt-sheet-select')?.addEventListener('change', (e) => {
            state.lichTrucSelected = e.target.value;
            loadLichTrucData(false);
        });
        const fInput = document.getElementById('lt-staff-filter');
        fInput?.addEventListener('input', () => {
            state.lichTrucStaffFilter = fInput.value;
            renderScheduleView(el);
            const r = document.getElementById('lt-staff-filter');
            if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
        });
        document.getElementById('lt-refresh')?.addEventListener('click', () => loadLichTrucData(true));
        document.getElementById('lt-copy-rows')?.addEventListener('click', () => {
            const text = [headerRow, ...bodyRows].map((r) => r.join('\t')).join('\n');
            copyText(text, `Đã copy ${bodyRows.length} dòng lịch trực!`);
        });
    }

    // ========================================================================
    // VIEW 7: HANDY TOOLS (TIP SPLITTER + TIMEZONE CONVERTER TO TEXAS)
    // ========================================================================

    function renderToolsView(el) {
        const totalAmt = state.tipRows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
        const totalTip = parseFloat(state.tipTotal) || 0;

        el.innerHTML = `
            <div class="wt-grid-2">
                <!-- Tip Splitter -->
                <section class="wt-card">
                    <div class="wt-card-header">
                        <h3 class="wt-card-title">💰 Tip Splitter (Chia Tip theo doanh thu)</h3>
                        <div class="wt-row">
                            <button type="button" id="tip-add-row" class="wt-btn wt-btn-sm wt-btn-primary">+ Thêm thợ</button>
                            <button type="button" id="tip-clear" class="wt-btn wt-btn-sm">Xóa</button>
                        </div>
                    </div>
                    <div class="wt-stack-md">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tổng tiền Tip cần chia ($)</label>
                            <input id="tip-total-input" class="wt-input" type="number" step="0.01" placeholder="Ví dụ: 50" value="${esc(state.tipTotal)}">
                        </div>
                        <div class="wt-table-wrap">
                            <table class="wt-table">
                                <thead>
                                    <tr><th>Tên thợ</th><th>Doanh thu ($)</th><th>Tỷ lệ</th><th>Tip nhận ($)</th><th></th></tr>
                                </thead>
                                <tbody>
                                    ${state.tipRows.map((r, idx) => {
                                        const amt = parseFloat(r.amount) || 0;
                                        const pct = totalAmt > 0 ? (amt / totalAmt) * 100 : 0;
                                        const share = totalAmt > 0 ? (amt / totalAmt) * totalTip : 0;
                                        return `
                                            <tr>
                                                <td><input class="wt-input" style="padding:6px 8px;" data-tip-name="${idx}" value="${esc(r.name)}"></td>
                                                <td><input class="wt-input" style="padding:6px 8px;" type="number" step="0.01" data-tip-amt="${idx}" value="${esc(r.amount)}" placeholder="0"></td>
                                                <td>${pct.toFixed(1)}%</td>
                                                <td><b style="color:var(--wt-accent);">$${share.toFixed(2)}</b></td>
                                                <td><button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-tip-del="${idx}">✕</button></td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                        <div style="font-size:13px;color:var(--wt-text-secondary);">
                            Tổng doanh thu: <b>$${totalAmt.toFixed(2)}</b> • Tổng Tip chia: <b>$${totalTip.toFixed(2)}</b>
                        </div>
                    </div>
                </section>

                <!-- Appointment Timezone Converter -->
                <section class="wt-card">
                    <div class="wt-card-header">
                        <h3 class="wt-card-title">🕒 Quy đổi giờ hẹn sang giờ Texas (Houston)</h3>
                    </div>
                    <div class="wt-stack-md">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Múi giờ của tiệm (khách hàng)</label>
                            <select id="tz-customer-select" class="wt-select">
                                <option value="America/New_York">Eastern Time (NY, FL, GA, VA, NC, OH, PA, MI...)</option>
                                <option value="America/Chicago">Central Time (TX, IL, TN, LA, MN, MO...)</option>
                                <option value="America/Denver">Mountain Time (CO, UT, NM, MT...)</option>
                                <option value="America/Phoenix">Arizona (MST - no DST)</option>
                                <option value="America/Los_Angeles">Pacific Time (CA, WA, OR, NV...)</option>
                                <option value="America/Anchorage">Alaska Time (AK)</option>
                                <option value="Pacific/Honolulu">Hawaii Time (HI)</option>
                                <option value="Australia/Melbourne">Victoria / Sydney, Australia</option>
                                <option value="Asia/Ho_Chi_Minh">Việt Nam (GMT+7)</option>
                            </select>
                        </div>
                        <div class="wt-grid-2">
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Ngày khách chọn</label>
                                <input id="tz-date-input" class="wt-input" type="date" value="${new Date().toISOString().slice(0, 10)}">
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Giờ khách chọn</label>
                                <input id="tz-time-input" class="wt-input" type="time" value="10:00">
                            </div>
                        </div>
                        <button type="button" id="tz-calc-btn" class="wt-btn wt-btn-primary">Quy đổi sang giờ Texas</button>
                        <div id="tz-result-box" style="padding:14px;border-radius:12px;background:var(--wt-accent-soft);border:1px solid var(--wt-border);font-size:14px;font-weight:700;text-align:center;">
                            Chọn múi giờ &amp; thời gian rồi bấm Quy đổi
                        </div>
                    </div>
                </section>
            </div>
        `;

        document.getElementById('tip-total-input')?.addEventListener('input', (e) => {
            state.tipTotal = e.target.value;
            renderToolsView(el);
            const r = document.getElementById('tip-total-input');
            if (r) r.focus();
        });
        document.getElementById('tip-add-row')?.addEventListener('click', () => {
            state.tipRows.push({ name: `Tech ${state.tipRows.length + 1}`, amount: '' });
            renderToolsView(el);
        });
        document.getElementById('tip-clear')?.addEventListener('click', () => {
            state.tipTotal = '';
            state.tipRows = [{ name: 'Tech 1', amount: '' }, { name: 'Tech 2', amount: '' }];
            renderToolsView(el);
        });
        el.querySelectorAll('[data-tip-name]').forEach((inp) => {
            inp.addEventListener('input', () => { state.tipRows[Number(inp.getAttribute('data-tip-name'))].name = inp.value; });
        });
        el.querySelectorAll('[data-tip-amt]').forEach((inp) => {
            inp.addEventListener('change', () => {
                state.tipRows[Number(inp.getAttribute('data-tip-amt'))].amount = inp.value;
                renderToolsView(el);
            });
        });
        el.querySelectorAll('[data-tip-del]').forEach((b) => {
            b.addEventListener('click', () => {
                if (state.tipRows.length <= 1) return;
                state.tipRows.splice(Number(b.getAttribute('data-tip-del')), 1);
                renderToolsView(el);
            });
        });

        document.getElementById('tz-calc-btn')?.addEventListener('click', () => {
            const tz = document.getElementById('tz-customer-select').value;
            const dStr = document.getElementById('tz-date-input').value;
            const tStr = document.getElementById('tz-time-input').value;
            const out = document.getElementById('tz-result-box');
            if (!dStr || !tStr) { out.textContent = 'Vui lòng chọn đầy đủ ngày và giờ.'; return; }

            // Compute exact offset difference between customer TZ and America/Chicago at chosen local date/time
            const ref = new Date(`${dStr}T${tStr}:00Z`);
            const getOffsetMin = (timeZone, date) => {
                const localized = new Date(date.toLocaleString('en-US', { timeZone }));
                const utc = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
                return Math.round((localized - utc) / 60000);
            };
            const custOff = getOffsetMin(tz, ref);
            const txOff = getOffsetMin('America/Chicago', ref);
            const diffMin = txOff - custOff;
            const txDate = new Date(ref.getTime() + diffMin * 60000);
            const hh = String(txDate.getUTCHours()).padStart(2, '0');
            const mm = String(txDate.getUTCMinutes()).padStart(2, '0');
            const hour12 = txDate.getUTCHours() % 12 || 12;
            const ampm = txDate.getUTCHours() >= 12 ? 'PM' : 'AM';
            const dd = String(txDate.getUTCDate()).padStart(2, '0');
            const mo = String(txDate.getUTCMonth() + 1).padStart(2, '0');
            const yy = txDate.getUTCFullYear();
            const diffHours = diffMin / 60;
            out.innerHTML = `
                <div style="font-size:12px;color:var(--wt-text-muted);font-weight:600;">Giờ hẹn tại Texas (Chênh lệch: ${diffHours >= 0 ? '+' : ''}${diffHours} giờ)</div>
                <div style="font-size:20px;color:var(--wt-accent);margin-top:4px;">${hour12}:${mm} ${ampm} (${hh}:${mm}) — ${dd}/${mo}/${yy}</div>
            `;
        });
    }

    // ========================================================================
    // VIEW 8: USER MANAGEMENT (STRICT ADMIN > MANAGER > USER + PENDING APPROVAL)
    // ========================================================================

    function renderUsersView(el) {
        if (!isManagerOrAdmin()) {
            el.innerHTML = `<div class="wt-card">Bạn không có quyền truy cập mục này.</div>`;
            return;
        }
        const callerIsAdmin = isAdmin();
        const pendingCount = state.usersList.filter((u) => u.role === 'Pending').length;
        const activeCount = state.usersList.filter((u) => ['Admin', 'Manager', 'User'].includes(u.role)).length;
        const inactiveCount = state.usersList.filter((u) => u.role === 'Inactive').length;

        const q = state.userSearch.trim().toLowerCase();
        const filtered = state.usersList.filter((u) => {
            if (state.userSubtab === 'pending' && u.role !== 'Pending') return false;
            if (state.userSubtab === 'active' && !['Admin', 'Manager', 'User'].includes(u.role)) return false;
            if (state.userSubtab === 'inactive' && u.role !== 'Inactive') return false;
            if (q && !(u.nickname + ' ' + u.full_name + ' ' + u.email + ' ' + u.role).toLowerCase().includes(q)) return false;
            return true;
        });

        el.innerHTML = `
            <div class="wt-stack-lg">
                <!-- Manager / Admin Action Bar -->
                <div class="wt-row-between">
                    <div class="wt-subtabs">
                        <button type="button" class="wt-subtab-btn ${state.userSubtab === 'all' ? 'active' : ''}" data-u-tab="all">Tất cả (${state.usersList.length})</button>
                        <button type="button" class="wt-subtab-btn ${state.userSubtab === 'pending' ? 'active' : ''}" data-u-tab="pending">
                            ⏳ Chờ duyệt (${pendingCount})
                        </button>
                        <button type="button" class="wt-subtab-btn ${state.userSubtab === 'active' ? 'active' : ''}" data-u-tab="active">Đang hoạt động (${activeCount})</button>
                        <button type="button" class="wt-subtab-btn ${state.userSubtab === 'inactive' ? 'active' : ''}" data-u-tab="inactive">Tạm ngưng (${inactiveCount})</button>
                    </div>
                    <div class="wt-row">
                        <button type="button" id="um-push-refresh" class="wt-btn">⚡ Push Refresh toàn hệ thống</button>
                        <button type="button" id="um-add-btn" class="wt-btn wt-btn-primary">+ Thêm thành viên</button>
                    </div>
                </div>

                <div class="wt-card" style="padding:12px 16px;">
                    <div class="wt-row-between">
                        <input id="um-search-input" class="wt-input" style="max-width:340px;" type="text" placeholder="🔍 Tìm theo tên, nickname, email..." value="${esc(state.userSearch)}">
                        <div style="font-size:12px;color:var(--wt-text-muted);">
                            Phân cấp quyền: <b>Admin &gt; Manager &gt; User</b> (${callerIsAdmin ? 'Bạn là Admin: toàn quyền quản trị' : 'Bạn là Manager: duyệt & quản lý User'})
                        </div>
                    </div>
                </div>

                <div class="wt-table-wrap">
                    <table class="wt-table">
                        <thead>
                            <tr>
                                <th>Thành viên</th>
                                <th>Email Google</th>
                                <th>Vai trò</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filtered.length === 0
                                ? `<tr><td colspan="4" style="text-align:center;color:var(--wt-text-muted);padding:24px;">Không có thành viên nào trong mục này.</td></tr>`
                                : filtered.map((acc) => {
                                    const isSelf = acc.email === state.user.email;
                                    // Strict hierarchy: Admin > Manager > User
                                    const canTouch = !isSelf && (callerIsAdmin || !['Admin', 'Manager'].includes(acc.role));
                                    let actions = '';

                                    if (isSelf) {
                                        actions = `<span style="font-size:12px;color:var(--wt-text-muted);font-style:italic;">Tài khoản của bạn</span>`;
                                    } else if (!canTouch) {
                                        actions = `<span style="font-size:12px;color:var(--wt-text-muted);font-style:italic;">🔒 Chỉ Admin được quản lý</span>`;
                                    } else if (acc.role === 'Pending') {
                                        actions = `
                                            <button type="button" class="wt-btn wt-btn-sm wt-btn-success" data-u-role="User" data-u-id="${acc.id}">✓ Duyệt User</button>
                                            ${callerIsAdmin ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-primary" data-u-role="Manager" data-u-id="${acc.id}">✓ Duyệt Manager</button>` : ''}
                                            <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-u-del="${acc.id}">✕ Từ chối</button>
                                        `;
                                    } else if (acc.role === 'Inactive') {
                                        actions = `
                                            <button type="button" class="wt-btn wt-btn-sm wt-btn-success" data-u-role="User" data-u-id="${acc.id}">Kích hoạt User</button>
                                            ${callerIsAdmin ? `<button type="button" class="wt-btn wt-btn-sm" data-u-role="Manager" data-u-id="${acc.id}">Kích hoạt Manager</button>` : ''}
                                            <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-u-del="${acc.id}">🗑 Xóa</button>
                                        `;
                                    } else {
                                        actions = `
                                            ${callerIsAdmin && acc.role !== 'Admin' ? `<button type="button" class="wt-btn wt-btn-sm" data-u-role="Admin" data-u-id="${acc.id}">Lên Admin</button>` : ''}
                                            ${callerIsAdmin && acc.role !== 'Manager' ? `<button type="button" class="wt-btn wt-btn-sm" data-u-role="Manager" data-u-id="${acc.id}">Đổi Manager</button>` : ''}
                                            ${callerIsAdmin && acc.role !== 'User' ? `<button type="button" class="wt-btn wt-btn-sm" data-u-role="User" data-u-id="${acc.id}">Hạ User</button>` : ''}
                                            <button type="button" class="wt-btn wt-btn-sm" data-u-role="Inactive" data-u-id="${acc.id}">Tạm ngưng</button>
                                            <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-u-del="${acc.id}">🗑 Xóa</button>
                                        `;
                                    }

                                    return `
                                        <tr>
                                            <td>
                                                <div style="font-weight:700;">${esc(acc.nickname)}</div>
                                                <div style="font-size:12px;color:var(--wt-text-muted);">${esc(acc.full_name || '—')}${acc.staff_code ? ` • #${esc(acc.staff_code)}` : ''}</div>
                                            </td>
                                            <td style="font-family:monospace;font-size:12.5px;">${esc(acc.email)}</td>
                                            <td><span class="wt-role-badge role-${esc(acc.role)}">${esc(acc.role)}</span></td>
                                            <td><div class="wt-row" style="gap:6px;">${actions}</div></td>
                                        </tr>
                                    `;
                                }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        el.querySelectorAll('[data-u-tab]').forEach((b) => {
            b.addEventListener('click', () => {
                state.userSubtab = b.getAttribute('data-u-tab');
                renderUsersView(el);
            });
        });
        const sInput = document.getElementById('um-search-input');
        sInput?.addEventListener('input', () => {
            state.userSearch = sInput.value;
            renderUsersView(el);
            const r = document.getElementById('um-search-input');
            if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
        });

        document.getElementById('um-add-btn')?.addEventListener('click', openAddUserModal);
        document.getElementById('um-push-refresh')?.addEventListener('click', async () => {
            if (!confirm('Gửi tín hiệu buộc toàn bộ người dùng đang mở Web-Tools tự tải lại trang?')) return;
            try {
                const ts = await global.WebToolAPI.pushRefreshAll();
                state.lastRefreshTs = ts;
                toast('Đã gửi tín hiệu Push Refresh thành công!', 'success');
            } catch (err) { toast(err.message, 'error'); }
        });

        el.querySelectorAll('[data-u-role]').forEach((b) => {
            b.addEventListener('click', async () => {
                const uid = b.getAttribute('data-u-id');
                const targetRole = b.getAttribute('data-u-role');
                const acc = state.usersList.find((x) => x.id === uid);
                if (!acc) return;
                if (!confirm(`Đổi vai trò của "${acc.nickname}" (${acc.email}) thành ${targetRole}?`)) return;
                try {
                    await global.WebToolAPI.updateUserRole(uid, targetRole);
                    toast(`Đã cập nhật ${acc.nickname} → ${targetRole}`, 'success');
                    await reloadUsers();
                } catch (err) { toast(err.message, 'error'); }
            });
        });

        el.querySelectorAll('[data-u-del]').forEach((b) => {
            b.addEventListener('click', async () => {
                const uid = b.getAttribute('data-u-del');
                const acc = state.usersList.find((x) => x.id === uid);
                if (!acc) return;
                if (!confirm(`Xóa vĩnh viễn "${acc.nickname}" (${acc.email}) khỏi hệ thống?`)) return;
                try {
                    await global.WebToolAPI.deleteUser(uid);
                    toast(`Đã xóa ${acc.email}`, 'success');
                    await reloadUsers();
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    function openAddUserModal() {
        const callerIsAdmin = isAdmin();
        openModal('Thêm thành viên mới vào hệ thống', `
            <form id="wt-add-user-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Họ và tên</label>
                    <input id="au-fullname" class="wt-input" type="text" placeholder="Nguyễn Văn A" maxlength="100">
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nickname hiển thị *</label>
                    <input id="au-nickname" class="wt-input" type="text" placeholder="Alex Nguyễn" maxlength="50" required>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Email Google *</label>
                    <input id="au-email" class="wt-input" type="email" placeholder="ten_ban@fastboy.net" required>
                </div>
                <div class="wt-grid-2">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mã nhân viên (tuỳ chọn)</label>
                        <input id="au-code" class="wt-input" type="text" placeholder="VD: 15">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Vai trò</label>
                        <select id="au-role" class="wt-select">
                            <option value="User">User</option>
                            ${callerIsAdmin ? '<option value="Manager">Manager</option><option value="Admin">Admin</option>' : ''}
                        </select>
                    </div>
                </div>
                <div class="wt-row" style="justify-content:flex-end;">
                    <button type="button" class="wt-btn" id="au-cancel">Hủy</button>
                    <button type="submit" class="wt-btn wt-btn-primary">Thêm thành viên</button>
                </div>
            </form>
        `, () => {
            document.getElementById('au-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-add-user-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    await global.WebToolAPI.addUser({
                        full_name: document.getElementById('au-fullname').value,
                        nickname: document.getElementById('au-nickname').value,
                        email: document.getElementById('au-email').value,
                        staff_code: document.getElementById('au-code').value,
                        role: document.getElementById('au-role').value
                    });
                    toast('Đã thêm thành viên thành công!', 'success');
                    closeModal();
                    await reloadUsers();
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    // ========================================================================
    // VIEW 9: SETTINGS & PERSONALIZATION
    // ========================================================================

    function renderSettingsView(el) {
        const u = state.user;
        const curMode = global.WebToolTheme.getMode();
        const curAccent = global.WebToolTheme.getAccent();
        const curCompact = global.WebToolTheme.getCompact();
        const daysLeft = global.WebToolAPI.getSessionDaysRemaining();

        el.innerHTML = `
            <div class="wt-grid-2">
                <!-- Personalization -->
                <section class="wt-card wt-stack-md">
                    <h3 class="wt-card-title">🎨 Giao diện &amp; Cá nhân hóa</h3>

                    <div>
                        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Chế độ hiển thị (Theme)</div>
                        <div class="wt-row">
                            <button type="button" class="wt-btn ${curMode === 'system' ? 'wt-btn-primary' : ''}" data-pref-theme="system">🖥 Theo hệ thống</button>
                            <button type="button" class="wt-btn ${curMode === 'light' ? 'wt-btn-primary' : ''}" data-pref-theme="light">☀️ Chế độ Sáng</button>
                            <button type="button" class="wt-btn ${curMode === 'dark' ? 'wt-btn-primary' : ''}" data-pref-theme="dark">🌙 Chế độ Tối</button>
                        </div>
                    </div>

                    <div>
                        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Màu sắc chủ đạo (Accent)</div>
                        <div class="wt-swatch-grid">
                            ${ACCENT_META.map((a) => `
                                <button type="button" class="wt-swatch ${curAccent === a.id ? 'active' : ''}" style="background:${a.color};" data-pref-accent="${a.id}" title="${a.label}"></button>
                            `).join('')}
                        </div>
                    </div>

                    <div>
                        <label class="wt-row" style="cursor:pointer;font-weight:600;">
                            <input id="pref-compact-toggle" type="checkbox" ${curCompact ? 'checked' : ''}>
                            <span>Chế độ gọn (Compact Mode — hiển thị nhiều nội dung hơn trên màn hình)</span>
                        </label>
                    </div>
                </section>

                <!-- Profile Edit -->
                <section class="wt-card wt-stack-md">
                    <h3 class="wt-card-title">👤 Thông tin hồ sơ cá nhân</h3>
                    <form id="wt-profile-form" class="wt-stack-md">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Email Google (không thể đổi)</label>
                            <input class="wt-input" value="${esc(u.email)}" disabled>
                        </div>
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nickname hiển thị *</label>
                            <input id="pf-nickname" class="wt-input" value="${esc(u.nickname)}" maxlength="50" required>
                        </div>
                        <div class="wt-grid-2">
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Họ và tên</label>
                                <input id="pf-fullname" class="wt-input" value="${esc(u.full_name)}" maxlength="100">
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mã nhân viên</label>
                                <input id="pf-code" class="wt-input" value="${esc(u.staff_code)}" maxlength="20">
                            </div>
                        </div>
                        <button type="submit" class="wt-btn wt-btn-primary">💾 Lưu hồ sơ</button>
                    </form>
                </section>

                <!-- Session & Security -->
                <section class="wt-card wt-stack-md">
                    <h3 class="wt-card-title">🔐 Bảo mật &amp; Phiên đăng nhập</h3>
                    <div style="font-size:13px;color:var(--wt-text-secondary);line-height:1.6;">
                        • Vai trò hiện tại: <span class="wt-role-badge role-${esc(u.role)}">${esc(u.role)}</span><br>
                        • Thời hạn phiên Google OAuth: tự động hết hạn sau <b>30 ngày</b> (còn khoảng <b>${daysLeft} ngày</b>).<br>
                        • Phiên đăng nhập của Web-Tools hoạt động độc lập, đăng xuất tại đây không ảnh hưởng Team-SS02-Portal.
                    </div>
                    <div class="wt-row">
                        <a class="wt-btn wt-btn-sm" href="./policy.html" target="_blank" rel="noopener noreferrer">📄 Chính sách bảo mật (Policy)</a>
                        <a class="wt-btn wt-btn-sm" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer">↩ Mở WebTool 3.0 cũ</a>
                        <button type="button" id="st-signout-btn" class="wt-btn wt-btn-sm wt-btn-danger">🚪 Đăng xuất</button>
                    </div>
                </section>

                <!-- Browser Permissions -->
                <section class="wt-card wt-stack-md">
                    <h3 class="wt-card-title">🧩 Quyền trình duyệt</h3>
                    <div style="font-size:13px;color:var(--wt-text-secondary);">Cấp quyền Clipboard và Pop-ups để dùng mượt tính năng Dán nhanh &amp; Mở Combo nhiều tab.</div>
                    <div class="wt-row">
                        <button type="button" id="perm-clipboard-btn" class="wt-btn wt-btn-sm">📋 Kiểm tra quyền Clipboard</button>
                        <button type="button" id="perm-popup-btn" class="wt-btn wt-btn-sm">🪟 Kiểm tra mở Pop-up</button>
                    </div>
                </section>
            </div>
        `;

        el.querySelectorAll('[data-pref-theme]').forEach((b) => {
            b.addEventListener('click', () => {
                const mode = b.getAttribute('data-pref-theme');
                global.WebToolTheme.setMode(mode);
                global.WebToolAPI.updateUiPreferences({ theme: mode });
                syncAppThemeButtons();
                renderSettingsView(el);
            });
        });

        el.querySelectorAll('[data-pref-accent]').forEach((b) => {
            b.addEventListener('click', () => {
                const accent = b.getAttribute('data-pref-accent');
                global.WebToolTheme.setAccent(accent);
                global.WebToolAPI.updateUiPreferences({ accent });
                renderSettingsView(el);
            });
        });

        document.getElementById('pref-compact-toggle')?.addEventListener('change', (e) => {
            global.WebToolTheme.setCompact(e.target.checked);
            global.WebToolAPI.updateUiPreferences({ compact: e.target.checked });
        });

        document.getElementById('wt-profile-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const updated = await global.WebToolAPI.updateOwnProfile({
                    nickname: document.getElementById('pf-nickname').value,
                    full_name: document.getElementById('pf-fullname').value,
                    staff_code: document.getElementById('pf-code').value
                });
                state.user = updated;
                const nameEl = document.getElementById('wt-topbar-username');
                if (nameEl) nameEl.textContent = updated.nickname;
                toast('Đã cập nhật hồ sơ cá nhân!', 'success');
            } catch (err) { toast(err.message, 'error'); }
        });

        document.getElementById('st-signout-btn')?.addEventListener('click', () => {
            if (state.callbacks.onLogout) state.callbacks.onLogout();
        });

        document.getElementById('perm-clipboard-btn')?.addEventListener('click', async () => {
            try {
                await navigator.clipboard.readText();
                toast('Quyền Clipboard đã được cấp!', 'success');
            } catch (_) { toast('Trình duyệt đang chặn Clipboard — hãy bấm Allow trên thanh địa chỉ.', 'error'); }
        });

        document.getElementById('perm-popup-btn')?.addEventListener('click', () => {
            const w = window.open('about:blank', '_blank');
            if (w) { w.close(); toast('Quyền mở Pop-up đã được bật!', 'success'); }
            else { toast('Pop-up đang bị chặn — hãy chọn Always Allow ở góc phải thanh địa chỉ.', 'error'); }
        });
    }

    // ========================================================================
    // DATA LOADING & REALTIME SYNC
    // ========================================================================

    async function reloadDocuments() {
        const [docs, tags, reqs] = await Promise.all([
            global.WebToolAPI.getMoreDocuments(),
            global.WebToolAPI.getDocumentTags(),
            isManagerOrAdmin() ? global.WebToolAPI.getAllDocumentRequestsDetailed() : Promise.resolve([])
        ]);
        state.documents = docs.map(parseDocRow);
        state.tags = tags;
        state.docRequests = reqs;
        updateBadges();
        if (state.activeView === 'documents' || state.activeView === 'dashboard') renderActiveView();
    }

    async function reloadAnnouncements() {
        const [anns, minis] = await Promise.all([
            global.WebToolAPI.getAnnouncementsDetailed(),
            global.WebToolAPI.getMiniAnnouncements()
        ]);
        state.announcements = anns;
        state.miniAnnouncements = minis;
        renderTicker();
        updateBadges();
        if (state.activeView === 'announcements' || state.activeView === 'dashboard') renderActiveView();
    }

    async function reloadUsers() {
        if (!isManagerOrAdmin()) return;
        state.usersList = await global.WebToolAPI.listUsers();
        updateBadges();
        if (state.activeView === 'users' || state.activeView === 'dashboard') renderActiveView();
    }

    async function loadInitialData() {
        const [mainRes, docs, tags, sharedSms, anns, refreshRes, reqs, users] = await Promise.all([
            global.WebToolAPI.initMainInterface(),
            global.WebToolAPI.getMoreDocuments(),
            global.WebToolAPI.getDocumentTags(),
            global.WebToolAPI.getSharedSMS(),
            global.WebToolAPI.getAnnouncementsDetailed(),
            global.WebToolAPI.getRefreshTimestamp(),
            isManagerOrAdmin() ? global.WebToolAPI.getAllDocumentRequestsDetailed() : Promise.resolve([]),
            isManagerOrAdmin() ? global.WebToolAPI.listUsers() : Promise.resolve([])
        ]);

        state.profileLinks = mainRes.profile || [];
        state.otherLinks = mainRes.otherDocuments || [];
        state.miniAnnouncements = mainRes.miniAnnouncements || [];
        state.documents = docs.map(parseDocRow);
        state.tags = tags;
        state.sharedSms = sharedSms;
        state.announcements = anns;
        state.docRequests = reqs;
        state.usersList = users;
        state.personalSmsList = parsePersonalSms(state.user.personal_sms || '');
        state.favoriteIds = new Set(
            String(state.user.favorite_doc_ids || '')
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
        );
        state.lastRefreshTs = refreshRes?.refresh || null;

        const savedRead = Number(state.user.ui_preferences?.lastReadAnnouncementAt || localStorage.getItem('wt4_last_read_ann') || 0);
        state.lastReadAnnTs = Number.isFinite(savedRead) ? savedRead : 0;

        renderTicker();
        updateBadges();
        renderActiveView();
    }

    function startRealtimeAndTimers() {
        state.unsubRealtime = global.WebToolAPI.subscribeRealtime({
            onRefreshTimestamp: (newTs) => {
                if (state.lastRefreshTs && newTs && newTs !== state.lastRefreshTs) {
                    toast('Quản trị viên vừa đẩy bản cập nhật mới — đang tải lại...', 'info');
                    setTimeout(() => location.reload(), 1200);
                } else if (newTs) {
                    state.lastRefreshTs = newTs;
                }
            },
            onRequestsChanged: () => {
                if (isManagerOrAdmin()) reloadDocuments();
            },
            onDocumentsChanged: () => {
                reloadDocuments();
            },
            onAnnouncementsChanged: () => {
                reloadAnnouncements();
            },
            onUsersChanged: () => {
                if (isManagerOrAdmin()) reloadUsers();
            }
        });

        // 60s fallback check for 30-day session expiry + refresh timestamp
        state.pollTimer = setInterval(async () => {
            if (global.WebToolAPI.isSessionExpired()) {
                if (state.callbacks.onSessionExpired) state.callbacks.onSessionExpired();
                return;
            }
            try {
                const r = await global.WebToolAPI.getRefreshTimestamp();
                if (state.lastRefreshTs && r?.refresh && r.refresh !== state.lastRefreshTs) {
                    location.reload();
                }
            } catch (_) {}
        }, 60000);
    }

    // ========================================================================
    // PUBLIC MOUNT / UNMOUNT API
    // ========================================================================

    global.WebToolWorkspace = {
        async mount(mountEl, session, callbacks = {}) {
            if (state.mounted) this.unmount();
            state.mounted = true;
            state.mountEl = mountEl;
            state.session = session;
            state.user = session.user;
            state.callbacks = callbacks;
            state.activeView = 'dashboard';

            renderShell();

            state.unsubTheme = global.WebToolTheme.onChange(syncAppThemeButtons);

            state.keydownHandler = (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                    e.preventDefault();
                    openGlobalSearchModal();
                } else if (e.key === 'Escape') {
                    closeModal();
                }
            };
            document.addEventListener('keydown', state.keydownHandler);

            try {
                await loadInitialData();
                startRealtimeAndTimers();
            } catch (err) {
                console.error('Failed loading workspace data:', err);
                toast('Lỗi tải dữ liệu từ Supabase: ' + (err.message || ''), 'error');
            }
        },

        unmount() {
            state.mounted = false;
            if (state.clockTimer) { clearInterval(state.clockTimer); state.clockTimer = null; }
            if (state.pollTimer) { clearInterval(state.pollTimer); state.pollTimer = null; }
            if (typeof state.unsubRealtime === 'function') { state.unsubRealtime(); state.unsubRealtime = null; }
            if (typeof state.unsubTheme === 'function') { state.unsubTheme(); state.unsubTheme = null; }
            if (state.keydownHandler) { document.removeEventListener('keydown', state.keydownHandler); state.keydownHandler = null; }
            closeModal();
            if (state.mountEl) state.mountEl.innerHTML = '';
            // Clear sensitive datasets from memory
            state.documents = [];
            state.announcements = [];
            state.miniAnnouncements = [];
            state.sharedSms = [];
            state.personalSmsList = [];
            state.profileLinks = [];
            state.otherLinks = [];
            state.usersList = [];
            state.docRequests = [];
            state.user = null;
        }
    };
})(window);
