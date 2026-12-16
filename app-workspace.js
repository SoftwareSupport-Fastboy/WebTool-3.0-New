/**
 * Web-Tools 4.0 — Modern Personalized Post-Login Workspace
 * Dynamically mounted into #app-mount ONLY after Google OAuth + Active Whitelist verification.
 */
(function (global) {
    'use strict';

    const OLD_VERSION_URL = 'https://softwaresupport-fastboy.github.io/WebTool-3.0/';

    const ACCENT_META = [
        { id: 'indigo', label: 'Indigo', color: '#4f46e5' },
        { id: 'blue', label: 'Ocean Blue', color: '#2563eb' },
        { id: 'emerald', label: 'Emerald', color: '#059669' },
        { id: 'violet', label: 'Violet', color: '#7c3aed' },
        { id: 'rose', label: 'Rose', color: '#e11d48' },
        { id: 'amber', label: 'Amber', color: '#d97706' }
    ];

    const SIDEBAR_STORAGE_KEY = 'wt4_sidebar_state_v1';
    const CLOCKS_STORAGE_KEY = 'wt4_world_clocks_v1';
    const CHECK_ID_STORAGE_KEY = 'wt4_check_id_custom_v1';
    const CUSTOM_DOCK_STORAGE_KEY = 'wt4_custom_dock_v1';
    const NOTES_STORAGE_KEY = 'wt4_personal_notes_v1';
    const MAX_EXTRA_PINNED_CLOCKS = 2;

    const DEFAULT_TX_CLOCK = Object.freeze({
        id: 'tx',
        code: 'TX',
        label: 'Houston, Texas (CT)',
        tz: 'America/Chicago',
        locked: true
    });

    const BUILTIN_CLOCKS = [
        { id: 'hcm', code: 'HCM', label: 'TP. Hồ Chí Minh (ICT)', tz: 'Asia/Ho_Chi_Minh', builtin: true },
        { id: 'mel', code: 'VIC', label: 'Victoria, Australia (AEST/AEDT)', tz: 'Australia/Melbourne', builtin: true },
        { id: 'ny', code: 'NY', label: 'New York (ET)', tz: 'America/New_York', builtin: true },
        { id: 'la', code: 'LA', label: 'Los Angeles (PT)', tz: 'America/Los_Angeles', builtin: true }
    ];

    const TIMEZONE_PRESETS = [
        { tz: 'America/New_York', label: 'Hoa Kỳ — Eastern (New York, Miami, Atlanta)', code: 'ET' },
        { tz: 'America/Chicago', label: 'Hoa Kỳ — Central (Dallas, Chicago, Houston)', code: 'CT' },
        { tz: 'America/Denver', label: 'Hoa Kỳ — Mountain (Denver, Salt Lake City)', code: 'MT' },
        { tz: 'America/Phoenix', label: 'Hoa Kỳ — Arizona (Phoenix, không DST)', code: 'AZ' },
        { tz: 'America/Los_Angeles', label: 'Hoa Kỳ — Pacific (Los Angeles, Seattle, SF)', code: 'PT' },
        { tz: 'America/Anchorage', label: 'Hoa Kỳ — Alaska (Anchorage)', code: 'AK' },
        { tz: 'Pacific/Honolulu', label: 'Hoa Kỳ — Hawaii (Honolulu)', code: 'HI' },
        { tz: 'America/Toronto', label: 'Canada — Toronto / Ottawa / Montreal (ET)', code: 'TOR' },
        { tz: 'America/Vancouver', label: 'Canada — Vancouver (PT)', code: 'VAN' },
        { tz: 'America/Edmonton', label: 'Canada — Calgary / Edmonton (MT)', code: 'CAL' },
        { tz: 'America/Winnipeg', label: 'Canada — Winnipeg (CT)', code: 'WPG' },
        { tz: 'America/Halifax', label: 'Canada — Halifax (AT)', code: 'HAL' },
        { tz: 'Asia/Ho_Chi_Minh', label: 'Việt Nam — TP. Hồ Chí Minh / Hà Nội (ICT)', code: 'VN' },
        { tz: 'Asia/Singapore', label: 'Singapore (SGT)', code: 'SGP' },
        { tz: 'Asia/Bangkok', label: 'Thái Lan — Bangkok (ICT)', code: 'BKK' },
        { tz: 'Asia/Tokyo', label: 'Nhật Bản — Tokyo (JST)', code: 'TYO' },
        { tz: 'Asia/Seoul', label: 'Hàn Quốc — Seoul (KST)', code: 'SEL' },
        { tz: 'Asia/Taipei', label: 'Đài Loan — Taipei (CST)', code: 'TPE' },
        { tz: 'Asia/Manila', label: 'Philippines — Manila (PHT)', code: 'MNL' },
        { tz: 'Asia/Kolkata', label: 'Ấn Độ — Kolkata / Mumbai (IST)', code: 'IND' },
        { tz: 'Asia/Dubai', label: 'UAE — Dubai (GST)', code: 'DXB' },
        { tz: 'Australia/Melbourne', label: 'Úc — Melbourne / Victoria', code: 'MEL' },
        { tz: 'Australia/Sydney', label: 'Úc — Sydney / NSW', code: 'SYD' },
        { tz: 'Australia/Brisbane', label: 'Úc — Brisbane / Queensland', code: 'BNE' },
        { tz: 'Australia/Adelaide', label: 'Úc — Adelaide / South Australia', code: 'ADL' },
        { tz: 'Australia/Perth', label: 'Úc — Perth / Western Australia', code: 'PER' },
        { tz: 'Pacific/Auckland', label: 'New Zealand — Auckland', code: 'AKL' },
        { tz: 'Europe/London', label: 'Anh — London (GMT/BST)', code: 'LON' },
        { tz: 'Europe/Paris', label: 'Pháp — Paris (CET/CEST)', code: 'PAR' },
        { tz: 'Europe/Berlin', label: 'Đức — Berlin (CET/CEST)', code: 'BER' },
        { tz: 'UTC', label: 'Giờ chuẩn quốc tế (UTC)', code: 'UTC' }
    ];

    const US_STATE_TZ_MAP = {
        AL: 'America/Chicago', AK: 'America/Anchorage', AZ: 'America/Phoenix', AR: 'America/Chicago',
        CA: 'America/Los_Angeles', CO: 'America/Denver', CT: 'America/New_York', DE: 'America/New_York',
        DC: 'America/New_York', FL: 'America/New_York', GA: 'America/New_York', HI: 'Pacific/Honolulu',
        ID: 'America/Denver', IL: 'America/Chicago', IN: 'America/Indiana/Indianapolis', IA: 'America/Chicago',
        KS: 'America/Chicago', KY: 'America/New_York', LA: 'America/Chicago', ME: 'America/New_York',
        MD: 'America/New_York', MA: 'America/New_York', MI: 'America/Detroit', MN: 'America/Chicago',
        MS: 'America/Chicago', MO: 'America/Chicago', MT: 'America/Denver', NE: 'America/Chicago',
        NV: 'America/Los_Angeles', NH: 'America/New_York', NJ: 'America/New_York', NM: 'America/Denver',
        NY: 'America/New_York', NC: 'America/New_York', ND: 'America/Chicago', OH: 'America/New_York',
        OK: 'America/Chicago', OR: 'America/Los_Angeles', PA: 'America/New_York', RI: 'America/New_York',
        SC: 'America/New_York', SD: 'America/Chicago', TN: 'America/Chicago', TX: 'America/Chicago',
        UT: 'America/Denver', VT: 'America/New_York', VA: 'America/New_York', WA: 'America/Los_Angeles',
        WV: 'America/New_York', WI: 'America/Chicago', WY: 'America/Denver', PR: 'America/Puerto_Rico'
    };

    const CA_FSA_TZ_MAP = {
        A: 'America/St_Johns', B: 'America/Halifax', C: 'America/Halifax', E: 'America/Moncton',
        G: 'America/Toronto', H: 'America/Toronto', J: 'America/Toronto', K: 'America/Toronto',
        L: 'America/Toronto', M: 'America/Toronto', N: 'America/Toronto', P: 'America/Toronto',
        R: 'America/Winnipeg', S: 'America/Regina', T: 'America/Edmonton', V: 'America/Vancouver',
        X: 'America/Yellowknife', Y: 'America/Whitehorse'
    };

    const AU_STATE_TZ_MAP = {
        NSW: 'Australia/Sydney', ACT: 'Australia/Sydney', VIC: 'Australia/Melbourne',
        TAS: 'Australia/Hobart', QLD: 'Australia/Brisbane', SA: 'Australia/Adelaide',
        NT: 'Australia/Darwin', WA: 'Australia/Perth'
    };

    const state = {
        mounted: false,
        mountEl: null,
        callbacks: {},
        session: null,
        user: null,
        realUser: null,
        viewAsUser: null,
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
        userSessions: [],
        forceLogoutRules: { devices: {}, users: {} },
        guestPassword: '',
        ipWhitelist: { enabled: false, ips: [] },
        myPublicIp: '',
        privateConfig: {},
        // UI filters
        docSearch: '',
        docTagFilter: '',
        docFavOnly: false,
        docSubtab: 'list',
        annSubtab: 'general',
        userSubtab: 'all',
        userSearch: '',
        smsSearch: '',
        quickLinksSearch: '',
        smsNameVn: '',
        smsNameEn: '',
        // Onboard & Schedule
        onboardDate: '',
        onboardLoadedDate: '',
        onboardResources: [],
        onboardAppointments: [],
        onboardLoading: false,
        onboardError: '',
        onboardAuth: null,
        onboardSearch: '',
        onboardStatusFilter: 'all',
        onboardOnlyBusy: false,
        onboardFitAll: true,
        onboardLastUpdated: '',
        myOnboardAlerts: [],
        myTodayOnboardEvents: [],
        myTodayOnboardDate: '',
        onboardAlertSnapshot: null,
        onboardRemindedKeys: new Set(),
        onboardFetchConfig: { intervalSeconds: 60, updatedBy: '', updatedAt: 0 },
        onboardAutoFetchTimer: null,
        onboardNextFetchAt: 0,
        onboardMonCountdownTimer: null,
        onboardFetchStats: null,
        onboardFetchServerSummary: null, // { total, inWindow, windowSeconds, byUser: [] } from RPC over up to 10,000 rows
        onboardFetchHasMore: false,
        onboardFetchTableReady: false,
        onboardFetchTableMissing: false,
        onboardFetchTab: 'history', // 'history' | 'by_user'
        onboardFetchUserFilter: '', // '' = all users; lowercase email = single user
        onboardFetchRenderLimit: 200,
        onboardIntervalDraft: null, // unsaved preset/input value while user is picking a new interval
        onboardMonitorOpen: true,
        onboardMonitorCollapsed: false,
        passcode: '...',
        lichTrucSheets: [],
        lichTrucSelected: '',
        lichTrucRows: [],
        myMonthLichTrucRows: [],
        myMonthLichTrucLoadedMonth: '',
        myMonthLichTrucLoading: false,
        lichTrucStaffFilter: '',
        lichTrucLoading: false,
        lichTrucMode: 'schedule', // 'schedule' | 'chamcong'
        lichTrucChamCongSelected: null, // null = all staff selected; Set<string> = subset
        lichTrucFilterPanelOpen: false,
        lichTrucFilterSearch: '',
        lichTrucHiddenCols: new Set(), // Set<number> of raw column indices temporarily hidden
        lichTrucHiddenRows: new Set(), // Set<string> of lowercase staff keys temporarily hidden
        lichTrucColFilters: {}, // { [colIdx]: { mode: 'all'|'has_shift'|'empty'|'values', values: Set<string> } }
        lichTrucColSort: null, // null | { colIdx: number, dir: 'asc'|'desc' }
        lichTrucCustomOrder: null, // null | string[] (lowercase staff keys)
        lichTrucMovingRowKey: null, // null | string (lowercase staff key currently being moved)
        lichTrucColFilterCloseHandler: null,
        lichTrucPendingDiff: null, // null | { sheetRaw, sheetLabel, freshRows, countdown }
        lichTrucDiffTimer: null,
        lichTrucSheetsSyncedThisSession: false,
        workShiftRemindedKeys: new Set(),
        // Personal Reminders (/reminders)
        personalReminders: [],
        remindersFilter: 'upcoming', // 'upcoming' | 'today' | 'overdue' | 'completed' | 'all'
        remindersSearch: '',
        customRemindedKeys: new Set(),
        // Tip splitter state
        tipRows: [
            { name: 'Tech 1', amount: '' },
            { name: 'Tech 2', amount: '' }
        ],
        tipTotal: '',
        // Runtime handles
        lastRefreshTs: null,
        clockTimer: null,
        browserPerms: {
            clipboard: 'unknown',
            popupOk: false
        },
        pollTimer: null,
        unsubRealtime: null,
        unsubTheme: null,
        keydownHandler: null,
        hashchangeHandler: null,
        clipFocusHandler: null,
        lastReadAnnTs: 0,
        // Sidebar collapse/pin state
        sidebarCollapsed: false,
        sidebarPinned: true,
        // World clocks state (TX always locked first; up to 2 extra pinned)
        pinnedClockIds: ['hcm'],
        customClocks: [],
        // Custom Check ID buttons & combos
        customCheckButtons: [],
        customCheckCombos: [],
        recentCheckIds: [],
        dashIdDraft: '',
        clipPreviewText: '',
        clipPreviewIds: [],
        // Bottom Custom Tab Dock
        activeDockTab: null,
        dockSmsSearch: '',
        customDockTabs: [],
        smsVersionSelection: {},
        // Multi Personal Notes
        personalNotes: [],
        personalNotesTrash: [],
        activeNoteId: null,
        notesViewTab: 'active', // 'active' | 'trash'
        notesViewSearch: '',
        notesSaveTimer: null,
        notesDirty: false,
        notesSavingCount: 0,
        notesStatus: 'saved',
        notesSyncedIds: new Set(),
        notesDeletedIds: new Set()
    };

    function loadSidebarPrefs() {
        const backendVal = state.user?.ui_preferences?.sidebarPinned;
        if (typeof backendVal === 'boolean') {
            state.sidebarPinned = backendVal;
            state.sidebarCollapsed = !state.sidebarPinned;
            return;
        }
        try {
            const raw = localStorage.getItem(SIDEBAR_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            state.sidebarPinned = parsed.pinned !== false;
            state.sidebarCollapsed = !state.sidebarPinned;
        } catch (_) { }
    }

    function saveSidebarPrefs() {
        try {
            localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify({
                pinned: state.sidebarPinned
            }));
        } catch (_) { }
        if (global.WebToolAPI?.updateUiPreferences) {
            global.WebToolAPI.updateUiPreferences({ sidebarPinned: state.sidebarPinned });
        }
    }

    function applyWorldClockData(data) {
        if (!data || typeof data !== 'object') return;
        if (Array.isArray(data.customClocks)) {
            state.customClocks = data.customClocks.filter((c) => c && c.id && c.tz && c.label);
        }
        if (Array.isArray(data.pinnedIds)) {
            const validIds = new Set(getAllWorldClocks().filter((c) => !c.locked).map((c) => c.id));
            state.pinnedClockIds = data.pinnedIds
                .filter((id) => validIds.has(id))
                .slice(0, MAX_EXTRA_PINNED_CLOCKS);
        }
    }

    function loadWorldClockPrefs() {
        state.customClocks = [];
        state.pinnedClockIds = ['hcm'];

        const backendClocks = state.user?.ui_preferences?.worldClocks;
        if (backendClocks && typeof backendClocks === 'object') {
            applyWorldClockData(backendClocks);
            if (!isViewingAs()) {
                try {
                    localStorage.setItem(CLOCKS_STORAGE_KEY, JSON.stringify({
                        pinnedIds: state.pinnedClockIds,
                        customClocks: state.customClocks
                    }));
                } catch (_) { }
            }
            return;
        }
        if (isViewingAs()) return;

        try {
            const raw = localStorage.getItem(CLOCKS_STORAGE_KEY);
            if (!raw) return;
            applyWorldClockData(JSON.parse(raw));
        } catch (_) { }
    }

    function saveWorldClockPrefs() {
        if (isViewingAs()) return Promise.resolve();
        const payload = {
            pinnedIds: state.pinnedClockIds.slice(0, MAX_EXTRA_PINNED_CLOCKS),
            customClocks: state.customClocks
        };
        try {
            localStorage.setItem(CLOCKS_STORAGE_KEY, JSON.stringify(payload));
        } catch (_) { }
        if (global.WebToolAPI?.updateUiPreferences) {
            return global.WebToolAPI.updateUiPreferences({ worldClocks: payload });
        }
        return Promise.resolve();
    }

    function applyCheckIdConfig(data) {
        if (!data || typeof data !== 'object') return;
        if (Array.isArray(data.buttons)) {
            state.customCheckButtons = data.buttons.filter((b) => b && b.id && b.name && b.url);
        }
        if (Array.isArray(data.combos)) {
            state.customCheckCombos = data.combos.filter((c) => c && c.id && c.name && Array.isArray(c.urls) && c.urls.length);
        }
        if (Array.isArray(data.recentIds)) {
            state.recentCheckIds = data.recentIds
                .map((x) => String(x || '').trim())
                .filter((x) => /^\d{3,}$/.test(x))
                .slice(0, 10);
        }
    }

    function loadCheckIdPrefs() {
        state.customCheckButtons = [];
        state.customCheckCombos = [];
        state.recentCheckIds = [];
        const backendCfg = state.user?.ui_preferences?.checkIdConfig;
        if (backendCfg && typeof backendCfg === 'object') {
            applyCheckIdConfig(backendCfg);
            if (!isViewingAs()) {
                try {
                    localStorage.setItem(CHECK_ID_STORAGE_KEY, JSON.stringify({
                        buttons: state.customCheckButtons,
                        combos: state.customCheckCombos,
                        recentIds: state.recentCheckIds
                    }));
                } catch (_) { }
            }
            return;
        }
        if (isViewingAs()) return;
        try {
            const raw = localStorage.getItem(CHECK_ID_STORAGE_KEY);
            if (!raw) return;
            applyCheckIdConfig(JSON.parse(raw));
        } catch (_) { }
    }

    function saveCheckIdPrefs() {
        if (isViewingAs()) return Promise.resolve();
        const payload = {
            buttons: state.customCheckButtons,
            combos: state.customCheckCombos,
            recentIds: state.recentCheckIds.slice(0, 10)
        };
        try {
            localStorage.setItem(CHECK_ID_STORAGE_KEY, JSON.stringify(payload));
        } catch (_) { }
        if (global.WebToolAPI?.updateUiPreferences) {
            return global.WebToolAPI.updateUiPreferences({ checkIdConfig: payload });
        }
        return Promise.resolve();
    }

    function recordRecentCheckIds(ids) {
        if (!Array.isArray(ids) || !ids.length) return;
        const next = [...ids.map(String), ...state.recentCheckIds.filter((x) => !ids.includes(x))].slice(0, 10);
        state.recentCheckIds = next;
        saveCheckIdPrefs();
    }

    function loadCustomDockPrefs() {
        state.customDockTabs = [];
        const backendTabs = state.user?.ui_preferences?.customDockTabs;
        if (Array.isArray(backendTabs)) {
            state.customDockTabs = backendTabs.filter((t) => t && t.id && t.title);
            if (!isViewingAs()) {
                try { localStorage.setItem(CUSTOM_DOCK_STORAGE_KEY, JSON.stringify(state.customDockTabs)); } catch (_) { }
            }
            return;
        }
        if (isViewingAs()) return;
        try {
            const raw = localStorage.getItem(CUSTOM_DOCK_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                state.customDockTabs = parsed.filter((t) => t && t.id && t.title);
            }
        } catch (_) { }
    }

    function saveCustomDockPrefs() {
        if (isViewingAs()) return Promise.resolve();
        try {
            localStorage.setItem(CUSTOM_DOCK_STORAGE_KEY, JSON.stringify(state.customDockTabs));
        } catch (_) { }
        if (global.WebToolAPI?.updateUiPreferences) {
            return global.WebToolAPI.updateUiPreferences({ customDockTabs: state.customDockTabs });
        }
        return Promise.resolve();
    }

    function getNewStaffReadKey() {
        const email = (state.user?.email || 'anon').toLowerCase();
        return 'wt4_new_staff_doc_read_' + email;
    }

    function hasReadNewStaffDoc() {
        if (state.user?.ui_preferences?.newStaffDocRead === true) return true;
        if (isViewingAs()) return false;
        try {
            return localStorage.getItem(getNewStaffReadKey()) === '1';
        } catch (_) {
            return false;
        }
    }

    function markNewStaffDocRead() {
        if (isViewingAs()) return;
        try { localStorage.setItem(getNewStaffReadKey(), '1'); } catch (_) { }
        if (state.user) {
            state.user.ui_preferences = Object.assign({}, state.user.ui_preferences || {}, { newStaffDocRead: true });
        }
        if (global.WebToolAPI?.updateUiPreferences) {
            global.WebToolAPI.updateUiPreferences({ newStaffDocRead: true });
        }
    }

    const NOTES_TRASH_STORAGE_KEY = 'wt4_personal_notes_trash_v1';
    const NOTES_TRASH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

    function prunePersonalNotesTrash(rawList) {
        const now = Date.now();
        return (Array.isArray(rawList) ? rawList : [])
            .filter((n) => n && n.id)
            .map((n, i) => ({
                id: String(n.id),
                title: String(n.title || `Ghi chú ${i + 1}`),
                content: String(n.content || ''),
                images: Array.isArray(n.images) ? n.images.filter((img) => typeof img === 'string' && img.startsWith('data:image/')) : [],
                updatedAt: Number(n.updatedAt) || now,
                deletedAt: Number(n.deletedAt) || now
            }))
            .filter((n) => (now - n.deletedAt) < NOTES_TRASH_TTL_MS)
            .sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
    }

    function getTrashDaysRemaining(deletedAt) {
        const remMs = NOTES_TRASH_TTL_MS - (Date.now() - (Number(deletedAt) || Date.now()));
        return Math.max(1, Math.ceil(remMs / (24 * 60 * 60 * 1000)));
    }

    function loadPersonalNotesPrefs() {
        const backendNotes = state.user?.ui_preferences?.personalNotes;
        if (Array.isArray(backendNotes) && backendNotes.length) {
            state.personalNotes = backendNotes.filter((n) => n && n.id).map((n, i) => ({
                id: String(n.id),
                title: String(n.title || `Ghi chú ${i + 1}`),
                content: String(n.content || ''),
                images: Array.isArray(n.images) ? n.images.filter((img) => typeof img === 'string' && img.startsWith('data:image/')) : [],
                updatedAt: n.updatedAt || Date.now()
            }));
            if (!isViewingAs()) {
                state.notesSyncedIds = new Set(state.personalNotes.map((n) => n.id));
            }
        } else {
            let loaded = null;
            if (!isViewingAs()) {
                try {
                    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed) && parsed.length) loaded = parsed;
                    }
                } catch (_) { }
            }
            if (loaded) {
                state.personalNotes = loaded.map((n, i) => ({
                    id: String(n.id || `note_${i + 1}`),
                    title: String(n.title || `Ghi chú ${i + 1}`),
                    content: String(n.content || ''),
                    images: Array.isArray(n.images) ? n.images.filter((img) => typeof img === 'string' && img.startsWith('data:image/')) : [],
                    updatedAt: n.updatedAt || Date.now()
                }));
            } else {
                state.personalNotes = [{
                    id: 'note_1',
                    title: 'Ghi chú 1',
                    content: String(state.user?.to_do_list || ''),
                    images: [],
                    updatedAt: Date.now()
                }];
            }
        }

        // Load & auto-prune 30-day trash
        const backendTrash = state.user?.ui_preferences?.personalNotesTrash;
        if (Array.isArray(backendTrash)) {
            state.personalNotesTrash = prunePersonalNotesTrash(backendTrash);
        } else if (!isViewingAs()) {
            try {
                const rawT = localStorage.getItem(NOTES_TRASH_STORAGE_KEY);
                state.personalNotesTrash = rawT ? prunePersonalNotesTrash(JSON.parse(rawT)) : [];
            } catch (_) {
                state.personalNotesTrash = [];
            }
        } else {
            state.personalNotesTrash = [];
        }

        if (!state.personalNotes.some((n) => n.id === state.activeNoteId)) {
            state.activeNoteId = state.personalNotes[0].id;
        }
    }

    function setNotesStatus(status) {
        state.notesStatus = status;
        const map = {
            saved: { text: '✓', title: 'Đã lưu & đồng bộ tự động', color: 'var(--wt-success)' },
            saving: { text: '⟳', title: 'Đang lưu...', color: 'var(--wt-text-muted)' },
            dirty: { text: '✎', title: 'Đang chỉnh sửa...', color: 'var(--wt-text-muted)' },
            error: { text: '⚠', title: 'Lưu lỗi — sẽ tự thử lại', color: 'var(--wt-danger)' }
        };
        const m = map[status] || map.saved;
        ['dash-note-status', 'notes-page-status'].forEach((id) => {
            const statusEl = document.getElementById(id);
            if (!statusEl) return;
            statusEl.textContent = m.text;
            statusEl.title = m.title;
            statusEl.style.color = m.color;
        });
    }

    async function savePersonalNotesPrefs() {
        if (isViewingAs()) {
            toast('Đang ở chế độ xem tài khoản khác — không thể lưu thay đổi.', 'warning');
            return;
        }
        state.personalNotesTrash = prunePersonalNotesTrash(state.personalNotesTrash);
        try {
            localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(state.personalNotes));
            localStorage.setItem(NOTES_TRASH_STORAGE_KEY, JSON.stringify(state.personalNotesTrash));
        } catch (_) { }
        const active = state.personalNotes.find((n) => n.id === state.activeNoteId) || state.personalNotes[0];
        if (active && state.user) {
            state.user.to_do_list = active.content;
        }
        state.notesSavingCount += 1;
        setNotesStatus('saving');
        try {
            const tasks = [];
            if (global.WebToolAPI?.updateUiPreferences) {
                tasks.push(global.WebToolAPI.updateUiPreferences({
                    personalNotes: state.personalNotes,
                    personalNotesTrash: state.personalNotesTrash
                }));
            }
            if (active && global.WebToolAPI?.saveToDoList) {
                tasks.push(global.WebToolAPI.saveToDoList(active.content));
            }
            await Promise.all(tasks);
            if (state.user) {
                state.user.ui_preferences = {
                    ...(state.user.ui_preferences || {}),
                    personalNotes: state.personalNotes,
                    personalNotesTrash: state.personalNotesTrash
                };
            }
            state.personalNotes.forEach((n) => state.notesSyncedIds.add(n.id));
            setNotesStatus(state.notesDirty ? 'dirty' : 'saved');
        } catch (err) {
            setNotesStatus('error');
            throw err;
        } finally {
            state.notesSavingCount = Math.max(0, state.notesSavingCount - 1);
        }
    }

    async function movePersonalNoteToTrash(noteId) {
        const target = state.personalNotes.find((n) => n.id === noteId);
        if (!target) return null;
        state.notesDeletedIds.add(target.id);
        state.notesSyncedIds.delete(target.id);
        state.personalNotes = state.personalNotes.filter((n) => n.id !== target.id);
        if (state.personalNotes.length === 0) {
            state.personalNotes = [{
                id: 'note_' + Date.now(),
                title: 'Ghi chú 1',
                content: '',
                images: [],
                updatedAt: Date.now()
            }];
        }
        state.personalNotesTrash = prunePersonalNotesTrash([
            { ...target, deletedAt: Date.now() },
            ...state.personalNotesTrash.filter((t) => t.id !== target.id)
        ]);
        if (!state.personalNotes.some((n) => n.id === state.activeNoteId)) {
            state.activeNoteId = state.personalNotes[0].id;
        }
        state.notesDirty = false;
        await savePersonalNotesPrefs();
        return target;
    }

    async function restorePersonalNoteFromTrash(noteId) {
        const target = state.personalNotesTrash.find((n) => n.id === noteId);
        if (!target) return null;
        const restored = {
            id: target.id,
            title: target.title,
            content: target.content,
            images: Array.isArray(target.images) ? target.images : [],
            updatedAt: Date.now()
        };
        state.notesDeletedIds.delete(restored.id);
        state.personalNotesTrash = state.personalNotesTrash.filter((n) => n.id !== noteId);
        state.personalNotes = [restored, ...state.personalNotes.filter((n) => n.id !== restored.id)];
        state.activeNoteId = restored.id;
        state.notesDirty = false;
        await savePersonalNotesPrefs();
        return restored;
    }

    // Read the latest title/body from the editor into the active note. Returns true if anything changed.
    function captureNoteDraftFromDom() {
        const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId);
        if (!activeNote) return false;
        let changed = false;
        const titleEl = document.getElementById('dash-note-title') || document.getElementById('notes-page-title');
        const bodyEl = document.getElementById('dash-personal-note') || document.getElementById('notes-page-body');
        if (titleEl) {
            const t = titleEl.value.trim() || activeNote.title;
            if (t !== activeNote.title) { activeNote.title = t; changed = true; }
        }
        if (bodyEl && bodyEl.value !== activeNote.content) {
            activeNote.content = bodyEl.value;
            changed = true;
        }
        if (changed) activeNote.updatedAt = Date.now();
        return changed;
    }

    function scheduleNotesAutosave(delay = 900) {
        if (isViewingAs()) return;
        state.notesDirty = true;
        setNotesStatus('dirty');
        if (state.notesSaveTimer) clearTimeout(state.notesSaveTimer);
        state.notesSaveTimer = setTimeout(flushNotesAutosave, delay);
    }

    async function flushNotesAutosave() {
        if (state.notesSaveTimer) { clearTimeout(state.notesSaveTimer); state.notesSaveTimer = null; }
        if (!state.notesDirty || isViewingAs() || !state.personalNotes.length) return;
        if (state.notesSavingCount > 0) {
            state.notesSaveTimer = setTimeout(flushNotesAutosave, 600);
            return;
        }
        captureNoteDraftFromDom();
        state.notesDirty = false;
        try {
            await savePersonalNotesPrefs();
        } catch (_) {
            state.notesDirty = true;
        }
        if (state.notesDirty && !state.notesSaveTimer) {
            state.notesSaveTimer = setTimeout(flushNotesAutosave, 1500);
        }
    }

    function normalizeRemoteNotes(list) {
        return (Array.isArray(list) ? list : [])
            .filter((n) => n && n.id)
            .map((n, i) => ({
                id: String(n.id),
                title: String(n.title || `Ghi chú ${i + 1}`),
                content: String(n.content || ''),
                images: Array.isArray(n.images) ? n.images.filter((img) => typeof img === 'string' && img.startsWith('data:image/')) : [],
                updatedAt: Number(n.updatedAt) || 0
            }));
    }

    // Merge notes coming from another window / device (per-note, newest updatedAt wins).
    function applyRemotePersonalNotes(remoteRaw) {
        if (isViewingAs() || !state.mounted) return;
        const remote = normalizeRemoteNotes(remoteRaw);
        if (!remote.length || !state.personalNotes.length) return;

        captureNoteDraftFromDom();

        const localMap = new Map(state.personalNotes.map((n) => [n.id, n]));
        const remoteIds = new Set(remote.map((n) => n.id));
        const merged = [];
        let changed = false;

        remote.forEach((rn) => {
            const ln = localMap.get(rn.id);
            if (!ln) {
                if (state.notesDeletedIds.has(rn.id)) return;
                merged.push(rn);
                changed = true;
            } else if ((rn.updatedAt || 0) > (ln.updatedAt || 0)) {
                merged.push(rn);
                changed = true;
            } else {
                merged.push(ln);
            }
        });

        state.personalNotes.forEach((ln) => {
            if (remoteIds.has(ln.id)) return;
            const unsyncedLocal = !state.notesSyncedIds.has(ln.id);
            if (unsyncedLocal || state.notesDirty || state.notesSavingCount > 0) {
                merged.push(ln);
            } else {
                changed = true; // deleted from another window
            }
        });

        remote.forEach((rn) => state.notesSyncedIds.add(rn.id));
        if (!changed || !merged.length) return;

        state.personalNotes = merged;
        if (!merged.some((n) => n.id === state.activeNoteId)) {
            state.activeNoteId = merged[0].id;
        }
        try { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(state.personalNotes)); } catch (_) { }
        refreshNotesViewPreservingFocus();
    }

    function refreshNotesViewPreservingFocus() {
        if (state.activeView !== 'dashboard' && state.activeView !== 'notes') return;
        const ae = document.activeElement;
        const focusId = ae && ['dash-personal-note', 'dash-note-title', 'notes-page-body', 'notes-page-title'].includes(ae.id) ? ae.id : '';
        const selStart = focusId ? ae.selectionStart : 0;
        const selEnd = focusId ? ae.selectionEnd : 0;
        const scrollTop = focusId ? ae.scrollTop : 0;
        renderActiveView();
        if (focusId) {
            const next = document.getElementById(focusId);
            if (next) {
                next.focus();
                try { next.setSelectionRange(selStart, selEnd); } catch (_) { }
                next.scrollTop = scrollTop;
            }
        }
    }

    async function pullLatestPersonalNotes() {
        if (isViewingAs() || !state.mounted || state.notesSavingCount > 0) return;
        try {
            const prefs = await global.WebToolAPI.getMyUiPreferences();
            if (prefs && Array.isArray(prefs.personalNotesTrash)) {
                state.personalNotesTrash = prunePersonalNotesTrash(prefs.personalNotesTrash);
            }
            if (prefs && Array.isArray(prefs.personalNotes)) {
                applyRemotePersonalNotes(prefs.personalNotes);
            }
        } catch (_) { }
    }

    function getAllCheckIdLinks() {
        const base = state.profileLinks.map((lnk) => ({
            id: 'base_' + lnk.name.replace(/\s+/g, '_'),
            name: lnk.name,
            url: lnk.url,
            description: lnk.description || '',
            custom: false
        }));
        const hasMerchant = base.some((b) =>
            b.name.toLowerCase() === 'merchant' || String(b.url || '').includes('#merchant')
        );
        if (!hasMerchant) {
            base.push({
                id: 'base_Merchant',
                name: 'Merchant',
                url: 'https://crm.fastboy.dev/clients/company/details/*****#merchant',
                description: 'Link vào trang Merchant của tiệm trong CRM (https://crm.fastboy.dev/clients/company/details/{id}#merchant)',
                custom: false
            });
        }
        const custom = state.customCheckButtons.map((b) => ({
            id: b.id,
            name: b.name,
            url: b.url,
            description: b.url,
            custom: true
        }));
        return [...base, ...custom];
    }

    function urlNeedsStoreId(template) {
        const tpl = String(template || '');
        return tpl.includes('*****') || /\{id\}|%7Bid%7D/i.test(tpl);
    }

    function resolveCheckIdUrl(template, id) {
        const tpl = String(template || '').trim();
        if (!tpl) return '';
        return tpl
            .replace(/\*\*\*\*\*/g, id)
            .replace(/\{id\}|%7Bid%7D/gi, id);
    }

    function getAllWorldClocks() {
        return [DEFAULT_TX_CLOCK, ...BUILTIN_CLOCKS, ...state.customClocks];
    }

    function getTopbarClocks() {
        const all = getAllWorldClocks();
        const extra = state.pinnedClockIds
            .map((id) => all.find((c) => c.id === id))
            .filter(Boolean)
            .slice(0, MAX_EXTRA_PINNED_CLOCKS);
        return [DEFAULT_TX_CLOCK, ...extra];
    }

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

    function isRealAdmin() {
        return Boolean(state.realUser && state.realUser.role === 'Admin');
    }

    function isViewingAs() {
        return Boolean(state.viewAsUser && state.realUser && state.viewAsUser.email !== state.realUser.email);
    }

    function switchViewAsUser(targetUser) {
        if (!isRealAdmin()) return;
        if (!targetUser || targetUser.email === state.realUser.email) {
            state.viewAsUser = null;
            state.user = state.realUser;
            global.WebToolAPI?.setPreviewMode?.(false);
        } else {
            state.viewAsUser = targetUser;
            state.user = targetUser;
            global.WebToolAPI?.setPreviewMode?.(true);
        }

        // Re-hydrate per-user state from active state.user
        state.personalSmsList = parsePersonalSms(state.user.personal_sms || '');
        state.favoriteIds = new Set(
            String(state.user.favorite_doc_ids || '')
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
        );
        const savedRead = Number(state.user.ui_preferences?.lastReadAnnouncementAt || (isViewingAs() ? 0 : localStorage.getItem('wt4_last_read_ann')) || 0);
        state.lastReadAnnTs = Number.isFinite(savedRead) ? savedRead : 0;
        state.activeDockTab = null;

        loadWorldClockPrefs();
        loadCheckIdPrefs();
        loadCustomDockPrefs();
        loadPersonalNotesPrefs();
        loadPersonalRemindersPrefs();

        if (state.activeView === 'users' && !isManagerOrAdmin()) {
            state.activeView = 'dashboard';
        }

        closeModal();
        renderShell();
        renderTicker();
        updateBadges();
        renderCustomDock();
        navigate(state.activeView, { replaceHash: true });

        if (isViewingAs()) {
            toast(`Đang xem Web-Tools của ${state.user.nickname} (${state.user.role}) — chế độ chỉ xem.`, 'info');
        } else {
            toast('Đã quay lại tài khoản Admin của bạn.', 'success');
        }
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
        try { localStorage.setItem('wt4_last_read_ann', String(now)); } catch (_) { }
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

    // Custom HTML Confirmation Dialog (replaces native browser confirm())
    let activeConfirmResolver = null;

    function closeConfirmDialog(result = false) {
        const backdrop = document.getElementById('wt-confirm-backdrop');
        if (backdrop) backdrop.remove();
        if (typeof activeConfirmResolver === 'function') {
            const resolve = activeConfirmResolver;
            activeConfirmResolver = null;
            resolve(Boolean(result));
        }
    }

    function openConfirmDialog(options) {
        const opts = typeof options === 'string' ? { message: options } : (options || {});
        const title = opts.title || 'Xác nhận thao tác';
        const message = opts.message || '';
        const confirmText = opts.confirmText || 'Xác nhận';
        const cancelText = opts.cancelText || 'Huỷ';
        const variant = opts.variant || 'primary'; // 'primary' | 'danger' | 'warning'

        const iconMap = { danger: '⚠️', warning: '⚡', primary: '❓' };
        const icon = opts.icon || iconMap[variant] || '❓';
        const iconClass = variant === 'danger' ? 'is-danger' : (variant === 'warning' ? 'is-warning' : '');
        const confirmBtnClass = variant === 'danger'
            ? 'wt-btn wt-btn-danger-solid'
            : (variant === 'warning' ? 'wt-btn wt-btn-warning-solid' : 'wt-btn wt-btn-primary');

        closeConfirmDialog(false);

        return new Promise((resolve) => {
            activeConfirmResolver = resolve;

            const backdrop = document.createElement('div');
            backdrop.id = 'wt-confirm-backdrop';
            backdrop.className = 'wt-confirm-backdrop';
            backdrop.innerHTML = `
                <div class="wt-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="wt-confirm-title" aria-describedby="wt-confirm-msg">
                    <div class="wt-confirm-top">
                        <div class="wt-confirm-icon ${iconClass}" aria-hidden="true">${icon}</div>
                        <div class="wt-confirm-content">
                            <h3 class="wt-confirm-title" id="wt-confirm-title">${esc(title)}</h3>
                            <p class="wt-confirm-message" id="wt-confirm-msg">${esc(message).replace(/\n/g, '<br>')}</p>
                        </div>
                        <button type="button" class="wt-icon-btn" id="wt-confirm-close" title="Đóng">✕</button>
                    </div>
                    <div class="wt-confirm-actions">
                        <button type="button" class="wt-btn" id="wt-confirm-cancel">${esc(cancelText)}</button>
                        <button type="button" class="${confirmBtnClass}" id="wt-confirm-ok">${esc(confirmText)}</button>
                    </div>
                </div>
            `;

            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) closeConfirmDialog(false);
            });

            document.body.appendChild(backdrop);

            const okBtn = document.getElementById('wt-confirm-ok');
            const cancelBtn = document.getElementById('wt-confirm-cancel');
            const closeBtn = document.getElementById('wt-confirm-close');

            okBtn?.addEventListener('click', () => closeConfirmDialog(true));
            cancelBtn?.addEventListener('click', () => closeConfirmDialog(false));
            closeBtn?.addEventListener('click', () => closeConfirmDialog(false));

            setTimeout(() => {
                if (variant === 'danger') cancelBtn?.focus();
                else okBtn?.focus();
            }, 0);
        });
    }

    // ========================================================================
    // SHELL RENDERING
    // ========================================================================

    function getViewMeta(view) {
        const map = {
            dashboard: { title: 'Tổng quan', icon: '🏠' },
            announcements: { title: 'Thông báo', icon: '📢' },
            documents: { title: 'Kho tài liệu', icon: '📚' },
            sms: { title: 'Tin nhắn mẫu', icon: '💬' },
            links: { title: 'Liên kết nhanh', icon: '🌐' },
            notes: { title: 'Ghi chú cá nhân', icon: '📝' },
            onboard: { title: 'Lịch Onboard', icon: '📅' },
            schedule: { title: 'Lịch trực cuối tuần', icon: '🗓' },
            reminders: { title: 'Quản lý nhắc hẹn', icon: '⏰' },
            tools: { title: 'Công cụ hỗ trợ', icon: '🛠' },
            game: { title: 'Game', icon: '🎮' },
            feedback: { title: 'Góp ý cho Website', icon: '💡' },
            users: { title: 'Quản lý thành viên', icon: '👥' },
            settings: { title: 'Cài đặt', icon: '⚙️' },
            profile: { title: 'Hồ sơ', icon: '👤' }
        };
        return map[view] || map.dashboard;
    }

    function renderShell() {
        const u = state.user;
        const initials = (u.nickname || u.email || 'U').slice(0, 2).toUpperCase();
        const avatarHtml = u.avatar_url
            ? `<img class="wt-avatar" src="${esc(u.avatar_url)}" alt="${esc(u.nickname)}">`
            : `<span class="wt-avatar">${esc(initials)}</span>`;

        loadSidebarPrefs();
        loadWorldClockPrefs();
        loadCheckIdPrefs();
        loadCustomDockPrefs();
        loadPersonalNotesPrefs();
        loadPersonalRemindersPrefs();

        state.mountEl.innerHTML = `
            <div class="wt-app">
                <div id="wt-sidebar-backdrop" class="wt-sidebar-backdrop"></div>

                <aside id="wt-sidebar" class="wt-sidebar ${state.sidebarCollapsed ? 'is-collapsed' : ''}">
                    <div class="wt-sidebar-header">
                        <div id="wt-brand-home" class="wt-brand" role="button" tabindex="0" title="Về trang chủ (Tổng quan)">
                            <img src="image/logo icon/Logo192.jpg" alt="Web-Tools">
                            <div class="wt-brand-text">
                                <span class="wt-brand-title">Web-Tools <span style="color:var(--wt-accent)">4.0</span></span>
                                <span class="wt-brand-sub">Software Support • <span class="wt-role-inline role-${esc(u.role)}">${esc(u.role)}</span></span>
                            </div>
                        </div>
                        <button type="button" id="wt-sidebar-pin" class="wt-sidebar-ctrl-btn ${state.sidebarPinned ? 'is-pinned' : ''}" title="${state.sidebarPinned ? 'Đang ghim menu (bấm để bỏ ghim — tự thu gọn, di chuột để mở)' : 'Ghim menu luôn mở'}">
                            📌
                        </button>
                    </div>

                    <nav class="wt-nav">
                        <div class="wt-nav-section-label">Không gian làm việc</div>
                        ${navBtn('dashboard', '🏠', 'Tổng quan')}
                        ${navBtn('announcements', '📢', 'Thông báo', 'badge-nav-ann')}
                        ${navBtn('documents', '📚', 'Kho tài liệu', 'badge-nav-docs')}
                        ${navBtn('sms', '💬', 'Tin nhắn mẫu')}
                        ${navBtn('links', '🌐', 'Liên kết nhanh')}
                        ${navBtn('notes', '📝', 'Ghi chú')}

                        <div class="wt-nav-section-label">Vận hành &amp; Lịch</div>
                        ${navBtn('onboard', '📅', 'Lịch Onboard')}
                        ${navBtn('schedule', '🗓', 'Lịch trực')}
                        ${navBtn('reminders', '⏰', 'Nhắc hẹn', 'badge-nav-reminders')}
                        ${navBtn('tools', '🛠', 'Handy Tools')}

                        <div class="wt-nav-section-label">Giải trí</div>
                        ${navBtn('game', '🎮', 'Game')}

                        ${isManagerOrAdmin() ? `
                            <div class="wt-nav-section-label">Quản trị</div>
                            ${navBtn('users', '👥', 'Thành viên', 'badge-nav-users')}
                        ` : ''}

                        <div class="wt-nav-section-label">Hệ thống</div>
                        ${navBtn('feedback', '💡', 'Góp ý', 'badge-nav-feedback')}
                        ${navBtn('profile', '👤', 'Hồ sơ')}
                        ${navBtn('settings', '⚙️', 'Cài đặt')}
                    </nav>

                    <div class="wt-sidebar-footer">
                        <a class="wt-sidebar-old-link" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer" title="Phiên bản cũ (WebTool 3.0)">
                            <span>↩</span><span class="wt-sidebar-old-text"> Phiên bản cũ (WebTool 3.0)</span>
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
                            <div id="wt-clocks-pill" class="wt-clocks-pill" title="Bấm để xem & tùy chỉnh Giờ quốc tế"></div>

                            <a class="btn-old-version" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer" title="Quay về WebTool 3.0 cũ">
                                ↩ <span>Bản cũ 3.0</span>
                            </a>

                            <button type="button" id="wt-bell-btn" class="wt-icon-btn" title="Thông báo">
                                🔔
                                <span id="wt-bell-badge" class="wt-bell-dot hidden-el">0</span>
                            </button>

                            <button type="button" id="wt-topbar-settings-btn" class="wt-icon-btn ${state.activeView === 'settings' ? 'active' : ''}" title="Cài đặt & Cá nhân hóa">
                                ⚙️
                            </button>

                            <button type="button" id="wt-user-chip" class="wt-user-chip" title="Tài khoản & Hồ sơ">
                                ${avatarHtml}
                                <span id="wt-topbar-username" class="wt-user-chip-name">${esc(u.nickname)}</span>
                                <span class="wt-role-badge role-${esc(u.role)}" style="font-size:10px;padding:1px 7px;">${esc(u.role)}</span>
                            </button>
                        </div>
                    </header>

                    ${isViewingAs() ? `
                        <div id="wt-viewas-banner" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 18px;background:linear-gradient(90deg,rgba(139,92,246,0.22),rgba(245,158,11,0.22));border-bottom:1px solid rgba(245,158,11,0.45);font-size:12.5px;">
                            <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                                <span style="font-weight:800;color:var(--wt-warning);">👁 Đang xem Web-Tools của:</span>
                                <b>${esc(u.nickname)}</b>
                                <span style="color:var(--wt-text-secondary);">(${esc(u.email)})</span>
                                <span class="wt-role-badge role-${esc(u.role)}" style="font-size:10px;padding:1px 7px;">${esc(u.role)}</span>
                                <span style="font-size:11.5px;color:var(--wt-text-muted);">• Chế độ chỉ xem</span>
                            </div>
                            <div class="wt-row" style="gap:8px;">
                                <select id="wt-viewas-quick-select" class="wt-select" style="padding:4px 8px;font-size:12px;min-width:190px;max-width:240px;">
                                    <option value="">— Chuyển nhanh sang bạn khác —</option>
                                    ${(state.usersList || []).filter((x) => x.email !== state.realUser?.email).map((x) => `
                                        <option value="${esc(x.id)}" ${x.email === u.email ? 'selected' : ''}>${esc(x.nickname)} (${esc(x.role)})</option>
                                    `).join('')}
                                </select>
                                <button type="button" id="wt-viewas-exit-btn" class="wt-btn wt-btn-sm wt-btn-danger">✕ Thoát chế độ xem</button>
                            </div>
                        </div>
                    ` : ''}

                    <div id="wt-ticker-bar" class="wt-ticker-bar hidden-el"></div>

                    <main id="wt-content" class="wt-content"></main>

                    <div id="wt-custom-dock" class="wt-custom-dock"></div>
                </div>
            </div>
        `;

        renderTopbarClocks();
        renderCustomDock();
        bindShellEvents();
        startClocks();
    }

    function navBtn(view, icon, label, badgeId) {
        return `
            <button type="button" class="wt-nav-item ${state.activeView === view ? 'active' : ''}" data-nav="${view}" title="${esc(label)}">
                <span class="wt-nav-item-left">
                    <span class="wt-nav-icon">${icon}</span>
                    <span class="wt-nav-label">${label}</span>
                </span>
                ${badgeId ? `<span id="${badgeId}" class="wt-nav-badge hidden-el">0</span>` : ''}
            </button>
        `;
    }

    function syncSidebarUI() {
        const sidebar = document.getElementById('wt-sidebar');
        const pinBtn = document.getElementById('wt-sidebar-pin');
        if (!sidebar) return;

        state.sidebarCollapsed = !state.sidebarPinned;
        sidebar.classList.toggle('is-collapsed', state.sidebarCollapsed);
        if (state.sidebarPinned) sidebar.classList.remove('is-hover-expanded');

        if (pinBtn) {
            pinBtn.classList.toggle('is-pinned', state.sidebarPinned);
            pinBtn.title = state.sidebarPinned
                ? 'Đang ghim menu (bấm để bỏ ghim — tự thu gọn, di chuột để mở)'
                : 'Ghim menu luôn mở';
        }
    }

    function bindShellEvents() {
        const brandHome = document.getElementById('wt-brand-home');
        brandHome?.addEventListener('click', () => {
            navigate('dashboard');
            closeMobileSidebar();
        });

        document.getElementById('wt-viewas-exit-btn')?.addEventListener('click', () => {
            switchViewAsUser(null);
        });
        document.getElementById('wt-viewas-quick-select')?.addEventListener('change', (e) => {
            const uid = e.target.value;
            if (!uid) return;
            const target = (state.usersList || []).find((x) => String(x.id) === String(uid));
            if (target) switchViewAsUser(target);
        });
        brandHome?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate('dashboard');
                closeMobileSidebar();
            }
        });

        document.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.addEventListener('click', () => {
                navigate(btn.getAttribute('data-nav'));
                closeMobileSidebar();
            });
        });

        const sidebar = document.getElementById('wt-sidebar');
        document.getElementById('wt-sidebar-pin')?.addEventListener('click', () => {
            state.sidebarPinned = !state.sidebarPinned;
            saveSidebarPrefs();
            syncSidebarUI();
            if (!state.sidebarPinned) {
                sidebar?.classList.remove('is-hover-expanded');
            }
        });

        sidebar?.addEventListener('mouseenter', () => {
            if (!state.sidebarPinned) {
                sidebar.classList.add('is-hover-expanded');
            }
        });
        sidebar?.addEventListener('mouseleave', () => {
            if (!state.sidebarPinned) {
                sidebar.classList.remove('is-hover-expanded');
            }
        });

        document.getElementById('wt-mobile-menu')?.addEventListener('click', () => {
            document.getElementById('wt-sidebar')?.classList.toggle('open');
            document.getElementById('wt-sidebar-backdrop')?.classList.toggle('open');
        });
        document.getElementById('wt-sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

        document.getElementById('wt-bell-btn')?.addEventListener('click', openNotificationsModal);
        document.getElementById('wt-topbar-settings-btn')?.addEventListener('click', () => navigate('settings'));
        document.getElementById('wt-global-search-btn')?.addEventListener('click', openGlobalSearchModal);
        document.getElementById('wt-clocks-pill')?.addEventListener('click', openWorldClocksModal);
        document.getElementById('wt-user-chip')?.addEventListener('click', openProfileMenuModal);
    }

    function closeMobileSidebar() {
        document.getElementById('wt-sidebar')?.classList.remove('open');
        document.getElementById('wt-sidebar-backdrop')?.classList.remove('open');
    }

    // ========================================================================
    // BOTTOM HORIZONTAL CUSTOM TAB DOCK (SMS + CUSTOMIZABLE TABS)
    // ========================================================================

    function parseSmsVersionMeta(title, groupName) {
        const raw = String(title || '').trim();
        const pureVer = raw.match(/^(VN\s*\+\s*EN|EN\s*\+\s*VN|VN|EN|V\d+)$/i);
        if (pureVer) {
            return { baseTitle: groupName || raw, versionLabel: pureVer[1].trim() };
        }
        const suffixMatch = raw.match(/^(.*?)\s+(VN\s*\+\s*EN|EN\s*\+\s*VN|VN|EN)$/i);
        if (suffixMatch && suffixMatch[1].trim()) {
            return { baseTitle: suffixMatch[1].trim(), versionLabel: suffixMatch[2].trim() };
        }
        return { baseTitle: raw, versionLabel: '' };
    }

    function parseSmsContentVersions(content) {
        const str = String(content || '').trim();
        if (str.startsWith('{') && str.endsWith('}')) {
            try {
                const obj = JSON.parse(str);
                if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
                    const entries = Object.entries(obj).filter(([, v]) => typeof v === 'string' && v.trim());
                    if (entries.length) {
                        return entries.map(([label, text]) => ({ label: String(label).trim(), content: text }));
                    }
                }
            } catch (_) { }
        }
        return null;
    }

    function groupSmsWithVersions(items) {
        const map = new Map();
        items.forEach((item) => {
            const gName = item.group_name || item.tag || 'SMS';
            const parsedMulti = parseSmsContentVersions(item.content);
            if (parsedMulti) {
                const title = String(item.title || gName).trim();
                const key = `${gName.toLowerCase()}::${title.toLowerCase()}`;
                map.set(key, {
                    key,
                    rowId: item.id,
                    title,
                    group_name: gName,
                    has_input: Boolean(item.has_input),
                    isMultiJson: true,
                    versions: parsedMulti.map((v, idx) => ({
                        id: `${item.id}_${idx}`,
                        rowId: item.id,
                        label: v.label,
                        title: `${title} (${v.label})`,
                        content: v.content,
                        has_input: Boolean(item.has_input)
                    }))
                });
                return;
            }

            const { baseTitle, versionLabel } = parseSmsVersionMeta(item.title, gName);
            const key = `${gName.toLowerCase()}::${baseTitle.toLowerCase()}`;
            if (!map.has(key)) {
                map.set(key, {
                    key,
                    rowId: item.id,
                    title: baseTitle,
                    group_name: gName,
                    has_input: Boolean(item.has_input),
                    isMultiJson: false,
                    versions: []
                });
            }
            const entry = map.get(key);
            if (item.has_input) entry.has_input = true;
            entry.versions.push({
                id: item.id,
                rowId: item.id,
                label: versionLabel || 'Mặc định',
                title: item.title,
                content: item.content,
                has_input: Boolean(item.has_input)
            });
        });
        return Array.from(map.values());
    }

    function formatSmsCopyContent(ver) {
        let text = String(ver.content || '');
        if (ver.has_input) {
            const prefs = state.user?.ui_preferences || {};
            const vn = String(prefs.smsNameVn || '').trim() || state.user?.nickname || '***';
            const en = String(prefs.smsNameEn || '').trim()
                || vn.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
                || '---';
            text = text.replace(/\*\*\*/g, vn).replace(/---/g, en);
        }
        return text;
    }

    function renderSmsNamePillHtml() {
        const prefs = state.user?.ui_preferences || {};
        const vn = String(prefs.smsNameVn || '').trim();
        const en = String(prefs.smsNameEn || '').trim();
        const isMissing = !vn || !en;
        return `
            <button type="button" class="wt-sms-name-pill ${isMissing ? 'is-missing' : ''}" data-go-profile-sms-name="1" title="Bấm để cập nhật Tên VN / Tên EN trong Hồ sơ">
                <span>👤</span>
                <span>VN: <b>${esc(vn || 'Chưa cài')}</b></span>
                <span style="opacity:0.45;">•</span>
                <span>EN: <b>${esc(en || 'Chưa cài')}</b></span>
            </button>
        `;
    }

    function renderCustomDock() {
        const dock = document.getElementById('wt-custom-dock');
        if (!dock) return;

        const allSmsRaw = [
            ...state.personalSmsList.map((s, i) => ({ id: `p_${i}`, title: s.subject || 'SMS cá nhân', content: s.content, group_name: 'Cá nhân', has_input: false })),
            ...state.sharedSms.map((s) => ({ id: s.id, title: s.title, content: s.content, group_name: s.group_name, has_input: s.has_input }))
        ];
        const groupedDockSms = groupSmsWithVersions(allSmsRaw);

        const activeTab = state.activeDockTab;
        let panelHtml = '';

        if (activeTab === 'sms') {
            const q = state.dockSmsSearch.trim().toLowerCase();
            const filteredSms = q
                ? groupedDockSms.filter((g) =>
                    `${g.title} ${g.group_name} ${g.versions.map((v) => `${v.label} ${v.content}`).join(' ')}`.toLowerCase().includes(q)
                )
                : groupedDockSms;

            panelHtml = `
                <div class="wt-dock-panel">
                    <div class="wt-dock-panel-head">
                        <div class="wt-row" style="gap:10px;flex:1;min-width:220px;flex-wrap:wrap;">
                            <strong style="font-size:13.5px;white-space:nowrap;">💬 Copy nhanh SMS</strong>
                            <input id="dock-sms-search" class="wt-input" style="max-width:280px;padding:6px 10px;font-size:12.5px;" type="text" value="${esc(state.dockSmsSearch)}" placeholder="🔍 Lọc nhanh mẫu SMS...">
                            ${renderSmsNamePillHtml()}
                        </div>
                        <div class="wt-row" style="gap:6px;">
                            <button type="button" id="dock-go-sms-hub" class="wt-btn wt-btn-sm">Mở SMS Hub →</button>
                            <button type="button" id="dock-panel-close" class="wt-icon-btn" style="width:28px;height:28px;font-size:12px;" title="Thu gọn">✕</button>
                        </div>
                    </div>
                    <div class="wt-dock-sms-grid">
                        ${filteredSms.length ? filteredSms.map((g, idx) => {
                            const selIdx = Math.min(state.smsVersionSelection[g.key] || 0, g.versions.length - 1);
                            const isPersonal = g.group_name === 'Cá nhân';
                            return `
                                <div class="wt-sms-card ${isPersonal ? 'is-personal' : 'is-shared'}" data-dock-sms-idx="${idx}">
                                    <span class="wt-dock-sms-badge">${esc(g.group_name)}</span>
                                    <div class="wt-sms-title" style="margin-bottom:0;">
                                        <span>${esc(g.title)}</span>
                                    </div>
                                    ${g.versions.length > 1 ? `
                                        <div class="wt-sms-versions" style="margin:6px 0 0;">
                                            ${g.versions.map((v, vIdx) => `
                                                <button type="button" class="wt-sms-ver-btn ${vIdx === selIdx ? 'active' : ''}" data-dock-sms-ver="${idx}:${vIdx}">
                                                    ${esc(v.label)}
                                                </button>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                    <button type="button" class="wt-dock-sms-detail-btn" data-dock-sms-detail="${idx}">👁 Xem chi tiết</button>
                                </div>
                            `;
                        }).join('') : `<div style="font-size:12.5px;color:var(--wt-text-muted);padding:12px;">Không tìm thấy mẫu SMS nào phù hợp.</div>`}
                    </div>
                </div>
            `;
        } else if (activeTab === 'links') {
            const qLink = (state.dockLinksSearch || '').trim().toLowerCase();
            const normLink = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
            const qLinkNorm = normLink(qLink);
            const matchDockLink = (l) => {
                if (!qLinkNorm) return true;
                const hay = normLink(`${l.name || ''} ${l.description || ''} ${l.url || ''}`);
                return hay.includes(qLinkNorm);
            };
            const personalDockLinks = getPersonalQuickLinks().filter(matchDockLink);
            const visibleDockLinks = getEffectiveQuickLinks().filter(canViewQuickLink).filter(matchDockLink);
            const dockGroups = [
                { role: 'Personal', label: '⭐ Cá nhân', isPersonal: true, items: personalDockLinks },
                { role: 'User', label: 'All Users', items: visibleDockLinks.filter((l) => parseQuickLinkMeta(l).role === 'User') },
                { role: 'Manager', label: 'Manager Only', items: visibleDockLinks.filter((l) => parseQuickLinkMeta(l).role === 'Manager') },
                { role: 'Admin', label: 'Admin Only', items: visibleDockLinks.filter((l) => parseQuickLinkMeta(l).role === 'Admin') }
            ].filter((g) => g.items.length > 0);

            panelHtml = `
                <div class="wt-dock-panel">
                    <div class="wt-dock-panel-head">
                        <div class="wt-row" style="gap:10px;flex:1;min-width:220px;">
                            <strong style="font-size:13.5px;white-space:nowrap;">🌐 Liên kết nhanh</strong>
                            <input id="dock-links-search" class="wt-input" style="max-width:280px;padding:6px 10px;font-size:12.5px;" type="search" placeholder="🔍 Tìm nhanh liên kết..." value="${esc(state.dockLinksSearch || '')}">
                        </div>
                        <div class="wt-row" style="gap:6px;">
                            <button type="button" id="dock-go-links" class="wt-btn wt-btn-sm">${isManagerOrAdmin() ? '⚙️ Quản lý →' : 'Xem tất cả →'}</button>
                            <button type="button" id="dock-panel-close" class="wt-icon-btn" style="width:28px;height:28px;font-size:12px;" title="Thu gọn">✕</button>
                        </div>
                    </div>
                    <div class="wt-stack-md" style="gap:10px;">
                        ${dockGroups.length ? dockGroups.map((grp) => `
                            <div style="display:flex;flex-direction:column;gap:6px;">
                                <div style="display:flex;align-items:center;gap:6px;">
                                    ${grp.isPersonal
                                        ? `<span class="wt-doc-tag-pill" style="font-size:10px;padding:1px 7px;">${esc(grp.label)}</span>`
                                        : `<span class="wt-role-badge role-${esc(grp.role)}" style="font-size:10px;padding:1px 7px;">${esc(grp.label)}</span>`}
                                    <span style="font-size:11px;color:var(--wt-text-muted);">(${grp.items.length})</span>
                                </div>
                                <div class="wt-row" style="gap:7px;flex-wrap:wrap;">
                                    ${grp.items.map((lnk) => {
                                        const urls = parseQuickLinkUrls(lnk.url);
                                        return `
                                            <button type="button" class="wt-btn wt-btn-sm" ${grp.isPersonal ? `data-dock-open-personal-link="${esc(lnk.id)}"` : `data-dock-open-link="${esc(lnk.id)}"`} title="${esc(urls.join('\n'))}">
                                                <span>${esc(lnk.name)} ↗</span>
                                                ${urls.length > 1 ? `<span class="wt-combo-chip-count">${urls.length}</span>` : ''}
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                            </div>
                        `).join('') : `<div style="font-size:12.5px;color:var(--wt-text-muted);padding:12px;">Không tìm thấy liên kết nào khớp từ khóa.</div>`}
                    </div>
                </div>
            `;
        } else if (activeTab) {
            const ct = state.customDockTabs.find((t) => t.id === activeTab);
            if (ct) {
                const items = Array.isArray(ct.items) ? ct.items : [];
                if (ct.type === 'note') {
                    panelHtml = `
                        <div class="wt-dock-panel">
                            <div class="wt-dock-panel-head">
                                <strong style="font-size:13.5px;">${esc(ct.icon || '📌')} ${esc(ct.title)}</strong>
                                <div class="wt-row" style="gap:6px;">
                                    <button type="button" id="dock-ct-save-note" class="wt-btn wt-btn-primary wt-btn-sm">💾 Lưu</button>
                                    <button type="button" id="dock-panel-close" class="wt-icon-btn" style="width:28px;height:28px;font-size:12px;" title="Thu gọn">✕</button>
                                </div>
                            </div>
                            <textarea id="dock-ct-note-input" class="wt-textarea" style="min-height:110px;" placeholder="Nhập nội dung cho tab ${esc(ct.title)}...">${esc(ct.content || '')}</textarea>
                        </div>
                    `;
                } else {
                    panelHtml = `
                        <div class="wt-dock-panel">
                            <div class="wt-dock-panel-head">
                                <strong style="font-size:13.5px;">${esc(ct.icon || '📌')} ${esc(ct.title)}</strong>
                                <div class="wt-row" style="gap:6px;">
                                    <button type="button" id="dock-ct-add-item" class="wt-btn wt-btn-primary wt-btn-sm">➕ Thêm mục</button>
                                    <button type="button" id="dock-panel-close" class="wt-icon-btn" style="width:28px;height:28px;font-size:12px;" title="Thu gọn">✕</button>
                                </div>
                            </div>
                            <div class="wt-dock-sms-grid">
                                ${items.length ? items.map((it, idx) => `
                                    <div class="wt-sms-card" data-dock-ct-item="${idx}">
                                        <div class="wt-sms-title">
                                            <span>${esc(it.label)}</span>
                                            <button type="button" class="wt-check-link-del" data-dock-ct-del-item="${idx}" title="Xóa mục">✕</button>
                                        </div>
                                        <div class="wt-sms-preview">${esc(it.value)}</div>
                                    </div>
                                `).join('') : `<div style="font-size:12.5px;color:var(--wt-text-muted);padding:12px;">Chưa có mục nào — bấm <b>➕ Thêm mục</b> để thêm ${ct.type === 'links' ? 'đường dẫn mở nhanh' : 'nội dung copy nhanh'}.</div>`}
                            </div>
                        </div>
                    `;
                }
            }
        }

        dock.innerHTML = `
            ${panelHtml}
            <div class="wt-dock-bar">
                <span class="wt-dock-label">✨ Custom Tab</span>
                <div class="wt-dock-tabs">
                    <button type="button" class="wt-dock-tab ${activeTab === 'sms' ? 'active' : ''}" data-dock-tab="sms">
                        <span>💬</span><span>Copy nhanh SMS</span>
                    </button>
                    <button type="button" class="wt-dock-tab ${activeTab === 'links' ? 'active' : ''}" data-dock-tab="links">
                        <span>🌐</span><span>Liên kết nhanh</span>
                    </button>
                    ${state.customDockTabs.map((ct) => `
                        <button type="button" class="wt-dock-tab ${activeTab === ct.id ? 'active' : ''}" data-dock-tab="${esc(ct.id)}">
                            <span>${esc(ct.icon || '📌')}</span>
                            <span>${esc(ct.title)}</span>
                            <span class="wt-dock-tab-del" data-dock-del-tab="${esc(ct.id)}" title="Xóa tab này">✕</span>
                        </button>
                    `).join('')}
                </div>
                <button type="button" id="wt-dock-add-btn" class="wt-dock-add-btn" title="Tạo thêm tab tùy biến">+ Thêm tab</button>
            </div>
        `;

        // Bind tab switching
        dock.querySelectorAll('[data-dock-tab]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                if (e.target.closest('[data-dock-del-tab]')) return;
                const tid = btn.getAttribute('data-dock-tab');
                state.activeDockTab = state.activeDockTab === tid ? null : tid;
                renderCustomDock();
            });
        });

        // Delete custom tab
        dock.querySelectorAll('[data-dock-del-tab]').forEach((elDel) => {
            elDel.addEventListener('click', async (e) => {
                e.stopPropagation();
                const tid = elDel.getAttribute('data-dock-del-tab');
                const ct = state.customDockTabs.find((t) => t.id === tid);
                if (!ct) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa Custom Tab',
                    message: `Xóa tab "${ct.title}" khỏi thanh Custom Tab?`,
                    confirmText: 'Xóa tab',
                    variant: 'danger'
                });
                if (!ok) return;
                state.customDockTabs = state.customDockTabs.filter((t) => t.id !== tid);
                if (state.activeDockTab === tid) state.activeDockTab = null;
                saveCustomDockPrefs();
                renderCustomDock();
                toast(`Đã xóa tab "${ct.title}".`, 'info');
            });
        });

        document.getElementById('wt-dock-add-btn')?.addEventListener('click', openAddCustomDockTabModal);
        document.getElementById('dock-panel-close')?.addEventListener('click', () => {
            state.activeDockTab = null;
            renderCustomDock();
        });

        // SMS panel bindings
        if (activeTab === 'sms') {
            const q = state.dockSmsSearch.trim().toLowerCase();
            const filteredSms = q
                ? groupedDockSms.filter((g) =>
                    `${g.title} ${g.group_name} ${g.versions.map((v) => `${v.label} ${v.content}`).join(' ')}`.toLowerCase().includes(q)
                )
                : groupedDockSms;

            const sInput = document.getElementById('dock-sms-search');
            sInput?.addEventListener('input', (e) => {
                state.dockSmsSearch = e.target.value;
                renderCustomDock();
                const ref = document.getElementById('dock-sms-search');
                if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
            });
            document.getElementById('dock-go-sms-hub')?.addEventListener('click', () => {
                state.activeDockTab = null;
                renderCustomDock();
                navigate('sms');
            });
            dock.querySelectorAll('[data-go-profile-sms-name]').forEach((b) => {
                b.addEventListener('click', () => {
                    state.activeDockTab = null;
                    renderCustomDock();
                    navigate('profile');
                });
            });
            dock.querySelectorAll('[data-dock-sms-ver]').forEach((vBtn) => {
                vBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const [gIdx, vIdx] = vBtn.getAttribute('data-dock-sms-ver').split(':').map(Number);
                    const g = filteredSms[gIdx];
                    if (!g) return;
                    state.smsVersionSelection[g.key] = vIdx;
                    renderCustomDock();
                });
            });
            dock.querySelectorAll('[data-dock-sms-detail]').forEach((dBtn) => {
                dBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const g = filteredSms[Number(dBtn.getAttribute('data-dock-sms-detail'))];
                    if (g) openSmsDetailModal(g);
                });
            });
            dock.querySelectorAll('[data-dock-sms-idx]').forEach((card) => {
                let hoverTimer = null;
                card.addEventListener('mouseenter', () => {
                    clearTimeout(hoverTimer);
                    hoverTimer = setTimeout(() => {
                        card.classList.add('show-detail-btn');
                    }, 1000);
                });
                card.addEventListener('mouseleave', () => {
                    clearTimeout(hoverTimer);
                    hoverTimer = null;
                    card.classList.remove('show-detail-btn');
                });
                card.addEventListener('click', (e) => {
                    if (e.target.closest('[data-dock-sms-ver]') || e.target.closest('[data-dock-sms-detail]')) return;
                    const g = filteredSms[Number(card.getAttribute('data-dock-sms-idx'))];
                    if (!g) return;
                    const selIdx = Math.min(state.smsVersionSelection[g.key] || 0, g.versions.length - 1);
                    const ver = g.versions[selIdx];
                    const lbl = g.versions.length > 1 ? `${g.title} (${ver.label})` : g.title;
                    copyText(formatSmsCopyContent(ver), `Đã copy SMS: ${lbl}`);
                });
            });
        }

        if (activeTab === 'links') {
            const lInput = document.getElementById('dock-links-search');
            lInput?.addEventListener('input', (e) => {
                state.dockLinksSearch = e.target.value;
                renderCustomDock();
                const ref = document.getElementById('dock-links-search');
                if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
            });
            document.getElementById('dock-go-links')?.addEventListener('click', () => {
                state.activeDockTab = null;
                renderCustomDock();
                navigate('links');
            });
            dock.querySelectorAll('[data-dock-open-link]').forEach((b) => {
                b.addEventListener('click', () => {
                    const lnk = getEffectiveQuickLinks().find((x) => String(x.id) === b.getAttribute('data-dock-open-link'));
                    if (lnk) openQuickLinkUrls(lnk.url);
                });
            });
            dock.querySelectorAll('[data-dock-open-personal-link]').forEach((b) => {
                b.addEventListener('click', () => {
                    const lnk = getPersonalQuickLinks().find((x) => String(x.id) === b.getAttribute('data-dock-open-personal-link'));
                    if (lnk) openQuickLinkUrls(lnk.url);
                });
            });
        }

        // Custom Tab panel bindings
        const ct = state.customDockTabs.find((t) => t.id === activeTab);
        if (ct) {
            if (ct.type === 'note') {
                document.getElementById('dock-ct-save-note')?.addEventListener('click', () => {
                    ct.content = document.getElementById('dock-ct-note-input')?.value || '';
                    saveCustomDockPrefs();
                    toast(`Đã lưu "${ct.title}"!`, 'success');
                });
            } else {
                document.getElementById('dock-ct-add-item')?.addEventListener('click', () => {
                    openAddCustomDockItemModal(ct);
                });
                dock.querySelectorAll('[data-dock-ct-item]').forEach((card) => {
                    card.addEventListener('click', (e) => {
                        if (e.target.closest('[data-dock-ct-del-item]')) return;
                        const it = (ct.items || [])[Number(card.getAttribute('data-dock-ct-item'))];
                        if (!it) return;
                        if (ct.type === 'links') {
                            window.open(it.value, '_blank', 'noopener');
                        } else {
                            copyText(it.value, `Đã copy: ${it.label}`);
                        }
                    });
                });
                dock.querySelectorAll('[data-dock-ct-del-item]').forEach((b) => {
                    b.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const idx = Number(b.getAttribute('data-dock-ct-del-item'));
                        ct.items = (ct.items || []).filter((_, i) => i !== idx);
                        saveCustomDockPrefs();
                        renderCustomDock();
                    });
                });
            }
        }
    }

    function fileToCompressedNoteImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
                img.onload = () => {
                    const maxDim = 960;
                    let w = img.width;
                    let h = img.height;
                    if (w > maxDim || h > maxDim) {
                        const ratio = Math.min(maxDim / w, maxDim / h);
                        w = Math.round(w * ratio);
                        h = Math.round(h * ratio);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    const webp = canvas.toDataURL('image/webp', 0.78);
                    resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.8));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function openNoteImagePreviewModal(images, startIndex, title, onDeleteIndex) {
        const list = Array.isArray(images) ? images : [images];
        let curIdx = Math.max(0, Math.min(startIndex || 0, list.length - 1));
        let zoom = 1;
        let rotation = 0;

        const renderViewer = () => {
            const dataUrl = list[curIdx];
            if (!dataUrl) { closeModal(); return; }
            const zoomPct = Math.round(zoom * 100);

            openModal(`🖼 Ảnh ghi chú — ${title || 'Ghi chú'}${list.length > 1 ? ` (${curIdx + 1}/${list.length})` : ''}`, `
                <div class="wt-stack-md">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                        <div class="wt-row" style="gap:5px;">
                            <button type="button" id="ni-zoom-out" class="wt-btn wt-btn-sm" title="Thu nhỏ">🔍−</button>
                            <button type="button" id="ni-zoom-reset" class="wt-btn wt-btn-sm" title="Đặt lại 100%">${zoomPct}%</button>
                            <button type="button" id="ni-zoom-in" class="wt-btn wt-btn-sm" title="Phóng to">🔍+</button>
                            <button type="button" id="ni-rot-left" class="wt-btn wt-btn-sm" title="Xoay trái 90°">↺</button>
                            <button type="button" id="ni-rot-right" class="wt-btn wt-btn-sm" title="Xoay phải 90°">↻</button>
                        </div>
                        ${list.length > 1 ? `
                            <div class="wt-row" style="gap:5px;">
                                <button type="button" id="ni-prev" class="wt-btn wt-btn-sm" ${curIdx === 0 ? 'disabled' : ''}>◀ Trước</button>
                                <span style="font-size:12px;font-weight:700;color:var(--wt-text-muted);">${curIdx + 1} / ${list.length}</span>
                                <button type="button" id="ni-next" class="wt-btn wt-btn-sm" ${curIdx >= list.length - 1 ? 'disabled' : ''}>Sau ▶</button>
                            </div>
                        ` : ''}
                    </div>

                    <div style="display:flex;align-items:center;justify-content:center;background:var(--wt-bg-subtle);border-radius:12px;padding:14px;border:1px solid var(--wt-border);min-height:220px;max-height:58vh;overflow:auto;">
                        <img id="ni-preview-img" src="${dataUrl}" alt="Note image" style="max-width:100%;max-height:52vh;border-radius:8px;transform:scale(${zoom}) rotate(${rotation}deg);transition:transform 0.16s ease;transform-origin:center center;">
                    </div>

                    <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                        <div>
                            ${typeof onDeleteIndex === 'function' ? '<button type="button" id="ni-delete-btn" class="wt-btn wt-btn-sm wt-btn-danger">🗑 Xóa ảnh</button>' : ''}
                        </div>
                        <div class="wt-row" style="gap:6px;flex-wrap:wrap;">
                            <button type="button" id="ni-open-tab" class="wt-btn wt-btn-sm" title="Mở ảnh ở tab mới">↗ Tab mới</button>
                            <button type="button" id="ni-copy-b64" class="wt-btn wt-btn-sm" title="Copy chuỗi mã Base64">&lt;/&gt; Copy mã</button>
                            <a class="wt-btn wt-btn-sm" href="${dataUrl}" download="note-image-${curIdx + 1}.webp">⬇ Tải ảnh</a>
                            <button type="button" id="note-img-copy-btn" class="wt-btn wt-btn-primary wt-btn-sm">📋 Copy ảnh</button>
                        </div>
                    </div>
                </div>
            `, (backdrop) => {
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-wide');

                document.getElementById('ni-zoom-out')?.addEventListener('click', () => {
                    zoom = Math.max(0.5, Number((zoom - 0.25).toFixed(2)));
                    renderViewer();
                });
                document.getElementById('ni-zoom-in')?.addEventListener('click', () => {
                    zoom = Math.min(3, Number((zoom + 0.25).toFixed(2)));
                    renderViewer();
                });
                document.getElementById('ni-zoom-reset')?.addEventListener('click', () => {
                    zoom = 1;
                    rotation = 0;
                    renderViewer();
                });
                document.getElementById('ni-rot-left')?.addEventListener('click', () => {
                    rotation = (rotation - 90 + 360) % 360;
                    renderViewer();
                });
                document.getElementById('ni-rot-right')?.addEventListener('click', () => {
                    rotation = (rotation + 90) % 360;
                    renderViewer();
                });
                document.getElementById('ni-prev')?.addEventListener('click', () => {
                    if (curIdx > 0) { curIdx--; zoom = 1; rotation = 0; renderViewer(); }
                });
                document.getElementById('ni-next')?.addEventListener('click', () => {
                    if (curIdx < list.length - 1) { curIdx++; zoom = 1; rotation = 0; renderViewer(); }
                });
                document.getElementById('ni-open-tab')?.addEventListener('click', () => {
                    const w = window.open('', '_blank');
                    if (w) {
                        w.document.write(`<!doctype html><title>Ảnh ghi chú</title><body style="margin:0;background:#0b1120;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${dataUrl}" style="max-width:100%;max-height:100vh;"></body>`);
                        w.document.close();
                    }
                });
                document.getElementById('ni-copy-b64')?.addEventListener('click', () => {
                    copyText(dataUrl, 'Đã copy mã Base64 của ảnh!');
                });
                document.getElementById('ni-delete-btn')?.addEventListener('click', async () => {
                    const ok = await openConfirmDialog({
                        title: 'Xóa ảnh ghi chú',
                        message: 'Bạn có chắc muốn xóa hình ảnh này khỏi ghi chú?',
                        confirmText: 'Xóa ảnh',
                        variant: 'danger'
                    });
                    if (!ok) return;
                    await onDeleteIndex(curIdx);
                    list.splice(curIdx, 1);
                    if (!list.length) {
                        closeModal();
                    } else {
                        curIdx = Math.min(curIdx, list.length - 1);
                        zoom = 1;
                        rotation = 0;
                        renderViewer();
                    }
                });
                document.getElementById('note-img-copy-btn')?.addEventListener('click', async () => {
                    try {
                        const res = await fetch(dataUrl);
                        const blob = await res.blob();
                        if (navigator.clipboard && window.ClipboardItem) {
                            const img = new Image();
                            img.src = dataUrl;
                            await new Promise((r) => { img.onload = r; });
                            const c = document.createElement('canvas');
                            c.width = img.width;
                            c.height = img.height;
                            c.getContext('2d').drawImage(img, 0, 0);
                            const pngBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
                            await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob || blob })]);
                            toast('Đã copy ảnh vào Clipboard!', 'success');
                            return;
                        }
                    } catch (_) { }
                    copyText(dataUrl, 'Đã copy mã Base64 của ảnh!');
                });
            });
        };

        renderViewer();
    }

    function openSmsDetailModal(group) {
        let selIdx = Math.min(state.smsVersionSelection[group.key] || 0, group.versions.length - 1);

        const renderDetail = () => {
            const activeVer = group.versions[selIdx];
            const fullText = formatSmsCopyContent(activeVer);
            openModal(`💬 ${group.title}`, `
                <div class="wt-stack-md">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                        <span class="wt-doc-tag-pill">${esc(group.group_name)}</span>
                        ${group.versions.length > 1 ? `
                            <div class="wt-wc-mode-tabs">
                                ${group.versions.map((v, idx) => `
                                    <button type="button" class="wt-wc-mode-btn ${idx === selIdx ? 'active' : ''}" data-detail-ver="${idx}">
                                        ${esc(v.label)}
                                    </button>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                    <div class="wt-sms-detail-box">${esc(fullText)}</div>
                    <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                        <button type="button" class="wt-btn" id="sms-detail-close">Đóng</button>
                        <button type="button" class="wt-btn wt-btn-primary" id="sms-detail-copy">📋 Copy nội dung${group.versions.length > 1 ? ` (${esc(activeVer.label)})` : ''}</button>
                    </div>
                </div>
            `, () => {
                document.getElementById('sms-detail-close')?.addEventListener('click', closeModal);
                document.querySelectorAll('[data-detail-ver]').forEach((b) => {
                    b.addEventListener('click', () => {
                        selIdx = Number(b.getAttribute('data-detail-ver'));
                        state.smsVersionSelection[group.key] = selIdx;
                        renderDetail();
                    });
                });
                document.getElementById('sms-detail-copy')?.addEventListener('click', () => {
                    const lbl = group.versions.length > 1 ? `${group.title} (${activeVer.label})` : group.title;
                    copyText(fullText, `Đã copy SMS: ${lbl}`);
                });
            });
        };

        renderDetail();
    }

    function openAddCustomDockTabModal() {
        openModal('Tạo Custom Tab mới', `
            <form id="wt-add-dock-tab-form" class="wt-stack-md">
                <div class="wt-grid-2" style="gap:10px;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Biểu tượng (Icon)</label>
                        <select id="dt-icon" class="wt-select">
                            <option value="📋">📋 Copy nhanh</option>
                            <option value="🔗">🔗 Link nhanh</option>
                            <option value="📝">📝 Ghi chú</option>
                            <option value="⭐">⭐ Yêu thích</option>
                            <option value="⚡">⚡ Tiện ích</option>
                            <option value="📞">📞 Liên hệ</option>
                            <option value="📌">📌 Ghim</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Loại nội dung</label>
                        <select id="dt-type" class="wt-select">
                            <option value="snippets">Danh sách Copy nhanh</option>
                            <option value="links">Danh sách Link mở nhanh</option>
                            <option value="note">Bảng Ghi chú riêng</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên Tab *</label>
                    <input id="dt-title" class="wt-input" type="text" maxlength="32" placeholder="VD: Câu trả lời nhanh, Link CRM, Checklist ca trực..." required>
                </div>
                <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                    <button type="button" class="wt-btn" id="dt-cancel">Huỷ</button>
                    <button type="submit" class="wt-btn wt-btn-primary">➕ Tạo Tab</button>
                </div>
            </form>
        `, () => {
            document.getElementById('dt-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-add-dock-tab-form')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const title = document.getElementById('dt-title').value.trim();
                const icon = document.getElementById('dt-icon').value;
                const type = document.getElementById('dt-type').value;
                if (!title) return;
                const newTab = {
                    id: 'dock_' + Date.now(),
                    icon,
                    title,
                    type,
                    items: [],
                    content: ''
                };
                state.customDockTabs.push(newTab);
                state.activeDockTab = newTab.id;
                saveCustomDockPrefs();
                closeModal();
                renderCustomDock();
                toast(`Đã tạo tab "${title}"!`, 'success');
            });
        });
    }

    function openAddCustomDockItemModal(tab) {
        const isLink = tab.type === 'links';
        openModal(`Thêm mục vào "${tab.title}"`, `
            <form id="wt-add-dock-item-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề *</label>
                    <input id="di-label" class="wt-input" type="text" maxlength="50" placeholder="${isLink ? 'VD: Trang báo lỗi' : 'VD: Chào khách hàng'}" required>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">${isLink ? 'Đường dẫn URL *' : 'Nội dung copy nhanh *'}</label>
                    ${isLink
                ? `<input id="di-value" class="wt-input" type="url" placeholder="https://..." required>`
                : `<textarea id="di-value" class="wt-textarea" style="min-height:95px;" placeholder="Nhập đoạn text cần copy nhanh..." required></textarea>`}
                </div>
                <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                    <button type="button" class="wt-btn" id="di-cancel">Huỷ</button>
                    <button type="submit" class="wt-btn wt-btn-primary">➕ Lưu mục</button>
                </div>
            </form>
        `, () => {
            document.getElementById('di-cancel')?.addEventListener('click', closeModal);
            document.getElementById('wt-add-dock-item-form')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const label = document.getElementById('di-label').value.trim();
                const value = document.getElementById('di-value').value.trim();
                if (!label || !value) return;
                if (!Array.isArray(tab.items)) tab.items = [];
                tab.items.push({ label, value });
                saveCustomDockPrefs();
                closeModal();
                renderCustomDock();
                toast(`Đã thêm "${label}"!`, 'success');
            });
        });
    }

    function syncAppThemeButtons() {
        const mode = global.WebToolTheme.getMode();
        document.querySelectorAll('[data-app-theme]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-app-theme') === mode);
        });
    }

    function getMissingProfileFields() {
        const u = state.user;
        if (!u) return [];
        const prefs = u.ui_preferences || {};
        const missing = [];
        if (!String(u.full_name || '').trim()) missing.push('Họ và tên');
        if (!String(u.staff_code || '').trim()) missing.push('Mã nhân viên');
        if (!String(prefs.smsNameVn || '').trim()) missing.push('Tên VN (SMS)');
        if (!String(prefs.smsNameEn || '').trim()) missing.push('Tên EN (SMS)');
        return missing;
    }

    const PERM_CLIP_KEY = 'wt4_perm_clipboard_ok';
    const PERM_POPUP_KEY = 'wt4_perm_popup_ok';

    function isClipboardPermOk() {
        return state.browserPerms.clipboard === 'granted';
    }

    function isPopupPermOk() {
        return Boolean(state.browserPerms.popupOk);
    }

    function isNotificationPermOk() {
        if (typeof Notification === 'undefined') return true;
        return Notification.permission === 'granted';
    }

    function getMissingBrowserPerms() {
        const missing = [];
        if (!isClipboardPermOk()) missing.push('Quyền Clipboard');
        if (!isPopupPermOk()) missing.push('Mở Pop-up');
        if (!isNotificationPermOk()) missing.push('Thông báo Desktop');
        return missing;
    }

    function initBrowserPermissionsCheck() {
        try {
            state.browserPerms.popupOk = localStorage.getItem(PERM_POPUP_KEY) === '1';
        } catch (_) {
            state.browserPerms.popupOk = false;
        }
        let fallbackClipOk = false;
        try {
            fallbackClipOk = localStorage.getItem(PERM_CLIP_KEY) === '1';
        } catch (_) { }
        state.browserPerms.clipboard = fallbackClipOk ? 'granted' : 'prompt';

        if (navigator.permissions && typeof navigator.permissions.query === 'function') {
            navigator.permissions.query({ name: 'clipboard-read' }).then((status) => {
                state.browserPerms.clipboard = status.state;
                if (status.state === 'granted') {
                    try { localStorage.setItem(PERM_CLIP_KEY, '1'); } catch (_) { }
                } else {
                    try { localStorage.removeItem(PERM_CLIP_KEY); } catch (_) { }
                }
                if (state.mounted) updateBadges();
                status.onchange = () => {
                    state.browserPerms.clipboard = status.state;
                    if (status.state === 'granted') {
                        try { localStorage.setItem(PERM_CLIP_KEY, '1'); } catch (_) { }
                    } else {
                        try { localStorage.removeItem(PERM_CLIP_KEY); } catch (_) { }
                    }
                    if (state.mounted) updateBadges();
                };
            }).catch(() => {
                // Keep localStorage fallback on browsers without clipboard-read permission query
            });
            navigator.permissions.query({ name: 'notifications' }).then((status) => {
                status.onchange = () => {
                    if (state.mounted) {
                        updateBadges();
                        if (state.activeView === 'settings') renderActiveView();
                    }
                };
            }).catch(() => {});
        }

        // Proactively prompt Desktop Notification permission on initial load if not yet decided
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
            try {
                Notification.requestPermission().then(() => {
                    if (state.mounted) updateBadges();
                }).catch(() => {});
            } catch (_) {}
        }
    }

    async function checkClipboardPermission() {
        try {
            await navigator.clipboard.readText();
            state.browserPerms.clipboard = 'granted';
            try { localStorage.setItem(PERM_CLIP_KEY, '1'); } catch (_) { }
            updateBadges();
            toast('Quyền Clipboard đã được cấp!', 'success');
            return true;
        } catch (_) {
            state.browserPerms.clipboard = 'denied';
            try { localStorage.removeItem(PERM_CLIP_KEY); } catch (_) { }
            updateBadges();
            toast('Trình duyệt đang chặn Clipboard — hãy bấm Allow trên thanh địa chỉ.', 'error');
            return false;
        }
    }

    function checkPopupPermission() {
        const w = window.open('about:blank', '_blank');
        if (w) {
            w.close();
            state.browserPerms.popupOk = true;
            try { localStorage.setItem(PERM_POPUP_KEY, '1'); } catch (_) { }
            updateBadges();
            toast('Quyền mở Pop-up đã được bật!', 'success');
            return true;
        }
        state.browserPerms.popupOk = false;
        try { localStorage.removeItem(PERM_POPUP_KEY); } catch (_) { }
        updateBadges();
        toast('Pop-up đang bị chặn — hãy chọn Always Allow ở góc phải thanh địa chỉ.', 'error');
        return false;
    }

    async function checkNotificationPermission() {
        if (typeof Notification === 'undefined') {
            toast('Trình duyệt hiện tại không hỗ trợ thông báo Desktop.', 'warning');
            return false;
        }
        if (Notification.permission === 'granted') {
            updateBadges();
            toast('Quyền Thông báo Desktop đã được bật!', 'success');
            return true;
        }
        if (Notification.permission === 'denied') {
            updateBadges();
            toast('Thông báo Desktop đang bị chặn — hãy bấm biểu tượng khóa/cài đặt trên thanh địa chỉ và chọn Cho phép (Allow).', 'error');
            return false;
        }
        try {
            const res = await Notification.requestPermission();
            updateBadges();
            if (res === 'granted') {
                toast('Đã bật quyền Thông báo Desktop!', 'success');
                return true;
            }
            toast('Trình duyệt chưa cấp quyền Thông báo Desktop.', 'warning');
            return false;
        } catch (_) {
            toast('Không thể yêu cầu quyền Thông báo Desktop.', 'error');
            return false;
        }
    }

    function formatMinutesCountdownVN(diffMin) {
        const mins = Math.max(0, Math.round(diffMin));
        if (mins === 0) return 'Ngay bây giờ';
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        if (h > 0 && m > 0) return `${h} giờ ${m} phút`;
        if (h > 0) return `${h} giờ`;
        return `${m} phút`;
    }

    function getChamCongMonthEndReminder() {
        const now = new Date();
        const year = now.getFullYear();
        const monthIdx = now.getMonth();
        const todayDate = now.getDate();
        const lastDay = new Date(year, monthIdx + 1, 0).getDate();
        const daysUntilEnd = lastDay - todayDate; // 7..3 days before end of month
        const monthKey = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
        const inWindow = daysUntilEnd >= 3 && daysUntilEnd <= 7;

        const prefs = state.user?.ui_preferences || {};
        let lsDone = '';
        let lsSnooze = 0;
        try {
            lsDone = localStorage.getItem('wt4_cc_done_month') || '';
            lsSnooze = Number(localStorage.getItem('wt4_cc_snooze_until') || 0);
        } catch (_) { }

        const doneMonth = String(prefs.chamCongDoneMonth || lsDone || '').trim();
        const snoozeUntil = Math.max(Number(prefs.chamCongSnoozeUntil || 0), Number.isFinite(lsSnooze) ? lsSnooze : 0);
        const isDone = doneMonth === monthKey;
        const isSnoozed = !isDone && Number.isFinite(snoozeUntil) && snoozeUntil > Date.now();
        const shouldRemind = inWindow && !isDone && !isSnoozed;

        return {
            inWindow,
            shouldRemind,
            isDone,
            isSnoozed,
            snoozeUntil,
            daysUntilEnd,
            lastDay,
            monthNum: monthIdx + 1,
            year,
            monthKey
        };
    }

    async function setChamCongReminderState({ done = false, snoozeHours = 0, reset = false } = {}) {
        const info = getChamCongMonthEndReminder();
        const patch = {};
        if (reset) {
            patch.chamCongDoneMonth = '';
            patch.chamCongSnoozeUntil = 0;
            try {
                localStorage.removeItem('wt4_cc_done_month');
                localStorage.removeItem('wt4_cc_snooze_until');
            } catch (_) { }
        } else if (done) {
            patch.chamCongDoneMonth = info.monthKey;
            patch.chamCongSnoozeUntil = 0;
            try {
                localStorage.setItem('wt4_cc_done_month', info.monthKey);
                localStorage.removeItem('wt4_cc_snooze_until');
            } catch (_) { }
        } else if (snoozeHours > 0) {
            const until = Date.now() + snoozeHours * 60 * 60 * 1000;
            patch.chamCongSnoozeUntil = until;
            try {
                localStorage.setItem('wt4_cc_snooze_until', String(until));
            } catch (_) { }
        }
        try {
            const merged = await global.WebToolAPI.updateUiPreferences(patch);
            if (state.user) state.user.ui_preferences = merged;
            if (!isViewingAs() && state.realUser) state.realUser.ui_preferences = merged;
        } catch (_) {
            if (state.user) {
                state.user.ui_preferences = Object.assign({}, state.user.ui_preferences || {}, patch);
            }
        }
        updateBadges();
    }

    async function ensureCurrentMonthLichTrucLoaded() {
        const apiBase = getPrivateUrl('lich_truc_api_base');
        if (!apiBase) return;
        const now = new Date();
        const curMonthLabel = `${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
        if (state.myMonthLichTrucLoadedMonth === curMonthLabel && state.myMonthLichTrucRows.length > 0) return;
        // Reuse state.lichTrucRows if already viewing current month
        if (String(state.lichTrucSelected || '').trim() === curMonthLabel && state.lichTrucRows.length > 0) {
            state.myMonthLichTrucRows = state.lichTrucRows;
            state.myMonthLichTrucLoadedMonth = curMonthLabel;
            return;
        }
        if (state.myMonthLichTrucLoading) return;
        state.myMonthLichTrucLoading = true;
        try {
            let sheets = state.lichTrucSheets || [];
            if (sheets.length === 0) {
                const res = await fetch(apiBase);
                if (res.ok) {
                    const json = await res.json();
                    const list = Array.isArray(json) ? json : (json?.value || json?.data || []);
                    sheets = Array.isArray(list)
                        ? list.map((s) => ({
                            label: String(s.sheetName || '').trim(),
                            raw: String(s.sheetName || ''),
                            isHidden: Boolean(s.isHidden)
                        })).filter((s) => s.label)
                        : [];
                    if (sheets.length > 0) state.lichTrucSheets = sheets;
                }
            }
            const targetSheet = sheets.find((s) => s.label === curMonthLabel)
                || sheets.slice(0, 3).find((s) => !s.label.toUpperCase().startsWith('ĐK'))
                || sheets[0];
            if (!targetSheet) return;
            const res2 = await fetch(`${apiBase}?sheet=${encodeURIComponent(targetSheet.raw)}`);
            if (!res2.ok) return;
            const json2 = await res2.json();
            const rows = Array.isArray(json2)
                ? json2
                : (Array.isArray(json2?.data) ? json2.data : (Array.isArray(json2?.values) ? json2.values : []));
            state.myMonthLichTrucRows = rows;
            state.myMonthLichTrucLoadedMonth = curMonthLabel;
            state.myMonthLichTrucRawSheet = targetSheet.raw;

            // Hydrate main schedule state immediately if user hasn't opened schedule tab yet
            if (!state.lichTrucSelected && state.lichTrucRows.length === 0) {
                state.lichTrucSelected = targetSheet.raw;
                state.lichTrucRows = rows;
                if (state.activeView === 'schedule') renderActiveView();
            }
        } catch (_) {
            // non-fatal
        } finally {
            state.myMonthLichTrucLoading = false;
        }
    }

    function getMyThisWeekLichTrucShifts() {
        const myName = getMyLichTrucStaffName();
        if (!myName) return [];
        const rows = (state.myMonthLichTrucRows && state.myMonthLichTrucRows.length > 0)
            ? state.myMonthLichTrucRows
            : state.lichTrucRows;
        if (!Array.isArray(rows) || rows.length < 2) return [];

        const header = Array.isArray(rows[0]) ? rows[0] : [];
        const myKey = myName.toLowerCase();
        const myRow = rows.slice(1).find(
            (r) => Array.isArray(r) && String(r[0] ?? '').trim().toLowerCase() === myKey
        );
        if (!myRow) return [];

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const dow = todayStart.getDay(); // 0=Sun, 1=Mon ... 6=Sat
        const daysToSunday = dow === 0 ? 0 : (7 - dow);
        const sundayEnd = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() + daysToSunday);

        const dayLabels = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
        const shifts = [];

        for (let col = 1; col < header.length; col++) {
            const hText = String(header[col] ?? '');
            const dateMatch = hText.match(/(\d{2})\/(\d{2})\/(\d{4})/);
            if (!dateMatch) continue;
            const [, dd, mm, yyyy] = dateMatch;
            const colDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
            if (colDate < todayStart || colDate > sundayEnd) continue;

            const shiftVal = String(myRow[col] ?? '').trim();
            if (!shiftVal || shiftVal === 'x' || shiftVal === 'X') continue;

            const diffDays = Math.round((colDate.getTime() - todayStart.getTime()) / 86400000);
            shifts.push({
                dateStr: `${dd}/${mm}/${yyyy}`,
                dayLabel: dayLabels[colDate.getDay()] || '',
                shiftTime: shiftVal,
                diffDays
            });
        }
        return shifts;
    }

    function openNotificationsModal() {
        const missingProfile = getMissingProfileFields();
        const missingPerms = getMissingBrowserPerms();
        const clipOk = isClipboardPermOk();
        const popupOk = isPopupPermOk();
        const notifOk = isNotificationPermOk();
        const unreadAnn = getUnreadAnnouncementsCount();
        const unreadNewStaff = !hasReadNewStaffDoc();
        const myOnboardId = getMyOnboardIdentity();
        const missingOnboardId = !myOnboardId.staffId && !myOnboardId.staffName;
        const myLichTrucName = getMyLichTrucStaffName();
        const missingLichTruc = !myLichTrucName;
        const latestAnns = state.announcements.slice(0, 4);

        const todayCT = getHoustonTodayStr();
        const nowCTMin = getHoustonNowMinutes();
        const todayOnboardEvents = (state.myTodayOnboardDate === todayCT ? (state.myTodayOnboardEvents || []) : [])
            .slice()
            .sort((a, b) => (a._startMin ?? 0) - (b._startMin ?? 0));
        const needFetchTodayOnboard = !missingOnboardId && Boolean(getOnboardApiConfig()) && state.myTodayOnboardDate !== todayCT;

        const nowLocal = new Date();
        const curMonthLabel = `${String(nowLocal.getMonth() + 1).padStart(2, '0')}.${nowLocal.getFullYear()}`;
        const needFetchWeekLichTruc = !missingLichTruc && Boolean(getPrivateUrl('lich_truc_api_base')) && state.myMonthLichTrucLoadedMonth !== curMonthLabel;
        const thisWeekShifts = getMyThisWeekLichTrucShifts();

        const ccRem = getChamCongMonthEndReminder();

        const completedItems = [];
        if (missingProfile.length === 0) {
            completedItems.push(`
                <div class="wt-notif-done-item">
                    <span>✓ Hồ sơ cá nhân của bạn đã được cập nhật đầy đủ.</span>
                    <button type="button" id="notif-go-profile-done" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Xem</button>
                </div>
            `);
        }
        if (missingPerms.length === 0) {
            completedItems.push(`
                <div class="wt-notif-done-item">
                    <span>✓ Quyền trình duyệt (Clipboard, Pop-up &amp; Thông báo Desktop) đã sẵn sàng.</span>
                    <button type="button" id="notif-go-settings" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Kiểm tra lại</button>
                </div>
            `);
        }
        if (!missingOnboardId) {
            completedItems.push(`
                <div class="wt-notif-done-item">
                    <span>✓ Lịch Onboard đã liên kết với: <b>${esc(myOnboardId.staffName || `#${myOnboardId.staffId}`)}</b></span>
                    <button type="button" id="notif-pick-onboard-done" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Đổi</button>
                </div>
            `);
        }
        if (!missingLichTruc) {
            completedItems.push(`
                <div class="wt-notif-done-item">
                    <span>✓ Lịch trực đã liên kết với: <b>${esc(myLichTrucName)}</b></span>
                    <button type="button" id="notif-pick-lichtruc-done" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Đổi</button>
                </div>
            `);
        }

        const totalSetupChecks = 4;
        const doneTicksHtml = completedItems
            .map(() => `<span class="wt-notif-tick" aria-hidden="true">✓</span>`)
            .join('');
        const allSetupDone = completedItems.length === totalSetupChecks;

        openModal('🔔 Thông báo & Nhắc nhở', `
            <div class="wt-stack-md">
                ${completedItems.length ? `
                    <div class="wt-notif-done-wrap">
                        <button type="button" id="notif-done-toggle" class="wt-notif-done-bar" aria-expanded="false">
                            <span class="wt-notif-done-left">
                                <span class="wt-notif-ticks">${doneTicksHtml}</span>
                                <span>${allSetupDone ? 'Đã hoàn tất thiết lập' : `Đã hoàn tất ${completedItems.length}/${totalSetupChecks} mục`}</span>
                            </span>
                            <span class="wt-notif-done-more" id="notif-done-more-label">Xem thêm ▾</span>
                        </button>
                        <div id="notif-done-details" class="wt-notif-done-details hidden-el">
                            ${completedItems.join('')}
                        </div>
                    </div>
                ` : ''}

                ${missingProfile.length ? `
                    <div style="padding:12px 14px;border-radius:12px;background:var(--wt-warning-soft);border:1px solid var(--wt-warning);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:200px;">
                            <div style="font-size:13.5px;font-weight:800;color:var(--wt-text);">👤 Hồ sơ cá nhân chưa cập nhật đủ</div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);margin-top:3px;">
                                Còn thiếu: <b>${esc(missingProfile.join(', '))}</b>
                            </div>
                        </div>
                        <button type="button" id="notif-go-profile" class="wt-btn wt-btn-primary wt-btn-sm">Cập nhật Hồ sơ →</button>
                    </div>
                ` : ''}

                ${missingPerms.length ? `
                    <div style="padding:12px 14px;border-radius:12px;background:var(--wt-warning-soft);border:1px solid var(--wt-warning);display:flex;flex-direction:column;gap:9px;">
                        <div>
                            <div style="font-size:13.5px;font-weight:800;color:var(--wt-text);">🧩 Quyền trình duyệt cần kiểm tra</div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);margin-top:3px;">
                                Chưa xác nhận: <b>${esc(missingPerms.join(', '))}</b> — bật để dùng mượt Dán nhanh, Mở Combo nhiều tab &amp; nhận thông báo.
                            </div>
                        </div>
                        <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                            <button type="button" id="notif-perm-clip" class="wt-btn wt-btn-sm ${clipOk ? '' : 'wt-btn-primary'}">${clipOk ? '✓ Clipboard đã bật' : '📋 Kiểm tra quyền Clipboard'}</button>
                            <button type="button" id="notif-perm-popup" class="wt-btn wt-btn-sm ${popupOk ? '' : 'wt-btn-primary'}">${popupOk ? '✓ Pop-up đã bật' : '🪟 Kiểm tra mở Pop-up'}</button>
                            <button type="button" id="notif-perm-desktop" class="wt-btn wt-btn-sm ${notifOk ? '' : 'wt-btn-primary'}">${notifOk ? '✓ Thông báo Desktop đã bật' : '🔔 Bật Thông báo Desktop'}</button>
                        </div>
                    </div>
                ` : ''}

                ${missingOnboardId ? `
                    <div style="padding:12px 14px;border-radius:12px;background:var(--wt-warning-soft);border:1px solid var(--wt-warning);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:200px;">
                            <div style="font-size:13.5px;font-weight:800;color:var(--wt-text);">👤 Chưa chọn nhân viên trên Lịch Onboard</div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);margin-top:3px;">
                                Bấm chọn bạn là nhân viên nào để nhận thông báo lịch hẹn cá nhân (không bắt buộc nếu bạn là nhân viên mới chưa có tên).
                            </div>
                        </div>
                        <button type="button" id="notif-pick-onboard-id" class="wt-btn wt-btn-primary wt-btn-sm">Chọn ngay →</button>
                    </div>
                ` : ''}

                ${missingLichTruc ? `
                    <div style="padding:12px 14px;border-radius:12px;background:var(--wt-warning-soft);border:1px solid var(--wt-warning);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:200px;">
                            <div style="font-size:13.5px;font-weight:800;color:var(--wt-text);">🗓 Chưa chọn tên trên Lịch trực cuối tuần</div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);margin-top:3px;">
                                Bấm chọn tên của bạn để ghim lịch trực cá nhân lên đầu bảng &amp; điền chấm công nhanh (không bắt buộc nếu bạn là nhân viên mới).
                            </div>
                        </div>
                        <button type="button" id="notif-pick-lichtruc-id" class="wt-btn wt-btn-primary wt-btn-sm">Chọn ngay →</button>
                    </div>
                ` : ''}

                ${ccRem.shouldRemind ? `
                    <div class="wt-notif-cc-remind">
                        <div style="flex:1;min-width:210px;">
                            <div style="font-size:13.5px;font-weight:800;color:var(--wt-text);">📝 Nhắc điền Chấm công Lịch trực tháng ${ccRem.monthNum}/${ccRem.year}</div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);margin-top:3px;">
                                Còn <b>${ccRem.daysUntilEnd} ngày</b> nữa hết tháng (${ccRem.lastDay}/${ccRem.monthNum}). Bạn đã điền chấm công lịch trực chưa?
                            </div>
                        </div>
                        <div class="wt-row" style="gap:6px;flex-wrap:wrap;">
                            <button type="button" id="notif-cc-go" class="wt-btn wt-btn-primary wt-btn-sm">📝 Điền ngay →</button>
                            <button type="button" id="notif-cc-done" class="wt-btn wt-btn-success wt-btn-sm">✓ Hoàn thành rồi</button>
                            <button type="button" id="notif-cc-snooze" class="wt-btn wt-btn-sm" title="Tạm ẩn và nhắc lại sau 4 tiếng">⏰ Nhắc lại</button>
                        </div>
                    </div>
                ` : (ccRem.inWindow && ccRem.isDone ? `
                    <div class="wt-notif-cc-status is-done">
                        <span>✓ Đã hoàn thành điền chấm công lịch trực tháng ${ccRem.monthNum}/${ccRem.year}.</span>
                        <button type="button" id="notif-cc-reset" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Nhắc lại</button>
                    </div>
                ` : (ccRem.inWindow && ccRem.isSnoozed ? `
                    <div class="wt-notif-cc-status">
                        <span>⏰ Đã hẹn nhắc lại chấm công tháng ${ccRem.monthNum}/${ccRem.year} lúc <b>${esc(new Date(ccRem.snoozeUntil).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }))}</b></span>
                        <button type="button" id="notif-cc-done" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">✓ Hoàn thành rồi</button>
                    </div>
                ` : ''))}

                ${(() => {
                    const ws = parseHHMMToMinutes24(state.user?.ui_preferences?.workStartCT);
                    const we = parseHHMMToMinutes24(state.user?.ui_preferences?.workEndCT);
                    if (ws === null && we === null) return '';
                    return `
                        <div class="wt-notif-section-card">
                            <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                                <strong style="font-size:13px;">🕒 Giờ làm việc hôm nay (Central Time — CT)</strong>
                                <button type="button" id="notif-edit-workhours" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">Đổi giờ →</button>
                            </div>
                            <div style="font-size:12.5px;color:var(--wt-text-secondary);display:flex;gap:14px;flex-wrap:wrap;">
                                ${ws !== null ? `<span>🟢 Check-in: <b>${esc(formatCtWithHcm(ws))}</b></span>` : ''}
                                ${we !== null ? `<span>🔵 Check-out: <b>${esc(formatCtWithHcm(we))}</b></span>` : ''}
                            </div>
                            <div style="font-size:11px;color:var(--wt-text-muted);">🔔 Tự động nhắc Check-in/out (-15p, đúng giờ, +5p) &amp; Daily Report (-30p trước Check-out).</div>
                        </div>
                    `;
                })()}

                ${(() => {
                    const nowMsRem = Date.now();
                    const activeRems = (state.personalReminders || [])
                        .filter((r) => !r.completed)
                        .map((r) => ({ r, ms: getReminderTargetMs(r) }))
                        .sort((a, b) => a.ms - b.ms);
                    const previewRems = activeRems.slice(0, 4);
                    return `
                        <div class="wt-notif-section-card">
                            <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                                <strong style="font-size:13px;">⏰ Nhắc hẹn cá nhân (${activeRems.length})</strong>
                                <div class="wt-row" style="gap:6px;">
                                    <button type="button" id="notif-add-reminder" class="wt-btn wt-btn-primary wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">+ Tạo mới</button>
                                    <button type="button" id="notif-go-reminders" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">Quản lý nhắc hẹn →</button>
                                </div>
                            </div>
                            ${previewRems.length === 0
                                ? `<div style="font-size:12px;color:var(--wt-text-muted);padding:4px 0;">Chưa có nhắc hẹn cá nhân nào đang chờ. Bấm <b>+ Tạo mới</b> để đặt lịch nhắc.</div>`
                                : `<div class="wt-notif-ob-list">
                                    ${previewRems.map(({ r, ms }) => {
                                        const diffMin = Math.round((ms - nowMsRem) / 60000);
                                        let cdBadge = '';
                                        if (diffMin < 0) {
                                            cdBadge = `<span class="wt-notif-cd is-urgent">⚠️ Quá hạn ${esc(formatMinutesCountdownVN(Math.abs(diffMin)))}</span>`;
                                        } else if (diffMin === 0) {
                                            cdBadge = `<span class="wt-notif-cd is-live">🔔 Đang tới giờ</span>`;
                                        } else if (diffMin <= 60) {
                                            cdBadge = `<span class="wt-notif-cd is-soon">⏳ Còn ${esc(formatMinutesCountdownVN(diffMin))}</span>`;
                                        } else {
                                            cdBadge = `<span class="wt-notif-cd is-upcoming">⏳ Còn ${esc(formatMinutesCountdownVN(diffMin))}</span>`;
                                        }
                                        return `
                                            <button type="button" class="wt-notif-ob-item" data-notif-rem-id="${esc(r.id)}" title="Bấm để xem hoặc chỉnh sửa nhắc hẹn">
                                                <div class="wt-notif-ob-top">
                                                    <span class="wt-notif-ob-time">🕒 ${esc(r.time)} (${esc(r.timezone)}) • ${esc(formatReminderDateVN(r.date))}</span>
                                                    ${cdBadge}
                                                </div>
                                                <div class="wt-notif-ob-title">${r.priority === 'high' ? '🔴 ' : ''}${esc(r.title)}</div>
                                            </button>
                                        `;
                                    }).join('')}
                                </div>`}
                        </div>
                    `;
                })()}

                ${!missingOnboardId ? `
                    <div class="wt-notif-section-card">
                        <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                            <strong style="font-size:13px;">📅 Lịch Onboard hôm nay của bạn (${todayOnboardEvents.length})</strong>
                            <button type="button" id="notif-go-onboard" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">Xem Lịch →</button>
                        </div>
                        ${needFetchTodayOnboard
                            ? `<div style="font-size:12px;color:var(--wt-text-muted);padding:6px 0;">Đang tải lịch Onboard hôm nay...</div>`
                            : (todayOnboardEvents.length === 0
                                ? `<div style="font-size:12px;color:var(--wt-text-muted);padding:4px 0;">Hôm nay bạn không có lịch Onboard nào.</div>`
                                : `<div class="wt-notif-ob-list">
                                        ${todayOnboardEvents.map((ev, idx) => {
                                            const cust = ev?.customer?.full_name || ev.title || 'Khách hàng';
                                            const svc = ev?.services?.name || ev.custom_service || '';
                                            const startMin = ev._startMin ?? 0;
                                            const endMin = ev._endMin ?? (startMin + 30);
                                            const status = String(ev._status || ev.status || 'confirmed').toLowerCase();
                                            const diffStart = startMin - nowCTMin;
                                            let badgeHtml = '';
                                            if (status === 'canceled') {
                                                badgeHtml = `<span class="wt-notif-cd is-canceled">✕ Đã hủy</span>`;
                                            } else if (diffStart > 0) {
                                                badgeHtml = `<span class="wt-notif-cd ${diffStart <= 60 ? 'is-soon' : 'is-upcoming'}">⏳ Còn ${esc(formatMinutesCountdownVN(diffStart))}</span>`;
                                            } else if (nowCTMin < endMin) {
                                                badgeHtml = `<span class="wt-notif-cd is-live">🟢 Đang diễn ra (còn ${esc(formatMinutesCountdownVN(endMin - nowCTMin))})</span>`;
                                            } else {
                                                badgeHtml = `<span class="wt-notif-cd is-past">✓ Đã qua</span>`;
                                            }
                                            return `
                                                <button type="button" class="wt-notif-ob-item" data-notif-ob-idx="${idx}" title="Bấm để xem chi tiết lịch Onboard">
                                                    <div class="wt-notif-ob-top">
                                                        <span class="wt-notif-ob-time">🕒 ${esc(formatMinutes12h(startMin))} – ${esc(formatMinutes12h(endMin))} (CT)</span>
                                                        ${badgeHtml}
                                                    </div>
                                                    <div class="wt-notif-ob-title">${esc(cust)}${svc ? ` <span style="font-weight:500;color:var(--wt-text-muted);">• ${esc(svc)}</span>` : ''}</div>
                                                </button>
                                            `;
                                        }).join('')}
                                   </div>`)}
                    </div>
                ` : ''}

                ${!missingLichTruc ? `
                    <div class="wt-notif-section-card">
                        <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                            <strong style="font-size:13px;">🗓 Lịch trực tuần này của bạn (tới T7 &amp; CN)</strong>
                            <button type="button" id="notif-go-schedule" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">Xem Lịch trực →</button>
                        </div>
                        ${needFetchWeekLichTruc
                            ? `<div style="font-size:12px;color:var(--wt-text-muted);padding:6px 0;">Đang tải lịch trực tuần này...</div>`
                            : (thisWeekShifts.length === 0
                                ? `<div style="font-size:12px;color:var(--wt-text-muted);padding:4px 0;">Tuần này (tới Chủ nhật) bạn không có ca trực cuối tuần nào.</div>`
                                : `<div class="wt-notif-lt-list">
                                        ${thisWeekShifts.map((sh) => {
                                            const tag = sh.diffDays === 0
                                                ? `<span class="wt-notif-cd is-live">🔥 Hôm nay</span>`
                                                : (sh.diffDays === 1
                                                    ? `<span class="wt-notif-cd is-soon">⏰ Ngày mai</span>`
                                                    : `<span class="wt-notif-cd is-upcoming">Còn ${sh.diffDays} ngày</span>`);
                                            return `
                                                <button type="button" class="wt-notif-lt-item" data-notif-open-schedule="1" title="Bấm để mở Lịch trực">
                                                    <div class="wt-notif-ob-top">
                                                        <span style="font-weight:700;font-size:12.5px;">${esc(sh.dayLabel)}, ${esc(sh.dateStr)}</span>
                                                        ${tag}
                                                    </div>
                                                    <div style="font-size:12px;color:var(--wt-text-secondary);font-family:monospace;">🕒 ${esc(sh.shiftTime)} (giờ VN)</div>
                                                </button>
                                            `;
                                        }).join('')}
                                   </div>`)}
                    </div>
                ` : ''}

                ${state.myOnboardAlerts.length ? `
                    <div style="padding:12px 14px;border-radius:12px;background:var(--wt-accent-soft);border:1px solid var(--wt-accent);display:flex;flex-direction:column;gap:8px;">
                        <div class="wt-row-between">
                            <strong style="font-size:13px;">🔔 Nhắc nhở mới (${state.myOnboardAlerts.length})</strong>
                            <div class="wt-row" style="gap:6px;">
                                <button type="button" id="notif-clear-onboard" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;">Đã xem</button>
                            </div>
                        </div>
                        <div class="wt-stack-md" style="gap:6px;max-height:150px;overflow-y:auto;">
                            ${state.myOnboardAlerts.slice(0, 8).map((al) => `
                                <div style="padding:7px 10px;border-radius:8px;background:var(--wt-bg-elevated);border:1px solid var(--wt-border);font-size:12px;">
                                    <div style="font-weight:700;">${esc(al.title)}</div>
                                    <div style="color:var(--wt-text-muted);margin-top:2px;">${esc(al.body)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${unreadNewStaff && getPrivateUrl('new_staff_doc_url') ? `
                    <div style="padding:11px 14px;border-radius:12px;background:var(--wt-bg-subtle);border:1px solid var(--wt-warning);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div>
                            <div style="font-size:13px;font-weight:700;">📖 Tài liệu Lính mới chưa xem</div>
                            <div style="font-size:12px;color:var(--wt-text-muted);">Bấm xem 1 lần để tắt lời nhắc.</div>
                        </div>
                        <a id="notif-open-newstaff" class="wt-btn wt-btn-sm" href="${esc(getPrivateUrl('new_staff_doc_url'))}" target="_blank" rel="noopener noreferrer">Mở tài liệu ↗</a>
                    </div>
                ` : ''}

                <div class="wt-row-between" style="margin-top:4px;">
                    <strong style="font-size:13px;">📢 Thông báo từ Team ${unreadAnn ? `(${unreadAnn} mới)` : ''}</strong>
                    <button type="button" id="notif-go-ann" class="wt-btn wt-btn-sm">Xem tất cả →</button>
                </div>

                ${latestAnns.length ? `
                    <div class="wt-stack-md" style="gap:8px;max-height:260px;overflow-y:auto;padding-right:4px;">
                        ${latestAnns.map((a) => `
                            <div style="padding:10px 12px;border-radius:10px;background:var(--wt-bg-subtle);border-left:3px solid ${a.priority === 'urgent' ? 'var(--wt-danger)' : a.priority === 'important' ? 'var(--wt-warning)' : 'var(--wt-accent)'};">
                                <div style="font-weight:700;font-size:13px;margin-bottom:2px;">
                                    ${a.is_pinned ? '📌 ' : ''}${esc(a.title || 'Thông báo từ Team')}
                                </div>
                                <div class="wt-sms-preview">${esc(a.content)}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : `<div style="font-size:12.5px;color:var(--wt-text-muted);text-align:center;padding:12px;">Chưa có thông báo nào.</div>`}
            </div>
        `, (backdrop) => {
            if (backdrop) backdrop.dataset.modalType = 'notifications';
            document.getElementById('notif-done-toggle')?.addEventListener('click', (e) => {
                const details = document.getElementById('notif-done-details');
                const lbl = document.getElementById('notif-done-more-label');
                if (!details) return;
                const willOpen = details.classList.contains('hidden-el');
                details.classList.toggle('hidden-el', !willOpen);
                e.currentTarget.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
                if (lbl) lbl.textContent = willOpen ? 'Thu gọn ▴' : 'Xem thêm ▾';
            });
            const openOnboardPickerFromNotif = async () => {
                closeModal();
                navigate('onboard');
                if (!state.onboardResources || state.onboardResources.length === 0) {
                    await loadOnboardCalendarData(state.onboardDate || getHoustonTodayStr(), false);
                }
                openOnboardIdentityModal();
            };
            document.getElementById('notif-pick-onboard-id')?.addEventListener('click', openOnboardPickerFromNotif);
            document.getElementById('notif-pick-onboard-done')?.addEventListener('click', openOnboardPickerFromNotif);
            const openLichTrucPickerFromNotif = async () => {
                closeModal();
                navigate('schedule');
                if (!state.lichTrucRows || state.lichTrucRows.length === 0) {
                    await loadLichTrucData(true);
                }
                openLichTrucIdentityModal();
            };
            document.getElementById('notif-pick-lichtruc-id')?.addEventListener('click', openLichTrucPickerFromNotif);
            document.getElementById('notif-pick-lichtruc-done')?.addEventListener('click', openLichTrucPickerFromNotif);
            document.getElementById('notif-go-profile-done')?.addEventListener('click', () => {
                closeModal();
                navigate('profile');
            });
            document.getElementById('notif-edit-workhours')?.addEventListener('click', () => {
                closeModal();
                navigate('profile');
            });
            document.getElementById('notif-go-reminders')?.addEventListener('click', () => {
                closeModal();
                navigate('reminders');
            });
            document.getElementById('notif-add-reminder')?.addEventListener('click', () => {
                openReminderModal(null, () => openNotificationsModal());
            });
            document.querySelectorAll('[data-notif-rem-id]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-notif-rem-id');
                    const item = (state.personalReminders || []).find((r) => r.id === id);
                    if (item) openReminderModal(item, () => openNotificationsModal());
                });
            });
            document.getElementById('notif-go-onboard')?.addEventListener('click', () => {
                closeModal();
                navigate('onboard');
            });
            const openCurrentMonthSchedule = () => {
                closeModal();
                const targetRaw = state.myMonthLichTrucRawSheet ||
                    (state.lichTrucSheets || []).find((s) => s.label === curMonthLabel)?.raw || '';
                if (targetRaw) {
                    state.lichTrucSelected = targetRaw;
                    state.lichTrucChamCongSelected = null;
                    if (state.myMonthLichTrucLoadedMonth === curMonthLabel && state.myMonthLichTrucRows.length > 0) {
                        state.lichTrucRows = state.myMonthLichTrucRows;
                    } else {
                        state.lichTrucRows = [];
                    }
                }
                navigate('schedule');
                if (state.lichTrucRows.length === 0) {
                    loadLichTrucData(state.lichTrucSheets.length === 0);
                }
            };
            document.getElementById('notif-go-schedule')?.addEventListener('click', openCurrentMonthSchedule);
            document.querySelectorAll('[data-notif-open-schedule]').forEach((btn) => {
                btn.addEventListener('click', openCurrentMonthSchedule);
            });
            document.querySelectorAll('[data-notif-ob-idx]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-notif-ob-idx'));
                    const ev = todayOnboardEvents[idx];
                    if (ev) openOnboardEventModal(ev);
                });
            });
            document.getElementById('notif-cc-go')?.addEventListener('click', () => {
                state.lichTrucMode = 'chamcong';
                openCurrentMonthSchedule();
            });
            document.getElementById('notif-cc-done')?.addEventListener('click', async () => {
                await setChamCongReminderState({ done: true });
                toast(`Đã đánh dấu hoàn thành chấm công tháng ${ccRem.monthNum}/${ccRem.year}!`, 'success');
                openNotificationsModal();
            });
            document.getElementById('notif-cc-snooze')?.addEventListener('click', async () => {
                await setChamCongReminderState({ snoozeHours: 4 });
                toast('Sẽ nhắc lại bạn điền chấm công sau 4 tiếng!', 'info');
                openNotificationsModal();
            });
            document.getElementById('notif-cc-reset')?.addEventListener('click', async () => {
                await setChamCongReminderState({ reset: true });
                toast('Đã bật lại lời nhắc điền chấm công tháng này.', 'info');
                openNotificationsModal();
            });

            // Background-fetch today's Onboard & this week's Lịch trực if not yet cached, then refresh modal only if still on notifications
            if (needFetchTodayOnboard) {
                checkMyOnboardNotifications(true).then(() => {
                    const bd = document.getElementById('wt-modal-backdrop');
                    if (bd?.dataset.modalType === 'notifications' && state.myTodayOnboardDate === todayCT) {
                        openNotificationsModal();
                    }
                }).catch(() => {});
            }
            if (needFetchWeekLichTruc) {
                ensureCurrentMonthLichTrucLoaded().then(() => {
                    const bd = document.getElementById('wt-modal-backdrop');
                    if (bd?.dataset.modalType === 'notifications' && state.myMonthLichTrucLoadedMonth === curMonthLabel) {
                        openNotificationsModal();
                    }
                }).catch(() => {});
            }
            document.getElementById('notif-clear-onboard')?.addEventListener('click', () => {
                state.myOnboardAlerts = [];
                updateBadges();
                openNotificationsModal();
            });
            document.getElementById('notif-go-profile')?.addEventListener('click', () => {
                closeModal();
                navigate('profile');
            });
            document.getElementById('notif-perm-clip')?.addEventListener('click', async () => {
                await checkClipboardPermission();
                openNotificationsModal();
            });
            document.getElementById('notif-perm-popup')?.addEventListener('click', () => {
                checkPopupPermission();
                openNotificationsModal();
            });
            document.getElementById('notif-perm-desktop')?.addEventListener('click', async () => {
                await checkNotificationPermission();
                openNotificationsModal();
            });
            document.getElementById('notif-go-settings')?.addEventListener('click', () => {
                closeModal();
                navigate('settings');
            });
            document.getElementById('notif-go-ann')?.addEventListener('click', () => {
                closeModal();
                navigate('announcements');
            });
            document.getElementById('notif-open-newstaff')?.addEventListener('click', () => {
                markNewStaffDocRead();
                updateBadges();
                setTimeout(() => {
                    closeModal();
                    if (state.activeView === 'dashboard') renderActiveView();
                }, 150);
            });
        });
    }

    function updateBadges() {
        const unreadAnn = getUnreadAnnouncementsCount();
        const missingProfile = getMissingProfileFields();
        const missingPerms = getMissingBrowserPerms();
        const unreadNewStaff = !hasReadNewStaffDoc() ? 1 : 0;
        const myOnboardId = getMyOnboardIdentity();
        const missingOnboardId = (!myOnboardId.staffId && !myOnboardId.staffName) ? 1 : 0;
        const missingLichTruc = !getMyLichTrucStaffName() ? 1 : 0;
        const ccRemindCount = getChamCongMonthEndReminder().shouldRemind ? 1 : 0;
        const onboardAlertCount = (state.myOnboardAlerts || []).length;
        const totalBell = unreadAnn + (missingProfile.length ? 1 : 0) + (missingPerms.length ? 1 : 0) + unreadNewStaff + missingOnboardId + missingLichTruc + ccRemindCount + onboardAlertCount;

        const bellBtn = document.getElementById('wt-bell-btn');
        const bellBadge = document.getElementById('wt-bell-badge');
        const navAnn = document.getElementById('badge-nav-ann');
        if (bellBadge) {
            bellBadge.textContent = totalBell > 99 ? '99+' : String(totalBell);
            bellBadge.classList.toggle('hidden-el', totalBell === 0);
        }
        if (bellBtn) {
            const tips = [];
            if (missingProfile.length) tips.push(`Hồ sơ thiếu: ${missingProfile.join(', ')}`);
            if (missingPerms.length) tips.push(`Chưa kiểm tra: ${missingPerms.join(', ')}`);
            if (missingOnboardId) tips.push('Chưa chọn nhân viên Lịch Onboard');
            if (missingLichTruc) tips.push('Chưa chọn tên Lịch trực');
            if (ccRemindCount) tips.push('Nhắc điền chấm công lịch trực cuối tháng');
            bellBtn.title = tips.length ? `Thông báo & Nhắc nhở — ${tips.join(' • ')}` : 'Thông báo & Nhắc nhở';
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

        const activeRemCount = (state.personalReminders || []).filter((r) => !r.completed).length;
        const navRem = document.getElementById('badge-nav-reminders');
        if (navRem) {
            navRem.textContent = activeRemCount > 99 ? '99+' : String(activeRemCount);
            navRem.classList.toggle('hidden-el', activeRemCount === 0);
        }

        const newFeedbacks = (state.feedbacks || []).filter((f) => f.status === 'new').length;
        const navFeedback = document.getElementById('badge-nav-feedback');
        if (navFeedback) {
            navFeedback.textContent = String(newFeedbacks);
            navFeedback.classList.toggle('hidden-el', !isAdmin() || newFeedbacks === 0);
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

    function renderTopbarClocks() {
        const pill = document.getElementById('wt-clocks-pill');
        if (!pill) return;
        const clocks = getTopbarClocks();
        pill.innerHTML = clocks.map((c, idx) => `
            ${idx > 0 ? '<span class="wt-clock-sep">|</span>' : ''}
            <div class="wt-clock-item ${c.locked ? 'is-tx' : ''}" title="${esc(c.label)}">
                <span class="wt-clock-zone">${esc(c.code)}</span>
                <span class="wt-clock-time" data-topbar-tz="${esc(c.tz)}">--:--</span>
            </div>
        `).join('');
        updateClockDisplays();
    }

    function updateClockDisplays() {
        const now = new Date();
        const fmt24 = (tz) => {
            try {
                return now.toLocaleTimeString('en-US', {
                    timeZone: tz,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                });
            } catch (_) { return '--:--'; }
        };
        const fmt12 = (tz) => {
            try {
                return now.toLocaleTimeString('en-US', {
                    timeZone: tz,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                });
            } catch (_) { return '--:--'; }
        };
        const fmtDate = (tz) => {
            try {
                return now.toLocaleDateString('vi-VN', {
                    timeZone: tz,
                    weekday: 'long',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });
            } catch (_) { return ''; }
        };

        document.querySelectorAll('[data-topbar-tz]').forEach((el) => {
            el.textContent = fmt24(el.getAttribute('data-topbar-tz'));
        });
        document.querySelectorAll('[data-live-tz]').forEach((el) => {
            el.textContent = fmt12(el.getAttribute('data-live-tz'));
        });
        document.querySelectorAll('[data-live-date-tz]').forEach((el) => {
            el.textContent = fmtDate(el.getAttribute('data-live-date-tz'));
        });
    }

    function startClocks() {
        if (state.clockTimer) clearInterval(state.clockTimer);
        updateClockDisplays();
        state.clockTimer = setInterval(updateClockDisplays, 1000);
    }

    function makeShortCode(text, fallback = 'TZ') {
        const clean = String(text || '').replace(/[^a-zA-Z0-9\s]/g, '').trim();
        if (!clean) return fallback;
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0] + (parts[2] ? parts[2][0] : '')).toUpperCase().slice(0, 4);
        }
        return clean.slice(0, 3).toUpperCase();
    }

    async function lookupTimezoneByPostalOrQuery(rawQuery, countryCode) {
        const q = String(rawQuery || '').trim();
        if (!q) throw new Error('Vui lòng nhập Zip Code / Postal Code hoặc tên thành phố.');

        const country = String(countryCode || 'us').toLowerCase();
        let placeName = '';
        let stateCode = '';
        let resolvedCountry = country.toUpperCase();
        let resolvedTz = '';

        // 1. Try Zippopotam for structured postal codes (US, CA, AU, GB, etc.)
        if (country !== 'any') {
            const normalizedPostal = country === 'ca'
                ? q.toUpperCase().replace(/\s+/g, '').slice(0, 3)
                : q.split(/\s+/)[0];
            try {
                const resp = await fetch(`https://api.zippopotam.us/${encodeURIComponent(country)}/${encodeURIComponent(normalizedPostal)}`);
                if (resp.ok) {
                    const data = await resp.json();
                    const p = Array.isArray(data.places) && data.places[0];
                    if (p) {
                        placeName = p['place name'] || '';
                        stateCode = p['state abbreviation'] || p.state || '';
                        resolvedCountry = (data['country abbreviation'] || country).toUpperCase();

                        if (country === 'us' && US_STATE_TZ_MAP[stateCode]) {
                            resolvedTz = US_STATE_TZ_MAP[stateCode];
                        } else if (country === 'ca') {
                            const fsa = q.trim().toUpperCase()[0];
                            resolvedTz = CA_FSA_TZ_MAP[fsa] || 'America/Toronto';
                        } else if (country === 'au' && AU_STATE_TZ_MAP[stateCode]) {
                            resolvedTz = AU_STATE_TZ_MAP[stateCode];
                        } else if (country === 'gb') {
                            resolvedTz = 'Europe/London';
                        }
                    }
                }
            } catch (_) {
                // Fall through to Open-Meteo geocoding / local fallback
            }
        }

        // 2. Refine or resolve via Open-Meteo Geocoding API (returns exact IANA timezone!)
        if (!resolvedTz || country === 'any') {
            const searchTerm = placeName ? `${placeName} ${stateCode}`.trim() : q;
            try {
                const geoResp = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchTerm)}&count=5&language=en&format=json`);
                if (geoResp.ok) {
                    const geoData = await geoResp.json();
                    const results = Array.isArray(geoData.results) ? geoData.results : [];
                    const match = country !== 'any'
                        ? (results.find((r) => String(r.country_code || '').toLowerCase() === country) || results[0])
                        : results[0];
                    if (match && match.timezone) {
                        resolvedTz = match.timezone;
                        if (!placeName) {
                            placeName = match.name || q;
                            stateCode = match.admin1 || '';
                            resolvedCountry = (match.country_code || '').toUpperCase();
                        }
                    }
                }
            } catch (_) { }
        }

        // 3. Offline/fallback mapping for Canadian FSA or VN postal code
        if (!resolvedTz && country === 'ca' && /^[A-Za-z]\d[A-Za-z]/.test(q)) {
            resolvedTz = CA_FSA_TZ_MAP[q.toUpperCase()[0]] || 'America/Toronto';
            placeName = placeName || `Canada ${q.toUpperCase()}`;
        } else if (!resolvedTz && country === 'vn') {
            resolvedTz = 'Asia/Ho_Chi_Minh';
            placeName = placeName || `Việt Nam (${q})`;
        } else if (!resolvedTz && country === 'gb') {
            resolvedTz = 'Europe/London';
            placeName = placeName || `UK (${q.toUpperCase()})`;
        }

        if (!resolvedTz) {
            throw new Error(`Không tìm thấy múi giờ cho "${q}". Hãy thử nhập Zip Code hợp lệ, tên thành phố, hoặc chuyển sang tab "Theo múi giờ".`);
        }

        const labelParts = [placeName || q];
        if (stateCode && !labelParts[0].includes(stateCode)) labelParts.push(stateCode);
        const label = `${labelParts.join(', ')} (${q.toUpperCase()})`;
        const code = stateCode && stateCode.length <= 3 ? stateCode.toUpperCase() : makeShortCode(placeName || resolvedCountry || q);

        return { label, tz: resolvedTz, code, zip: q.toUpperCase() };
    }

    // ========================================================================
    // VIETNAMESE LUNAR CALENDAR ENGINE (Hồ Ngọc Đức, UTC+7)
    // ========================================================================

    const LUNAR_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const LUNAR_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const VN_DOW = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    function jdFromDate(dd, mm, yy) {
        const a = Math.floor((14 - mm) / 12);
        const y = yy + 4800 - a;
        const m = mm + 12 * a - 3;
        let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
        if (jd < 2299161) {
            jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
        }
        return jd;
    }

    function jdToDate(jd) {
        let a, b, c;
        if (jd > 2299160) {
            a = jd + 32044;
            b = Math.floor((4 * a + 3) / 146097);
            c = a - Math.floor((b * 146097) / 4);
        } else {
            b = 0;
            c = jd + 32082;
        }
        const d = Math.floor((4 * c + 3) / 1461);
        const e = c - Math.floor((1461 * d) / 4);
        const m = Math.floor((5 * e + 2) / 153);
        const day = e - Math.floor((153 * m + 2) / 5) + 1;
        const month = m + 3 - 12 * Math.floor(m / 10);
        const year = b * 100 + d - 4800 + Math.floor(m / 10);
        return [day, month, year];
    }

    function getNewMoonDay(k, timeZone) {
        const T = k / 1236.85;
        const T2 = T * T;
        const T3 = T2 * T;
        const dr = Math.PI / 180;
        let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        let deltat;
        if (T < -11) {
            deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
        } else {
            deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
        }
        const JdNew = Jd1 + C1 - deltat;
        return Math.floor(JdNew + 0.5 + timeZone / 24);
    }

    function getSunLongitude(jdn, timeZone) {
        const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
        const T2 = T * T;
        const dr = Math.PI / 180;
        const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        let L = (L0 + DL) * dr;
        L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2));
        return Math.floor((L / Math.PI) * 6);
    }

    function getLunarMonth11(yy, timeZone) {
        const off = jdFromDate(31, 12, yy) - 2415021;
        const k = Math.floor(off / 29.530588853);
        let nm = getNewMoonDay(k, timeZone);
        const sunLong = getSunLongitude(nm, timeZone);
        if (sunLong >= 9) nm = getNewMoonDay(k - 1, timeZone);
        return nm;
    }

    function getLeapMonthOffset(a11, timeZone) {
        const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
        let last = 0;
        let i = 1;
        let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
        do {
            last = arc;
            i++;
            arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
        } while (arc !== last && i < 14);
        return i - 1;
    }

    function convertSolar2Lunar(dd, mm, yy, timeZone = 7) {
        const dayNumber = jdFromDate(dd, mm, yy);
        const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
        let monthStart = getNewMoonDay(k + 1, timeZone);
        if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);

        let a11 = getLunarMonth11(yy, timeZone);
        let b11 = a11;
        let lunarYear;
        if (a11 >= monthStart) {
            lunarYear = yy;
            a11 = getLunarMonth11(yy - 1, timeZone);
        } else {
            lunarYear = yy + 1;
            b11 = getLunarMonth11(yy + 1, timeZone);
        }

        const lunarDay = dayNumber - monthStart + 1;
        const diff = Math.floor((monthStart - a11) / 29);
        let lunarLeap = 0;
        let lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
            const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
            if (diff >= leapMonthDiff) {
                lunarMonth = diff + 10;
                if (diff === leapMonthDiff) lunarLeap = 1;
            }
        }
        if (lunarMonth > 12) lunarMonth -= 12;
        if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

        return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: Boolean(lunarLeap), jd: dayNumber };
    }

    function convertLunar2Solar(lunarDay, lunarMonth, lunarYear, lunarLeap = false, timeZone = 7) {
        let a11, b11;
        if (lunarMonth < 11) {
            a11 = getLunarMonth11(lunarYear - 1, timeZone);
            b11 = getLunarMonth11(lunarYear, timeZone);
        } else {
            a11 = getLunarMonth11(lunarYear, timeZone);
            b11 = getLunarMonth11(lunarYear + 1, timeZone);
        }
        const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
        let off = lunarMonth - 11;
        if (off < 0) off += 12;
        if (b11 - a11 > 365) {
            const leapOff = getLeapMonthOffset(a11, timeZone);
            let leapMonth = leapOff - 2;
            if (leapMonth < 0) leapMonth += 12;
            if (lunarLeap && lunarMonth !== leapMonth) return null;
            if (lunarLeap || off >= leapOff) off += 1;
        }
        const monthStart = getNewMoonDay(k + off, timeZone);
        const nextMonthStart = getNewMoonDay(k + off + 1, timeZone);
        const maxDaysInMonth = nextMonthStart - monthStart;
        if (lunarDay < 1 || lunarDay > maxDaysInMonth) return null;
        const [dd, mm, yy] = jdToDate(monthStart + lunarDay - 1);
        return { day: dd, month: mm, year: yy, jd: monthStart + lunarDay - 1 };
    }

    function getCanChiYear(lunarYear) {
        const can = LUNAR_CAN[(lunarYear + 6) % 10];
        const chi = LUNAR_CHI[(lunarYear + 8) % 12];
        return `${can} ${chi}`;
    }

    function getCanChiDay(jd) {
        const can = LUNAR_CAN[(jd + 9) % 10];
        const chi = LUNAR_CHI[(jd + 1) % 12];
        return `${can} ${chi}`;
    }

    function getVnTodayParts() {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(now).split('-');
        return {
            year: Number(parts[0]),
            month: Number(parts[1]),
            day: Number(parts[2])
        };
    }

    function pad2(n) { return String(n).padStart(2, '0'); }

    function detectPostalCountry(query) {
        const q = String(query || '').trim();
        if (/^\d{5}(-\d{4})?$/.test(q)) return 'us';
        if (/^[A-Za-z]\d[A-Za-z](\s?\d[A-Za-z]\d)?$/.test(q)) return 'ca';
        if (/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(q)) return 'gb';
        if (/^\d{4}$/.test(q)) return 'au';
        return 'any';
    }

    function openWorldClocksModal() {
        let modalTab = 'clocks'; // 'clocks' | 'lunar'
        let addMode = 'zip'; // 'zip' | 'tz'
        let showAddForm = false;
        let searchQuery = '';
        let lookupResult = null;
        let lookupError = '';
        let lookupLoading = false;

        // Lunar tab state
        const vnToday = getVnTodayParts();
        const todayLunar = convertSolar2Lunar(vnToday.day, vnToday.month, vnToday.year);
        let solarInput = `${vnToday.year}-${pad2(vnToday.month)}-${pad2(vnToday.day)}`;
        let lunarDayInput = todayLunar.day;
        let lunarMonthInput = todayLunar.month;
        let lunarYearInput = todayLunar.year;
        let lunarLeapInput = todayLunar.leap;
        let calYear = vnToday.year;
        let calMonth = vnToday.month;

        const renderLunarTabHtml = () => {
            // 1. Solar -> Lunar result
            let s2lHtml = '<span style="color:var(--wt-text-muted);">Nhập ngày (1-31), tháng (1-12), năm (1900-2100).</span>';
            let selectedSolar = null;
            let sDay = vnToday.day, sMonth = vnToday.month, sYear = vnToday.year;
            if (/^\d{4}-\d{2}-\d{2}$/.test(solarInput)) {
                const [sy, sm, sd] = solarInput.split('-').map(Number);
                sDay = sd; sMonth = sm; sYear = sy;
                const maxSolarDays = new Date(sy, sm, 0).getDate();
                if (sy >= 1900 && sy <= 2100 && sm >= 1 && sm <= 12 && sd >= 1 && sd <= maxSolarDays) {
                    selectedSolar = { year: sy, month: sm, day: sd };
                    const lr = convertSolar2Lunar(sd, sm, sy);
                    const dow = VN_DOW[new Date(sy, sm - 1, sd).getDay()];
                    s2lHtml = `
                        <div><b>${pad2(lr.day)}/${pad2(lr.month)}/${lr.year}${lr.leap ? ' (Nhuận)' : ''}</b> <span style="color:var(--wt-accent);font-weight:700;">• ${getCanChiYear(lr.year)}</span></div>
                        <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:2px;">${dow} • Ngày ${getCanChiDay(lr.jd)}</div>
                    `;
                } else {
                    s2lHtml = `<span style="color:var(--wt-danger);">Ngày dương lịch không hợp lệ.</span>`;
                }
            }

            // 2. Lunar -> Solar result
            let l2sHtml = '';
            const ld = Number(lunarDayInput);
            const lm = Number(lunarMonthInput);
            const ly = Number(lunarYearInput);
            if (ly >= 1900 && ly <= 2100 && lm >= 1 && lm <= 12 && ld >= 1 && ld <= 30) {
                const sr = convertLunar2Solar(ld, lm, ly, lunarLeapInput);
                if (sr) {
                    const dow = VN_DOW[new Date(sr.year, sr.month - 1, sr.day).getDay()];
                    l2sHtml = `
                        <div><b>${pad2(sr.day)}/${pad2(sr.month)}/${sr.year}</b> <span style="color:var(--wt-accent);font-weight:700;">• ${getCanChiYear(ly)}</span></div>
                        <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:2px;">${dow} • Ngày ${getCanChiDay(sr.jd)}</div>
                    `;
                } else {
                    l2sHtml = `<span style="color:var(--wt-danger);">Ngày âm lịch này không tồn tại (kiểm tra ngày 30 / tháng nhuận).</span>`;
                }
            } else {
                l2sHtml = `<span style="color:var(--wt-text-muted);">Nhập ngày (1-30), tháng (1-12), năm (1900-2100).</span>`;
            }

            // 3. Monthly Calendar Grid (Mon -> Sun)
            const firstDow = (new Date(calYear, calMonth - 1, 1).getDay() + 6) % 7; // 0=T2..6=CN
            const daysInMonth = new Date(calYear, calMonth, 0).getDate();
            const cells = [];
            for (let i = 0; i < firstDow; i++) {
                cells.push('<div class="wt-lunar-cal-cell is-empty"></div>');
            }
            for (let d = 1; d <= daysInMonth; d++) {
                const lr = convertSolar2Lunar(d, calMonth, calYear);
                const isToday = calYear === vnToday.year && calMonth === vnToday.month && d === vnToday.day;
                const isSelected = selectedSolar && calYear === selectedSolar.year && calMonth === selectedSolar.month && d === selectedSolar.day;
                const isSpecial = lr.day === 1 || lr.day === 15;
                const lunarLbl = lr.day === 1 ? `${lr.day}/${lr.month}${lr.leap ? 'N' : ''}` : String(lr.day);
                cells.push(`
                    <button type="button" class="wt-lunar-cal-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}" data-cal-day="${d}" title="Dương: ${pad2(d)}/${pad2(calMonth)}/${calYear} — Âm: ${pad2(lr.day)}/${pad2(lr.month)}/${lr.year}${lr.leap ? ' (Nhuận)' : ''}">
                        <span class="wt-lunar-solar">${d}</span>
                        <span class="wt-lunar-sub ${isSpecial ? 'is-special' : ''}">${lunarLbl}</span>
                    </button>
                `);
            }

            const todayDow = VN_DOW[new Date(vnToday.year, vnToday.month - 1, vnToday.day).getDay()];

            return `
                <div class="wt-lunar-today">
                    <div>
                        <div style="font-size:11.5px;color:var(--wt-text-muted);font-weight:700;">HÔM NAY (VIỆT NAM • UTC+7)</div>
                        <div style="font-size:14px;font-weight:800;margin-top:2px;">${todayDow}, ${pad2(vnToday.day)}/${pad2(vnToday.month)}/${vnToday.year}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:15px;font-weight:800;color:var(--wt-accent);">🌙 ${pad2(todayLunar.day)}/${pad2(todayLunar.month)}/${todayLunar.year}${todayLunar.leap ? ' (Nhuận)' : ''} ÂL</div>
                        <div style="font-size:11.5px;color:var(--wt-text-secondary);">Năm ${getCanChiYear(todayLunar.year)} • Ngày ${getCanChiDay(todayLunar.jd)}</div>
                    </div>
                </div>

                <div class="wt-lunar-conv-grid">
                    <div class="wt-lunar-box">
                        <div class="wt-lunar-box-head">
                            <strong style="font-size:12.5px;">☀️ Dương lịch → 🌙 Âm lịch</strong>
                            <span style="font-size:11px;color:var(--wt-text-muted);">Dương lịch</span>
                        </div>
                        <div class="wt-lunar-fields">
                            <label class="wt-lunar-field">
                                <span>Ngày</span>
                                <input id="solar-in-day" class="wt-input" type="number" min="1" max="31" value="${sDay}" placeholder="Ngày">
                            </label>
                            <label class="wt-lunar-field">
                                <span>Tháng</span>
                                <input id="solar-in-month" class="wt-input" type="number" min="1" max="12" value="${sMonth}" placeholder="Tháng">
                            </label>
                            <label class="wt-lunar-field">
                                <span>Năm</span>
                                <input id="solar-in-year" class="wt-input" type="number" min="1900" max="2100" value="${sYear}" placeholder="Năm">
                            </label>
                        </div>
                        <div class="wt-lunar-result">${s2lHtml}</div>
                    </div>

                    <div class="wt-lunar-box">
                        <div class="wt-lunar-box-head">
                            <strong style="font-size:12.5px;">🌙 Âm lịch → ☀️ Dương lịch</strong>
                            <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--wt-text-secondary);cursor:pointer;">
                                <input id="lunar-in-leap" type="checkbox" ${lunarLeapInput ? 'checked' : ''}>
                                <span>Tháng nhuận</span>
                            </label>
                        </div>
                        <div class="wt-lunar-fields">
                            <label class="wt-lunar-field">
                                <span>Ngày</span>
                                <input id="lunar-in-day" class="wt-input" type="number" min="1" max="30" value="${lunarDayInput}" placeholder="Ngày">
                            </label>
                            <label class="wt-lunar-field">
                                <span>Tháng</span>
                                <input id="lunar-in-month" class="wt-input" type="number" min="1" max="12" value="${lunarMonthInput}" placeholder="Tháng">
                            </label>
                            <label class="wt-lunar-field">
                                <span>Năm</span>
                                <input id="lunar-in-year" class="wt-input" type="number" min="1900" max="2100" value="${lunarYearInput}" placeholder="Năm">
                            </label>
                        </div>
                        <div class="wt-lunar-result">${l2sHtml}</div>
                    </div>
                </div>

                <div class="wt-lunar-cal-box">
                    <div class="wt-row-between">
                        <strong style="font-size:13px;">📅 Lịch tháng ${pad2(calMonth)}/${calYear}</strong>
                        <div class="wt-row" style="gap:6px;">
                            <button type="button" id="lunar-cal-prev" class="wt-btn wt-btn-sm" title="Tháng trước">◀</button>
                            <button type="button" id="lunar-cal-today" class="wt-btn wt-btn-sm">Hôm nay</button>
                            <button type="button" id="lunar-cal-next" class="wt-btn wt-btn-sm" title="Tháng sau">▶</button>
                        </div>
                    </div>
                    <div class="wt-lunar-cal-grid">
                        <div class="wt-lunar-cal-dow">T2</div>
                        <div class="wt-lunar-cal-dow">T3</div>
                        <div class="wt-lunar-cal-dow">T4</div>
                        <div class="wt-lunar-cal-dow">T5</div>
                        <div class="wt-lunar-cal-dow">T6</div>
                        <div class="wt-lunar-cal-dow">T7</div>
                        <div class="wt-lunar-cal-dow" style="color:var(--wt-danger);">CN</div>
                        ${cells.join('')}
                    </div>
                </div>
            `;
        };

        const renderModalContent = (preserveSearchFocus = false) => {
            const allClocks = getAllWorldClocks();
            const pinnedSet = new Set(state.pinnedClockIds);
            const sorted = [
                DEFAULT_TX_CLOCK,
                ...allClocks.filter((c) => !c.locked && pinnedSet.has(c.id)),
                ...allClocks.filter((c) => !c.locked && !pinnedSet.has(c.id))
            ];

            const q = searchQuery.trim().toLowerCase();
            const filtered = q
                ? sorted.filter((c) =>
                    `${c.code} ${c.label} ${c.tz} ${c.zip || ''}`.toLowerCase().includes(q)
                )
                : sorted;

            const presetMatches = q
                ? TIMEZONE_PRESETS.filter((p) =>
                    `${p.label} ${p.tz} ${p.code}`.toLowerCase().includes(q) &&
                    !sorted.some((c) => c.tz === p.tz && c.label.toLowerCase().includes(p.code.toLowerCase()))
                ).slice(0, 4)
                : [];

            openModal(modalTab === 'clocks' ? 'Giờ quốc tế (Live)' : 'Tra cứu Âm Lịch (Việt Nam)', `
                <div class="wt-stack-md">
                    <div class="wt-wc-top-tabs" role="tablist">
                        <button type="button" class="wt-wc-top-tab ${modalTab === 'clocks' ? 'active' : ''}" data-wc-tab="clocks" role="tab">🌍 Giờ quốc tế</button>
                        <button type="button" class="wt-wc-top-tab ${modalTab === 'lunar' ? 'active' : ''}" data-wc-tab="lunar" role="tab">🌙 Âm Lịch</button>
                    </div>

                    ${modalTab === 'lunar' ? renderLunarTabHtml() : `
                    <form id="wt-wc-search-form" class="wt-wc-search-bar">
                        <div class="wt-wc-search-input-wrap">
                            <input id="wc-quick-search" class="wt-input" type="text" value="${esc(searchQuery)}" placeholder="🔍 Nhập Zip Code (90210, M5V, 3000...) hoặc tên thành phố, múi giờ...">
                            ${searchQuery ? '<button type="button" id="wc-search-clear" class="wt-wc-search-clear" title="Xóa tìm kiếm">✕</button>' : ''}
                        </div>
                        <button type="submit" id="wc-search-go" class="wt-btn wt-btn-primary wt-btn-sm" ${lookupLoading ? 'disabled' : ''}>
                            ${lookupLoading ? '⏳' : 'Tra giờ'}
                        </button>
                    </form>

                    ${lookupError ? `
                        <div style="font-size:12.5px;color:var(--wt-danger);padding:8px 12px;border-radius:10px;background:var(--wt-danger-soft);">
                            ${esc(lookupError)}
                        </div>
                    ` : ''}

                    ${lookupResult ? `
                        <div class="wt-wc-lookup-result">
                            <div class="wt-wc-left">
                                <div class="wt-wc-title-line">
                                    <span class="wt-wc-code-pill">${esc(lookupResult.code)}</span>
                                    <strong style="font-size:13.5px;">${esc(lookupResult.label)}</strong>
                                </div>
                                <div style="font-size:12px;color:var(--wt-text-secondary);margin-top:2px;">
                                    <span data-live-date-tz="${esc(lookupResult.tz)}"></span> • <span>${esc(lookupResult.tz)}</span>
                                </div>
                            </div>
                            <div class="wt-wc-right">
                                <div class="wt-wc-time" data-live-tz="${esc(lookupResult.tz)}">--:--</div>
                                <button type="button" id="wc-save-lookup" class="wt-btn wt-btn-sm wt-btn-primary" title="Lưu vào danh sách">+ Lưu</button>
                            </div>
                        </div>
                    ` : ''}

                    <div style="font-size:12px;color:var(--wt-text-muted);display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span>📌 Đã ghim <b style="color:var(--wt-text);">${state.pinnedClockIds.length}/${MAX_EXTRA_PINNED_CLOCKS}</b> múi giờ</span>
                        <span>Texas (TX) luôn mặc định</span>
                    </div>

                    <div class="wt-wc-grid">
                        ${filtered.length ? filtered.map((c) => {
                const isLocked = Boolean(c.locked);
                const isPinned = isLocked || pinnedSet.has(c.id);
                return `
                                <div class="wt-wc-row ${isPinned ? 'is-pinned' : ''} ${isLocked ? 'is-tx' : ''}" title="${esc(c.label)} (${esc(c.tz)})">
                                    <div class="wt-wc-head">
                                        <div class="wt-wc-title-line">
                                            <span class="wt-wc-code-pill">${esc(c.code)}</span>
                                            <span class="wt-wc-name">${esc(c.label)}</span>
                                        </div>
                                        <div class="wt-wc-actions">
                                            ${isLocked ? '<span class="wt-doc-tag-pill" style="font-size:10px;padding:1px 6px;">🔒 Mặc định</span>' : `
                                                <button type="button" class="wt-wc-pin-chip ${isPinned ? 'is-pinned' : ''}" data-wc-pin="${esc(c.id)}" title="${isPinned ? 'Bỏ ghim khỏi thanh công cụ' : 'Ghim lên thanh công cụ'}">
                                                    📌 ${isPinned ? 'Đã ghim' : 'Ghim'}
                                                </button>
                                            `}
                                            ${!isLocked && !c.builtin ? `
                                                <button type="button" class="wt-wc-del-chip" data-wc-del="${esc(c.id)}" title="Xóa múi giờ này">🗑</button>
                                            ` : ''}
                                        </div>
                                    </div>
                                    <div class="wt-wc-foot">
                                        <span class="wt-wc-meta"><span data-live-date-tz="${esc(c.tz)}"></span></span>
                                        <span class="wt-wc-time" data-live-tz="${esc(c.tz)}">--:--</span>
                                    </div>
                                </div>
                            `;
            }).join('') : (!lookupResult && !presetMatches.length ? `
                            <div style="grid-column:1/-1;text-align:center;font-size:12.5px;color:var(--wt-text-muted);padding:18px 10px;">
                                Chưa có trong danh sách đã lưu — nhấn <b>Tra giờ</b> (hoặc <b>Enter</b>) để tra cứu theo Zip Code / Thành phố.
                            </div>
                        ` : '')}

                        ${presetMatches.length ? `
                            <div style="grid-column:1/-1;font-size:11px;font-weight:700;color:var(--wt-text-muted);padding-top:4px;">GỢI Ý MÚI GIỜ KHÁC</div>
                            ${presetMatches.map((p, idx) => `
                                <div class="wt-wc-row" title="${esc(p.label)} (${esc(p.tz)})">
                                    <div class="wt-wc-head">
                                        <div class="wt-wc-title-line">
                                            <span class="wt-wc-code-pill">${esc(p.code)}</span>
                                            <span class="wt-wc-name">${esc(p.label)}</span>
                                        </div>
                                        <button type="button" class="wt-wc-pin-chip" data-wc-add-preset="${idx}">+ Lưu</button>
                                    </div>
                                    <div class="wt-wc-foot">
                                        <span class="wt-wc-meta"><span data-live-date-tz="${esc(p.tz)}"></span></span>
                                        <span class="wt-wc-time" data-live-tz="${esc(p.tz)}">--:--</span>
                                    </div>
                                </div>
                            `).join('')}
                        ` : ''}
                    </div>

                    ${showAddForm ? `
                        <div class="wt-wc-add-box">
                            <div class="wt-row-between">
                                <strong style="font-size:13px;">➕ Thêm giờ quốc tế mới</strong>
                                <div class="wt-row" style="gap:6px;">
                                    <div class="wt-wc-mode-tabs">
                                        <button type="button" class="wt-wc-mode-btn ${addMode === 'zip' ? 'active' : ''}" data-wc-mode="zip">Zip / Postal Code</button>
                                        <button type="button" class="wt-wc-mode-btn ${addMode === 'tz' ? 'active' : ''}" data-wc-mode="tz">Múi giờ cụ thể</button>
                                    </div>
                                    <button type="button" id="wc-close-add" class="wt-icon-btn" style="width:28px;height:28px;font-size:12px;" title="Đóng">✕</button>
                                </div>
                            </div>

                            ${addMode === 'zip' ? `
                                <form id="wt-wc-zip-form" class="wt-stack-md" style="gap:8px;">
                                    <div class="wt-grid-2" style="gap:8px;">
                                        <select id="wc-zip-country" class="wt-select">
                                            <option value="us">🇺🇸 Hoa Kỳ (ZIP Code)</option>
                                            <option value="ca">🇨🇦 Canada (Postal Code)</option>
                                            <option value="au">🇦🇺 Úc (Postcode)</option>
                                            <option value="gb">🇬🇧 Anh (Postcode)</option>
                                            <option value="vn">🇻🇳 Việt Nam</option>
                                            <option value="any">🌐 Tìm tự do (Thành phố / Mã vùng)</option>
                                        </select>
                                        <input id="wc-zip-input" class="wt-input" type="text" placeholder="VD: 90210, 10001, M5V, 3000..." required>
                                    </div>
                                    <div class="wt-row" style="gap:8px;">
                                        <input id="wc-zip-code" class="wt-input" type="text" maxlength="6" placeholder="Mã hiển thị ngắn (tùy chọn, VD: FL, TOR)" style="max-width:220px;">
                                        <button type="submit" id="wc-zip-submit" class="wt-btn wt-btn-primary wt-btn-sm" style="margin-left:auto;">🔍 Tìm &amp; Thêm</button>
                                    </div>
                                </form>
                            ` : `
                                <form id="wt-wc-tz-form" class="wt-stack-md" style="gap:8px;">
                                    <select id="wc-tz-select" class="wt-select">
                                        ${TIMEZONE_PRESETS.map((p) => `<option value="${esc(p.tz)}" data-code="${esc(p.code)}" data-label="${esc(p.label)}">${esc(p.label)} (${esc(p.tz)})</option>`).join('')}
                                    </select>
                                    <div class="wt-grid-2" style="gap:8px;">
                                        <input id="wc-tz-label" class="wt-input" type="text" maxlength="60" placeholder="Tên hiển thị (tùy chọn)">
                                        <input id="wc-tz-code" class="wt-input" type="text" maxlength="6" placeholder="Mã ngắn (VD: SYD, TYO, LON)">
                                    </div>
                                    <div class="wt-row" style="justify-content:flex-end;">
                                        <button type="submit" class="wt-btn wt-btn-primary wt-btn-sm">➕ Thêm múi giờ</button>
                                    </div>
                                </form>
                            `}
                        </div>
                    ` : `
                        <div class="wt-wc-plus-wrap">
                            <button type="button" id="wc-open-add" class="wt-wc-plus-btn" title="Thêm giờ quốc tế mới">+</button>
                        </div>
                    `}
                    `}
                </div>
            `, (backdrop) => {
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-wide');

                document.querySelectorAll('[data-wc-tab]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        modalTab = btn.getAttribute('data-wc-tab');
                        renderModalContent();
                    });
                });

                if (modalTab === 'lunar') {
                    const syncFromSolarInputs = () => {
                        const sd = Number(document.getElementById('solar-in-day')?.value) || 1;
                        const sm = Number(document.getElementById('solar-in-month')?.value) || 1;
                        const sy = Number(document.getElementById('solar-in-year')?.value) || vnToday.year;
                        solarInput = `${sy}-${pad2(sm)}-${pad2(sd)}`;
                        const maxD = new Date(sy, sm, 0).getDate();
                        if (sy >= 1900 && sy <= 2100 && sm >= 1 && sm <= 12 && sd >= 1 && sd <= maxD) {
                            calYear = sy;
                            calMonth = sm;
                            const lr = convertSolar2Lunar(sd, sm, sy);
                            lunarDayInput = lr.day;
                            lunarMonthInput = lr.month;
                            lunarYearInput = lr.year;
                            lunarLeapInput = lr.leap;
                        }
                        renderModalContent();
                    };

                    document.getElementById('solar-in-day')?.addEventListener('change', syncFromSolarInputs);
                    document.getElementById('solar-in-month')?.addEventListener('change', syncFromSolarInputs);
                    document.getElementById('solar-in-year')?.addEventListener('change', syncFromSolarInputs);

                    const syncFromLunarInputs = () => {
                        lunarDayInput = Number(document.getElementById('lunar-in-day')?.value) || 1;
                        lunarMonthInput = Number(document.getElementById('lunar-in-month')?.value) || 1;
                        lunarYearInput = Number(document.getElementById('lunar-in-year')?.value) || vnToday.year;
                        lunarLeapInput = Boolean(document.getElementById('lunar-in-leap')?.checked);
                        const sr = convertLunar2Solar(lunarDayInput, lunarMonthInput, lunarYearInput, lunarLeapInput);
                        if (sr) {
                            solarInput = `${sr.year}-${pad2(sr.month)}-${pad2(sr.day)}`;
                            calYear = sr.year;
                            calMonth = sr.month;
                        }
                        renderModalContent();
                    };

                    document.getElementById('lunar-in-day')?.addEventListener('change', syncFromLunarInputs);
                    document.getElementById('lunar-in-month')?.addEventListener('change', syncFromLunarInputs);
                    document.getElementById('lunar-in-year')?.addEventListener('change', syncFromLunarInputs);
                    document.getElementById('lunar-in-leap')?.addEventListener('change', syncFromLunarInputs);

                    document.getElementById('lunar-cal-prev')?.addEventListener('click', () => {
                        calMonth -= 1;
                        if (calMonth < 1) { calMonth = 12; calYear -= 1; }
                        renderModalContent();
                    });
                    document.getElementById('lunar-cal-next')?.addEventListener('click', () => {
                        calMonth += 1;
                        if (calMonth > 12) { calMonth = 1; calYear += 1; }
                        renderModalContent();
                    });
                    document.getElementById('lunar-cal-today')?.addEventListener('click', () => {
                        calYear = vnToday.year;
                        calMonth = vnToday.month;
                        solarInput = `${vnToday.year}-${pad2(vnToday.month)}-${pad2(vnToday.day)}`;
                        lunarDayInput = todayLunar.day;
                        lunarMonthInput = todayLunar.month;
                        lunarYearInput = todayLunar.year;
                        lunarLeapInput = todayLunar.leap;
                        renderModalContent();
                    });
                    document.querySelectorAll('[data-cal-day]').forEach((btn) => {
                        btn.addEventListener('click', () => {
                            const d = Number(btn.getAttribute('data-cal-day'));
                            solarInput = `${calYear}-${pad2(calMonth)}-${pad2(d)}`;
                            const lr = convertSolar2Lunar(d, calMonth, calYear);
                            lunarDayInput = lr.day;
                            lunarMonthInput = lr.month;
                            lunarYearInput = lr.year;
                            lunarLeapInput = lr.leap;
                            renderModalContent();
                        });
                    });
                    return;
                }

                updateClockDisplays();

                const searchInput = document.getElementById('wc-quick-search');
                if (preserveSearchFocus && searchInput) {
                    searchInput.focus();
                    searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
                }

                searchInput?.addEventListener('input', (e) => {
                    searchQuery = e.target.value;
                    lookupError = '';
                    if (!searchQuery.trim()) lookupResult = null;
                    renderModalContent(true);
                });

                document.getElementById('wc-search-clear')?.addEventListener('click', () => {
                    searchQuery = '';
                    lookupResult = null;
                    lookupError = '';
                    renderModalContent(true);
                });

                document.getElementById('wt-wc-search-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const term = searchQuery.trim();
                    if (!term) return;
                    lookupLoading = true;
                    lookupError = '';
                    lookupResult = null;
                    renderModalContent(true);
                    try {
                        const detected = detectPostalCountry(term);
                        lookupResult = await lookupTimezoneByPostalOrQuery(term, detected);
                    } catch (err) {
                        lookupError = err.message || 'Không tìm thấy múi giờ phù hợp.';
                    } finally {
                        lookupLoading = false;
                        renderModalContent(true);
                    }
                });

                document.getElementById('wc-save-lookup')?.addEventListener('click', () => {
                    if (!lookupResult) return;
                    const newClock = {
                        id: 'c_' + Date.now(),
                        code: lookupResult.code,
                        label: lookupResult.label,
                        tz: lookupResult.tz,
                        zip: lookupResult.zip
                    };
                    state.customClocks.push(newClock);
                    if (state.pinnedClockIds.length < MAX_EXTRA_PINNED_CLOCKS) {
                        state.pinnedClockIds.push(newClock.id);
                    }
                    saveWorldClockPrefs();
                    renderTopbarClocks();
                    toast(`Đã lưu: ${newClock.label}`, 'success');
                    lookupResult = null;
                    searchQuery = '';
                    renderModalContent();
                });

                document.querySelectorAll('[data-wc-add-preset]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const p = presetMatches[Number(btn.getAttribute('data-wc-add-preset'))];
                        if (!p) return;
                        const newClock = {
                            id: 'c_' + Date.now(),
                            code: p.code,
                            label: p.label,
                            tz: p.tz
                        };
                        state.customClocks.push(newClock);
                        if (state.pinnedClockIds.length < MAX_EXTRA_PINNED_CLOCKS) {
                            state.pinnedClockIds.push(newClock.id);
                        }
                        saveWorldClockPrefs();
                        renderTopbarClocks();
                        toast(`Đã lưu: ${newClock.label}`, 'success');
                        searchQuery = '';
                        renderModalContent();
                    });
                });

                document.getElementById('wc-open-add')?.addEventListener('click', () => {
                    showAddForm = true;
                    renderModalContent();
                });
                document.getElementById('wc-close-add')?.addEventListener('click', () => {
                    showAddForm = false;
                    renderModalContent();
                });

                document.querySelectorAll('[data-wc-mode]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        addMode = btn.getAttribute('data-wc-mode');
                        renderModalContent();
                    });
                });

                document.querySelectorAll('[data-wc-pin]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-wc-pin');
                        if (state.pinnedClockIds.includes(id)) {
                            state.pinnedClockIds = state.pinnedClockIds.filter((x) => x !== id);
                        } else {
                            if (state.pinnedClockIds.length >= MAX_EXTRA_PINNED_CLOCKS) {
                                toast(`Chỉ được ghim tối đa ${MAX_EXTRA_PINNED_CLOCKS} múi giờ phụ (ngoài Texas). Hãy bỏ ghim 1 múi giờ trước.`, 'error');
                                return;
                            }
                            state.pinnedClockIds.push(id);
                        }
                        saveWorldClockPrefs();
                        renderTopbarClocks();
                        renderModalContent();
                    });
                });

                document.querySelectorAll('[data-wc-del]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-wc-del');
                        state.customClocks = state.customClocks.filter((c) => c.id !== id);
                        state.pinnedClockIds = state.pinnedClockIds.filter((x) => x !== id);
                        saveWorldClockPrefs();
                        renderTopbarClocks();
                        toast('Đã xóa múi giờ.', 'info');
                        renderModalContent();
                    });
                });

                document.getElementById('wt-wc-zip-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const country = document.getElementById('wc-zip-country').value;
                    const zipVal = document.getElementById('wc-zip-input').value.trim();
                    const customCode = document.getElementById('wc-zip-code').value.trim().toUpperCase();
                    const submitBtn = document.getElementById('wc-zip-submit');
                    if (!zipVal) return;

                    submitBtn.disabled = true;
                    submitBtn.textContent = '⏳ Đang tra cứu...';
                    try {
                        const found = await lookupTimezoneByPostalOrQuery(zipVal, country);
                        const newClock = {
                            id: 'c_' + Date.now(),
                            code: customCode || found.code,
                            label: found.label,
                            tz: found.tz,
                            zip: found.zip
                        };
                        state.customClocks.push(newClock);
                        if (state.pinnedClockIds.length < MAX_EXTRA_PINNED_CLOCKS) {
                            state.pinnedClockIds.push(newClock.id);
                        }
                        saveWorldClockPrefs();
                        renderTopbarClocks();
                        showAddForm = false;
                        toast(`Đã thêm: ${newClock.label} (${newClock.tz})`, 'success');
                        renderModalContent();
                    } catch (err) {
                        toast(err.message || 'Không tìm thấy múi giờ phù hợp.', 'error');
                        submitBtn.disabled = false;
                        submitBtn.textContent = '🔍 Tìm & Thêm';
                    }
                });

                document.getElementById('wt-wc-tz-form')?.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const sel = document.getElementById('wc-tz-select');
                    const opt = sel.options[sel.selectedIndex];
                    const tz = sel.value;
                    const customLabel = document.getElementById('wc-tz-label').value.trim();
                    const customCode = document.getElementById('wc-tz-code').value.trim().toUpperCase();
                    const newClock = {
                        id: 'c_' + Date.now(),
                        code: customCode || opt.getAttribute('data-code') || makeShortCode(tz),
                        label: customLabel || opt.getAttribute('data-label') || tz,
                        tz
                    };
                    state.customClocks.push(newClock);
                    if (state.pinnedClockIds.length < MAX_EXTRA_PINNED_CLOCKS) {
                        state.pinnedClockIds.push(newClock.id);
                    }
                    saveWorldClockPrefs();
                    renderTopbarClocks();
                    showAddForm = false;
                    toast(`Đã thêm múi giờ ${newClock.label}`, 'success');
                    renderModalContent();
                });
            });
        };

        renderModalContent();
    }

    function openProfileMenuModal() {
        const u = state.user;
        const timing = global.WebToolAPI.getSessionTiming();
        const loginDateStr = formatDateVN(timing.loginAt);
        const logoutDateStr = formatDateVN(timing.expiresAt);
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
                <div style="padding:11px 14px;border-radius:10px;background:var(--wt-bg-subtle);font-size:12.5px;color:var(--wt-text-secondary);">
                    <div>🔐 Phiên Google OAuth tự động hết hạn sau <b>${timing.maxAgeDays} ngày</b> (còn khoảng <b>${timing.daysRemaining} ngày</b>). Đăng xuất tại đây độc lập với Team-SS02-Portal.</div>
                    <div class="wt-session-meta-grid">
                        <div class="wt-session-meta-item">
                            <div class="wt-session-meta-label">Ngày đăng nhập</div>
                            <div class="wt-session-meta-val">${esc(loginDateStr)}</div>
                        </div>
                        <div class="wt-session-meta-item">
                            <div class="wt-session-meta-label">Dự kiến tự đăng xuất</div>
                            <div class="wt-session-meta-val">${esc(logoutDateStr)}</div>
                        </div>
                    </div>
                </div>
                <div class="wt-row-between" style="margin-top:6px;">
                    <button type="button" id="pm-open-profile" class="wt-btn">👤 Hồ sơ</button>
                    <button type="button" id="pm-signout" class="wt-btn wt-btn-danger">🚪 Đăng xuất</button>
                </div>
            </div>
        `, () => {
            document.getElementById('pm-open-profile')?.addEventListener('click', () => {
                closeModal();
                navigate('profile');
            });
            document.getElementById('pm-signout')?.addEventListener('click', () => {
                closeModal();
                if (state.callbacks.onLogout) state.callbacks.onLogout();
            });
        });
    }

    function openGlobalSearchModal() {
        if (!state.personalNotes.length) loadPersonalNotesPrefs();
        const normGs = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

        openModal('Tìm kiếm nhanh (Ctrl + K)', `
            <div class="wt-stack-md">
                <input id="wt-gsearch-input" class="wt-input" type="text" placeholder="Gõ từ khóa để tìm Tài liệu, SMS, Liên kết nhanh, Ghi chú, Thông báo..." autofocus>
                <div id="wt-gsearch-results" class="wt-stack-md" style="max-height:58vh;overflow-y:auto;"></div>
            </div>
        `, () => {
            const input = document.getElementById('wt-gsearch-input');
            const out = document.getElementById('wt-gsearch-results');

            const allGroupedSms = groupSmsWithVersions([
                ...state.personalSmsList.map((s, idx) => ({
                    id: `p_${idx}`,
                    title: s.subject || 'SMS cá nhân',
                    content: s.content || '',
                    group_name: 'SMS cá nhân',
                    has_input: false
                })),
                ...state.sharedSms
            ]);

            const allQuickLinks = [
                ...getPersonalQuickLinks().map((l) => ({ ...l, _badge: '⭐ Cá nhân', _isPersonal: true })),
                ...getEffectiveQuickLinks().filter(canViewQuickLink).map((l) => {
                    const role = parseQuickLinkMeta(l).role;
                    const badge = role === 'Admin' ? 'Admin Only' : role === 'Manager' ? 'Manager Only' : 'All Users';
                    return { ...l, _badge: badge, _isPersonal: false };
                })
            ];

            const renderRes = () => {
                const rawQ = (input.value || '').trim();
                const q = normGs(rawQ);
                if (!q) {
                    out.innerHTML = `<div style="font-size:13px;color:var(--wt-text-muted);text-align:center;padding:18px;">Nhập từ khóa để tìm nhanh trong <b>${state.documents.length}</b> tài liệu, <b>${allGroupedSms.length}</b> tin nhắn mẫu, <b>${allQuickLinks.length}</b> liên kết nhanh, <b>${state.personalNotes.length}</b> ghi chú và <b>${state.announcements.length}</b> thông báo.</div>`;
                    return;
                }

                const linkHits = allQuickLinks.filter((l) => normGs(`${l.name || ''} ${l.description || ''} ${l.url || ''}`).includes(q)).slice(0, 6);
                const noteHits = (state.personalNotes || []).filter((n) => normGs(`${n.title || ''} ${n.content || ''}`).includes(q)).slice(0, 5);
                const smsHits = allGroupedSms.filter((g) =>
                    normGs(`${g.title} ${g.group_name} ${g.versions.map((v) => `${v.label} ${v.content}`).join(' ')}`).includes(q)
                ).slice(0, 6);
                const docHits = state.documents.filter((d) => normGs(d.plainText).includes(q)).slice(0, 8);
                const annHits = state.announcements.filter((a) => normGs(`${a.title || ''} ${a.content || ''}`).includes(q)).slice(0, 4);

                if (!docHits.length && !smsHits.length && !linkHits.length && !noteHits.length && !annHits.length) {
                    out.innerHTML = `<div style="text-align:center;color:var(--wt-text-muted);padding:20px;">Không tìm thấy kết quả phù hợp cho "<b>${esc(rawQ)}</b>".</div>`;
                    return;
                }

                out.innerHTML = `
                    ${linkHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);">🌐 LIÊN KẾT NHANH (${linkHits.length} — BẤM ĐỂ MỞ)</div>` +
                        `<div class="wt-row" style="gap:7px;flex-wrap:wrap;">` +
                        linkHits.map((l, idx) => `
                            <button type="button" class="wt-btn wt-btn-sm" data-gs-open-link="${idx}" title="${esc(l.url || '')}">
                                <span>🌐 ${esc(l.name)} ↗</span>
                                <span class="wt-doc-tag-pill" style="font-size:9.5px;padding:1px 6px;">${esc(l._badge)}</span>
                            </button>
                        `).join('') +
                        `</div>` : ''}

                    ${noteHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">📝 GHI CHÚ CÁ NHÂN (${noteHits.length})</div>` +
                        noteHits.map((n, idx) => `
                            <div class="wt-sms-card" data-gs-open-note="${esc(n.id)}">
                                <div class="wt-sms-title">
                                    <span>📝 ${esc(n.title || 'Ghi chú')}</span>
                                    <button type="button" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;" data-gs-copy-note="${idx}" title="Copy nội dung ghi chú">📋 Copy</button>
                                </div>
                                <div class="wt-sms-preview">${esc((n.content || '(Ghi chú trống)').slice(0, 160))}</div>
                            </div>
                        `).join('') : ''}

                    ${smsHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">💬 SMS (BẤM ĐỂ COPY)</div>` +
                        smsHits.map((s, idx) => {
                            const isMulti = s.versions.length > 1;
                            const firstText = formatSmsCopyContent(s.versions[0]);
                            return `
                                <div class="wt-sms-card" data-copy-gsms="${idx}">
                                    <div class="wt-sms-title">
                                        <span>${esc(s.title)}</span>
                                        <span class="wt-doc-tag-pill">${esc(s.group_name)}</span>
                                    </div>
                                    <div class="wt-sms-preview">${esc(firstText.slice(0, 170))}${firstText.length > 170 ? '...' : ''}</div>
                                    ${isMulti ? `
                                        <div class="wt-row" style="gap:5px;flex-wrap:wrap;margin-top:6px;">
                                            ${s.versions.map((v, vIdx) => `
                                                <button type="button" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11px;" data-copy-gsms-ver="${idx}:${vIdx}" title="Copy phiên bản ${esc(v.label)}">📋 ${esc(v.label)}</button>
                                            `).join('')}
                                            <button type="button" class="wt-btn wt-btn-primary wt-btn-sm" style="padding:3px 9px;font-size:11px;" data-copy-gsms-all="${idx}" title="Copy tất cả các phiên bản">📋 Copy tất cả (${s.versions.length})</button>
                                        </div>
                                    ` : ''}
                                </div>
                            `;
                        }).join('') : ''}

                    ${docHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">📚 TÀI LIỆU (${docHits.length})</div>` +
                        docHits.map((d) => `
                            <div class="wt-sms-card" data-jump-doc="${esc(rawQ)}">
                                <div class="wt-sms-title"><span>#${d.id} • ${d.titleHtml.replace(/<[^>]+>/g, '').slice(0, 90)}</span></div>
                                <div class="wt-sms-preview">${esc(d.bodyHtml.replace(/<[^>]+>/g, ' ').slice(0, 140))}</div>
                            </div>
                        `).join('') : ''}

                    ${annHits.length ? `<div style="font-size:11.5px;font-weight:700;color:var(--wt-text-muted);margin-top:6px;">📢 THÔNG BÁO (${annHits.length})</div>` +
                        annHits.map((a) => `
                            <div class="wt-sms-card" data-jump-ann="1">
                                <div class="wt-sms-title"><span>${esc(a.title || 'Thông báo')}</span></div>
                                <div class="wt-sms-preview">${esc(a.content)}</div>
                            </div>
                        `).join('') : ''}
                `;

                const formatAllVersionsClean = (hit) => hit.versions
                    .map((v) => `[${v.label}]\n${formatSmsCopyContent(v)}`)
                    .join('\n\n');

                out.querySelectorAll('[data-gs-open-link]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const lnk = linkHits[Number(btn.getAttribute('data-gs-open-link'))];
                        if (lnk) {
                            openQuickLinkUrls(lnk.url);
                            closeModal();
                        }
                    });
                });

                out.querySelectorAll('[data-gs-copy-note]').forEach((btn) => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const n = noteHits[Number(btn.getAttribute('data-gs-copy-note'))];
                        if (n) copyText(n.content || '', `Đã copy ghi chú: ${n.title}`);
                    });
                });

                out.querySelectorAll('[data-gs-open-note]').forEach((card) => {
                    card.addEventListener('click', (e) => {
                        if (e.target.closest('[data-gs-copy-note]')) return;
                        const id = card.getAttribute('data-gs-open-note');
                        if (id) {
                            state.activeNoteId = id;
                            state.notesViewTab = 'active';
                            closeModal();
                            navigate('notes');
                        }
                    });
                });

                out.querySelectorAll('[data-copy-gsms-ver]').forEach((btn) => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const [sIdx, vIdx] = btn.getAttribute('data-copy-gsms-ver').split(':').map(Number);
                        const hit = smsHits[sIdx];
                        const ver = hit?.versions?.[vIdx];
                        if (ver) copyText(formatSmsCopyContent(ver), `Đã copy SMS: ${hit.title} (${ver.label})`);
                    });
                });

                out.querySelectorAll('[data-copy-gsms-all]').forEach((btn) => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const hit = smsHits[Number(btn.getAttribute('data-copy-gsms-all'))];
                        if (hit) copyText(formatAllVersionsClean(hit), `Đã copy tất cả ${hit.versions.length} mẫu: ${hit.title}`);
                    });
                });

                out.querySelectorAll('[data-copy-gsms]').forEach((card) => {
                    card.addEventListener('click', (e) => {
                        if (e.target.closest('[data-copy-gsms-ver]') || e.target.closest('[data-copy-gsms-all]')) return;
                        const hit = smsHits[Number(card.getAttribute('data-copy-gsms'))];
                        if (!hit) return;
                        if (hit.versions.length > 1) {
                            copyText(formatAllVersionsClean(hit), `Đã copy tất cả ${hit.versions.length} mẫu: ${hit.title}`);
                        } else {
                            copyText(formatSmsCopyContent(hit.versions[0]), `Đã copy SMS: ${hit.title}`);
                        }
                    });
                });

                out.querySelectorAll('[data-jump-doc]').forEach((el) => {
                    el.addEventListener('click', () => {
                        state.docSearch = input.value.trim();
                        closeModal();
                        navigate('documents');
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
    // ROUTER (Hash-path URLs: #/home, #/announcements, #/documents, ...)
    // ========================================================================

    const VIEW_TO_SLUG = {
        dashboard: 'home',
        announcements: 'announcements',
        documents: 'documents',
        sms: 'sms',
        links: 'links',
        notes: 'note',
        onboard: 'onboard',
        schedule: 'schedule',
        reminders: 'reminders',
        tools: 'tools',
        game: 'game',
        feedback: 'feedback',
        users: 'users',
        settings: 'settings',
        profile: 'profile'
    };

    const SLUG_TO_VIEW = {
        '': 'dashboard',
        home: 'dashboard',
        dashboard: 'dashboard',
        announcements: 'announcements',
        documents: 'documents',
        sms: 'sms',
        links: 'links',
        note: 'notes',
        notes: 'notes',
        onboard: 'onboard',
        schedule: 'schedule',
        reminders: 'reminders',
        tools: 'tools',
        game: 'game',
        feedback: 'feedback',
        gopy: 'feedback',
        users: 'users',
        settings: 'settings',
        profile: 'profile'
    };

    function getViewFromHash() {
        const raw = String(global.location.hash || '');
        if (!raw || raw.includes('access_token=') || raw.includes('error=')) return 'dashboard';
        const slug = raw.replace(/^#\/?/, '').split(/[?#]/)[0].trim().toLowerCase();
        const view = SLUG_TO_VIEW[slug] || 'dashboard';
        return (view === 'users' && !isManagerOrAdmin()) ? 'dashboard' : view;
    }

    function syncUrlHash(view, replace = false) {
        const slug = VIEW_TO_SLUG[view] || 'home';
        const targetHash = `#/${slug}`;
        if (global.location.hash !== targetHash) {
            if (replace && global.history?.replaceState) {
                global.history.replaceState(null, '', targetHash);
            } else {
                global.location.hash = targetHash;
            }
        }
    }

    function navigate(view, opts = {}) {
        if (view !== 'schedule') {
            closeLichTrucColFilterPopover();
            state.lichTrucMovingRowKey = null;
        }
        if (view !== 'onboard') {
            removeOnboardFetchMonitor();
        }
        if (view === 'users' && !isManagerOrAdmin()) view = 'dashboard';
        state.activeView = view;
        document.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-nav') === view);
        });
        document.getElementById('wt-topbar-settings-btn')?.classList.toggle('active', view === 'settings');
        const meta = getViewMeta(view);
        const h1 = document.getElementById('wt-topbar-title');
        if (h1) h1.textContent = `${meta.icon} ${meta.title}`;
        document.title = `${meta.title} — Web-Tools`;

        if (!opts.fromHash) {
            syncUrlHash(view, Boolean(opts.replaceHash));
        }

        if (view === 'announcements') {
            markAnnouncementsRead();
        }
        if (!opts.skipRender) {
            renderActiveView();
        }
    }

    function renderActiveView() {
        cleanupActiveGame();
        const container = document.getElementById('wt-content');
        if (!container) return;
        switch (state.activeView) {
            case 'dashboard': renderDashboard(container); break;
            case 'announcements': renderAnnouncementsView(container); break;
            case 'documents': renderDocumentsView(container); break;
            case 'sms': renderSmsView(container); break;
            case 'links': renderQuickLinksView(container); break;
            case 'notes': renderNotesView(container); break;
            case 'onboard': renderOnboardView(container); break;
            case 'schedule': renderScheduleView(container); break;
            case 'reminders': renderRemindersView(container); break;
            case 'tools': renderToolsView(container); break;
            case 'game': renderGameView(container); break;
            case 'feedback': renderFeedbackView(container); break;
            case 'users': renderUsersView(container); break;
            case 'settings': renderSettingsView(container); break;
            case 'profile': renderProfileView(container); break;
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

                <div class="wt-grid-2" style="margin-top:6px;">
                    <!-- Check ID Information -->
                    <section class="wt-card wt-card-titled">
                    <span class="wt-card-float-title">🔎 Check ID Information</span>
                    <div class="wt-stack-md">
                        <div class="wt-row">
                            <input id="dash-store-id-input" class="wt-input" style="flex:1;" type="text" value="${esc(state.dashIdDraft || '')}" placeholder="Dán ID tiệm hoặc đoạn văn chứa ID (vd: 12345, 67890)...">
                            <button type="button" id="dash-paste-id" class="wt-btn wt-btn-sm">📋 Dán</button>
                            <button type="button" id="dash-clear-id" class="wt-btn wt-btn-sm">✕</button>
                        </div>
                        <div class="wt-row" style="font-size:12.5px;color:var(--wt-text-muted);">
                            <span>ID đã lọc:</span>
                            <span id="dash-extracted-ids" class="wt-id-pill">Chưa có ID</span>
                        </div>
                        <div id="dash-recent-ids-wrap" class="wt-recent-ids-row ${state.recentCheckIds.length ? '' : 'hidden-el'}"></div>

                        <!-- Clipboard Reader Bar -->
                        <div id="dash-clip-bar" class="wt-clip-bar ${state.clipPreviewIds.length ? 'has-id' : ''}">
                            <div id="dash-clip-preview" class="wt-clip-preview" title="Bấm để điền nội dung Clipboard vào ô Check ID">
                                <span style="flex-shrink:0;font-weight:700;color:var(--wt-text-muted);">📋 Clipboard:</span>
                                <span id="dash-clip-text" class="wt-clip-text">
                                    ${state.clipPreviewText
                                        ? esc(state.clipPreviewText.replace(/\s+/g, ' ').slice(0, 70))
                                        : 'Bấm "Đọc" hoặc quay lại tab để xem nội dung đang copy'}
                                </span>
                            </div>
                            <div class="wt-clip-actions">
                                <span id="dash-clip-id-pill" class="wt-id-pill ${state.clipPreviewIds.length ? '' : 'hidden-el'}" style="font-size:11px;padding:1px 7px;">${esc(state.clipPreviewIds.join(', '))}</span>
                                <button type="button" id="dash-clip-use" class="wt-btn wt-btn-primary wt-btn-sm ${state.clipPreviewText ? '' : 'hidden-el'}" style="padding:3px 8px;font-size:11.5px;">⚡ Dùng</button>
                                <button type="button" id="dash-clip-read" class="wt-btn wt-btn-sm" style="padding:3px 8px;font-size:11.5px;" title="Đọc nội dung Clipboard hiện tại">🔄 Đọc</button>
                            </div>
                        </div>

                        <!-- Combo Area (moved above link buttons) -->
                        <div class="wt-combo-area">
                            <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                                <span style="font-size:12px;font-weight:700;color:var(--wt-text-muted);">⚡ COMBO KẾT HỢP</span>
                                <button type="button" id="dash-create-combo-btn" class="wt-btn wt-btn-primary wt-btn-sm">➕ Tạo Combo</button>
                            </div>
                            ${state.customCheckCombos.length ? `
                                <div class="wt-combo-list">
                                    ${state.customCheckCombos.map((cb) => `
                                        <div class="wt-combo-chip" title="Mở ${cb.urls.length} link: ${(cb.labels || []).join(', ')}">
                                            <button type="button" class="wt-combo-chip-run" data-run-combo="${esc(cb.id)}">
                                                <span>⚡ ${esc(cb.name)}</span>
                                                <span class="wt-combo-chip-count">${cb.urls.length}</span>
                                            </button>
                                            <button type="button" class="wt-check-link-del" data-del-custom-combo="${esc(cb.id)}" title="Xóa combo này">✕</button>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div style="font-size:12px;color:var(--wt-text-muted);">
                                    Chưa có combo lưu sẵn — bấm <b>➕ Tạo Combo</b> để gom nhiều nút bấm thành 1 nút mở nhanh.
                                </div>
                            `}
                        </div>

                        <!-- Individual Link Buttons -->
                        <div class="wt-link-grid" id="dash-profile-links">
                            ${getAllCheckIdLinks().map((lnk) => `
                                <div class="wt-check-link-card" title="${esc((lnk.description || '').replace(/<[^>]+>/g, ' '))}">
                                    <button type="button" class="wt-check-link-btn" data-open-profile-url="${esc(lnk.url)}">${esc(lnk.name)} ↗</button>
                                    ${lnk.custom ? `<button type="button" class="wt-check-link-del" data-del-custom-btn="${esc(lnk.id)}" title="Xóa nút tùy chỉnh">✕</button>` : ''}
                                </div>
                            `).join('')}
                            <button type="button" id="dash-add-single-btn" class="wt-check-link-add-btn" title="Tạo thêm nút bấm mới">
                                ➕ Tạo nút bấm mới
                            </button>
                        </div>
                    </div>
                </section>

                    <!-- Personal Notes (Multi-Note + Copy) -->
                    ${(() => {
                        if (!state.personalNotes.length) loadPersonalNotesPrefs();
                        const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId) || state.personalNotes[0];
                        return `
                            <section class="wt-card wt-card-titled" style="display:flex;flex-direction:column;">
                                <span class="wt-card-float-title">📝 Ghi chú nhanh cá nhân</span>
                                <div class="wt-row" style="gap:8px;margin-bottom:10px;align-items:center;flex-wrap:wrap;">
                                    <div style="flex:1;min-width:160px;display:flex;align-items:center;gap:6px;">
                                        <input id="dash-note-search" class="wt-input" style="flex:1;padding:6px 12px;font-size:12.5px;" type="search" placeholder="🔍 Tìm trong tất cả ghi chú (tiêu đề & nội dung)..." value="${esc(state.noteSearch || '')}" autocomplete="off">
                                        <span id="dash-note-search-info" style="font-size:11px;color:var(--wt-text-muted);white-space:nowrap;"></span>
                                    </div>
                                    <div class="wt-row" style="gap:6px;align-items:center;">
                                        <span id="dash-note-status" style="font-size:15px;font-weight:800;color:var(--wt-success);cursor:default;padding:0 4px;" title="Đã lưu & đồng bộ tự động">✓</span>
                                        <button type="button" id="dash-copy-note" class="wt-btn wt-btn-sm" title="Copy nội dung ghi chú đang mở">📋</button>
                                    </div>
                                </div>
                                <div class="wt-note-layout">
                                    <div class="wt-note-sidebar">
                                        <div class="wt-note-tabs">
                                            <button type="button" id="dash-add-note" class="wt-note-tab-add" title="Tạo ghi chú mới">➕ Tạo ghi chú mới</button>
                                            ${state.personalNotes.map((n) => `
                                                <div class="wt-note-tab ${n.id === activeNote.id ? 'active' : ''}" data-note-tab="${esc(n.id)}" role="button" tabindex="0" title="${esc(n.title)}">
                                                    <span class="wt-note-tab-label">${esc(n.title)}</span>
                                                    ${state.personalNotes.length > 1 ? `<button type="button" class="wt-note-tab-del" data-note-del-id="${esc(n.id)}" title="Chuyển ghi chú này vào Thùng rác (lưu 30 ngày)">🗑</button>` : ''}
                                                </div>
                                            `).join('')}
                                        </div>
                                    </div>
                                    <div class="wt-note-editor">
                                        <div class="wt-row" style="gap:6px;">
                                            <input id="dash-note-title" class="wt-input" style="flex:1;padding:6px 10px;font-size:12.5px;font-weight:700;" type="text" maxlength="50" value="${esc(activeNote.title)}" placeholder="Tiêu đề ghi chú...">
                                            <label class="wt-btn wt-btn-sm" style="cursor:pointer;" title="Chèn ảnh (hoặc bấm Ctrl+V trực tiếp vào ô ghi chú)">
                                                🖼️
                                                <input id="dash-note-img-file" type="file" accept="image/*" style="display:none;">
                                            </label>
                                        </div>
                                        <textarea id="dash-personal-note" class="wt-textarea" style="flex:1;min-height:175px;" placeholder="Nhập ghi chú hoặc bấm Ctrl+V để dán trực tiếp hình ảnh (tự lưu dạng mã Base64 lên Supabase)...">${esc(activeNote.content)}</textarea>
                                        ${Array.isArray(activeNote.images) && activeNote.images.length ? `
                                            <div class="wt-note-images">
                                                ${activeNote.images.map((imgSrc, imgIdx) => `
                                                    <div class="wt-note-img-thumb" data-note-img-view="${imgIdx}" title="Bấm để xem ảnh lớn">
                                                        <img src="${imgSrc}" alt="Ảnh #${imgIdx + 1}">
                                                        <button type="button" class="wt-note-img-del" data-note-img-del="${imgIdx}" title="Xóa ảnh này">✕</button>
                                                    </div>
                                                `).join('')}
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                            </section>
                        `;
                    })()}
                </div>

                <!-- New Staff Guide (keeps unread reminder until clicked once) -->
                ${(() => {
                    const newStaffUrl = getPrivateUrl('new_staff_doc_url');
                    if (!newStaffUrl) return '';
                    const isRead = hasReadNewStaffDoc();
                    return `
                        <section class="wt-card wt-card-titled" style="margin-top:6px;">
                            <span class="wt-card-float-title">📖 Tài liệu Lính mới</span>
                            <span class="wt-card-float-right">
                                ${isRead
                                    ? `<span class="wt-newstaff-badge-read">✓ Đã xem</span>`
                                    : `<span class="wt-newstaff-badge-unread">🔔 Chưa đọc — Bấm xem 1 lần để tắt nhắc</span>`}
                            </span>
                            <a id="dash-new-staff-link" class="wt-ext-card wt-newstaff-card ${isRead ? '' : 'is-unread'}" href="${esc(newStaffUrl)}" target="_blank" rel="noopener noreferrer">
                                <img src="image/logo icon/Linh-moi-can-doc.png" alt="Lính mới">
                                <div>
                                    <h4>Lính mới cần đọc ↗</h4>
                                    <p>Hướng dẫn các công cụ nội bộ hỗ trợ công việc hằng ngày nhanh và chính xác hơn.</p>
                                </div>
                            </a>
                        </section>
                    `;
                })()}
            </div>
        `;

        // Bind dashboard actions
        document.getElementById('dash-new-staff-link')?.addEventListener('click', () => {
            if (!hasReadNewStaffDoc()) {
                markNewStaffDocRead();
                updateBadges();
                setTimeout(() => renderDashboard(el), 150);
            }
        });
        el.querySelectorAll('[data-go]').forEach((btn) => {
            btn.addEventListener('click', () => navigate(btn.getAttribute('data-go')));
        });

        const idInput = document.getElementById('dash-store-id-input');
        const idDisplay = document.getElementById('dash-extracted-ids');
        const recentWrap = document.getElementById('dash-recent-ids-wrap');
        const updateIds = () => {
            state.dashIdDraft = idInput ? idInput.value : '';
            const ids = extractNumericIds(state.dashIdDraft);
            if (idDisplay) idDisplay.textContent = ids.length ? ids.join(', ') : 'Chưa có ID';
            return ids;
        };
        const renderRecentIds = () => {
            if (!recentWrap) return;
            if (!state.recentCheckIds.length) {
                recentWrap.classList.add('hidden-el');
                recentWrap.innerHTML = '';
                return;
            }
            recentWrap.classList.remove('hidden-el');
            recentWrap.innerHTML = `
                <span>🕒 Gần đây:</span>
                ${state.recentCheckIds.map((rid) => `<button type="button" class="wt-recent-id-chip" data-pick-recent-id="${esc(rid)}" title="Bấm để điền nhanh ID ${esc(rid)}">${esc(rid)}</button>`).join('')}
                <button type="button" id="dash-clear-recent-ids" class="wt-recent-clear-btn" title="Xóa lịch sử ID gần đây">✕ Xóa</button>
            `;
            recentWrap.querySelectorAll('[data-pick-recent-id]').forEach((b) => {
                b.addEventListener('click', () => {
                    if (!idInput) return;
                    idInput.value = b.getAttribute('data-pick-recent-id');
                    updateIds();
                    idInput.focus();
                });
            });
            document.getElementById('dash-clear-recent-ids')?.addEventListener('click', () => {
                state.recentCheckIds = [];
                saveCheckIdPrefs();
                renderRecentIds();
            });
        };
        updateIds();
        renderRecentIds();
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

        const refreshClipboardBar = async (silent = false) => {
            if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
                if (!silent) toast('Trình duyệt không hỗ trợ đọc Clipboard.', 'error');
                return;
            }
            try {
                const txt = await navigator.clipboard.readText();
                state.clipPreviewText = String(txt || '').trim();
                state.clipPreviewIds = extractNumericIds(state.clipPreviewText);

                const bar = document.getElementById('dash-clip-bar');
                const textEl = document.getElementById('dash-clip-text');
                const pillEl = document.getElementById('dash-clip-id-pill');
                const useBtn = document.getElementById('dash-clip-use');
                if (bar) bar.classList.toggle('has-id', state.clipPreviewIds.length > 0);
                if (textEl) {
                    textEl.textContent = state.clipPreviewText
                        ? state.clipPreviewText.replace(/\s+/g, ' ').slice(0, 70)
                        : 'Clipboard hiện đang trống';
                }
                if (pillEl) {
                    pillEl.textContent = state.clipPreviewIds.join(', ');
                    pillEl.classList.toggle('hidden-el', state.clipPreviewIds.length === 0);
                }
                if (useBtn) useBtn.classList.toggle('hidden-el', !state.clipPreviewText);
            } catch (_) {
                if (!silent) toast('Trình duyệt chưa cấp quyền đọc Clipboard — hãy bấm Allow trên thanh địa chỉ.', 'error');
            }
        };

        const applyClipboardToInput = async () => {
            if (!state.clipPreviewText) await refreshClipboardBar(false);
            if (!state.clipPreviewText || !idInput) return;
            idInput.value = state.clipPreviewText;
            updateIds();
            toast('Đã đưa nội dung Clipboard vào Check ID!', 'success');
        };

        document.getElementById('dash-clip-read')?.addEventListener('click', () => refreshClipboardBar(false));
        document.getElementById('dash-clip-use')?.addEventListener('click', applyClipboardToInput);
        document.getElementById('dash-clip-preview')?.addEventListener('click', applyClipboardToInput);

        if (state.clipFocusHandler) {
            global.removeEventListener('focus', state.clipFocusHandler);
        }
        state.clipFocusHandler = () => {
            if (state.mounted && state.activeView === 'dashboard') {
                refreshClipboardBar(true);
            }
        };
        global.addEventListener('focus', state.clipFocusHandler);
        refreshClipboardBar(true);

        el.querySelectorAll('[data-open-profile-url]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const tpl = btn.getAttribute('data-open-profile-url');
                const needsId = urlNeedsStoreId(tpl);
                const ids = updateIds();
                if (needsId && !ids.length) { toast('Vui lòng nhập hoặc dán ID tiệm trước.', 'error'); return; }
                if (needsId) {
                    recordRecentCheckIds(ids);
                    renderRecentIds();
                    ids.forEach((id) => window.open(resolveCheckIdUrl(tpl, id), '_blank', 'noopener'));
                } else {
                    window.open(tpl, '_blank', 'noopener');
                }
            });
        });

        el.querySelectorAll('[data-run-combo]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const combo = state.customCheckCombos.find((c) => c.id === btn.getAttribute('data-run-combo'));
                if (!combo || !combo.urls.length) return;
                const needsId = combo.urls.some((u) => urlNeedsStoreId(u));
                const ids = updateIds();
                if (needsId && !ids.length) { toast('Vui lòng nhập hoặc dán ID tiệm trước.', 'error'); return; }
                if (needsId) {
                    recordRecentCheckIds(ids);
                    renderRecentIds();
                }
                combo.urls.forEach((tpl) => {
                    if (urlNeedsStoreId(tpl)) {
                        ids.forEach((id) => window.open(resolveCheckIdUrl(tpl, id), '_blank', 'noopener'));
                    } else {
                        window.open(tpl, '_blank', 'noopener');
                    }
                });
            });
        });

        el.querySelectorAll('[data-del-custom-btn]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-custom-btn');
                const target = state.customCheckButtons.find((b) => b.id === id);
                if (!target) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa nút tùy chỉnh',
                    message: `Xóa nút "${target.name}" khỏi Check ID Information?`,
                    confirmText: 'Xóa nút',
                    variant: 'danger'
                });
                if (!ok) return;
                state.customCheckButtons = state.customCheckButtons.filter((b) => b.id !== id);
                saveCheckIdPrefs();
                toast(`Đã xóa nút "${target.name}".`, 'info');
                renderDashboard(el);
            });
        });

        el.querySelectorAll('[data-del-custom-combo]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-custom-combo');
                const target = state.customCheckCombos.find((c) => c.id === id);
                if (!target) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa nút Combo',
                    message: `Xóa combo "${target.name}"?`,
                    confirmText: 'Xóa combo',
                    variant: 'danger'
                });
                if (!ok) return;
                state.customCheckCombos = state.customCheckCombos.filter((c) => c.id !== id);
                saveCheckIdPrefs();
                toast(`Đã xóa combo "${target.name}".`, 'info');
                renderDashboard(el);
            });
        });

        document.getElementById('dash-add-single-btn')?.addEventListener('click', () => {
            openCheckIdBuilderModal(el, 'button');
        });
        document.getElementById('dash-create-combo-btn')?.addEventListener('click', () => {
            openCheckIdBuilderModal(el, 'combo');
        });

        el.querySelectorAll('[data-dash-sms]').forEach((card) => {
            card.addEventListener('click', () => {
                const item = quickSms[Number(card.getAttribute('data-dash-sms'))];
                if (item) copyText(item.content, `Đã copy SMS: ${item.title}`);
            });
        });

        const syncActiveNoteDraft = () => captureNoteDraftFromDom();

        // Search across all notes (title + content, accent-insensitive)
        const normSearch = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
        const applyNoteSearch = () => {
            const q = normSearch(state.noteSearch || '').trim();
            const infoEl = document.getElementById('dash-note-search-info');
            let shown = 0;
            el.querySelectorAll('[data-note-tab]').forEach((tab) => {
                const n = state.personalNotes.find((x) => x.id === tab.getAttribute('data-note-tab'));
                const hit = !q || (n && (normSearch(n.title).includes(q) || normSearch(n.content).includes(q)));
                tab.style.display = hit ? '' : 'none';
                if (hit) shown += 1;
            });
            if (infoEl) {
                infoEl.textContent = q ? (shown ? `Tìm thấy ${shown}/${state.personalNotes.length} ghi chú` : 'Không tìm thấy ghi chú nào') : '';
            }
        };
        document.getElementById('dash-note-search')?.addEventListener('input', (e) => {
            state.noteSearch = e.target.value;
            applyNoteSearch();
            // Auto-open the first matching note when the current one doesn't match
            if (!normSearch(state.noteSearch).trim()) return;
            const visibleTabs = Array.from(el.querySelectorAll('[data-note-tab]')).filter((t) => t.style.display !== 'none');
            if (!visibleTabs.length) return;
            if (visibleTabs.some((t) => t.getAttribute('data-note-tab') === state.activeNoteId)) return;
            if (captureNoteDraftFromDom()) scheduleNotesAutosave(300);
            state.activeNoteId = visibleTabs[0].getAttribute('data-note-tab');
            renderDashboard(el);
            const searchEl = document.getElementById('dash-note-search');
            if (searchEl) {
                searchEl.focus();
                const len = searchEl.value.length;
                try { searchEl.setSelectionRange(len, len); } catch (_) { }
            }
        });
        document.getElementById('dash-note-search')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const first = Array.from(el.querySelectorAll('[data-note-tab]')).find((t) => t.style.display !== 'none');
                if (first) first.click();
            }
        });
        applyNoteSearch();

        setNotesStatus(state.notesStatus || 'saved');

        // Auto-save: every edit in title / body is saved (debounced) and synced to other windows
        const noteBodyEl = document.getElementById('dash-personal-note');
        const noteTitleEl = document.getElementById('dash-note-title');
        noteBodyEl?.addEventListener('input', () => {
            if (captureNoteDraftFromDom()) scheduleNotesAutosave();
        });
        noteTitleEl?.addEventListener('input', () => {
            if (captureNoteDraftFromDom()) {
                const active = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const tabLabel = active && el.querySelector(`[data-note-tab="${active.id}"] span`);
                if (tabLabel) tabLabel.textContent = active.title;
                scheduleNotesAutosave();
            }
        });
        noteBodyEl?.addEventListener('blur', () => flushNotesAutosave());
        noteTitleEl?.addEventListener('blur', () => flushNotesAutosave());

        el.querySelectorAll('[data-note-tab]').forEach((tabBtn) => {
            tabBtn.addEventListener('click', (e) => {
                if (e.target.closest('[data-note-del-id]')) return;
                if (syncActiveNoteDraft()) scheduleNotesAutosave(300);
                state.activeNoteId = tabBtn.getAttribute('data-note-tab');
                renderDashboard(el);
            });
            tabBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    tabBtn.click();
                }
            });
        });

        el.querySelectorAll('[data-note-del-id]').forEach((delBtn) => {
            delBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (state.personalNotes.length <= 1) return;
                const noteId = delBtn.getAttribute('data-note-del-id');
                const targetNote = state.personalNotes.find((n) => n.id === noteId);
                if (!targetNote) return;
                const ok = await openConfirmDialog({
                    title: 'Chuyển ghi chú vào Thùng rác',
                    message: `Chuyển ghi chú "${targetNote.title}" vào Thùng rác? Bạn có thể khôi phục trong vòng 30 ngày tại tab Ghi chú (/note).`,
                    confirmText: 'Chuyển vào thùng rác',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    await movePersonalNoteToTrash(targetNote.id);
                    toast(`Đã chuyển "${targetNote.title}" vào Thùng rác (lưu 30 ngày).`, 'info');
                    renderDashboard(el);
                } catch (err) { toast(err.message, 'error'); }
            });
        });

        document.getElementById('dash-add-note')?.addEventListener('click', () => {
            syncActiveNoteDraft();
            state.notesDirty = false;
            const nextNum = state.personalNotes.length + 1;
            const newNote = {
                id: 'note_' + Date.now(),
                title: `Ghi chú ${nextNum}`,
                content: '',
                images: [],
                updatedAt: Date.now()
            };
            state.personalNotes.push(newNote);
            state.activeNoteId = newNote.id;
            savePersonalNotesPrefs();
            renderDashboard(el);
            document.getElementById('dash-note-title')?.focus();
        });

        document.getElementById('dash-open-notes-tab')?.addEventListener('click', () => {
            if (syncActiveNoteDraft()) flushNotesAutosave();
            navigate('notes');
        });

        document.getElementById('dash-del-note')?.addEventListener('click', async () => {
            if (state.personalNotes.length <= 1) return;
            const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId);
            if (!activeNote) return;
            const ok = await openConfirmDialog({
                title: 'Chuyển ghi chú vào Thùng rác',
                message: `Chuyển ghi chú "${activeNote.title}" vào Thùng rác? Bạn có thể khôi phục trong vòng 30 ngày tại tab Ghi chú (/note).`,
                confirmText: 'Chuyển vào thùng rác',
                variant: 'danger'
            });
            if (!ok) return;
            try {
                await movePersonalNoteToTrash(activeNote.id);
                toast(`Đã chuyển "${activeNote.title}" vào Thùng rác (lưu 30 ngày).`, 'info');
                renderDashboard(el);
            } catch (err) { toast(err.message, 'error'); }
        });

        document.getElementById('dash-copy-note')?.addEventListener('click', () => {
            const val = document.getElementById('dash-personal-note')?.value || '';
            if (!val.trim()) {
                toast('Ghi chú đang trống, chưa có nội dung để copy.', 'info');
                return;
            }
            const title = document.getElementById('dash-note-title')?.value.trim() || 'Ghi chú';
            copyText(val, `Đã copy: ${title}`);
        });

        const attachImageToActiveNote = async (file) => {
            if (!file) return;
            syncActiveNoteDraft();
            const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId);
            if (!activeNote) return;
            if (!Array.isArray(activeNote.images)) activeNote.images = [];
            if (activeNote.images.length >= 6) {
                toast('Mỗi ghi chú tối đa 6 hình ảnh để giữ nhẹ bộ nhớ.', 'error');
                return;
            }
            try {
                const b64 = await fileToCompressedNoteImage(file);
                activeNote.images.push(b64);
                activeNote.updatedAt = Date.now();
                await savePersonalNotesPrefs();
                toast('Đã dán & lưu ảnh (mã Base64) vào ghi chú!', 'success');
                renderDashboard(el);
            } catch (err) {
                toast(err.message || 'Không thể xử lý hình ảnh.', 'error');
            }
        };

        document.getElementById('dash-personal-note')?.addEventListener('paste', (e) => {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (const item of items) {
                if (item.type && item.type.startsWith('image/')) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    if (file) attachImageToActiveNote(file);
                    return;
                }
            }
        });

        document.getElementById('dash-note-img-file')?.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) attachImageToActiveNote(file);
        });

        el.querySelectorAll('[data-note-img-view]').forEach((thumb) => {
            thumb.addEventListener('click', (e) => {
                if (e.target.closest('[data-note-img-del]')) return;
                const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const idx = Number(thumb.getAttribute('data-note-img-view'));
                if (activeNote && activeNote.images && activeNote.images[idx]) {
                    openNoteImagePreviewModal([...activeNote.images], idx, activeNote.title, async (delIdx) => {
                        syncActiveNoteDraft();
                        activeNote.images = activeNote.images.filter((_, i) => i !== delIdx);
                        activeNote.updatedAt = Date.now();
                        await savePersonalNotesPrefs();
                        renderDashboard(el);
                    });
                }
            });
        });

        el.querySelectorAll('[data-note-img-del]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                syncActiveNoteDraft();
                const activeNote = state.personalNotes.find((n) => n.id === state.activeNoteId);
                if (!activeNote || !Array.isArray(activeNote.images)) return;
                const idx = Number(btn.getAttribute('data-note-img-del'));
                activeNote.images = activeNote.images.filter((_, i) => i !== idx);
                activeNote.updatedAt = Date.now();
                try {
                    await savePersonalNotesPrefs();
                    renderDashboard(el);
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    function openCheckIdBuilderModal(dashboardEl, initialMode = 'combo') {
        let mode = initialMode; // 'combo' | 'button'
        const allLinks = getAllCheckIdLinks();
        const preCheckedUrls = new Set();

        const renderBuilder = () => {
            openModal('Tạo nút bấm & Combo Check ID', `
                <div class="wt-stack-md">
                    <div class="wt-wc-top-tabs" role="tablist">
                        <button type="button" class="wt-wc-top-tab ${mode === 'combo' ? 'active' : ''}" data-cb-mode="combo" role="tab">⚡ Tạo nút Combo kết hợp</button>
                        <button type="button" class="wt-wc-top-tab ${mode === 'button' ? 'active' : ''}" data-cb-mode="button" role="tab">🔗 Tạo nút bấm đơn mới</button>
                    </div>

                    ${mode === 'combo' ? `
                        <form id="wt-new-combo-form" class="wt-stack-md">
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên nút Combo *</label>
                                <input id="cb-combo-name" class="wt-input" type="text" maxlength="40" placeholder="VD: Full Check, CRM + Insight, Support nhanh..." required>
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;">Chọn các nút muốn gom vào Combo *</label>
                                <div class="wt-combo-pick-grid">
                                    ${allLinks.map((lnk, idx) => `
                                        <label class="wt-combo-pick-item">
                                            <input type="checkbox" data-pick-combo-idx="${idx}" ${preCheckedUrls.has(lnk.url) ? 'checked' : ''}>
                                            <span>${esc(lnk.name)}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                                <button type="button" class="wt-btn" id="cb-cancel">Huỷ</button>
                                <button type="submit" class="wt-btn wt-btn-primary">⚡ Lưu nút Combo</button>
                            </div>
                        </form>
                    ` : `
                        <form id="wt-new-btn-form" class="wt-stack-md">
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên nút hiển thị *</label>
                                <input id="cb-btn-name" class="wt-input" type="text" maxlength="36" placeholder="VD: POS Admin, Merchant, Billing..." required>
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Đường dẫn URL *</label>
                                <input id="cb-btn-url" class="wt-input" type="url" placeholder="https://example.com/store/*****" required>
                                <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;">
                                    Dùng <code>*****</code> hoặc <code>{id}</code> tại vị trí muốn tự động điền ID tiệm (hoặc để nguyên link nếu không cần ID).
                                </div>
                            </div>
                            <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                                <button type="button" class="wt-btn" id="cb-cancel">Huỷ</button>
                                <button type="submit" class="wt-btn wt-btn-primary">➕ Thêm nút bấm</button>
                            </div>
                        </form>
                    `}
                </div>
            `, () => {
                document.querySelectorAll('[data-cb-mode]').forEach((b) => {
                    b.addEventListener('click', () => {
                        mode = b.getAttribute('data-cb-mode');
                        renderBuilder();
                    });
                });
                document.getElementById('cb-cancel')?.addEventListener('click', closeModal);

                document.getElementById('wt-new-combo-form')?.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const name = document.getElementById('cb-combo-name').value.trim();
                    const picked = Array.from(document.querySelectorAll('[data-pick-combo-idx]:checked'))
                        .map((cb) => allLinks[Number(cb.getAttribute('data-pick-combo-idx'))])
                        .filter(Boolean);
                    if (!name) return;
                    if (picked.length < 2) {
                        toast('Hãy chọn ít nhất 2 nút để kết hợp thành Combo.', 'error');
                        return;
                    }
                    state.customCheckCombos.push({
                        id: 'combo_' + Date.now(),
                        name,
                        urls: picked.map((p) => p.url),
                        labels: picked.map((p) => p.name)
                    });
                    saveCheckIdPrefs();
                    closeModal();
                    toast(`Đã tạo combo "${name}" (${picked.length} nút)!`, 'success');
                    renderDashboard(dashboardEl);
                });

                document.getElementById('wt-new-btn-form')?.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const name = document.getElementById('cb-btn-name').value.trim();
                    const url = document.getElementById('cb-btn-url').value.trim();
                    if (!name || !url) return;
                    state.customCheckButtons.push({
                        id: 'btn_' + Date.now(),
                        name,
                        url
                    });
                    saveCheckIdPrefs();
                    closeModal();
                    toast(`Đã thêm nút "${name}"!`, 'success');
                    renderDashboard(dashboardEl);
                });
            });
        };

        renderBuilder();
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
                        const ok = await openConfirmDialog({
                            title: 'Xóa thông báo',
                            message: 'Bạn có chắc muốn xóa thông báo này?',
                            confirmText: 'Xóa thông báo',
                            variant: 'danger'
                        });
                        if (!ok) return;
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
                        const ok = await openConfirmDialog({
                            title: 'Xóa thông báo chạy',
                            message: 'Bạn có chắc muốn xóa thông báo chạy theo ngày này?',
                            confirmText: 'Xóa',
                            variant: 'danger'
                        });
                        if (!ok) return;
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
                : filtered.map((d) => {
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
                const ok = await openConfirmDialog({
                    title: 'Gửi yêu cầu xóa tài liệu',
                    message: `Gửi yêu cầu XÓA tài liệu #${doc.id} tới Leader/Admin?`,
                    confirmText: 'Gửi yêu cầu xóa',
                    variant: 'danger'
                });
                if (!ok) return;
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
                const ok = await openConfirmDialog({
                    title: 'Từ chối đề xuất',
                    message: 'Bạn có chắc muốn từ chối và xóa đề xuất này?',
                    confirmText: 'Từ chối',
                    variant: 'danger'
                });
                if (!ok) return;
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
        const canEditShared = isManagerOrAdmin();
        const groupedAll = groupSmsWithVersions(state.sharedSms);
        const groups = {};
        groupedAll.forEach((g) => {
            if (q && !`${g.title} ${g.group_name} ${g.versions.map((v) => `${v.label} ${v.content}`).join(' ')}`.toLowerCase().includes(q)) return;
            if (!groups[g.group_name]) groups[g.group_name] = [];
            groups[g.group_name].push(g);
        });
        const flatGrouped = Object.values(groups).flat();
        const filteredPersonal = state.personalSmsList
            .map((s, realIdx) => ({ ...s, realIdx }))
            .filter((s) => !q || (s.subject + ' ' + s.content).toLowerCase().includes(q));

        el.innerHTML = `
            <div class="wt-stack-lg">
                <div class="wt-card" style="padding:14px 16px;">
                    <div class="wt-row" style="flex-wrap:wrap;">
                        <input id="sms-search-input" class="wt-input" style="flex:1;min-width:220px;" type="text" placeholder="🔍 Tìm mẫu tin nhắn SMS..." value="${esc(state.smsSearch)}">
                        ${renderSmsNamePillHtml()}
                        <button type="button" id="sms-add-personal-btn" class="wt-btn wt-btn-primary">➕ Thêm SMS cá nhân</button>
                    </div>
                </div>

                <!-- Personal SMS -->
                <section class="wt-card">
                    <div class="wt-card-header">
                        <h3 class="wt-card-title">⭐ SMS cá nhân của bạn (${filteredPersonal.length})</h3>
                        <span style="font-size:12px;color:var(--wt-text-muted);">Bấm vào thẻ để Copy • Bấm ✏️ để chỉnh sửa</span>
                    </div>
                    ${filteredPersonal.length === 0
                ? `<div style="color:var(--wt-text-muted);font-size:13px;">Chưa có SMS cá nhân nào. Bấm <b>➕ Thêm SMS cá nhân</b> để tạo mới.</div>`
                : `<div class="wt-sms-grid">${filteredPersonal.map((s, idx) => `
                            <div class="wt-sms-card is-personal" data-copy-personal="${idx}">
                                <div class="wt-sms-title">
                                    <span>${esc(s.subject || '(Không tiêu đề)')}</span>
                                    <span class="wt-sms-card-actions">
                                        <button type="button" class="wt-sms-edit-btn" data-edit-personal="${s.realIdx}" title="Sửa SMS cá nhân này">✏️</button>
                                        <span title="Bấm thẻ để copy">📋</span>
                                    </span>
                                </div>
                                <div class="wt-sms-preview">${esc(s.content)}</div>
                            </div>
                        `).join('')}</div>`}
                </section>

                <!-- Shared SMS grouped with versions -->
                ${Object.entries(groups).map(([gName, items]) => `
                    <section class="wt-card">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title">💬 ${esc(gName)} (${items.length})</h3>
                            <span style="font-size:11.5px;color:var(--wt-text-muted);">🔒 Chỉ Admin và Manager được phép sửa</span>
                        </div>
                        <div class="wt-sms-grid">
                            ${items.map((g) => {
                                const flatIdx = flatGrouped.indexOf(g);
                                const selIdx = Math.min(state.smsVersionSelection[g.key] || 0, g.versions.length - 1);
                                const activeVer = g.versions[selIdx];
                                return `
                                    <div class="wt-sms-card is-shared" data-copy-shared-group="${flatIdx}">
                                        <div class="wt-sms-title">
                                            <span>${esc(g.title)}</span>
                                            <span class="wt-sms-card-actions">
                                                ${g.has_input ? '<span class="wt-doc-tag-pill">Điền tên</span>' : ''}
                                                ${canEditShared ? `<button type="button" class="wt-sms-edit-btn" data-edit-shared-group="${flatIdx}" title="Sửa mẫu SMS dùng chung">✏️</button>` : ''}
                                                <span title="Bấm thẻ để copy">📋</span>
                                            </span>
                                        </div>
                                        ${g.versions.length > 1 ? `
                                            <div class="wt-sms-versions">
                                                ${g.versions.map((v, vIdx) => `
                                                    <button type="button" class="wt-sms-ver-btn ${vIdx === selIdx ? 'active' : ''}" data-hub-sms-ver="${flatIdx}:${vIdx}">
                                                        ${esc(v.label)}
                                                    </button>
                                                `).join('')}
                                            </div>
                                        ` : ''}
                                        <div class="wt-sms-preview">${esc(activeVer.content)}</div>
                                    </div>
                                `;
                            }).join('')}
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
        document.getElementById('sms-add-personal-btn')?.addEventListener('click', () => openPersonalSmsItemModal(null));
        el.querySelectorAll('[data-go-profile-sms-name]').forEach((b) => {
            b.addEventListener('click', () => navigate('profile'));
        });

        el.querySelectorAll('[data-edit-personal]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openPersonalSmsItemModal(Number(btn.getAttribute('data-edit-personal')));
            });
        });

        el.querySelectorAll('[data-copy-personal]').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-edit-personal]')) return;
                const item = filteredPersonal[Number(card.getAttribute('data-copy-personal'))];
                if (item) copyText(item.content, `Đã copy SMS: ${item.subject || 'Cá nhân'}`);
            });
        });

        el.querySelectorAll('[data-edit-shared-group]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const g = flatGrouped[Number(btn.getAttribute('data-edit-shared-group'))];
                if (g) openEditSharedSmsModal(g);
            });
        });

        el.querySelectorAll('[data-hub-sms-ver]').forEach((vBtn) => {
            vBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const [gIdx, vIdx] = vBtn.getAttribute('data-hub-sms-ver').split(':').map(Number);
                const g = flatGrouped[gIdx];
                if (!g) return;
                state.smsVersionSelection[g.key] = vIdx;
                renderSmsView(el);
            });
        });

        el.querySelectorAll('[data-copy-shared-group]').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-hub-sms-ver]') || e.target.closest('[data-edit-shared-group]')) return;
                const g = flatGrouped[Number(card.getAttribute('data-copy-shared-group'))];
                if (!g) return;
                const selIdx = Math.min(state.smsVersionSelection[g.key] || 0, g.versions.length - 1);
                const ver = g.versions[selIdx];
                const lbl = g.versions.length > 1 ? `${g.title} (${ver.label})` : g.title;
                copyText(formatSmsCopyContent(ver), `Đã copy SMS: ${lbl}`);
            });
        });
    }

    function openPersonalSmsItemModal(editIndex) {
        const isEdit = editIndex !== null && editIndex !== undefined && state.personalSmsList[editIndex];
        const existing = isEdit ? state.personalSmsList[editIndex] : { subject: '', content: '' };

        openModal(isEdit ? 'Chỉnh sửa SMS cá nhân' : 'Thêm SMS cá nhân mới', `
            <form id="wt-psms-single-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề mẫu SMS *</label>
                    <input id="psms-single-subj" class="wt-input" type="text" maxlength="80" placeholder="VD: Xin nghỉ phép, Transfer Tech..." value="${esc(existing.subject)}" required>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nội dung SMS *</label>
                    <textarea id="psms-single-body" class="wt-textarea" style="min-height:130px;" placeholder="Nhập nội dung tin nhắn mẫu..." required>${esc(existing.content)}</textarea>
                </div>
                <div class="wt-row-between" style="margin-top:4px;">
                    <div>
                        ${isEdit ? '<button type="button" id="psms-single-delete" class="wt-btn wt-btn-danger">🗑 Xóa mẫu này</button>' : ''}
                    </div>
                    <div class="wt-row" style="gap:8px;">
                        <button type="button" class="wt-btn" id="psms-single-cancel">Huỷ</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="psms-single-save">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm SMS'}</button>
                    </div>
                </div>
            </form>
        `, () => {
            document.getElementById('psms-single-cancel')?.addEventListener('click', closeModal);

            document.getElementById('psms-single-delete')?.addEventListener('click', async () => {
                const ok = await openConfirmDialog({
                    title: 'Xóa SMS cá nhân',
                    message: `Bạn có chắc muốn xóa mẫu "${existing.subject || 'SMS cá nhân'}"?`,
                    confirmText: 'Xóa',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextList = state.personalSmsList.filter((_, i) => i !== editIndex);
                try {
                    await global.WebToolAPI.savePersonalSMS(serializePersonalSms(nextList));
                    state.personalSmsList = nextList;
                    toast('Đã xóa SMS cá nhân.', 'info');
                    closeModal();
                    renderCustomDock();
                    renderActiveView();
                } catch (err) { toast(err.message, 'error'); }
            });

            document.getElementById('wt-psms-single-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const saveBtn = document.getElementById('psms-single-save');
                const subj = document.getElementById('psms-single-subj').value.trim();
                const content = document.getElementById('psms-single-body').value.trim();
                if (!subj || !content) return;
                saveBtn.disabled = true;

                const nextList = [...state.personalSmsList];
                if (isEdit) nextList[editIndex] = { subject: subj, content };
                else nextList.push({ subject: subj, content });

                try {
                    await global.WebToolAPI.savePersonalSMS(serializePersonalSms(nextList));
                    state.personalSmsList = nextList;
                    toast(isEdit ? 'Đã cập nhật SMS cá nhân!' : 'Đã thêm SMS cá nhân mới!', 'success');
                    closeModal();
                    renderCustomDock();
                    renderActiveView();
                } catch (err) {
                    toast(err.message, 'error');
                    saveBtn.disabled = false;
                }
            });
        });
    }

    function openEditSharedSmsModal(group) {
        if (!isManagerOrAdmin()) return;
        let titleVal = group.title;
        let groupVal = group.group_name;
        let hasInputVal = Boolean(group.has_input);
        let versions = group.versions.map((v) => ({ label: v.label, content: v.content }));
        const targetRowId = group.rowId;

        const renderEditor = () => {
            openModal(`Sửa SMS dùng chung — ${group.title}`, `
                <form id="wt-shared-sms-form" class="wt-stack-md">
                    <div class="wt-grid-2" style="gap:10px;">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề *</label>
                            <input id="ssms-title" class="wt-input" type="text" maxlength="80" value="${esc(titleVal)}" required>
                        </div>
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Nhóm *</label>
                            <input id="ssms-group" class="wt-input" type="text" maxlength="50" value="${esc(groupVal)}" required>
                        </div>
                    </div>

                    <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:var(--wt-text-secondary);cursor:pointer;">
                        <input id="ssms-has-input" type="checkbox" ${hasInputVal ? 'checked' : ''}>
                        <span>Tự động thay Tên VN (<code>***</code>) và Tên EN (<code>---</code>) từ Hồ sơ khi copy</span>
                    </label>

                    <div class="wt-row-between">
                        <strong style="font-size:13px;">Nội dung các phiên bản (${versions.length})</strong>
                        <button type="button" id="ssms-add-ver" class="wt-btn wt-btn-sm">➕ Thêm phiên bản</button>
                    </div>

                    <div class="wt-stack-md" style="max-height:42vh;overflow-y:auto;padding-right:4px;">
                        ${versions.map((v, idx) => `
                            <div style="padding:10px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);" class="wt-stack-md">
                                <div class="wt-row" style="gap:6px;">
                                    <input class="wt-input" data-ssms-ver-lbl="${idx}" style="flex:1;padding:6px 10px;font-size:12.5px;font-weight:700;" value="${esc(v.label)}" placeholder="Tên phiên bản (VD: VN + EN, VN, EN...)" required>
                                    ${versions.length > 1 ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-ssms-del-ver="${idx}" title="Xóa phiên bản này">🗑</button>` : ''}
                                </div>
                                <textarea class="wt-textarea" data-ssms-ver-body="${idx}" style="min-height:85px;" placeholder="Nội dung phiên bản..." required>${esc(v.content)}</textarea>
                            </div>
                        `).join('')}
                    </div>

                    <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                        <button type="button" class="wt-btn" id="ssms-cancel">Huỷ</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="ssms-save">💾 Lưu lên Supabase</button>
                    </div>
                </form>
            `, (backdrop) => {
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-wide');

                const captureDraft = () => {
                    titleVal = document.getElementById('ssms-title')?.value || titleVal;
                    groupVal = document.getElementById('ssms-group')?.value || groupVal;
                    hasInputVal = Boolean(document.getElementById('ssms-has-input')?.checked);
                    versions = versions.map((v, i) => ({
                        label: document.querySelector(`[data-ssms-ver-lbl="${i}"]`)?.value ?? v.label,
                        content: document.querySelector(`[data-ssms-ver-body="${i}"]`)?.value ?? v.content
                    }));
                };

                document.getElementById('ssms-cancel')?.addEventListener('click', closeModal);
                document.getElementById('ssms-add-ver')?.addEventListener('click', () => {
                    captureDraft();
                    versions.push({ label: `V${versions.length + 1}`, content: '' });
                    renderEditor();
                });
                document.querySelectorAll('[data-ssms-del-ver]').forEach((b) => {
                    b.addEventListener('click', () => {
                        captureDraft();
                        const idx = Number(b.getAttribute('data-ssms-del-ver'));
                        versions = versions.filter((_, i) => i !== idx);
                        renderEditor();
                    });
                });

                document.getElementById('wt-shared-sms-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    captureDraft();
                    const saveBtn = document.getElementById('ssms-save');
                    const cleanTitle = titleVal.trim();
                    const cleanGroup = groupVal.trim();
                    const cleanVers = versions
                        .map((v) => ({ label: v.label.trim() || 'Mặc định', content: v.content.trim() }))
                        .filter((v) => v.content);

                    if (!cleanTitle || !cleanGroup || !cleanVers.length) {
                        toast('Vui lòng nhập đầy đủ tiêu đề, nhóm và nội dung.', 'error');
                        return;
                    }

                    let serializedContent;
                    if (cleanVers.length === 1 && (cleanVers[0].label === 'Mặc định' || !group.isMultiJson)) {
                        serializedContent = cleanVers[0].content;
                    } else {
                        const obj = {};
                        cleanVers.forEach((v) => { obj[v.label] = v.content; });
                        serializedContent = JSON.stringify(obj);
                    }

                    saveBtn.disabled = true;
                    try {
                        await global.WebToolAPI.updateSharedSMS(targetRowId, {
                            title: cleanTitle,
                            group_name: cleanGroup,
                            content: serializedContent,
                            has_input: hasInputVal
                        });
                        state.sharedSms = await global.WebToolAPI.getSharedSMS();
                        toast(`Đã cập nhật SMS "${cleanTitle}"!`, 'success');
                        closeModal();
                        renderCustomDock();
                        renderActiveView();
                    } catch (err) {
                        toast(err.message, 'error');
                        saveBtn.disabled = false;
                    }
                });
            });
        };

        renderEditor();
    }

    // ========================================================================
    // VIEW 4B: QUICK LINKS (MULTI-URL SUPPORT + ADMIN/MANAGER CRUD)
    // ========================================================================

    function parseQuickLinkUrls(rawUrl) {
        return String(rawUrl || '')
            .split(/\r?\n/)
            .map((u) => u.trim())
            .filter(Boolean);
    }

    function parseQuickLinkMeta(lnk) {
        const rawDesc = String(lnk?.description || '');
        const m = rawDesc.match(/^\[ROLE:(User|Manager|Admin)\]\s*/i);
        const rawRole = m ? m[1].toLowerCase() : 'user';
        const role = rawRole === 'admin' ? 'Admin' : (rawRole === 'manager' ? 'Manager' : 'User');
        const description = m ? rawDesc.slice(m[0].length).trim() : rawDesc.trim();
        return { role, description };
    }

    function serializeQuickLinkDescription(role, desc) {
        const cleanDesc = String(desc || '').trim();
        if (role === 'Admin' || role === 'Manager') {
            return cleanDesc ? `[ROLE:${role}] ${cleanDesc}` : `[ROLE:${role}]`;
        }
        return cleanDesc;
    }

    function canViewQuickLink(lnk) {
        const { role } = parseQuickLinkMeta(lnk);
        if (role === 'Admin') return isAdmin();
        if (role === 'Manager') return isManagerOrAdmin();
        return true;
    }

    const DEFAULT_EXTRA_QUICK_LINKS = [
        {
            id: 'builtin_dtsmart',
            name: 'Tools DTSMart',
            url: 'https://tool-pos.fast-boy.net/',
            description: '',
            builtinFallback: true
        },
        {
            id: 'builtin_ext_pb',
            name: 'Giám sát Uptime POS / Bamboo',
            url: 'https://chromewebstore.google.com/detail/bicanmlcahaghgekablbinhafbmecbgg?utm_source=item-share-cb',
            description: 'Extension theo dõi trạng thái server POS & Bamboo và nhận cảnh báo sự cố tức thời.',
            builtinFallback: true
        },
        {
            id: 'builtin_ext_tools',
            name: 'Extension Tools',
            url: 'https://chromewebstore.google.com/detail/ppagppfcmnfjfpkfbelhkgppbjphcggc?utm_source=item-share-cb',
            description: 'Tiện ích trình duyệt hỗ trợ thao tác công việc Software Support nhanh hơn.',
            builtinFallback: true
        },
        {
            id: 'builtin_orders_dashboard',
            name: 'Orders Dashboard',
            url: 'https://dashboard.gci-monitor.fast-boy.net/',
            description: '[ROLE:Manager]',
            builtinFallback: true
        }
    ];

    function getEffectiveQuickLinks() {
        const allDb = state.otherLinks || [];
        const activeList = allDb.filter((l) => l.is_active !== false);
        DEFAULT_EXTRA_QUICK_LINKS.forEach((def) => {
            const existsInDb = allDb.some((l) =>
                String(l.name || '').trim().toLowerCase() === def.name.toLowerCase() ||
                String(l.url || '').includes(def.url)
            );
            if (!existsInDb) activeList.push(def);
        });
        return activeList;
    }

    function getHiddenQuickLinks() {
        return (state.otherLinks || []).filter((l) => l.is_active === false);
    }

    function openQuickLinkUrls(rawUrl) {
        const urls = parseQuickLinkUrls(rawUrl);
        if (!urls.length) {
            toast('Liên kết này chưa có URL hợp lệ.', 'error');
            return;
        }
        urls.forEach((u) => window.open(u, '_blank', 'noopener'));
    }

    function formatQuickLinkRoleLabel(role) {
        if (role === 'User') return 'All Users';
        if (role === 'Manager') return 'Manager Only';
        if (role === 'Admin') return 'Admin Only';
        return String(role || 'All Users');
    }

    function getPersonalQuickLinks() {
        const raw = state.user?.ui_preferences?.personalQuickLinks;
        if (!Array.isArray(raw)) return [];
        return raw
            .filter((item) => item && typeof item === 'object' && String(item.url || '').trim())
            .map((item, idx) => ({
                id: String(item.id || `pql_${idx}`),
                name: String(item.name || '').trim() || 'Liên kết cá nhân',
                url: String(item.url || '').trim(),
                description: String(item.description || '').trim()
            }));
    }

    async function savePersonalQuickLinks(nextList) {
        const cleaned = (Array.isArray(nextList) ? nextList : [])
            .map((item, idx) => ({
                id: String(item.id || `pql_${Date.now()}_${idx}`),
                name: String(item.name || '').trim(),
                url: String(item.url || '').trim(),
                description: String(item.description || '').trim()
            }))
            .filter((item) => item.name && item.url);

        await global.WebToolAPI.saveUiPreferences({ personalQuickLinks: cleaned });
        if (state.user) {
            state.user.ui_preferences = {
                ...(state.user.ui_preferences || {}),
                personalQuickLinks: cleaned
            };
        }
        return cleaned;
    }

    function openPersonalQuickLinkModal(editIndex) {
        const currentList = getPersonalQuickLinks();
        const isEdit = editIndex !== null && editIndex !== undefined && Boolean(currentList[editIndex]);
        const existing = isEdit ? currentList[editIndex] : null;
        let nameVal = existing ? existing.name : '';
        let descVal = existing ? existing.description : '';
        let urls = existing ? parseQuickLinkUrls(existing.url) : [''];
        if (!urls.length) urls = [''];

        const renderForm = () => {
            openModal(isEdit ? `Sửa liên kết cá nhân — ${existing.name}` : '⭐ Thêm liên kết cá nhân mới', `
                <form id="wt-pql-form" class="wt-stack-md">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên liên kết *</label>
                        <input id="pql-f-name" class="wt-input" type="text" maxlength="80" placeholder="VD: Sheet cá nhân, Tool hay dùng..." value="${esc(nameVal)}" required>
                    </div>
                    <div>
                        <div class="wt-row-between" style="margin-bottom:6px;">
                            <label style="font-size:12.5px;font-weight:600;">Danh sách URL (${urls.length} link — mở đồng thời khi bấm) *</label>
                            <button type="button" id="pql-add-url-row" class="wt-btn wt-btn-sm">➕ Thêm URL</button>
                        </div>
                        <div class="wt-stack-md" style="gap:6px;max-height:36vh;overflow-y:auto;padding-right:2px;">
                            ${urls.map((u, idx) => `
                                <div class="wt-row" style="gap:6px;">
                                    <input class="wt-input" data-pql-url-idx="${idx}" type="url" style="flex:1;" placeholder="https://..." value="${esc(u)}" required>
                                    ${urls.length > 1 ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-pql-del-url="${idx}" title="Xóa URL này">✕</button>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mô tả ngắn (tùy chọn)</label>
                        <input id="pql-f-desc" class="wt-input" type="text" maxlength="160" placeholder="Ghi chú riêng của bạn..." value="${esc(descVal)}">
                    </div>
                    <div class="wt-row-between" style="gap:8px;">
                        <div>
                            ${isEdit ? `<button type="button" class="wt-btn wt-btn-danger" id="pql-f-delete">🗑 Xóa</button>` : ''}
                        </div>
                        <div class="wt-row" style="gap:8px;">
                            <button type="button" class="wt-btn" id="pql-f-cancel">Huỷ</button>
                            <button type="submit" class="wt-btn wt-btn-primary" id="pql-f-save">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm liên kết'}</button>
                        </div>
                    </div>
                </form>
            `, () => {
                const capture = () => {
                    nameVal = document.getElementById('pql-f-name')?.value ?? nameVal;
                    descVal = document.getElementById('pql-f-desc')?.value ?? descVal;
                    urls = urls.map((u, i) => document.querySelector(`[data-pql-url-idx="${i}"]`)?.value ?? u);
                };

                document.getElementById('pql-f-cancel')?.addEventListener('click', closeModal);
                document.getElementById('pql-add-url-row')?.addEventListener('click', () => {
                    capture();
                    urls.push('');
                    renderForm();
                });
                document.querySelectorAll('[data-pql-del-url]').forEach((b) => {
                    b.addEventListener('click', () => {
                        capture();
                        const idx = Number(b.getAttribute('data-pql-del-url'));
                        urls = urls.filter((_, i) => i !== idx);
                        renderForm();
                    });
                });

                document.getElementById('pql-f-delete')?.addEventListener('click', async () => {
                    const ok = await openConfirmDialog({
                        title: 'Xóa liên kết cá nhân',
                        message: `Bạn có chắc muốn xóa liên kết cá nhân "${existing.name}"?`,
                        confirmText: 'Xóa',
                        variant: 'danger'
                    });
                    if (!ok) return;
                    try {
                        const nextList = getPersonalQuickLinks().filter((_, i) => i !== editIndex);
                        await savePersonalQuickLinks(nextList);
                        toast(`Đã xóa "${existing.name}".`, 'info');
                        closeModal();
                        renderCustomDock();
                        renderActiveView();
                    } catch (err) {
                        toast(err.message || 'Không thể xóa liên kết cá nhân.', 'error');
                    }
                });

                document.getElementById('wt-pql-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    capture();
                    const cleanUrls = urls.map((u) => u.trim()).filter(Boolean);
                    if (!nameVal.trim() || !cleanUrls.length) {
                        toast('Vui lòng nhập tên liên kết và ít nhất 1 URL hợp lệ.', 'error');
                        return;
                    }
                    const saveBtn = document.getElementById('pql-f-save');
                    if (saveBtn) saveBtn.disabled = true;
                    try {
                        const nextList = [...getPersonalQuickLinks()];
                        const entry = {
                            id: isEdit ? existing.id : `pql_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                            name: nameVal.trim(),
                            url: cleanUrls.join('\n'),
                            description: descVal.trim()
                        };
                        if (isEdit) nextList[editIndex] = entry;
                        else nextList.push(entry);
                        await savePersonalQuickLinks(nextList);
                        toast(isEdit ? `Đã cập nhật "${entry.name}"!` : `Đã thêm liên kết cá nhân "${entry.name}"!`, 'success');
                        closeModal();
                        renderCustomDock();
                        renderActiveView();
                    } catch (err) {
                        toast(err.message || 'Không thể lưu liên kết cá nhân.', 'error');
                        if (saveBtn) saveBtn.disabled = false;
                    }
                });
            });
        };

        renderForm();
    }

    function renderQuickLinksView(el) {
        const canManage = isManagerOrAdmin();
        const q = state.quickLinksSearch.trim().toLowerCase();
        const personalAll = getPersonalQuickLinks();
        const filteredPersonal = personalAll
            .map((lnk, realIdx) => ({ ...lnk, realIdx }))
            .filter((lnk) => !q || `${lnk.name} ${lnk.url} ${lnk.description} cá nhân personal`.toLowerCase().includes(q));

        const effectiveAll = getEffectiveQuickLinks();
        const hiddenAll = isAdmin() ? getHiddenQuickLinks() : [];
        const allPool = [...effectiveAll, ...hiddenAll];
        const visibleLinks = effectiveAll.filter(canViewQuickLink);
        const filtered = visibleLinks.filter((lnk) => {
            const meta = parseQuickLinkMeta(lnk);
            const roleLabel = formatQuickLinkRoleLabel(meta.role);
            return !q || `${lnk.name} ${lnk.url} ${meta.description} ${meta.role} ${roleLabel}`.toLowerCase().includes(q);
        });
        const filteredHidden = hiddenAll.filter((lnk) => {
            const meta = parseQuickLinkMeta(lnk);
            const roleLabel = formatQuickLinkRoleLabel(meta.role);
            return !q || `${lnk.name} ${lnk.url} ${meta.description} ${meta.role} ${roleLabel}`.toLowerCase().includes(q);
        });

        const roleSections = [
            {
                role: 'User',
                roleLabel: 'All Users',
                title: '🌐 Nhóm All Users',
                subtitle: 'Mọi thành viên (All Users, Manager, Admin) đều có thể thấy các liên kết trong nhóm này.',
                items: filtered.filter((l) => parseQuickLinkMeta(l).role === 'User'),
                show: true
            },
            {
                role: 'Manager',
                roleLabel: 'Manager Only',
                title: '🛡 Nhóm Manager Only',
                subtitle: 'Chỉ Manager và Admin mới được thấy các liên kết trong nhóm này.',
                items: filtered.filter((l) => parseQuickLinkMeta(l).role === 'Manager'),
                show: isManagerOrAdmin()
            },
            {
                role: 'Admin',
                roleLabel: 'Admin Only',
                title: '👑 Nhóm Admin Only',
                subtitle: 'Chỉ Admin mới được thấy các liên kết trong nhóm này.',
                items: filtered.filter((l) => parseQuickLinkMeta(l).role === 'Admin'),
                show: isAdmin()
            }
        ].filter((sec) => sec.show && (sec.items.length > 0 || !q));

        el.innerHTML = `
            <div class="wt-stack-lg">
                <div class="wt-card" style="padding:14px 16px;">
                    <div class="wt-row" style="flex-wrap:wrap;">
                        <input id="ql-search-input" class="wt-input" style="flex:1;min-width:220px;" type="text" placeholder="🔍 Tìm liên kết nhanh theo tên, URL hoặc tag (Cá nhân / All Users / Manager Only / Admin Only)..." value="${esc(state.quickLinksSearch)}">
                        <button type="button" id="ql-add-personal-btn" class="wt-btn wt-btn-primary">➕ Thêm liên kết cá nhân</button>
                        ${canManage ? '<button type="button" id="ql-add-btn" class="wt-btn">➕ Thêm liên kết chung</button>' : ''}
                    </div>
                </div>

                <!-- Personal Quick Links (just like Personal SMS) -->
                <section class="wt-card">
                    <div class="wt-card-header" style="align-items:flex-start;">
                        <div>
                            <h3 class="wt-card-title">⭐ Liên kết cá nhân của bạn (${filteredPersonal.length})</h3>
                            <div style="font-size:12px;color:var(--wt-text-muted);margin-top:3px;">Chỉ riêng tài khoản của bạn thấy các liên kết này — tự động đồng bộ trên mọi thiết bị.</div>
                        </div>
                        <span style="font-size:12px;color:var(--wt-text-muted);flex-shrink:0;">Bấm vào thẻ để mở • Bấm ✏️ để sửa</span>
                    </div>
                    ${filteredPersonal.length === 0
                        ? `<div style="color:var(--wt-text-muted);font-size:13px;">${q ? 'Không có liên kết cá nhân nào khớp từ khóa.' : 'Chưa có liên kết cá nhân nào. Bấm <b>➕ Thêm liên kết cá nhân</b> để tạo mới.'}</div>`
                        : `<div class="wt-sms-grid">
                            ${filteredPersonal.map((lnk) => {
                                const urls = parseQuickLinkUrls(lnk.url);
                                return `
                                    <div class="wt-sms-card is-personal" data-pql-open="${lnk.realIdx}">
                                        <div class="wt-sms-title">
                                            <span>${esc(lnk.name)} ↗</span>
                                            <span class="wt-sms-card-actions">
                                                <span class="wt-doc-tag-pill" style="font-size:10px;padding:1px 6px;">Cá nhân</span>
                                                ${urls.length > 1 ? `<span class="wt-doc-tag-pill">${urls.length} URL</span>` : ''}
                                                <button type="button" class="wt-sms-edit-btn" data-pql-edit="${lnk.realIdx}" title="Sửa liên kết cá nhân">✏️</button>
                                                <button type="button" class="wt-sms-edit-btn" data-pql-del="${lnk.realIdx}" title="Xóa liên kết cá nhân" style="color:var(--wt-danger);">🗑</button>
                                            </span>
                                        </div>
                                        ${lnk.description ? `<div style="font-size:12px;color:var(--wt-text-secondary);margin-bottom:4px;">${esc(lnk.description)}</div>` : ''}
                                        <div class="wt-sms-preview" style="font-family:ui-monospace,monospace;font-size:11.5px;">${esc(urls.join('\n'))}</div>
                                    </div>
                                `;
                            }).join('')}
                        </div>`}
                </section>

                ${roleSections.length === 0
                    ? (filteredPersonal.length === 0 ? `<section class="wt-card"><div style="color:var(--wt-text-muted);font-size:13px;padding:12px 0;">Không có liên kết chung nào phù hợp.</div></section>` : '')
                    : roleSections.map((sec) => `
                        <section class="wt-card">
                            <div class="wt-card-header" style="align-items:flex-start;">
                                <div>
                                    <h3 class="wt-card-title">${sec.title} (${sec.items.length})</h3>
                                    <div style="font-size:12px;color:var(--wt-text-muted);margin-top:3px;">${sec.subtitle}</div>
                                </div>
                                <span style="font-size:11.5px;color:var(--wt-text-muted);flex-shrink:0;">🔒 Chỉ Admin và Manager được phép thêm / sửa / xóa</span>
                            </div>

                            ${sec.items.length === 0
                                ? `<div style="color:var(--wt-text-muted);font-size:12.5px;padding:6px 0;">Chưa có liên kết nào trong nhóm ${esc(sec.roleLabel)}.</div>`
                                : `<div class="wt-sms-grid">
                                    ${sec.items.map((lnk) => {
                                        const urls = parseQuickLinkUrls(lnk.url);
                                        const meta = parseQuickLinkMeta(lnk);
                                        const roleLbl = formatQuickLinkRoleLabel(meta.role);
                                        return `
                                            <div class="wt-sms-card is-shared" data-ql-open="${esc(lnk.id)}">
                                                <div class="wt-sms-title">
                                                    <span>${esc(lnk.name)} ↗</span>
                                                    <span class="wt-sms-card-actions">
                                                        <span class="wt-role-badge role-${esc(meta.role)}" style="font-size:10px;padding:1px 6px;" title="Phạm vi hiển thị: ${esc(roleLbl)}">${esc(roleLbl)}</span>
                                                        ${urls.length > 1 ? `<span class="wt-doc-tag-pill">${urls.length} URL</span>` : ''}
                                                        ${canManage ? `
                                                            <button type="button" class="wt-sms-edit-btn" data-ql-edit="${esc(lnk.id)}" title="Sửa liên kết">✏️</button>
                                                            <button type="button" class="wt-sms-edit-btn" data-ql-del="${esc(lnk.id)}" title="Tạm ẩn (xóa) liên kết" style="color:var(--wt-danger);">🗑</button>
                                                        ` : ''}
                                                    </span>
                                                </div>
                                                ${meta.description ? `<div style="font-size:12px;color:var(--wt-text-secondary);margin-bottom:4px;">${esc(meta.description)}</div>` : ''}
                                                <div class="wt-sms-preview" style="font-family:ui-monospace,monospace;font-size:11.5px;">${esc(urls.join('\n'))}</div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>`}
                        </section>
                    `).join('')}

                ${isAdmin() ? `
                    <section class="wt-card" style="border-style:dashed;border-color:rgba(239,68,68,0.35);">
                        <div class="wt-card-header">
                            <h3 class="wt-card-title" style="color:var(--wt-danger);">🗑 Mục đã xóa / Tạm ẩn (${filteredHidden.length})</h3>
                            <span style="font-size:11.5px;color:var(--wt-text-muted);">👑 Chỉ Admin thấy mục này — có thể Khôi phục hoặc Xóa vĩnh viễn</span>
                        </div>
                        ${filteredHidden.length === 0
                            ? `<div style="color:var(--wt-text-muted);font-size:12.5px;padding:6px 0;">Chưa có liên kết nào bị tạm ẩn.</div>`
                            : `<div class="wt-sms-grid">
                                ${filteredHidden.map((lnk) => {
                                    const urls = parseQuickLinkUrls(lnk.url);
                                    const meta = parseQuickLinkMeta(lnk);
                                    const roleLbl = formatQuickLinkRoleLabel(meta.role);
                                    return `
                                        <div class="wt-sms-card is-shared" data-ql-open="${esc(lnk.id)}" style="opacity:0.82;border-style:dashed;">
                                            <div class="wt-sms-title">
                                                <span style="text-decoration:line-through;color:var(--wt-text-secondary);">${esc(lnk.name)} ↗</span>
                                                <span class="wt-sms-card-actions">
                                                    <span class="wt-role-badge role-${esc(meta.role)}" style="font-size:10px;padding:1px 6px;">${esc(roleLbl)}</span>
                                                    <button type="button" class="wt-sms-edit-btn" data-ql-restore="${esc(lnk.id)}" title="Khôi phục liên kết" style="color:var(--wt-success);">↩️</button>
                                                    <button type="button" class="wt-sms-edit-btn" data-ql-edit="${esc(lnk.id)}" title="Sửa liên kết">✏️</button>
                                                    <button type="button" class="wt-sms-edit-btn" data-ql-hard-del="${esc(lnk.id)}" title="Xóa vĩnh viễn khỏi database" style="color:var(--wt-danger);">🗑</button>
                                                </span>
                                            </div>
                                            ${meta.description ? `<div style="font-size:12px;color:var(--wt-text-secondary);margin-bottom:4px;">${esc(meta.description)}</div>` : ''}
                                            <div class="wt-sms-preview" style="font-family:ui-monospace,monospace;font-size:11.5px;">${esc(urls.join('\n'))}</div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>`}
                    </section>
                ` : ''}
            </div>
        `;

        const sInput = document.getElementById('ql-search-input');
        sInput?.addEventListener('input', () => {
            state.quickLinksSearch = sInput.value;
            renderQuickLinksView(el);
            const r = document.getElementById('ql-search-input');
            if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
        });

        document.getElementById('ql-add-personal-btn')?.addEventListener('click', () => openPersonalQuickLinkModal(null));
        document.getElementById('ql-add-btn')?.addEventListener('click', () => openQuickLinkModal(null));

        // Personal Quick Links interactions
        el.querySelectorAll('[data-pql-open]').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-pql-edit]') || e.target.closest('[data-pql-del]')) return;
                const idx = Number(card.getAttribute('data-pql-open'));
                const lnk = personalAll[idx];
                if (lnk) openQuickLinkUrls(lnk.url);
            });
        });

        el.querySelectorAll('[data-pql-edit]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openPersonalQuickLinkModal(Number(btn.getAttribute('data-pql-edit')));
            });
        });

        el.querySelectorAll('[data-pql-del]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const idx = Number(btn.getAttribute('data-pql-del'));
                const lnk = personalAll[idx];
                if (!lnk) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa liên kết cá nhân',
                    message: `Bạn có chắc muốn xóa liên kết cá nhân "${lnk.name}"?`,
                    confirmText: 'Xóa',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    const nextList = getPersonalQuickLinks().filter((_, i) => i !== idx);
                    await savePersonalQuickLinks(nextList);
                    toast(`Đã xóa "${lnk.name}".`, 'info');
                    renderCustomDock();
                    renderActiveView();
                } catch (err) {
                    toast(err.message || 'Không thể xóa liên kết cá nhân.', 'error');
                }
            });
        });

        el.querySelectorAll('[data-ql-open]').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-ql-edit]') || e.target.closest('[data-ql-del]') || e.target.closest('[data-ql-restore]') || e.target.closest('[data-ql-hard-del]')) return;
                const lnk = allPool.find((x) => String(x.id) === card.getAttribute('data-ql-open'));
                if (lnk) openQuickLinkUrls(lnk.url);
            });
        });

        el.querySelectorAll('[data-ql-edit]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const lnk = allPool.find((x) => String(x.id) === btn.getAttribute('data-ql-edit'));
                if (lnk) openQuickLinkModal(lnk);
            });
        });

        el.querySelectorAll('[data-ql-del]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const lnk = effectiveAll.find((x) => String(x.id) === btn.getAttribute('data-ql-del'));
                if (!lnk) return;
                const ok = await openConfirmDialog({
                    title: 'Tạm ẩn liên kết nhanh',
                    message: `Bạn có chắc muốn tạm ẩn liên kết "${lnk.name}"? Liên kết sẽ được chuyển vào mục Đã xóa (Admin có thể xem và khôi phục lại).`,
                    confirmText: 'Tạm ẩn',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    if (lnk.builtinFallback) {
                        await global.WebToolAPI.createQuickLink({
                            name: lnk.name,
                            url: lnk.url,
                            description: lnk.description || '',
                            is_active: false
                        });
                    } else {
                        await global.WebToolAPI.softDeleteQuickLink(lnk.id);
                    }
                    state.otherLinks = await global.WebToolAPI.getQuickLinks();
                    toast(`Đã tạm ẩn "${lnk.name}".`, 'info');
                    renderCustomDock();
                    renderActiveView();
                } catch (err) { toast(err.message, 'error'); }
            });
        });

        el.querySelectorAll('[data-ql-restore]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const lnk = hiddenAll.find((x) => String(x.id) === btn.getAttribute('data-ql-restore'));
                if (!lnk) return;
                try {
                    await global.WebToolAPI.restoreQuickLink(lnk.id);
                    state.otherLinks = await global.WebToolAPI.getQuickLinks();
                    toast(`Đã khôi phục "${lnk.name}"!`, 'success');
                    renderCustomDock();
                    renderActiveView();
                } catch (err) { toast(err.message, 'error'); }
            });
        });

        el.querySelectorAll('[data-ql-hard-del]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (!isAdmin()) return;
                const lnk = hiddenAll.find((x) => String(x.id) === btn.getAttribute('data-ql-hard-del'));
                if (!lnk) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa vĩnh viễn liên kết',
                    message: `Bạn có chắc muốn xóa vĩnh viễn "${lnk.name}" khỏi hệ thống? Thao tác này không thể hoàn tác.`,
                    confirmText: 'Xóa vĩnh viễn',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    await global.WebToolAPI.deleteQuickLink(lnk.id);
                    state.otherLinks = await global.WebToolAPI.getQuickLinks();
                    toast(`Đã xóa vĩnh viễn "${lnk.name}".`, 'info');
                    renderCustomDock();
                    renderActiveView();
                } catch (err) { toast(err.message, 'error'); }
            });
        });
    }

    function openQuickLinkModal(existing) {
        if (!isManagerOrAdmin()) return;
        const isEdit = Boolean(existing);
        const existingMeta = existing ? parseQuickLinkMeta(existing) : { role: 'User', description: '' };
        let nameVal = existing ? existing.name : '';
        let roleVal = existingMeta.role;
        let descVal = existingMeta.description;
        let urls = existing ? parseQuickLinkUrls(existing.url) : [''];
        if (!urls.length) urls = [''];

        const renderForm = () => {
            openModal(isEdit ? `Sửa liên kết — ${existing.name}` : 'Thêm Liên kết nhanh mới', `
                <form id="wt-ql-form" class="wt-stack-md">
                    <div class="wt-grid-2" style="gap:10px;">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên liên kết *</label>
                            <input id="ql-f-name" class="wt-input" type="text" maxlength="80" placeholder="VD: Check Onboard, Bộ công cụ ca 3..." value="${esc(nameVal)}" required>
                        </div>
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Phạm vi hiển thị (Tag) *</label>
                            <select id="ql-f-role" class="wt-select">
                                <option value="User" ${roleVal === 'User' ? 'selected' : ''}>All Users — Ai cũng xem được</option>
                                <option value="Manager" ${roleVal === 'Manager' ? 'selected' : ''}>Manager Only — Chỉ Manager &amp; Admin</option>
                                ${isAdmin() ? `<option value="Admin" ${roleVal === 'Admin' ? 'selected' : ''}>Admin Only — Chỉ Admin được xem</option>` : ''}
                            </select>
                        </div>
                    </div>
                    <div>
                        <div class="wt-row-between" style="margin-bottom:6px;">
                            <label style="font-size:12.5px;font-weight:600;">Danh sách URL (${urls.length} link — mở đồng thời khi bấm) *</label>
                            <button type="button" id="ql-add-url-row" class="wt-btn wt-btn-sm">➕ Thêm URL</button>
                        </div>
                        <div class="wt-stack-md" style="gap:6px;max-height:36vh;overflow-y:auto;padding-right:2px;">
                            ${urls.map((u, idx) => `
                                <div class="wt-row" style="gap:6px;">
                                    <input class="wt-input" data-ql-url-idx="${idx}" type="url" style="flex:1;" placeholder="https://..." value="${esc(u)}" required>
                                    ${urls.length > 1 ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-ql-del-url="${idx}" title="Xóa URL này">✕</button>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mô tả ngắn (tùy chọn)</label>
                        <input id="ql-f-desc" class="wt-input" type="text" maxlength="160" placeholder="Ghi chú ngắn mục đích sử dụng..." value="${esc(descVal)}">
                    </div>
                    <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                        <button type="button" class="wt-btn" id="ql-f-cancel">Huỷ</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="ql-f-save">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm liên kết'}</button>
                    </div>
                </form>
            `, () => {
                const capture = () => {
                    nameVal = document.getElementById('ql-f-name')?.value ?? nameVal;
                    roleVal = document.getElementById('ql-f-role')?.value ?? roleVal;
                    descVal = document.getElementById('ql-f-desc')?.value ?? descVal;
                    urls = urls.map((u, i) => document.querySelector(`[data-ql-url-idx="${i}"]`)?.value ?? u);
                };

                document.getElementById('ql-f-cancel')?.addEventListener('click', closeModal);
                document.getElementById('ql-add-url-row')?.addEventListener('click', () => {
                    capture();
                    urls.push('');
                    renderForm();
                });
                document.querySelectorAll('[data-ql-del-url]').forEach((b) => {
                    b.addEventListener('click', () => {
                        capture();
                        const idx = Number(b.getAttribute('data-ql-del-url'));
                        urls = urls.filter((_, i) => i !== idx);
                        renderForm();
                    });
                });

                document.getElementById('wt-ql-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    capture();
                    const cleanUrls = urls.map((u) => u.trim()).filter(Boolean);
                    if (!nameVal.trim() || !cleanUrls.length) {
                        toast('Vui lòng nhập tên liên kết và ít nhất 1 URL hợp lệ.', 'error');
                        return;
                    }
                    const finalRole = (roleVal === 'Admin' && !isAdmin()) ? 'Manager' : roleVal;
                    const saveBtn = document.getElementById('ql-f-save');
                    saveBtn.disabled = true;
                    try {
                        const payload = {
                            name: nameVal.trim(),
                            url: cleanUrls.join('\n'),
                            description: serializeQuickLinkDescription(finalRole, descVal)
                        };
                        if (isEdit && !existing.builtinFallback) {
                            await global.WebToolAPI.updateQuickLink(existing.id, payload);
                            toast(`Đã cập nhật "${payload.name}"!`, 'success');
                        } else {
                            await global.WebToolAPI.createQuickLink(payload);
                            toast(`Đã lưu "${payload.name}" lên hệ thống!`, 'success');
                        }
                        state.otherLinks = await global.WebToolAPI.getQuickLinks();
                        closeModal();
                        renderCustomDock();
                        renderActiveView();
                    } catch (err) {
                        toast(err.message, 'error');
                        saveBtn.disabled = false;
                    }
                });
            });
        };

        renderForm();
    }

    function getPrivateUrl(key) {
        return String((state.privateConfig && state.privateConfig[key]) || '').trim();
    }

    // ========================================================================
    // VIEW 4B: PERSONAL NOTES MANAGER (/note) + 30-DAY TRASH
    // ========================================================================

    function renderNotesView(el) {
        if (!state.personalNotes.length) loadPersonalNotesPrefs();
        state.personalNotesTrash = prunePersonalNotesTrash(state.personalNotesTrash);

        const normSearch = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
        const q = normSearch(state.notesViewSearch || '').trim();
        const isTrashTab = state.notesViewTab === 'trash';

        const filteredNotes = state.personalNotes.filter((n) =>
            !q || normSearch(n.title).includes(q) || normSearch(n.content).includes(q)
        );
        const filteredTrash = state.personalNotesTrash.filter((n) =>
            !q || normSearch(n.title).includes(q) || normSearch(n.content).includes(q)
        );

        let activeNote = filteredNotes.find((n) => n.id === state.activeNoteId)
            || state.personalNotes.find((n) => n.id === state.activeNoteId)
            || filteredNotes[0]
            || state.personalNotes[0];
        if (activeNote && activeNote.id !== state.activeNoteId) {
            state.activeNoteId = activeNote.id;
        }

        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card" style="padding:12px 16px;">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:10px;">
                        <div class="wt-subtabs" role="tablist">
                            <button type="button" class="wt-subtab-btn ${!isTrashTab ? 'active' : ''}" data-notes-subtab="active">📝 Ghi chú của tôi (${state.personalNotes.length})</button>
                            <button type="button" class="wt-subtab-btn ${isTrashTab ? 'active' : ''}" data-notes-subtab="trash">🗑 Thùng rác 30 ngày (${state.personalNotesTrash.length})</button>
                        </div>
                        <div class="wt-row" style="flex:1;justify-content:flex-end;gap:8px;min-width:240px;">
                            <input id="notes-page-search" class="wt-input" style="max-width:300px;flex:1;" type="text" placeholder="🔍 Tìm ghi chú theo tiêu đề hoặc nội dung..." value="${esc(state.notesViewSearch || '')}">
                            ${!isTrashTab
                                ? `<button type="button" id="notes-page-add" class="wt-btn wt-btn-primary wt-btn-sm">➕ Tạo ghi chú mới</button>`
                                : (state.personalNotesTrash.length
                                    ? `<button type="button" id="notes-page-empty-trash" class="wt-btn wt-btn-danger wt-btn-sm">🧹 Dọn sạch thùng rác</button>`
                                    : '')}
                        </div>
                    </div>
                </div>

                ${isTrashTab ? `
                    <div class="wt-card wt-stack-md">
                        <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                            <div>
                                <h3 class="wt-card-title">🗑 Thùng rác Ghi chú cá nhân (${filteredTrash.length})</h3>
                                <div style="font-size:12px;color:var(--wt-text-muted);margin-top:3px;">Các ghi chú bị xóa được giữ lại trong <b>30 ngày</b> trước khi tự động xóa vĩnh viễn khỏi hệ thống.</div>
                            </div>
                        </div>
                        ${filteredTrash.length === 0
                            ? `<div style="text-align:center;padding:36px 12px;color:var(--wt-text-muted);font-size:13px;">${q ? 'Không tìm thấy ghi chú nào trong thùng rác khớp từ khóa.' : 'Thùng rác đang trống.'}</div>`
                            : `<div class="wt-notes-trash-grid">
                                ${filteredTrash.map((n) => {
                                    const daysLeft = getTrashDaysRemaining(n.deletedAt);
                                    const imgCount = Array.isArray(n.images) ? n.images.length : 0;
                                    const snippet = String(n.content || '').trim() || '(Không có nội dung)';
                                    return `
                                        <div class="wt-notes-trash-card">
                                            <div class="wt-row-between" style="gap:8px;align-items:flex-start;">
                                                <div style="font-weight:800;font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(n.title)}">${esc(n.title)}</div>
                                                <span class="wt-notes-ttl-badge ${daysLeft <= 5 ? 'is-urgent' : ''}" title="Tự động xóa vĩnh viễn sau ${daysLeft} ngày">⏳ Còn ${daysLeft} ngày</span>
                                            </div>
                                            <div class="wt-notes-trash-preview">${esc(snippet)}</div>
                                            <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px;border-top:1px dashed var(--wt-border);">
                                                <span style="font-size:11px;color:var(--wt-text-muted);">
                                                    Xóa lúc ${esc(formatDateTimeVN(n.deletedAt))}${imgCount ? ` • 🖼 ${imgCount} ảnh` : ''}
                                                </span>
                                                <div class="wt-row" style="gap:6px;">
                                                    <button type="button" class="wt-btn wt-btn-sm wt-btn-primary" data-note-restore="${esc(n.id)}">↩️ Khôi phục</button>
                                                    <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-note-hard-del="${esc(n.id)}" title="Xóa vĩnh viễn ngay">🗑 Xóa hẳn</button>
                                                </div>
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>`}
                    </div>
                ` : `
                    <div class="wt-card wt-notes-page-card">
                        <div class="wt-notes-page-layout">
                            <aside class="wt-notes-page-sidebar">
                                <div class="wt-notes-page-list">
                                    ${filteredNotes.length === 0
                                        ? `<div style="padding:18px 8px;text-align:center;font-size:12.5px;color:var(--wt-text-muted);">Không tìm thấy ghi chú nào.</div>`
                                        : filteredNotes.map((n) => {
                                            const isAct = activeNote && n.id === activeNote.id;
                                            const snippet = String(n.content || '').replace(/\s+/g, ' ').trim();
                                            const imgCount = Array.isArray(n.images) ? n.images.length : 0;
                                            return `
                                                <button type="button" class="wt-notes-page-item ${isAct ? 'active' : ''}" data-notes-page-pick="${esc(n.id)}">
                                                    <div class="wt-notes-page-item-title">${esc(n.title)}</div>
                                                    <div class="wt-notes-page-item-snippet">${esc(snippet || '(Trống)')}</div>
                                                    <div class="wt-notes-page-item-meta">
                                                        <span>${esc(n.updatedAt ? formatRelativeTimeVN(n.updatedAt) : '')}</span>
                                                        ${imgCount ? `<span>🖼 ${imgCount}</span>` : ''}
                                                    </div>
                                                </button>
                                            `;
                                        }).join('')}
                                </div>
                            </aside>

                            <section class="wt-notes-page-editor">
                                ${activeNote ? `
                                    <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                                        <input id="notes-page-title" class="wt-input" style="flex:1;min-width:200px;font-weight:800;font-size:14.5px;" type="text" maxlength="80" value="${esc(activeNote.title)}" placeholder="Tiêu đề ghi chú...">
                                        <span id="notes-page-status" style="font-size:16px;font-weight:800;color:var(--wt-success);padding:0 4px;" title="Đã lưu &amp; đồng bộ tự động">✓</span>
                                        <button type="button" id="notes-page-copy" class="wt-btn wt-btn-sm" title="Copy nội dung ghi chú">📋 Copy</button>
                                        <label class="wt-btn wt-btn-sm" style="cursor:pointer;" title="Chèn ảnh (hoặc bấm Ctrl+V trực tiếp vào ô nội dung)">
                                            🖼️ Ảnh
                                            <input id="notes-page-img-file" type="file" accept="image/*" style="display:none;">
                                        </label>
                                        <button type="button" id="notes-page-del" class="wt-btn wt-btn-sm wt-btn-danger" title="Chuyển ghi chú này vào Thùng rác (lưu 30 ngày)">🗑 Xóa</button>
                                    </div>
                                    <textarea id="notes-page-body" class="wt-textarea wt-notes-page-textarea" placeholder="Nhập nội dung ghi chú hoặc bấm Ctrl+V để dán trực tiếp hình ảnh (tự lưu &amp; đồng bộ lên Supabase)...">${esc(activeNote.content)}</textarea>
                                    ${Array.isArray(activeNote.images) && activeNote.images.length ? `
                                        <div class="wt-note-images">
                                            ${activeNote.images.map((imgSrc, imgIdx) => `
                                                <div class="wt-note-img-thumb" data-notes-img-view="${imgIdx}" title="Bấm để xem ảnh lớn">
                                                    <img src="${imgSrc}" alt="Ảnh #${imgIdx + 1}">
                                                    <button type="button" class="wt-note-img-del" data-notes-img-del="${imgIdx}" title="Xóa ảnh này">✕</button>
                                                </div>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                ` : ''}
                            </section>
                        </div>
                    </div>
                `}
            </div>
        `;

        // Bind sub-tabs & search
        el.querySelectorAll('[data-notes-subtab]').forEach((b) => {
            b.addEventListener('click', () => {
                if (!isTrashTab && captureNoteDraftFromDom()) flushNotesAutosave();
                state.notesViewTab = b.getAttribute('data-notes-subtab') || 'active';
                renderNotesView(el);
            });
        });

        const searchInp = document.getElementById('notes-page-search');
        searchInp?.addEventListener('input', () => {
            state.notesViewSearch = searchInp.value;
            renderNotesView(el);
            const nextInp = document.getElementById('notes-page-search');
            if (nextInp) {
                nextInp.focus();
                try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (_) { }
            }
        });

        if (isTrashTab) {
            document.getElementById('notes-page-empty-trash')?.addEventListener('click', async () => {
                const ok = await openConfirmDialog({
                    title: 'Dọn sạch thùng rác',
                    message: `Xóa vĩnh viễn toàn bộ ${state.personalNotesTrash.length} ghi chú trong thùng rác? Thao tác này không thể hoàn tác.`,
                    confirmText: 'Xóa vĩnh viễn tất cả',
                    variant: 'danger'
                });
                if (!ok) return;
                state.personalNotesTrash = [];
                try {
                    await savePersonalNotesPrefs();
                    toast('Đã dọn sạch thùng rác ghi chú.', 'info');
                    renderNotesView(el);
                } catch (err) { toast(err.message, 'error'); }
            });

            el.querySelectorAll('[data-note-restore]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const id = btn.getAttribute('data-note-restore');
                    try {
                        const restored = await restorePersonalNoteFromTrash(id);
                        if (restored) {
                            state.notesViewTab = 'active';
                            toast(`Đã khôi phục "${restored.title}"!`, 'success');
                            renderNotesView(el);
                        }
                    } catch (err) { toast(err.message, 'error'); }
                });
            });

            el.querySelectorAll('[data-note-hard-del]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const id = btn.getAttribute('data-note-hard-del');
                    const target = state.personalNotesTrash.find((n) => n.id === id);
                    if (!target) return;
                    const ok = await openConfirmDialog({
                        title: 'Xóa vĩnh viễn ghi chú',
                        message: `Xóa vĩnh viễn ghi chú "${target.title}"? Bạn sẽ không thể khôi phục lại.`,
                        confirmText: 'Xóa vĩnh viễn',
                        variant: 'danger'
                    });
                    if (!ok) return;
                    state.personalNotesTrash = state.personalNotesTrash.filter((n) => n.id !== id);
                    try {
                        await savePersonalNotesPrefs();
                        toast(`Đã xóa vĩnh viễn "${target.title}".`, 'info');
                        renderNotesView(el);
                    } catch (err) { toast(err.message, 'error'); }
                });
            });
            return;
        }

        // Active Notes bindings
        setNotesStatus(state.notesStatus || 'saved');

        document.getElementById('notes-page-add')?.addEventListener('click', () => {
            captureNoteDraftFromDom();
            state.notesDirty = false;
            const nextNum = state.personalNotes.length + 1;
            const newNote = {
                id: 'note_' + Date.now(),
                title: `Ghi chú ${nextNum}`,
                content: '',
                images: [],
                updatedAt: Date.now()
            };
            state.personalNotes.unshift(newNote);
            state.activeNoteId = newNote.id;
            savePersonalNotesPrefs();
            renderNotesView(el);
            document.getElementById('notes-page-title')?.focus();
        });

        el.querySelectorAll('[data-notes-page-pick]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (captureNoteDraftFromDom()) scheduleNotesAutosave(300);
                state.activeNoteId = btn.getAttribute('data-notes-page-pick');
                renderNotesView(el);
            });
        });

        const titleEl = document.getElementById('notes-page-title');
        const bodyEl = document.getElementById('notes-page-body');
        titleEl?.addEventListener('input', () => {
            if (captureNoteDraftFromDom()) {
                const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const lbl = cur && el.querySelector(`[data-notes-page-pick="${cur.id}"] .wt-notes-page-item-title`);
                if (lbl) lbl.textContent = cur.title;
                scheduleNotesAutosave();
            }
        });
        bodyEl?.addEventListener('input', () => {
            if (captureNoteDraftFromDom()) {
                const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const sn = cur && el.querySelector(`[data-notes-page-pick="${cur.id}"] .wt-notes-page-item-snippet`);
                if (sn) sn.textContent = String(cur.content || '').replace(/\s+/g, ' ').trim() || '(Trống)';
                scheduleNotesAutosave();
            }
        });
        titleEl?.addEventListener('blur', () => flushNotesAutosave());
        bodyEl?.addEventListener('blur', () => flushNotesAutosave());

        document.getElementById('notes-page-copy')?.addEventListener('click', () => {
            const val = bodyEl?.value || '';
            if (!val.trim()) {
                toast('Ghi chú đang trống, chưa có nội dung để copy.', 'info');
                return;
            }
            copyText(val, `Đã copy: ${titleEl?.value.trim() || 'Ghi chú'}`);
        });

        document.getElementById('notes-page-del')?.addEventListener('click', async () => {
            const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
            if (!cur) return;
            const ok = await openConfirmDialog({
                title: 'Chuyển ghi chú vào Thùng rác',
                message: `Chuyển ghi chú "${cur.title}" vào Thùng rác? Bạn có thể khôi phục lại trong vòng 30 ngày.`,
                confirmText: 'Chuyển vào thùng rác',
                variant: 'danger'
            });
            if (!ok) return;
            try {
                await movePersonalNoteToTrash(cur.id);
                toast(`Đã chuyển "${cur.title}" vào Thùng rác (lưu 30 ngày).`, 'info');
                renderNotesView(el);
            } catch (err) { toast(err.message, 'error'); }
        });

        const attachImageToNotePage = async (file) => {
            if (!file) return;
            captureNoteDraftFromDom();
            const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
            if (!cur) return;
            if (!Array.isArray(cur.images)) cur.images = [];
            if (cur.images.length >= 6) {
                toast('Mỗi ghi chú tối đa 6 hình ảnh để giữ nhẹ bộ nhớ.', 'error');
                return;
            }
            try {
                const b64 = await fileToCompressedNoteImage(file);
                cur.images.push(b64);
                cur.updatedAt = Date.now();
                await savePersonalNotesPrefs();
                toast('Đã dán & lưu ảnh vào ghi chú!', 'success');
                renderNotesView(el);
            } catch (err) { toast(err.message || 'Không thể xử lý hình ảnh.', 'error'); }
        };

        bodyEl?.addEventListener('paste', (e) => {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (const item of items) {
                if (item.type && item.type.startsWith('image/')) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    if (file) attachImageToNotePage(file);
                    return;
                }
            }
        });

        document.getElementById('notes-page-img-file')?.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) attachImageToNotePage(file);
            e.target.value = '';
        });

        el.querySelectorAll('[data-notes-img-view]').forEach((thumb) => {
            thumb.addEventListener('click', (e) => {
                if (e.target.closest('[data-notes-img-del]')) return;
                const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const idx = Number(thumb.getAttribute('data-notes-img-view'));
                const src = cur?.images?.[idx];
                if (src) {
                    openModal(`🖼 Ảnh đính kèm — ${cur.title}`, `<div style="text-align:center;"><img src="${src}" style="max-width:100%;max-height:72vh;border-radius:10px;" alt="Ảnh ghi chú"></div>`);
                }
            });
        });

        el.querySelectorAll('[data-notes-img-del]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                captureNoteDraftFromDom();
                const cur = state.personalNotes.find((n) => n.id === state.activeNoteId);
                const idx = Number(btn.getAttribute('data-notes-img-del'));
                if (!cur || !Array.isArray(cur.images)) return;
                cur.images.splice(idx, 1);
                cur.updatedAt = Date.now();
                await savePersonalNotesPrefs();
                renderNotesView(el);
            });
        });
    }

    // ========================================================================
    // VIEW 5: ONBOARD CALENDAR (READ-ONLY NATIVE STAFF COLUMNS VIA GOBOOKING API)
    // ========================================================================

    function getHoustonTodayStr() {
        try {
            const parts = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'America/Chicago',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).formatToParts(new Date());
            const y = parts.find((p) => p.type === 'year')?.value;
            const m = parts.find((p) => p.type === 'month')?.value;
            const d = parts.find((p) => p.type === 'day')?.value;
            if (y && m && d) return `${y}-${m}-${d}`;
        } catch (_) {}
        return new Date().toISOString().slice(0, 10);
    }

    function getHoustonNowMinutes() {
        try {
            const parts = new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/Chicago',
                hour12: false,
                hour: '2-digit',
                minute: '2-digit'
            }).formatToParts(new Date());
            const h = Number(parts.find((p) => p.type === 'hour')?.value || 0);
            const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
            return (h % 24) * 60 + m;
        } catch (_) {
            const now = new Date();
            return now.getHours() * 60 + now.getMinutes();
        }
    }

    function shiftDateStr(dateStr, deltaDays) {
        const parts = String(dateStr || getHoustonTodayStr()).split('-').map(Number);
        const dt = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1));
        dt.setUTCDate(dt.getUTCDate() + deltaDays);
        return dt.toISOString().slice(0, 10);
    }

    function getDayOfWeekFromDateStr(dateStr) {
        const parts = String(dateStr || '').split('-').map(Number);
        if (parts.length !== 3) return new Date().getDay();
        return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay();
    }

    function parseTimeToMinutes(str) {
        const s = String(str || '').trim();
        const m = s.match(/(\d{1,2}):(\d{2})/);
        if (!m) return null;
        return Number(m[1]) * 60 + Number(m[2]);
    }

    function formatMinutesHHMM(mins) {
        const clamped = Math.max(0, Math.min(24 * 60, Math.round(mins)));
        const h = Math.floor(clamped / 60);
        const m = clamped % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    function formatMinutes12h(mins) {
        const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(mins)));
        const h24 = Math.floor(clamped / 60);
        const m = clamped % 60;
        const suffix = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 || 12;
        return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
    }

    function getOnboardApiConfig() {
        const raw = getPrivateUrl('onboard_api_config');
        if (!raw) return null;
        try {
            const cfg = JSON.parse(raw);
            if (!cfg || !cfg.clientId || !cfg.username || !cfg.password) return null;
            return {
                clientId: String(cfg.clientId).trim(),
                username: String(cfg.username).trim(),
                password: String(cfg.password),
                domain: String(cfg.domain || '').trim().replace(/\/+$/, ''),
                bookingWebUrl: String(cfg.bookingWebUrl || 'https://go-booking.gocheckin.net/').trim()
            };
        } catch (_) {
            return null;
        }
    }

    const ONBOARD_FETCH_LOG_STORAGE_KEY = 'wt4_onboard_fetch_log_v1';
    const ONBOARD_MON_POS_STORAGE_KEY = 'wt4_onboard_mon_pos_v1';
    const ONBOARD_AUTH_SESSION_KEY = 'wt4_onboard_auth_v1';
    const ONBOARD_FETCH_HISTORY_MAX = 10000;
    const ONBOARD_FETCH_PAGE_SIZE = 200;

    function normalizeDbOnboardFetchRow(row) {
        if (!row) return null;
        return {
            id: Number(row.id) || (Date.now() + Math.random()),
            dbId: Number(row.id) || null,
            at: row.created_at || new Date().toISOString(),
            userEmail: String(row.user_email || '').trim().toLowerCase(),
            userName: String(row.user_name || row.user_email || 'Ẩn danh').trim(),
            source: String(row.source || 'manual'),
            endpoint: String(row.endpoint || ''),
            label: String(row.label || describeOnboardEndpoint(row.endpoint)),
            status: Number(row.status) || 0,
            ok: row.ok !== false,
            durationMs: Math.max(0, Math.round(Number(row.duration_ms) || 0)),
            isOptimistic: false
        };
    }

    function getOnboardFetchStats() {
        if (state.onboardFetchStats) return state.onboardFetchStats;
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(ONBOARD_FETCH_LOG_STORAGE_KEY) || 'null');
        } catch (_) { saved = null; }
        const myEmail = String(state.realUser?.email || state.user?.email || '').trim().toLowerCase();
        const myName = String(state.realUser?.nickname || state.realUser?.full_name || state.user?.nickname || myEmail || 'Bạn').trim();
        const history = Array.isArray(saved?.history)
            ? saved.history.slice(0, ONBOARD_FETCH_PAGE_SIZE).map((h) => ({
                ...h,
                userEmail: String(h.userEmail || myEmail).trim().toLowerCase(),
                userName: String(h.userName || myName).trim()
            }))
            : [];
        const totalCount = Number.isFinite(Number(saved?.totalCount))
            ? Math.max(history.length, Number(saved.totalCount))
            : history.length;
        state.onboardFetchStats = {
            totalCount,
            sessionCount: 0,
            history
        };
        return state.onboardFetchStats;
    }

    function persistOnboardFetchStats() {
        if (state.onboardFetchTableReady) return; // DB is source of truth once wt3_onboard_fetch_logs exists
        const stats = getOnboardFetchStats();
        stats.history = stats.history.slice(0, ONBOARD_FETCH_PAGE_SIZE);
        try {
            localStorage.setItem(ONBOARD_FETCH_LOG_STORAGE_KEY, JSON.stringify({
                totalCount: stats.totalCount,
                history: stats.history
            }));
        } catch (_) { }
    }

    let summaryRefreshTimer = null;
    function scheduleOnboardSummaryRefresh(delayMs = 500) {
        if (!isManagerOrAdmin() || !state.onboardFetchTableReady) return;
        if (summaryRefreshTimer) clearTimeout(summaryRefreshTimer);
        summaryRefreshTimer = setTimeout(async () => {
            summaryRefreshTimer = null;
            try {
                const winSec = getActiveMonitorWindowSec();
                const res = await global.WebToolAPI.getOnboardFetchSummary(winSec);
                if (res.supported && res.summary) {
                    state.onboardFetchServerSummary = res.summary;
                    updateOnboardFetchMonitorUI();
                    const badgeEl = document.getElementById('ob-monitor-btn-badge');
                    if (badgeEl) badgeEl.textContent = String(res.summary.total);
                }
            } catch (_) { }
        }, delayMs);
    }

    async function loadTeamOnboardFetchLogs(force = false) {
        if (!isManagerOrAdmin()) return;
        try {
            const winSec = getActiveMonitorWindowSec();
            const [logsRes, sumRes] = await Promise.all([
                global.WebToolAPI.getOnboardFetchLogs(ONBOARD_FETCH_PAGE_SIZE, 0, state.onboardFetchUserFilter),
                global.WebToolAPI.getOnboardFetchSummary(winSec).catch(() => ({ supported: false, summary: null }))
            ]);
            if (logsRes.missingTable) {
                state.onboardFetchTableReady = false;
                state.onboardFetchTableMissing = true;
                state.onboardFetchServerSummary = null;
                updateOnboardFetchMonitorUI();
                return;
            }
            const prevSessionCount = state.onboardFetchStats?.sessionCount || 0;
            const rows = (logsRes.rows || []).map(normalizeDbOnboardFetchRow).filter(Boolean);
            state.onboardFetchTableReady = true;
            state.onboardFetchTableMissing = false;
            state.onboardFetchHasMore = Boolean(logsRes.hasMore);
            state.onboardFetchServerSummary = sumRes?.supported ? sumRes.summary : null;
            const totalCount = state.onboardFetchServerSummary ? state.onboardFetchServerSummary.total : rows.length;
            state.onboardFetchStats = {
                totalCount,
                sessionCount: prevSessionCount,
                history: rows
            };
            updateOnboardFetchMonitorUI();
            const badgeEl = document.getElementById('ob-monitor-btn-badge');
            if (badgeEl) badgeEl.textContent = String(totalCount);
        } catch (err) {
            if (force) toast(err.message || 'Không thể tải lịch sử fetch API.', 'error');
        }
    }

    async function loadMoreTeamOnboardFetchLogs() {
        if (!isManagerOrAdmin() || !state.onboardFetchTableReady) return;
        const stats = getOnboardFetchStats();
        const offset = stats.history.length;
        try {
            const res = await global.WebToolAPI.getOnboardFetchLogs(ONBOARD_FETCH_PAGE_SIZE, offset, state.onboardFetchUserFilter);
            const nextRows = (res.rows || []).map(normalizeDbOnboardFetchRow).filter(Boolean);
            const existingIds = new Set(stats.history.map((h) => h.dbId).filter(Boolean));
            nextRows.forEach((r) => {
                if (!r.dbId || !existingIds.has(r.dbId)) stats.history.push(r);
            });
            state.onboardFetchHasMore = Boolean(res.hasMore) && stats.history.length < ONBOARD_FETCH_HISTORY_MAX;
            state.onboardFetchRenderLimit = Math.max(state.onboardFetchRenderLimit, stats.history.length);
            updateOnboardFetchMonitorUI();
        } catch (err) {
            toast(err.message || 'Không thể tải thêm lịch sử fetch.', 'error');
        }
    }

    function handleIncomingOnboardFetchLog(rawRow) {
        if (!isManagerOrAdmin() || !rawRow) return;
        const item = normalizeDbOnboardFetchRow(rawRow);
        if (!item) return;
        state.onboardFetchTableReady = true;
        state.onboardFetchTableMissing = false;
        const stats = getOnboardFetchStats();

        // Deduplicate if already present by dbId
        if (item.dbId && stats.history.some((h) => h.dbId === item.dbId)) {
            return;
        }

        // Replace matching optimistic entry from current browser (within 15s) to avoid double counting
        const itemTs = Date.parse(item.at) || Date.now();
        const optIdx = stats.history.findIndex((h) =>
            h.isOptimistic &&
            h.userEmail === item.userEmail &&
            h.endpoint === item.endpoint &&
            Math.abs((Date.parse(h.at) || 0) - itemTs) <= 15000
        );
        const matchesFilter = !state.onboardFetchUserFilter || item.userEmail === state.onboardFetchUserFilter;
        if (optIdx >= 0) {
            stats.history[optIdx] = item;
        } else {
            if (matchesFilter) {
                stats.history.unshift(item);
                if (stats.history.length > ONBOARD_FETCH_HISTORY_MAX) {
                    stats.history = stats.history.slice(0, ONBOARD_FETCH_HISTORY_MAX);
                }
            }
            stats.sessionCount += 1;
            if (state.onboardFetchServerSummary) {
                state.onboardFetchServerSummary.total = Math.min(ONBOARD_FETCH_HISTORY_MAX, (state.onboardFetchServerSummary.total || 0) + 1);
                const list = state.onboardFetchServerSummary.byUser || [];
                const uRec = list.find((u) => String(u.email || '').toLowerCase() === item.userEmail);
                if (uRec) {
                    uRec.total = (Number(uRec.total) || 0) + 1;
                    uRec.inWindow = (Number(uRec.inWindow) || 0) + 1;
                    uRec.lastAt = item.at;
                } else {
                    list.push({
                        email: item.userEmail,
                        name: item.userName,
                        total: 1,
                        inWindow: 1,
                        lastAt: item.at
                    });
                }
            }
        }
        stats.totalCount = state.onboardFetchServerSummary
            ? state.onboardFetchServerSummary.total
            : stats.history.length;
        updateOnboardFetchMonitorUI();
        const badgeEl = document.getElementById('ob-monitor-btn-badge');
        if (badgeEl) badgeEl.textContent = String(stats.totalCount);
        scheduleOnboardSummaryRefresh(1500);
    }

    function describeOnboardEndpoint(path) {
        const p = String(path || '');
        if (p.includes('/list/resource')) return 'Danh sách NV';
        if (p.includes('/list/all')) {
            const m = p.match(/start_time=([^&]+)/);
            return m ? `Lịch hẹn (${decodeURIComponent(m[1])})` : 'Lịch hẹn';
        }
        if (p.includes('config.passcode')) return 'Passcode';
        if (p.includes('/user/form/login')) return 'Đăng nhập API';
        if (p.includes('dns.fast-boy.net')) return 'Lấy Domain DNS';
        return p.split('?')[0].slice(0, 36) || 'API Call';
    }

    function recordOnboardApiFetch({ source = 'manual', endpoint = '', label = '', status = 0, ok = true, durationMs = 0 } = {}) {
        const myEmail = String(state.realUser?.email || state.user?.email || '').trim().toLowerCase();
        const myName = String(state.realUser?.nickname || state.realUser?.full_name || state.user?.nickname || myEmail || 'Bạn').trim();
        const cleanLabel = label || describeOnboardEndpoint(endpoint);
        const cleanDur = Math.max(0, Math.round(Number(durationMs) || 0));

        // 1. Send to central Supabase table wt3_onboard_fetch_logs for ALL users (User, Manager, Admin)
        global.WebToolAPI?.logOnboardApiFetch?.({
            source,
            endpoint: String(endpoint || ''),
            label: cleanLabel,
            status: Number(status) || 0,
            ok: Boolean(ok),
            durationMs: cleanDur
        }).catch(() => { });

        // 2. Update local/optimistic view immediately (always mark isOptimistic so Realtime INSERT replaces instead of duplicating)
        const stats = getOnboardFetchStats();
        const matchesFilter = !state.onboardFetchUserFilter || myEmail === state.onboardFetchUserFilter;
        stats.sessionCount += 1;
        if (matchesFilter) {
            stats.history.unshift({
                id: Date.now() + Math.random(),
                dbId: null,
                at: new Date().toISOString(),
                userEmail: myEmail,
                userName: myName,
                source,
                endpoint: String(endpoint || ''),
                label: cleanLabel,
                status: Number(status) || 0,
                ok: Boolean(ok),
                durationMs: cleanDur,
                isOptimistic: true
            });
            if (stats.history.length > ONBOARD_FETCH_HISTORY_MAX) {
                stats.history = stats.history.slice(0, ONBOARD_FETCH_HISTORY_MAX);
            }
        }
        if (state.onboardFetchServerSummary) {
            state.onboardFetchServerSummary.total = Math.min(ONBOARD_FETCH_HISTORY_MAX, (state.onboardFetchServerSummary.total || 0) + 1);
            const list = state.onboardFetchServerSummary.byUser || [];
            const uRec = list.find((u) => String(u.email || '').toLowerCase() === myEmail);
            if (uRec) {
                uRec.total = (Number(uRec.total) || 0) + 1;
                uRec.inWindow = (Number(uRec.inWindow) || 0) + 1;
                uRec.lastAt = new Date().toISOString();
            } else if (myEmail) {
                list.push({ email: myEmail, name: myName, total: 1, inWindow: 1, lastAt: new Date().toISOString() });
            }
            stats.totalCount = state.onboardFetchServerSummary.total;
        } else {
            stats.totalCount = state.onboardFetchTableReady ? stats.history.length : (stats.totalCount + 1);
        }
        persistOnboardFetchStats();
        updateOnboardFetchMonitorUI();
        const badgeEl = document.getElementById('ob-monitor-btn-badge');
        if (badgeEl) badgeEl.textContent = String(state.onboardFetchTableReady ? stats.totalCount : stats.sessionCount);
    }

    async function clearOnboardFetchHistory() {
        if (state.onboardFetchTableReady) {
            await global.WebToolAPI.clearOnboardFetchLogs();
        }
        state.onboardFetchStats = { totalCount: 0, sessionCount: 0, history: [] };
        state.onboardFetchServerSummary = state.onboardFetchServerSummary
            ? { total: 0, inWindow: 0, windowSeconds: getActiveMonitorWindowSec(), byUser: [] }
            : null;
        state.onboardFetchHasMore = false;
        state.onboardFetchUserFilter = '';
        state.onboardFetchRenderLimit = ONBOARD_FETCH_PAGE_SIZE;
        try { localStorage.removeItem(ONBOARD_FETCH_LOG_STORAGE_KEY); } catch (_) { }
        updateOnboardFetchMonitorUI();
        const badgeEl = document.getElementById('ob-monitor-btn-badge');
        if (badgeEl) badgeEl.textContent = '0';
    }

    function formatOnboardIntervalLabel(sec) {
        const s = Number(sec) || 0;
        if (s <= 0) return 'Tắt tự động';
        if (s < 60) return `${s}s`;
        if (s % 60 === 0) return `${s / 60} phút`;
        return `${Math.floor(s / 60)}p ${s % 60}s`;
    }

    function formatFetchSourceBadge(source) {
        switch (source) {
            case 'auto': return { text: 'Tự động', cls: 'src-auto' };
            case 'manual': return { text: 'Thủ công', cls: 'src-manual' };
            case 'notify': return { text: 'Nhắc lịch', cls: 'src-notify' };
            case 'auth': return { text: 'Auth', cls: 'src-auth' };
            case 'init': return { text: 'Khởi tạo', cls: 'src-init' };
            default: return { text: source || 'API', cls: 'src-init' };
        }
    }

    function readOnboardMonPos() {
        try {
            const raw = JSON.parse(localStorage.getItem(ONBOARD_MON_POS_STORAGE_KEY) || 'null');
            if (raw && typeof raw === 'object') return raw;
        } catch (_) { }
        return {};
    }

    function saveOnboardMonPos(patch) {
        const next = { ...readOnboardMonPos(), ...patch };
        try {
            localStorage.setItem(ONBOARD_MON_POS_STORAGE_KEY, JSON.stringify(next));
        } catch (_) { }
    }

    function clampOnboardMonitorPosition(box) {
        if (!box) return;
        const rect = box.getBoundingClientRect();
        const margin = 10;
        const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
        const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
        const left = Math.max(margin, Math.min(rect.left, maxLeft));
        const top = Math.max(margin, Math.min(rect.top, maxTop));
        box.style.left = `${Math.round(left)}px`;
        box.style.top = `${Math.round(top)}px`;
        box.style.right = 'auto';
        box.style.bottom = 'auto';
    }

    function removeOnboardFetchMonitor() {
        if (state.onboardMonCountdownTimer) {
            clearInterval(state.onboardMonCountdownTimer);
            state.onboardMonCountdownTimer = null;
        }
        document.getElementById('wt-onboard-fetch-widget')?.remove();
    }

    function getActiveMonitorWindowSec() {
        const inp = document.getElementById('wt-ob-mon-interval-input');
        const inpVal = inp ? Number(inp.value) : NaN;
        if (Number.isFinite(inpVal) && inpVal > 0) return Math.min(3600, Math.round(inpVal));
        const cfgSec = Number(state.onboardFetchConfig?.intervalSeconds) || 0;
        return cfgSec > 0 ? cfgSec : 60;
    }

    function countOnboardFetchesInWindow(windowSec, userEmailFilter = '') {
        const stats = getOnboardFetchStats();
        const cutoff = Date.now() - Math.max(1, windowSec) * 1000;
        let localCount = 0;
        for (const item of stats.history) {
            const ts = Date.parse(item.at);
            if (!Number.isFinite(ts)) continue;
            if (ts < cutoff) break; // history is newest-first
            if (userEmailFilter && item.userEmail !== userEmailFilter) continue;
            localCount++;
        }
        // If loaded history page ended before cutoff (very busy team), use server RPC's exact window count
        const oldestLoadedTs = stats.history.length > 0 ? Date.parse(stats.history[stats.history.length - 1].at) : 0;
        const pageTruncatedWindow = state.onboardFetchHasMore && oldestLoadedTs >= cutoff;
        if (pageTruncatedWindow && state.onboardFetchServerSummary && Number(state.onboardFetchServerSummary.windowSeconds) === Number(windowSec)) {
            if (!userEmailFilter) {
                return Math.max(localCount, Number(state.onboardFetchServerSummary.inWindow) || 0);
            }
            const uRec = (state.onboardFetchServerSummary.byUser || []).find((u) => String(u.email || '').toLowerCase() === userEmailFilter);
            if (uRec) return Math.max(localCount, Number(uRec.inWindow) || 0);
        }
        return localCount;
    }

    function buildPerStaffFetchSummary(windowSec) {
        const stats = getOnboardFetchStats();
        const cutoff = Date.now() - Math.max(1, windowSec) * 1000;
        const localWinByEmail = new Map();
        const byUser = new Map();

        // Seed exact total counts from server RPC (covers all up to 10,000 rows)
        if (state.onboardFetchServerSummary && Array.isArray(state.onboardFetchServerSummary.byUser)) {
            const rpcMatchesWin = Number(state.onboardFetchServerSummary.windowSeconds) === Number(windowSec);
            state.onboardFetchServerSummary.byUser.forEach((u) => {
                const email = String(u.email || '').trim().toLowerCase();
                const key = email || String(u.name || 'unknown');
                byUser.set(key, {
                    email,
                    name: String(u.name || email || 'Ẩn danh').trim(),
                    total: Number(u.total) || 0,
                    inWindow: rpcMatchesWin ? (Number(u.inWindow) || 0) : 0,
                    lastAt: u.lastAt || ''
                });
            });
            // Overlay accurate live rolling-window count from loaded recent history
            for (const item of stats.history) {
                const ts = Date.parse(item.at);
                if (!Number.isFinite(ts) || ts < cutoff) break;
                const key = item.userEmail || item.userName || 'unknown';
                localWinByEmail.set(key, (localWinByEmail.get(key) || 0) + 1);
            }
            byUser.forEach((rec, key) => {
                if (localWinByEmail.has(key)) {
                    rec.inWindow = Math.max(rec.inWindow, localWinByEmail.get(key));
                } else if (!rpcMatchesWin) {
                    rec.inWindow = 0;
                }
            });
            return Array.from(byUser.values()).sort((a, b) => (b.inWindow - a.inWindow) || (b.total - a.total) || a.name.localeCompare(b.name, 'vi'));
        }

        for (const item of stats.history) {
            const key = item.userEmail || item.userName || 'unknown';
            if (!byUser.has(key)) {
                byUser.set(key, {
                    email: item.userEmail || '',
                    name: item.userName || item.userEmail || 'Ẩn danh',
                    total: 0,
                    inWindow: 0,
                    lastAt: item.at || ''
                });
            }
            const rec = byUser.get(key);
            rec.total += 1;
            const ts = Date.parse(item.at);
            if (Number.isFinite(ts) && ts >= cutoff) rec.inWindow += 1;
            if (!rec.name && item.userName) rec.name = item.userName;
        }
        return Array.from(byUser.values()).sort((a, b) => (b.inWindow - a.inWindow) || (b.total - a.total) || a.name.localeCompare(b.name, 'vi'));
    }

    function updateOnboardMonCountdownText() {
        const el = document.getElementById('wt-ob-mon-countdown');
        const pillCountdown = document.getElementById('wt-ob-mon-pill-cd');
        const winCountEl = document.querySelector('[data-ob-mon="window-count"]');
        const winLabelEl = document.querySelector('[data-ob-mon="window-label"]');

        const sec = Number(state.onboardFetchConfig?.intervalSeconds) || 0;
        let text = 'Đang tạm dừng';
        let shortText = 'Off';
        if (sec > 0 && state.onboardNextFetchAt > 0) {
            const rem = Math.max(0, Math.ceil((state.onboardNextFetchAt - Date.now()) / 1000));
            text = `Tiếp theo sau ${rem}s`;
            shortText = `${rem}s`;
        } else if (sec > 0) {
            text = `Mỗi ${formatOnboardIntervalLabel(sec)}`;
            shortText = `${sec}s`;
        }
        if (el) el.textContent = text;
        if (pillCountdown) pillCountdown.textContent = shortText;

        const windowSec = getActiveMonitorWindowSec();
        const windowCount = countOnboardFetchesInWindow(windowSec, state.onboardFetchUserFilter);
        if (winCountEl) winCountEl.textContent = `${windowCount} lần`;
        if (winLabelEl) {
            const suffix = state.onboardFetchUserFilter ? ' (đang lọc NV)' : '';
            winLabelEl.textContent = `Trong vòng ${formatOnboardIntervalLabel(windowSec)}${suffix}`;
        }

        // Keep per-user in-window badges fresh if currently viewing the By-Staff tab
        if (state.onboardFetchTab === 'by_user') {
            const staffRows = buildPerStaffFetchSummary(windowSec);
            const winLbl = formatOnboardIntervalLabel(windowSec);
            document.querySelectorAll('[data-ob-staff-win]').forEach((badge) => {
                const emailKey = badge.getAttribute('data-ob-staff-win');
                const found = staffRows.find((s) => (s.email || s.name) === emailKey);
                badge.textContent = `${found ? found.inWindow : 0} lần fetch / ${winLbl}`;
            });
        }
    }

    function updateOnboardFetchMonitorUI() {
        const box = document.getElementById('wt-onboard-fetch-widget');
        if (!box) return;
        const stats = getOnboardFetchStats();
        const cfg = state.onboardFetchConfig || { intervalSeconds: 60, updatedBy: '', updatedAt: 0 };
        const sec = Number(cfg.intervalSeconds) || 0;
        const windowSec = getActiveMonitorWindowSec();
        const staffSummary = buildPerStaffFetchSummary(windowSec);

        box.classList.toggle('is-collapsed', Boolean(state.onboardMonitorCollapsed));

        const totalEl = box.querySelector('[data-ob-mon="total"]');
        const totalLblEl = box.querySelector('[data-ob-mon="total-lbl"]');
        const staffCntEl = box.querySelector('[data-ob-mon="staff-count"]');
        const intervalEl = box.querySelector('[data-ob-mon="interval"]');
        const histCountEl = box.querySelector('[data-ob-mon="hist-count"]');
        const staffTabCntEl = box.querySelector('[data-ob-mon="staff-tab-count"]');
        const pillSumEl = box.querySelector('[data-ob-mon="pill-summary"]');
        const metaEl = box.querySelector('[data-ob-mon="meta"]');
        const noticeEl = box.querySelector('#wt-ob-mon-db-notice');
        const inp = box.querySelector('#wt-ob-mon-interval-input');

        const totalDisplayed = state.onboardFetchServerSummary
            ? state.onboardFetchServerSummary.total
            : stats.history.length;
        const maxLabel = ONBOARD_FETCH_HISTORY_MAX.toLocaleString('vi-VN');
        if (totalEl) totalEl.textContent = totalDisplayed.toLocaleString('vi-VN');
        if (totalLblEl) totalLblEl.textContent = state.onboardFetchTableReady ? `Toàn team (/${maxLabel})` : `Máy này (/${maxLabel})`;
        if (staffCntEl) staffCntEl.textContent = `${staffSummary.length} NV`;
        if (intervalEl) intervalEl.textContent = formatOnboardIntervalLabel(sec);
        if (histCountEl) histCountEl.textContent = `${totalDisplayed}/${maxLabel}`;
        if (staffTabCntEl) staffTabCntEl.textContent = String(staffSummary.length);
        if (pillSumEl) pillSumEl.textContent = `${totalDisplayed} lượt • ${staffSummary.length} NV`;

        if (noticeEl) {
            if (state.onboardFetchTableMissing) {
                noticeEl.classList.remove('hidden-el');
                noticeEl.textContent = '⚠ Chưa tạo bảng wt3_onboard_fetch_logs trên Supabase — đang tạm chỉ đếm trên máy bạn.';
            } else {
                noticeEl.classList.add('hidden-el');
            }
        }

        if (metaEl) {
            const updTime = cfg.updatedAt
                ? new Date(cfg.updatedAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
                : '';
            metaEl.textContent = cfg.updatedBy
                ? `Đang áp dụng toàn bộ user • Lưu bởi ${cfg.updatedBy}${updTime ? ` (${updTime})` : ''}`
                : 'Đang áp dụng mặc định cho toàn bộ user';
        }

        const displaySelectedSec = state.onboardIntervalDraft !== null ? state.onboardIntervalDraft : sec;
        if (inp && document.activeElement !== inp) {
            inp.value = String(displaySelectedSec);
        }
        box.querySelectorAll('[data-ob-mon-preset]').forEach((b) => {
            b.classList.toggle('wt-btn-primary', Number(b.getAttribute('data-ob-mon-preset')) === displaySelectedSec);
        });
        const saveBtnEl = box.querySelector('#wt-ob-mon-save-interval');
        if (saveBtnEl && saveBtnEl.dataset.saving !== '1') {
            const isDirty = state.onboardIntervalDraft !== null && state.onboardIntervalDraft !== sec;
            saveBtnEl.disabled = !isDirty;
            saveBtnEl.classList.toggle('wt-btn-primary', isDirty);
            saveBtnEl.classList.toggle('is-idle', !isDirty);
            saveBtnEl.textContent = '💾 Lưu tất cả';
        }

        box.querySelectorAll('[data-ob-mon-tab]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-ob-mon-tab') === state.onboardFetchTab);
        });

        // Filter indicator chip when viewing history filtered by a single staff member
        const filterBar = box.querySelector('#wt-ob-mon-user-filter-bar');
        if (filterBar) {
            if (state.onboardFetchUserFilter) {
                const matchedStaff = staffSummary.find((s) => s.email === state.onboardFetchUserFilter);
                const filterLabel = matchedStaff?.name || state.onboardFetchUserFilter;
                filterBar.classList.remove('hidden-el');
                filterBar.innerHTML = `
                    <span>Đang lọc theo: <b>${esc(filterLabel)}</b></span>
                    <button type="button" id="wt-ob-mon-clear-user-filter" class="wt-ob-mon-link-btn">✕ Hiện tất cả NV</button>
                `;
                filterBar.querySelector('#wt-ob-mon-clear-user-filter')?.addEventListener('click', () => {
                    state.onboardFetchUserFilter = '';
                    state.onboardFetchRenderLimit = ONBOARD_FETCH_PAGE_SIZE;
                    if (state.onboardFetchTableReady) loadTeamOnboardFetchLogs(false);
                    else updateOnboardFetchMonitorUI();
                });
            } else {
                filterBar.classList.add('hidden-el');
                filterBar.innerHTML = '';
            }
        }

        const listEl = box.querySelector('#wt-ob-mon-history');
        if (listEl) {
            if (state.onboardFetchTab === 'by_user') {
                if (staffSummary.length === 0) {
                    listEl.innerHTML = `<div class="wt-ob-mon-empty">Chưa có dữ liệu fetch từ nhân viên nào.</div>`;
                } else {
                    const maxTotal = Math.max(1, staffSummary[0].total);
                    const winLbl = formatOnboardIntervalLabel(windowSec);
                    listEl.innerHTML = staffSummary.map((st, idx) => {
                        const pct = Math.max(4, Math.round((st.total / maxTotal) * 100));
                        const lastD = st.lastAt ? new Date(st.lastAt) : null;
                        const lastTime = lastD && !isNaN(lastD.getTime())
                            ? lastD.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                            : '';
                        const staffKey = st.email || st.name;
                        const isFiltered = Boolean(st.email && state.onboardFetchUserFilter === st.email);
                        return `
                            <button type="button" class="wt-ob-mon-staff-row ${isFiltered ? 'is-selected' : ''}" data-ob-filter-user="${esc(st.email)}" title="Bấm để xem lịch sử fetch của ${esc(st.name)}${st.email ? ` (${st.email})` : ''}">
                                <div class="wt-ob-mon-staff-top">
                                    <span class="wt-ob-mon-idx">#${idx + 1}</span>
                                    <span class="wt-ob-mon-staff-name">${esc(st.name)}</span>
                                    <span class="wt-ob-mon-staff-win" data-ob-staff-win="${esc(staffKey)}">${st.inWindow} lần fetch / ${esc(winLbl)}</span>
                                    <span class="wt-ob-mon-staff-total">${st.total} lượt</span>
                                </div>
                                <div class="wt-ob-mon-staff-sub">
                                    <div class="wt-ob-mon-staff-bar"><div class="wt-ob-mon-staff-bar-fill" style="width:${pct}%;"></div></div>
                                    ${lastTime ? `<span class="wt-ob-mon-staff-last">${esc(lastTime)}</span>` : ''}
                                </div>
                            </button>
                        `;
                    }).join('');
                    listEl.querySelectorAll('[data-ob-filter-user]').forEach((btn) => {
                        btn.addEventListener('click', () => {
                            const email = btn.getAttribute('data-ob-filter-user') || '';
                            if (!email) return;
                            state.onboardFetchUserFilter = email;
                            state.onboardFetchTab = 'history';
                            state.onboardFetchRenderLimit = ONBOARD_FETCH_PAGE_SIZE;
                            if (state.onboardFetchTableReady) loadTeamOnboardFetchLogs(false);
                            else updateOnboardFetchMonitorUI();
                        });
                    });
                }
            } else {
                const filteredHistory = state.onboardFetchUserFilter
                    ? stats.history.filter((h) => h.userEmail === state.onboardFetchUserFilter)
                    : stats.history;
                if (filteredHistory.length === 0) {
                    listEl.innerHTML = `<div class="wt-ob-mon-empty">Chưa ghi nhận lượt fetch API nào.</div>`;
                } else {
                    const renderCap = Math.max(150, state.onboardFetchRenderLimit || 150);
                    const slice = filteredHistory.slice(0, renderCap);
                    const rowsHtml = slice.map((item, idx) => {
                        const d = new Date(item.at);
                        const timeStr = isNaN(d.getTime()) ? '' : d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                        const dateStr = isNaN(d.getTime()) ? '' : d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
                        const src = formatFetchSourceBadge(item.source);
                        const shortUser = String(item.userName || item.userEmail || '').split('@')[0];
                        return `
                            <div class="wt-ob-mon-row ${item.ok ? '' : 'is-err'}" title="${esc(`${item.userName || item.userEmail} • ${item.endpoint || item.label} • HTTP ${item.status || '?'} • ${item.durationMs}ms`)}">
                                <span class="wt-ob-mon-idx">#${idx + 1}</span>
                                <span class="wt-ob-mon-dot ${item.ok ? 'ok' : 'err'}"></span>
                                <span class="wt-ob-mon-time">${esc(timeStr)} <small>${esc(dateStr)}</small></span>
                                <span class="wt-ob-mon-user" title="${esc(item.userEmail || item.userName)}">${esc(shortUser)}</span>
                                <span class="wt-ob-mon-src ${src.cls}">${esc(src.text)}</span>
                                <span class="wt-ob-mon-lbl">${esc(item.label)}</span>
                                <span class="wt-ob-mon-ms">${item.durationMs}ms</span>
                            </div>
                        `;
                    }).join('');
                    const moreHtml = filteredHistory.length > slice.length
                        ? `<button type="button" id="wt-ob-mon-show-more" class="wt-btn wt-btn-sm" style="margin-top:4px;width:100%;font-size:11px;padding:4px 8px;">Xem thêm (${slice.length}/${filteredHistory.length})</button>`
                        : (state.onboardFetchTableReady && state.onboardFetchHasMore
                            ? `<button type="button" id="wt-ob-mon-load-more-db" class="wt-btn wt-btn-sm" style="margin-top:4px;width:100%;font-size:11px;padding:4px 8px;">⬇ Tải thêm từ Supabase (đã hiện ${slice.length})</button>`
                            : '');
                    listEl.innerHTML = rowsHtml + moreHtml;
                    listEl.querySelector('#wt-ob-mon-show-more')?.addEventListener('click', () => {
                        state.onboardFetchRenderLimit = renderCap + ONBOARD_FETCH_PAGE_SIZE;
                        updateOnboardFetchMonitorUI();
                    });
                    listEl.querySelector('#wt-ob-mon-load-more-db')?.addEventListener('click', async (ev) => {
                        const b = ev.currentTarget;
                        if (b) { b.disabled = true; b.textContent = 'Đang tải...'; }
                        await loadMoreTeamOnboardFetchLogs();
                    });
                }
            }
        }
        updateOnboardMonCountdownText();
    }

    function syncOnboardFetchMonitor() {
        const shouldShow = state.mounted && state.activeView === 'onboard' && isManagerOrAdmin() && state.onboardMonitorOpen;
        if (!shouldShow) {
            removeOnboardFetchMonitor();
            return;
        }
        let box = document.getElementById('wt-onboard-fetch-widget');
        if (box) {
            updateOnboardFetchMonitorUI();
            return;
        }

        const savedPos = readOnboardMonPos();
        if (typeof savedPos.collapsed === 'boolean') {
            state.onboardMonitorCollapsed = savedPos.collapsed;
        }

        box = document.createElement('div');
        box.id = 'wt-onboard-fetch-widget';
        box.className = `wt-ob-mon ${state.onboardMonitorCollapsed ? 'is-collapsed' : ''}`;
        box.innerHTML = `
            <div class="wt-ob-mon-header" id="wt-ob-mon-drag-handle" title="Kéo để di chuyển bảng">
                <div class="wt-ob-mon-title-wrap">
                    <span class="wt-ob-mon-grip">⠿</span>
                    <span class="wt-ob-mon-title">📡 Fetch API Onboard</span>
                    <span class="wt-ob-mon-role-tag">Admin/Manager</span>
                </div>
                <div class="wt-ob-mon-hdr-actions">
                    <button type="button" class="wt-ob-mon-hdr-btn" id="wt-ob-mon-reload-logs" title="Tải lại log từ Supabase">↻</button>
                    <button type="button" class="wt-ob-mon-hdr-btn" id="wt-ob-mon-collapse" title="Thu gọn / Mở rộng">${state.onboardMonitorCollapsed ? '+' : '–'}</button>
                    <button type="button" class="wt-ob-mon-hdr-btn" id="wt-ob-mon-close" title="Ẩn tạm bảng (mở lại ở thanh công cụ)">✕</button>
                </div>
            </div>

            <div class="wt-ob-mon-collapsed-bar">
                <span data-ob-mon="pill-summary">0 lượt • 0 NV</span>
                <span class="wt-ob-mon-pill-cd">⏱ <b id="wt-ob-mon-pill-cd">--</b></span>
            </div>

            <div class="wt-ob-mon-body">
                <div id="wt-ob-mon-db-notice" class="wt-ob-mon-db-notice hidden-el"></div>

                <div class="wt-ob-mon-kpis">
                    <div class="wt-ob-mon-kpi">
                        <div class="wt-ob-mon-kpi-val" data-ob-mon="total">0</div>
                        <div class="wt-ob-mon-kpi-lbl" data-ob-mon="total-lbl">Toàn team (/1000)</div>
                    </div>
                    <button type="button" class="wt-ob-mon-kpi wt-ob-mon-kpi-clickable" id="wt-ob-mon-kpi-staff-btn" title="Bấm để xem thống kê chi tiết từng nhân viên">
                        <div class="wt-ob-mon-kpi-val" data-ob-mon="staff-count">0 NV</div>
                        <div class="wt-ob-mon-kpi-lbl">Xem theo nhân viên ▾</div>
                    </button>
                    <div class="wt-ob-mon-kpi wt-ob-mon-kpi-window">
                        <div class="wt-ob-mon-kpi-val wt-ob-mon-kpi-accent" data-ob-mon="window-count">0 lần</div>
                        <div class="wt-ob-mon-kpi-lbl" data-ob-mon="window-label">Trong vòng 1 phút</div>
                    </div>
                    <div class="wt-ob-mon-kpi">
                        <div class="wt-ob-mon-kpi-val wt-ob-mon-kpi-accent" data-ob-mon="interval">60s</div>
                        <div class="wt-ob-mon-kpi-lbl" id="wt-ob-mon-countdown">Đang chờ...</div>
                    </div>
                </div>

                <div class="wt-ob-mon-config">
                    <div class="wt-row-between" style="gap:6px;margin-bottom:5px;">
                        <span class="wt-ob-mon-sec-title">⏱ Khoảng cách tự động fetch (Toàn bộ User)</span>
                        <button type="button" class="wt-btn wt-btn-sm" id="wt-ob-mon-fetch-now" style="padding:2px 7px;font-size:11px;" title="Gọi fetch ngay lập tức">⚡ Fetch ngay</button>
                    </div>
                    <div class="wt-ob-mon-presets">
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="30">30s</button>
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="60">1p</button>
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="120">2p</button>
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="300">5p</button>
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="600">10p</button>
                        <button type="button" class="wt-btn wt-btn-sm" data-ob-mon-preset="0" title="Tắt tự động fetch (chỉ fetch khi mở hoặc bấm Làm mới)">Tắt</button>
                    </div>
                    <div class="wt-ob-mon-input-row">
                        <input type="number" id="wt-ob-mon-interval-input" class="wt-input" min="0" max="3600" step="5" placeholder="Giây (15-3600, 0=Tắt)" value="${esc(state.onboardFetchConfig?.intervalSeconds ?? 60)}">
                        <span style="font-size:11.5px;color:var(--wt-text-muted);flex-shrink:0;">giây</span>
                        <button type="button" id="wt-ob-mon-save-interval" class="wt-btn wt-btn-sm wt-ob-mon-save-btn is-idle" style="flex-shrink:0;" disabled>💾 Lưu tất cả</button>
                    </div>
                    <div class="wt-ob-mon-meta" data-ob-mon="meta"></div>
                </div>

                <div class="wt-ob-mon-hist-wrap">
                    <div class="wt-ob-mon-subtabs-row">
                        <div class="wt-ob-mon-subtabs">
                            <button type="button" class="wt-ob-mon-tab active" data-ob-mon-tab="history">🕒 Lịch sử (<span data-ob-mon="hist-count">0/1000</span>)</button>
                            <button type="button" class="wt-ob-mon-tab" data-ob-mon-tab="by_user">👥 Theo NV (<span data-ob-mon="staff-tab-count">0</span>)</button>
                        </div>
                        <button type="button" id="wt-ob-mon-clear-hist" class="wt-ob-mon-link-btn" title="Xóa toàn bộ lịch sử fetch API">🗑 Xóa</button>
                    </div>
                    <div id="wt-ob-mon-user-filter-bar" class="wt-ob-mon-filter-bar hidden-el"></div>
                    <div class="wt-ob-mon-history" id="wt-ob-mon-history"></div>
                </div>
            </div>
        `;

        document.body.appendChild(box);

        // Apply saved position or default bottom-right above dock
        if (Number.isFinite(savedPos.left) && Number.isFinite(savedPos.top)) {
            box.style.left = `${savedPos.left}px`;
            box.style.top = `${savedPos.top}px`;
            box.style.right = 'auto';
            box.style.bottom = 'auto';
            clampOnboardMonitorPosition(box);
        }

        // Smooth dragging by header (pointer events support mouse + touch)
        const handle = box.querySelector('#wt-ob-mon-drag-handle');
        let dragState = null;
        handle?.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button')) return;
            const rect = box.getBoundingClientRect();
            dragState = {
                pointerId: e.pointerId,
                offsetX: e.clientX - rect.left,
                offsetY: e.clientY - rect.top
            };
            box.classList.add('is-dragging');
            try { handle.setPointerCapture(e.pointerId); } catch (_) { }
            e.preventDefault();
        });
        handle?.addEventListener('pointermove', (e) => {
            if (!dragState || e.pointerId !== dragState.pointerId) return;
            const rect = box.getBoundingClientRect();
            const margin = 8;
            const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
            const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
            const nextLeft = Math.max(margin, Math.min(e.clientX - dragState.offsetX, maxLeft));
            const nextTop = Math.max(margin, Math.min(e.clientY - dragState.offsetY, maxTop));
            box.style.left = `${Math.round(nextLeft)}px`;
            box.style.top = `${Math.round(nextTop)}px`;
            box.style.right = 'auto';
            box.style.bottom = 'auto';
        });
        const finishDrag = (e) => {
            if (!dragState || e.pointerId !== dragState.pointerId) return;
            dragState = null;
            box.classList.remove('is-dragging');
            const rect = box.getBoundingClientRect();
            saveOnboardMonPos({ left: Math.round(rect.left), top: Math.round(rect.top) });
        };
        handle?.addEventListener('pointerup', finishDrag);
        handle?.addEventListener('pointercancel', finishDrag);

        // Reload logs from Supabase
        box.querySelector('#wt-ob-mon-reload-logs')?.addEventListener('click', () => {
            loadTeamOnboardFetchLogs(true);
        });

        // Collapse / Expand
        box.querySelector('#wt-ob-mon-collapse')?.addEventListener('click', () => {
            state.onboardMonitorCollapsed = !state.onboardMonitorCollapsed;
            saveOnboardMonPos({ collapsed: state.onboardMonitorCollapsed });
            const btn = box.querySelector('#wt-ob-mon-collapse');
            if (btn) btn.textContent = state.onboardMonitorCollapsed ? '+' : '–';
            box.classList.toggle('is-collapsed', state.onboardMonitorCollapsed);
            setTimeout(() => clampOnboardMonitorPosition(box), 0);
        });

        // Close
        box.querySelector('#wt-ob-mon-close')?.addEventListener('click', () => {
            state.onboardMonitorOpen = false;
            removeOnboardFetchMonitor();
            document.getElementById('ob-monitor-toggle-btn')?.classList.remove('wt-btn-primary');
        });

        // Quick jump to By-Staff tab when clicking the Staff KPI card
        box.querySelector('#wt-ob-mon-kpi-staff-btn')?.addEventListener('click', () => {
            state.onboardFetchTab = state.onboardFetchTab === 'by_user' ? 'history' : 'by_user';
            updateOnboardFetchMonitorUI();
        });

        // Sub-tabs: History vs By-Staff
        box.querySelectorAll('[data-ob-mon-tab]').forEach((b) => {
            b.addEventListener('click', () => {
                state.onboardFetchTab = b.getAttribute('data-ob-mon-tab') || 'history';
                updateOnboardFetchMonitorUI();
            });
        });

        // Presets populate input & immediately update rolling-window stat box (preserved until Save)
        box.querySelectorAll('[data-ob-mon-preset]').forEach((b) => {
            b.addEventListener('click', () => {
                const val = Number(b.getAttribute('data-ob-mon-preset'));
                state.onboardIntervalDraft = val;
                const inp = box.querySelector('#wt-ob-mon-interval-input');
                if (inp) inp.value = String(val);
                updateOnboardFetchMonitorUI();
                scheduleOnboardSummaryRefresh(250);
            });
        });

        box.querySelector('#wt-ob-mon-interval-input')?.addEventListener('input', (e) => {
            const v = Number(e.target.value);
            state.onboardIntervalDraft = e.target.value.trim() === '' || !Number.isFinite(v) ? null : v;
            const curSec = Number(state.onboardFetchConfig?.intervalSeconds) || 0;
            box.querySelectorAll('[data-ob-mon-preset]').forEach((x) => {
                x.classList.toggle('wt-btn-primary', Number(x.getAttribute('data-ob-mon-preset')) === v);
            });
            const saveBtnEl = box.querySelector('#wt-ob-mon-save-interval');
            if (saveBtnEl && saveBtnEl.dataset.saving !== '1') {
                const isDirty = state.onboardIntervalDraft !== null && state.onboardIntervalDraft !== curSec;
                saveBtnEl.disabled = !isDirty;
                saveBtnEl.classList.toggle('wt-btn-primary', isDirty);
                saveBtnEl.classList.toggle('is-idle', !isDirty);
                saveBtnEl.textContent = '💾 Lưu tất cả';
            }
            updateOnboardMonCountdownText();
            scheduleOnboardSummaryRefresh(450);
        });

        // Save global fetch interval to Supabase wt3_app_settings (applies to ALL users via Realtime)
        box.querySelector('#wt-ob-mon-save-interval')?.addEventListener('click', async () => {
            const inp = box.querySelector('#wt-ob-mon-interval-input');
            const saveBtn = box.querySelector('#wt-ob-mon-save-interval');
            const rawVal = Number(inp?.value);
            if (!Number.isFinite(rawVal) || rawVal < 0 || (rawVal > 0 && rawVal < 15) || rawVal > 3600) {
                toast('Nhập 0 (tắt) hoặc từ 15 đến 3600 giây.', 'warning');
                return;
            }
            if (saveBtn) { saveBtn.dataset.saving = '1'; saveBtn.disabled = true; saveBtn.textContent = 'Đang lưu...'; }
            try {
                const saved = await global.WebToolAPI.setOnboardFetchConfig(rawVal);
                state.onboardFetchConfig = saved;
                state.onboardIntervalDraft = null;
                startOnboardAutoFetchTimer();
                if (saveBtn) saveBtn.dataset.saving = '0';
                updateOnboardFetchMonitorUI();
                toast(
                    saved.intervalSeconds === 0
                        ? 'Đã tắt tự động fetch Lịch Onboard cho toàn bộ user.'
                        : `Đã đặt chu kỳ fetch Lịch Onboard: ${formatOnboardIntervalLabel(saved.intervalSeconds)} (áp dụng toàn bộ user).`,
                    'success'
                );
            } catch (err) {
                toast(err.message || 'Không thể lưu cấu hình fetch Onboard.', 'error');
                if (saveBtn) { saveBtn.dataset.saving = '0'; updateOnboardFetchMonitorUI(); }
            }
        });

        // Manual immediate fetch
        box.querySelector('#wt-ob-mon-fetch-now')?.addEventListener('click', () => {
            loadOnboardCalendarData(state.onboardDate, true, { source: 'manual', silent: false });
        });

        // Clear history (DB for team or local fallback)
        box.querySelector('#wt-ob-mon-clear-hist')?.addEventListener('click', async () => {
            try {
                await clearOnboardFetchHistory();
                toast(state.onboardFetchTableReady ? 'Đã xóa toàn bộ lịch sử fetch API của team.' : 'Đã xóa lịch sử fetch API trên trình duyệt này.', 'info');
            } catch (err) {
                toast(err.message || 'Không thể xóa lịch sử fetch API.', 'error');
            }
        });

        // Ensure latest team logs from Supabase are loaded on open
        if (!state.onboardFetchTableReady && !state.onboardFetchTableMissing) {
            loadTeamOnboardFetchLogs(false);
        }

        updateOnboardFetchMonitorUI();

        if (!state.onboardMonCountdownTimer) {
            state.onboardMonCountdownTimer = setInterval(updateOnboardMonCountdownText, 1000);
        }
    }

    function startOnboardAutoFetchTimer() {
        if (state.onboardAutoFetchTimer) {
            clearInterval(state.onboardAutoFetchTimer);
            state.onboardAutoFetchTimer = null;
        }
        const sec = Number(state.onboardFetchConfig?.intervalSeconds);
        const intervalSec = Number.isFinite(sec) ? sec : 60;
        if (intervalSec <= 0) {
            state.onboardNextFetchAt = 0;
            updateOnboardMonCountdownText();
            return;
        }
        const intervalMs = Math.max(15, Math.min(3600, intervalSec)) * 1000;
        state.onboardNextFetchAt = Date.now() + intervalMs;
        updateOnboardMonCountdownText();

        state.onboardAutoFetchTimer = setInterval(async () => {
            state.onboardNextFetchAt = Date.now() + intervalMs;
            updateOnboardMonCountdownText();
            if (!state.mounted || !getOnboardApiConfig()) return;
            try {
                if (state.activeView === 'onboard') {
                    if (!state.onboardLoading) {
                        await loadOnboardCalendarData(state.onboardDate, true, { source: 'auto', silent: true });
                    }
                    // If currently viewing another date, still check today's personal reminders
                    if (state.onboardDate !== getHoustonTodayStr()) {
                        await checkMyOnboardNotifications(true, { source: 'auto' });
                    }
                } else {
                    await checkMyOnboardNotifications(true, { source: 'auto' });
                }
                updateBadges();
            } catch (_) { }
        }, intervalMs);
    }

    let onboardAuthInFlight = null;

    async function ensureOnboardAuth(forceRelogin = false) {
        const cfg = getOnboardApiConfig();
        if (!cfg) {
            throw new Error('Chưa cấu hình onboard_api_config trong bảng wt3_app_settings trên Supabase.');
        }
        if (!forceRelogin && state.onboardAuth && state.onboardAuth.token) {
            return state.onboardAuth;
        }
        // Reuse cached session token across page reloads to avoid redundant DNS + Login API calls
        if (!forceRelogin) {
            try {
                const cached = JSON.parse(sessionStorage.getItem(ONBOARD_AUTH_SESSION_KEY) || 'null');
                if (cached && cached.token && cached.domain && cached.clientId === cfg.clientId) {
                    state.onboardAuth = cached;
                    return state.onboardAuth;
                }
            } catch (_) { }
        } else {
            try { sessionStorage.removeItem(ONBOARD_AUTH_SESSION_KEY); } catch (_) { }
        }
        if (!forceRelogin && onboardAuthInFlight) {
            return onboardAuthInFlight;
        }

        const runAuth = async () => {
            let domain = cfg.domain;
            if (!domain) {
                const t0 = performance.now();
                const dnsRes = await fetch(`https://dns.fast-boy.net/site/get-info?id=${encodeURIComponent(cfg.clientId)}&type=new`);
                recordOnboardApiFetch({
                    source: 'auth',
                    endpoint: 'https://dns.fast-boy.net/site/get-info',
                    label: 'Lấy Domain DNS',
                    status: dnsRes.status,
                    ok: dnsRes.ok,
                    durationMs: performance.now() - t0
                });
                const dnsJson = await dnsRes.json();
                domain = String(dnsJson?.result?.data?.domain || '').trim().replace(/\/+$/, '');
            }
            if (!domain) {
                throw new Error('Không lấy được domain API của GoBooking.');
            }

            const body = new URLSearchParams({
                username: cfg.username,
                password: cfg.password
            }).toString();

            const tLogin = performance.now();
            const loginRes = await fetch(`${domain}/v1/user/form/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'G-ClientID': cfg.clientId
                },
                body
            });
            const loginJson = await loginRes.json();
            const token = loginJson?.result?.data?.access_token;
            recordOnboardApiFetch({
                source: 'auth',
                endpoint: '/v1/user/form/login',
                label: 'Đăng nhập API',
                status: loginRes.status,
                ok: Boolean(loginRes.ok && token),
                durationMs: performance.now() - tLogin
            });
            if (!loginRes.ok || !token) {
                throw new Error(loginJson?.result?.message || loginJson?.message || 'Đăng nhập API GoBooking thất bại.');
            }

            state.onboardAuth = {
                token,
                domain,
                clientId: cfg.clientId,
                bookingWebUrl: cfg.bookingWebUrl
            };
            try { sessionStorage.setItem(ONBOARD_AUTH_SESSION_KEY, JSON.stringify(state.onboardAuth)); } catch (_) { }
            return state.onboardAuth;
        };

        onboardAuthInFlight = runAuth().finally(() => {
            onboardAuthInFlight = null;
        });
        return onboardAuthInFlight;
    }

    function buildOnboardExternalUrl() {
        if (state.onboardAuth && state.onboardAuth.token) {
            const base = state.onboardAuth.bookingWebUrl.replace(/\?.*$/, '');
            return `${base}?token=${encodeURIComponent(state.onboardAuth.token)}&id=${encodeURIComponent(state.onboardAuth.clientId)}&domain=${encodeURIComponent(state.onboardAuth.domain)}`;
        }
        return getPrivateUrl('onboard_v3_url') || getPrivateUrl('onboard_v2_url') || '';
    }

    async function onboardApiGet(path, allowRetry = true, meta = {}) {
        const auth = await ensureOnboardAuth(false);
        const t0 = performance.now();
        let res;
        try {
            res = await fetch(`${auth.domain}${path}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${auth.token}`,
                    'G-ClientID': auth.clientId
                }
            });
        } catch (netErr) {
            recordOnboardApiFetch({
                source: meta.source || 'manual',
                endpoint: path,
                label: meta.label || describeOnboardEndpoint(path),
                status: 0,
                ok: false,
                durationMs: performance.now() - t0
            });
            throw netErr;
        }
        recordOnboardApiFetch({
            source: meta.source || 'manual',
            endpoint: path,
            label: meta.label || describeOnboardEndpoint(path),
            status: res.status,
            ok: res.ok,
            durationMs: performance.now() - t0
        });
        if ((res.status === 401 || res.status === 403) && allowRetry) {
            await ensureOnboardAuth(true);
            return onboardApiGet(path, false, meta);
        }
        const json = await res.json();
        if (!res.ok) {
            throw new Error(json?.message || json?.result?.message || `HTTP ${res.status}`);
        }
        return json;
    }

    async function fetchGoBookingPasscode() {
        try {
            if (getOnboardApiConfig()) {
                const pcJson = await onboardApiGet('/v1/settings/key-storage/get?key=config.passcode', true, { source: 'init', label: 'Passcode' });
                const val = pcJson?.result?.data?.value;
                if (val) {
                    state.passcode = String(val);
                    const btn = document.getElementById('onboard-passcode-btn');
                    if (btn) btn.textContent = `🔑 Passcode: ${state.passcode}`;
                    return;
                }
            }
        } catch (_) {}

        const passcodeApiUrl = getPrivateUrl('passcode_api_url');
        if (!passcodeApiUrl) {
            state.passcode = 'Chưa cấu hình';
            const btn = document.getElementById('onboard-passcode-btn');
            if (btn) btn.textContent = `🔑 Passcode: ${state.passcode}`;
            return;
        }
        try {
            const res = await fetch(passcodeApiUrl);
            const data = await res.json();
            state.passcode = data?.passcode || data?.data?.passcode || 'Không lấy được';
        } catch (_) {
            state.passcode = 'Không lấy được';
        }
        const btn = document.getElementById('onboard-passcode-btn');
        if (btn) btn.textContent = `🔑 Passcode: ${state.passcode}`;
    }

    async function loadOnboardCalendarData(dateStr, forceReload = false, opts = {}) {
        const targetDate = dateStr || state.onboardDate || getHoustonTodayStr();
        state.onboardDate = targetDate;

        if (!forceReload && state.onboardLoadedDate === targetDate && state.onboardResources.length > 0) {
            return;
        }

        const source = opts.source || (forceReload ? 'manual' : 'init');
        const isSilent = Boolean(opts.silent && state.onboardResources.length > 0 && state.onboardLoadedDate === targetDate);
        const prevBoard = document.getElementById('wt-ob-board-wrap');
        const savedScrollTop = isSilent && prevBoard ? prevBoard.scrollTop : null;
        const savedScrollLeft = isSilent && prevBoard ? prevBoard.scrollLeft : null;

        state.onboardLoading = !isSilent;
        if (!isSilent) {
            state.onboardError = '';
            if (state.activeView === 'onboard') renderActiveView();
        }

        try {
            await ensureOnboardAuth(false);
            const hasCachedResourcesForDate = state.onboardLoadedDate === targetDate && state.onboardResources.length > 0;
            const needResources = !(source === 'auto' && hasCachedResourcesForDate);
            const needPasscode = state.passcode === '...' || (source === 'manual' && forceReload);

            const [resJson, apptJson, pcJson] = await Promise.all([
                needResources
                    ? onboardApiGet(`/v1/appointment/appointment/list/resource?start_time=${encodeURIComponent(targetDate)}&type=1d`, true, { source })
                    : Promise.resolve(null),
                onboardApiGet(`/v1/appointment/appointment/list/all?type=1d&start_time=${encodeURIComponent(targetDate)}&status=confirmed,done,canceled,scheduled`, true, { source }),
                needPasscode
                    ? onboardApiGet('/v1/settings/key-storage/get?key=config.passcode', true, { source }).catch(() => null)
                    : Promise.resolve(null)
            ]);

            if (needResources) {
                const resources = Array.isArray(resJson?.result?.data) ? resJson.result.data : [];
                resources.sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0));
                state.onboardResources = resources;
            }
            const appointments = Array.isArray(apptJson?.result?.data) ? apptJson.result.data : [];
            state.onboardAppointments = appointments;
            state.onboardLoadedDate = targetDate;
            state.onboardError = '';
            state.onboardLastUpdated = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            const pcVal = pcJson?.result?.data?.value;
            if (pcVal) state.passcode = String(pcVal);

            // Reuse today's fetched appointments for personal notifications without making a duplicate API call
            if (targetDate === getHoustonTodayStr()) {
                processMyOnboardAppointments(appointments, targetDate);
            }
        } catch (err) {
            if (!isSilent) {
                state.onboardError = err.message || 'Không thể tải dữ liệu Lịch Onboard.';
            }
        } finally {
            state.onboardLoading = false;
            if (state.activeView === 'onboard') {
                renderActiveView();
                if (savedScrollTop !== null || savedScrollLeft !== null) {
                    const nextBoard = document.getElementById('wt-ob-board-wrap');
                    if (nextBoard) {
                        if (savedScrollTop !== null) nextBoard.scrollTop = savedScrollTop;
                        if (savedScrollLeft !== null) nextBoard.scrollLeft = savedScrollLeft;
                    }
                }
            }
        }
    }

    function layoutColumnEvents(events) {
        const sorted = [...events].sort((a, b) => a._startMin - b._startMin || (b._endMin - b._startMin) - (a._endMin - a._startMin));
        const clusters = [];
        let activeCluster = [];
        let clusterEnd = -1;

        sorted.forEach((ev) => {
            if (activeCluster.length === 0 || ev._startMin < clusterEnd) {
                activeCluster.push(ev);
                clusterEnd = Math.max(clusterEnd, ev._endMin);
            } else {
                clusters.push(activeCluster);
                activeCluster = [ev];
                clusterEnd = ev._endMin;
            }
        });
        if (activeCluster.length) clusters.push(activeCluster);

        const positioned = [];
        clusters.forEach((cluster) => {
            const cols = [];
            cluster.forEach((ev) => {
                let colIdx = cols.findIndex((endMin) => endMin <= ev._startMin);
                if (colIdx === -1) {
                    colIdx = cols.length;
                    cols.push(ev._endMin);
                } else {
                    cols[colIdx] = ev._endMin;
                }
                ev._col = colIdx;
            });
            const totalCols = Math.max(1, cols.length);
            cluster.forEach((ev) => {
                ev._totalCols = totalCols;
                positioned.push(ev);
            });
        });
        return positioned;
    }

    function getMyOnboardIdentity() {
        const prefs = state.user?.ui_preferences || {};
        const staffId = String(prefs.onboardStaffId || '').trim();
        const staffName = String(prefs.onboardStaffName || '').trim();
        const notify60m = prefs.onboardNotify60m !== false;
        const notify5m = prefs.onboardNotify5m !== false;
        const notifyNow = prefs.onboardNotifyNow !== false;
        return { staffId, staffName, notify60m, notify5m, notifyNow };
    }

    const NOTIF_SOUND_LS_KEY = 'wt4_notif_sound_v1';
    let _wtAudioCtx = null;

    function getNotifSoundPrefs() {
        const up = state.user?.ui_preferences || {};
        let ls = null;
        try {
            const raw = localStorage.getItem(NOTIF_SOUND_LS_KEY);
            if (raw) ls = JSON.parse(raw);
        } catch (_) { }
        const enabled = typeof up.notifSoundEnabled === 'boolean'
            ? up.notifSoundEnabled
            : (typeof ls?.enabled === 'boolean' ? ls.enabled : true);
        const style = ['chime', 'bell', 'urgent'].includes(up.notifSoundStyle)
            ? up.notifSoundStyle
            : (['chime', 'bell', 'urgent'].includes(ls?.style) ? ls.style : 'chime');
        return { enabled, style };
    }

    async function saveNotifSoundPrefs(patch) {
        const cur = getNotifSoundPrefs();
        const next = {
            enabled: typeof patch?.enabled === 'boolean' ? patch.enabled : cur.enabled,
            style: ['chime', 'bell', 'urgent'].includes(patch?.style) ? patch.style : cur.style
        };
        try { localStorage.setItem(NOTIF_SOUND_LS_KEY, JSON.stringify(next)); } catch (_) { }
        if (state.user) {
            state.user.ui_preferences = {
                ...(state.user.ui_preferences || {}),
                notifSoundEnabled: next.enabled,
                notifSoundStyle: next.style
            };
        }
        if (state.realUser && !isViewingAs() && global.WebToolAPI?.updateUiPreferences) {
            try {
                const merged = await global.WebToolAPI.updateUiPreferences({
                    notifSoundEnabled: next.enabled,
                    notifSoundStyle: next.style
                });
                if (state.user) state.user.ui_preferences = merged;
                if (state.realUser) state.realUser.ui_preferences = merged;
            } catch (err) {
                console.warn('Could not sync notification sound prefs:', err);
            }
        }
        return next;
    }

    function playNotificationSound(styleOverride, forcePlay = false) {
        const prefs = getNotifSoundPrefs();
        if (!forcePlay && !prefs.enabled) return;
        const style = styleOverride || prefs.style || 'chime';
        try {
            const AudioCtx = global.AudioContext || global.webkitAudioContext;
            if (!AudioCtx) return;
            if (!_wtAudioCtx) _wtAudioCtx = new AudioCtx();
            if (_wtAudioCtx.state === 'suspended') {
                _wtAudioCtx.resume().catch(() => { });
            }
            const ctx = _wtAudioCtx;
            const now = ctx.currentTime + 0.02;

            const scheduleTone = (freq, startOffset, duration, type = 'sine', peakGain = 0.18) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, now + startOffset);
                gain.gain.setValueAtTime(0.0001, now + startOffset);
                gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + startOffset);
                osc.stop(now + startOffset + duration + 0.03);
            };

            if (style === 'bell') {
                // Bright triple-chime bell (C6 -> E6 -> G6)
                scheduleTone(1046.5, 0.00, 0.35, 'triangle', 0.22);
                scheduleTone(1318.5, 0.12, 0.38, 'triangle', 0.22);
                scheduleTone(1568.0, 0.24, 0.55, 'sine', 0.24);
            } else if (style === 'urgent') {
                // Crisp double-alert beep (A5 -> A5 -> C6)
                scheduleTone(880, 0.00, 0.14, 'square', 0.11);
                scheduleTone(880, 0.18, 0.14, 'square', 0.11);
                scheduleTone(1174.7, 0.36, 0.28, 'triangle', 0.20);
            } else {
                // Default gentle two-tone chime (E5 -> A5)
                scheduleTone(659.25, 0.00, 0.32, 'sine', 0.20);
                scheduleTone(880.00, 0.14, 0.48, 'sine', 0.22);
            }
        } catch (_) { }
    }

    function pushOnboardAlert(title, body, targetView = 'onboard') {
        const item = { id: Date.now() + Math.random(), title, body, at: new Date().toISOString() };
        state.myOnboardAlerts = [item, ...(state.myOnboardAlerts || [])].slice(0, 20);
        updateBadges();
        toast(`${title}: ${body}`, 'info');
        playNotificationSound();
        try {
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
                const n = new Notification(title, {
                    body,
                    icon: 'image/logo icon/Logo192.jpg'
                });
                n.onclick = () => {
                    window.focus();
                    navigate(targetView || 'onboard');
                    n.close();
                };
            }
        } catch (_) {}
    }

    function isEventForMyStaff(raw, identity) {
        if (!identity.staffId && !identity.staffName) return false;
        const isBlock =
            String(raw.rendering || '').toLowerCase() === 'background' ||
            (!raw.customer && raw.service_id == null && !raw.status);
        if (isBlock) return false;
        if (identity.staffId && String(raw.resourceId ?? raw?.staff?.user_id ?? '') === identity.staffId) return true;
        if (identity.staffName) {
            const target = identity.staffName.toLowerCase();
            const sName = String(raw?.staff?.name || '').trim().toLowerCase();
            if (sName && sName === target) return true;
        }
        return false;
    }

    function processMyOnboardAppointments(allRows, today) {
        const identity = getMyOnboardIdentity();
        if (!identity.staffId && !identity.staffName) return;
        const myRows = (allRows || []).filter((r) => isEventForMyStaff(r, identity));
        const nowMin = getHoustonNowMinutes();

        // Store today's appointments for the Notifications modal (with _startMin/_endMin/_status/_staffTitle for click-to-view)
        state.myTodayOnboardEvents = myRows.map((r) => {
            const startMin = parseTimeToMinutes(r.start) ?? 0;
            const dur = Number(r?.services?.duration || r.duration || 30);
            const endMin = parseTimeToMinutes(r.end) ?? (startMin + (Number.isFinite(dur) && dur > 0 ? dur : 30));
            return Object.assign({}, r, {
                _startMin: startMin,
                _endMin: endMin > startMin ? endMin : startMin + 30,
                _status: String(r.status || 'confirmed').toLowerCase(),
                _staffTitle: r?.staff?.name || identity.staffName || ''
            });
        }).sort((a, b) => a._startMin - b._startMin);
        state.myTodayOnboardDate = today;

        const prevSnap = state.onboardAlertSnapshot && state.onboardAlertSnapshot.date === today
            ? state.onboardAlertSnapshot.map
            : null;

        const nextMap = new Map();
        myRows.forEach((r) => {
            const key = `${r.id}_${r.child_appointment_id || r.id}`;
            const startMin = parseTimeToMinutes(r.start) ?? 0;
            const status = String(r.status || 'confirmed').toLowerCase();
            const cust = r?.customer?.full_name || r.title || 'Khách hàng';
            const svc = r?.services?.name || '';
            nextMap.set(key, { key, startMin, status, cust, svc, start: r.start });

            // Detect new or changed Onboard appointments compared to previous snapshot -> push to Bell!
            if (prevSnap) {
                const prev = prevSnap.get(key);
                const detailText = `${formatMinutes12h(startMin)} CT — ${cust}${svc ? ` (${svc})` : ''}`;
                if (!prev && (status === 'confirmed' || status === 'scheduled')) {
                    pushOnboardAlert('📅 Có lịch Onboard mới!', detailText);
                } else if (prev && prev.startMin !== startMin && (status === 'confirmed' || status === 'scheduled')) {
                    pushOnboardAlert('🔄 Lịch Onboard đổi giờ', `${cust}: ${formatMinutes12h(prev.startMin)} → ${formatMinutes12h(startMin)} CT`);
                } else if (prev && prev.status !== 'canceled' && status === 'canceled') {
                    pushOnboardAlert('⚠️ Lịch Onboard đã hủy', detailText);
                }
            }

            // 1. Multi-stage reminders: 1 hour before, 5 minutes before, and right now
            if (status === 'confirmed' || status === 'scheduled') {
                const diff = startMin - nowMin;
                const detailText = `${formatMinutes12h(startMin)} CT — ${cust}${svc ? ` (${svc})` : ''}`;

                // Stage 1: 1 hour before (6 <= diff <= 60)
                if (identity.notify60m && diff <= 60 && diff > 5) {
                    const remKey = `${today}:${key}:${startMin}:60m`;
                    if (!state.onboardRemindedKeys.has(remKey)) {
                        state.onboardRemindedKeys.add(remKey);
                        const label = diff >= 58 ? 'còn 1 tiếng' : `còn ${diff} phút`;
                        pushOnboardAlert(`⏰ Nhắc lịch Onboard (${label})`, detailText);
                    }
                }

                // Stage 2: 5 minutes before (1 <= diff <= 5)
                if (identity.notify5m && diff <= 5 && diff >= 1) {
                    const remKey = `${today}:${key}:${startMin}:5m`;
                    if (!state.onboardRemindedKeys.has(remKey)) {
                        state.onboardRemindedKeys.add(remKey);
                        pushOnboardAlert(`⏰ Sắp tới lịch Onboard (còn ${diff} phút)`, detailText);
                    }
                }

                // Stage 3: Right now (-1 <= diff <= 0)
                if (identity.notifyNow && diff <= 0 && diff >= -1) {
                    const remKey = `${today}:${key}:${startMin}:now`;
                    if (!state.onboardRemindedKeys.has(remKey)) {
                        state.onboardRemindedKeys.add(remKey);
                        pushOnboardAlert('🔔 ĐẾN GIỜ lịch Onboard ngay bây giờ!', detailText);
                    }
                }
            }
        });

        state.onboardAlertSnapshot = { date: today, map: nextMap };
    }

    function parseHHMMToMinutes24(hhmm) {
        const m = String(hhmm || '').trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!m) return null;
        const h = parseInt(m[1], 10);
        const min = parseInt(m[2], 10);
        if (h < 0 || h > 23 || min < 0 || min > 59) return null;
        return h * 60 + min;
    }

    const CHAM_CONG_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1s2a2QqSHId1XKQTW2dSoBcQ-aBNBiF54VtNKMMZ_ADQ/edit?gid=347967945#gid=347967945';
    const ATTENDANCE_CRM_URL = 'https://crm.fastboy.dev/user/profile#attendance';
    const MONTH_END_DONE_LS_KEY = 'wt4_month_end_done_v1';
    const MONTH_END_NOTIFIED_LS_KEY = 'wt4_month_end_notified_v1';

    function getCtToHcmOffsetMinutes() {
        const now = new Date();
        const getPartMin = (tz) => {
            const parts = new Intl.DateTimeFormat('en-CA', {
                timeZone: tz,
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', hour12: false
            }).formatToParts(now);
            const p = {};
            parts.forEach((x) => { p[x.type] = Number(x.value); });
            return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) / 60000;
        };
        return Math.round(getPartMin('Asia/Ho_Chi_Minh') - getPartMin('America/Chicago'));
    }

    function ctMinutesToHcmMinutes(ctMin) {
        if (ctMin === null || ctMin === undefined) return null;
        const off = getCtToHcmOffsetMinutes();
        return ((ctMin + off) % 1440 + 1440) % 1440;
    }

    function hcmMinutesToCtMinutes(hcmMin) {
        if (hcmMin === null || hcmMin === undefined) return null;
        const off = getCtToHcmOffsetMinutes();
        return ((hcmMin - off) % 1440 + 1440) % 1440;
    }

    function formatMinutes24HHMM(min) {
        if (min === null || min === undefined) return '';
        const norm = ((Math.round(min) % 1440) + 1440) % 1440;
        return `${String(Math.floor(norm / 60)).padStart(2, '0')}:${String(norm % 60).padStart(2, '0')}`;
    }

    function formatCtWithHcm(ctMin) {
        if (ctMin === null || ctMin === undefined) return '';
        const hcmMin = ctMinutesToHcmMinutes(ctMin);
        return `${formatMinutes12h(ctMin)} CT (${formatMinutes12h(hcmMin)} HCM)`;
    }

    function getMonthEndAutoRemindersState() {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric', month: '2-digit', day: '2-digit'
        }).formatToParts(new Date());
        const p = {};
        parts.forEach((x) => { p[x.type] = Number(x.value); });
        const year = p.year;
        const monthNum = p.month;
        const day = p.day;
        const lastDay = new Date(year, monthNum, 0).getDate();
        const daysLeft = Math.max(0, lastDay - day);
        const startRemindDay = Math.max(1, lastDay - 6);
        const inLast7Days = day >= startRemindDay;
        const ym = `${year}-${String(monthNum).padStart(2, '0')}`;
        const todayStr = `${ym}-${String(day).padStart(2, '0')}`;

        let ls = {};
        try { ls = JSON.parse(localStorage.getItem(MONTH_END_DONE_LS_KEY) || '{}') || {}; } catch (_) { }
        const up = state.user?.ui_preferences?.monthEndDone || {};
        const chamCongDone = (up.chamCongMonth || ls.chamCongMonth) === ym;
        const attendanceDone = (up.attendanceMonth || ls.attendanceMonth) === ym;

        return {
            ym, todayStr, year, monthNum, day, lastDay, daysLeft, startRemindDay,
            inLast7Days, chamCongDone, attendanceDone
        };
    }

    async function toggleMonthEndAutoDone(kind) {
        const info = getMonthEndAutoRemindersState();
        let ls = {};
        try { ls = JSON.parse(localStorage.getItem(MONTH_END_DONE_LS_KEY) || '{}') || {}; } catch (_) { }
        const up = state.user?.ui_preferences?.monthEndDone || {};
        const next = {
            chamCongMonth: up.chamCongMonth || ls.chamCongMonth || '',
            attendanceMonth: up.attendanceMonth || ls.attendanceMonth || ''
        };
        if (kind === 'chamCong') {
            next.chamCongMonth = info.chamCongDone ? '' : info.ym;
        } else if (kind === 'attendance') {
            next.attendanceMonth = info.attendanceDone ? '' : info.ym;
        }
        try { localStorage.setItem(MONTH_END_DONE_LS_KEY, JSON.stringify(next)); } catch (_) { }
        if (state.user) {
            state.user.ui_preferences = { ...(state.user.ui_preferences || {}), monthEndDone: next };
        }
        if (state.realUser && !isViewingAs() && global.WebToolAPI?.updateUiPreferences) {
            try {
                const merged = await global.WebToolAPI.updateUiPreferences({ monthEndDone: next });
                if (state.user) state.user.ui_preferences = merged;
                if (state.realUser) state.realUser.ui_preferences = merged;
            } catch (_) { }
        }
        return next;
    }

    function checkMonthEndDailyReminders() {
        const info = getMonthEndAutoRemindersState();
        if (!info.inLast7Days) return;
        let sentMap = {};
        try { sentMap = JSON.parse(localStorage.getItem(MONTH_END_NOTIFIED_LS_KEY) || '{}') || {}; } catch (_) { }
        let changed = false;

        if (!info.chamCongDone) {
            const key = `${info.todayStr}:chamCong`;
            if (!sentMap[key]) {
                sentMap[key] = Date.now();
                changed = true;
                pushOnboardAlert(
                    `📝 Nhắc điền Chấm công Lịch trực (tháng ${info.monthNum}/${info.year})`,
                    `Đang trong 7 ngày cuối tháng (còn ${info.daysLeft} ngày đến ${info.lastDay}/${info.monthNum}). Nhớ điền chấm công lịch trực trên Google Sheet nhé!`,
                    'reminders'
                );
            }
        }
        if (!info.attendanceDone) {
            const key = `${info.todayStr}:attendance`;
            if (!sentMap[key]) {
                sentMap[key] = Date.now();
                changed = true;
                pushOnboardAlert(
                    `✅ Nhắc Request Attendance (tháng ${info.monthNum}/${info.year})`,
                    `Đang trong 7 ngày cuối tháng (còn ${info.daysLeft} ngày đến ${info.lastDay}/${info.monthNum}). Nhớ gửi Request Attendance trên CRM nhé!`,
                    'reminders'
                );
            }
        }
        if (changed) {
            try { localStorage.setItem(MONTH_END_NOTIFIED_LS_KEY, JSON.stringify(sentMap)); } catch (_) { }
        }
    }

    function checkWorkShiftReminders() {
        checkMonthEndDailyReminders();
        const prefs = state.user?.ui_preferences || {};
        const startMin = parseHHMMToMinutes24(prefs.workStartCT);
        const endMin = parseHHMMToMinutes24(prefs.workEndCT);
        if (startMin === null && endMin === null) return;

        const today = getHoustonTodayStr();
        const nowMin = getHoustonNowMinutes();
        if (!(state.workShiftRemindedKeys instanceof Set)) {
            state.workShiftRemindedKeys = new Set();
        }

        const fireStage = (stageKey, title, body) => {
            const fullKey = `${today}:${stageKey}`;
            if (state.workShiftRemindedKeys.has(fullKey)) return;
            state.workShiftRemindedKeys.add(fullKey);
            pushOnboardAlert(title, body, 'reminders');
        };

        if (startMin !== null) {
            const diff = startMin - nowMin; // positive = before start, negative = after start
            const labelDual = formatCtWithHcm(startMin);
            if (diff >= 1 && diff <= 15) {
                fireStage(
                    `checkin:${startMin}:-15m`,
                    `⏰ Nhắc Check-in (còn ${diff} phút)`,
                    `Ca làm việc của bạn bắt đầu lúc ${labelDual}.`
                );
            } else if (diff <= 0 && diff >= -1) {
                fireStage(
                    `checkin:${startMin}:0m`,
                    '🟢 ĐẾN GIỜ Check-in!',
                    `Đã đến giờ vào ca ${labelDual} — đừng quên Check-in nhé!`
                );
            } else if (diff <= -5 && diff >= -6) {
                fireStage(
                    `checkin:${startMin}:+5m`,
                    '⚠️ Quá giờ Check-in 5 phút!',
                    `Ca làm việc đã bắt đầu lúc ${labelDual} — hãy kiểm tra xem bạn đã Check-in chưa nhé!`
                );
            }
        }

        if (endMin !== null) {
            const diff = endMin - nowMin;
            const labelDual = formatCtWithHcm(endMin);
            if (diff >= 28 && diff <= 30) {
                fireStage(
                    `dailyreport:${endMin}:-30m`,
                    '📋 Nhắc làm Báo Cáo "Daily Report"',
                    `Còn ${diff} phút nữa hết ca (Check-out lúc ${labelDual}). Nhớ hoàn thành Daily Report trước khi tan ca nhé!`
                );
            }
            if (diff >= 1 && diff <= 15) {
                fireStage(
                    `checkout:${endMin}:-15m`,
                    `⏰ Nhắc Check-out (còn ${diff} phút)`,
                    `Ca làm việc của bạn kết thúc lúc ${labelDual}.`
                );
            } else if (diff <= 0 && diff >= -1) {
                fireStage(
                    `checkout:${endMin}:0m`,
                    '🔵 ĐẾN GIỜ Check-out!',
                    `Đã đến giờ tan ca ${labelDual} — nhớ Check-out trước khi nghỉ nhé!`
                );
            } else if (diff <= -5 && diff >= -6) {
                fireStage(
                    `checkout:${endMin}:+5m`,
                    '⚠️ Quá giờ Check-out 5 phút!',
                    `Ca làm việc kết thúc lúc ${labelDual} — kiểm tra lại xem bạn đã Check-out chưa nhé!`
                );
            }
        }
    }

    async function checkMyOnboardNotifications(silent = true, opts = {}) {
        const identity = getMyOnboardIdentity();
        if (!identity.staffId && !identity.staffName) return;
        if (!getOnboardApiConfig()) return;

        try {
            const today = getHoustonTodayStr();
            const apptJson = await onboardApiGet(
                `/v1/appointment/appointment/list/all?type=1d&start_time=${encodeURIComponent(today)}&status=confirmed,done,canceled,scheduled`,
                true,
                { source: opts.source || 'notify' }
            );
            const allRows = Array.isArray(apptJson?.result?.data) ? apptJson.result.data : [];
            processMyOnboardAppointments(allRows, today);
        } catch (err) {
            if (!silent) toast('Không thể kiểm tra thông báo Lịch Onboard: ' + (err.message || ''), 'error');
        }
    }

    function openOnboardIdentityModal() {
        const cur = getMyOnboardIdentity();
        const resources = state.onboardResources || [];

        openModal(
            '👤 Chọn nhân viên của bạn trên Lịch Onboard',
            `
                <form id="wt-ob-identity-form" class="wt-stack-md">
                    <div style="font-size:12.5px;color:var(--wt-text-secondary);line-height:1.5;">
                        Chọn đúng tên của bạn trên Lịch Onboard để cột của bạn được đánh dấu nổi bật và website tự động gửi thông báo khi sắp tới giờ hẹn hoặc khi có lịch mới/thay đổi.<br>
                        <span style="color:var(--wt-text-muted);">💡 Không bắt buộc: nếu chưa thấy tên trong danh sách tức là bạn là nhân viên mới, cứ để trống — khi nào có tên rồi thì nhớ chọn vào để chúng tôi nhắc hẹn cho bạn nhé.</span>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Bạn là nhân viên nào?</label>
                        <select id="ob-my-staff-select" class="wt-select">
                            <option value="">— Chưa chọn (tắt thông báo cá nhân) —</option>
                            ${resources.map((r) => `
                                <option value="${esc(r.id)}" data-name="${esc(r.title)}" ${String(r.id) === cur.staffId ? 'selected' : ''}>${esc(r.title)}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:8px;">Mốc thông báo lịch hẹn</label>
                        <div class="wt-stack-md" style="gap:8px;">
                            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer;padding:8px 10px;border-radius:8px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                                <input type="checkbox" id="ob-notify-60m" ${cur.notify60m ? 'checked' : ''}> ⏰ Nhắc trước 1 tiếng
                            </label>
                            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer;padding:8px 10px;border-radius:8px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                                <input type="checkbox" id="ob-notify-5m" ${cur.notify5m ? 'checked' : ''}> ⏰ Nhắc trước 5 phút
                            </label>
                            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer;padding:8px 10px;border-radius:8px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                                <input type="checkbox" id="ob-notify-now" ${cur.notifyNow ? 'checked' : ''}> 🔔 Nhắc ngay bây giờ (đúng giờ)
                            </label>
                        </div>
                    </div>
                    <div class="wt-row" style="justify-content:flex-end;">
                        <button type="button" class="wt-btn" id="ob-id-cancel">Hủy</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="ob-id-save" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu cài đặt</button>
                    </div>
                </form>
            `,
            () => {
                document.getElementById('ob-id-cancel')?.addEventListener('click', closeModal);
                document.getElementById('wt-ob-identity-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const sel = document.getElementById('ob-my-staff-select');
                    const staffId = sel ? sel.value : '';
                    const opt = sel && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
                    const staffName = staffId && opt ? (opt.getAttribute('data-name') || opt.textContent || '').trim() : '';
                    const notify60m = Boolean(document.getElementById('ob-notify-60m')?.checked);
                    const notify5m = Boolean(document.getElementById('ob-notify-5m')?.checked);
                    const notifyNow = Boolean(document.getElementById('ob-notify-now')?.checked);

                    const btn = document.getElementById('ob-id-save');
                    if (btn) { btn.disabled = true; btn.textContent = 'Đang lưu...'; }
                    try {
                        const merged = await global.WebToolAPI.updateUiPreferences({
                            onboardStaffId: staffId,
                            onboardStaffName: staffName,
                            onboardNotify60m: notify60m,
                            onboardNotify5m: notify5m,
                            onboardNotifyNow: notifyNow
                        });
                        if (state.user) state.user.ui_preferences = merged;
                        state.onboardAlertSnapshot = null;
                        state.onboardRemindedKeys = new Set();
                        closeModal();
                        if (staffId) {
                            toast(`Đã chọn "${staffName}" — sẽ tự động thông báo lịch Onboard cho bạn!`, 'success');
                            checkMyOnboardNotifications(true);
                        } else {
                            toast('Đã tắt liên kết nhân viên Lịch Onboard.', 'info');
                        }
                        updateBadges();
                        if (state.activeView === 'onboard') renderActiveView();
                    } catch (err) {
                        toast(err.message || 'Không thể lưu cài đặt.', 'error');
                        if (btn) { btn.disabled = false; btn.textContent = '💾 Lưu cài đặt'; }
                    }
                });
            }
        );
    }

    function openAssignOnboardStaffModal() {
        if (!isManagerOrAdmin()) return;
        const resources = state.onboardResources || [];
        const resourceIds = new Set(resources.map((r) => String(r.id)));
        const activeMembers = (state.usersList || [])
            .filter((u) => ['Admin', 'Manager', 'User'].includes(u.role))
            .sort((a, b) => (a.nickname || '').localeCompare(b.nickname || '', 'vi'));

        // Keep track of pending edits across search & status filtering
        const pendingChanges = new Map();
        let activeFilter = 'all'; // 'all' | 'assigned' | 'unassigned'
        let searchQuery = '';

        const getEffectiveStaffId = (m) => {
            const uid = String(m.id);
            if (pendingChanges.has(uid)) return String(pendingChanges.get(uid).staffId || '').trim();
            return String(m.ui_preferences?.onboardStaffId || '').trim();
        };
        const getEffectiveWorkStart = (m) => {
            const uid = String(m.id);
            if (pendingChanges.has(uid)) return String(pendingChanges.get(uid).workStartCT || '').trim();
            return String(m.ui_preferences?.workStartCT || '').trim();
        };
        const getEffectiveWorkEnd = (m) => {
            const uid = String(m.id);
            if (pendingChanges.has(uid)) return String(pendingChanges.get(uid).workEndCT || '').trim();
            return String(m.ui_preferences?.workEndCT || '').trim();
        };

        const getCounts = () => {
            let assigned = 0;
            activeMembers.forEach((m) => {
                if (getEffectiveStaffId(m)) assigned++;
            });
            return {
                all: activeMembers.length,
                assigned,
                unassigned: activeMembers.length - assigned
            };
        };

        const buildRowsHtml = () => {
            const q = searchQuery.trim().toLowerCase();
            const list = activeMembers.filter((m) => {
                const effId = getEffectiveStaffId(m);
                if (activeFilter === 'assigned' && !effId) return false;
                if (activeFilter === 'unassigned' && effId) return false;
                if (q && !`${m.nickname} ${m.full_name} ${m.email}`.toLowerCase().includes(q)) return false;
                return true;
            });
            if (!list.length) {
                return `<tr><td colspan="4" class="wt-ob-assign-empty">Không tìm thấy thành viên phù hợp.</td></tr>`;
            }
            const callerIsAdmin = isAdmin();
            return list.map((m) => {
                const uid = String(m.id);
                const origId = String(m.ui_preferences?.onboardStaffId || '').trim();
                const origName = String(m.ui_preferences?.onboardStaffName || '').trim();
                const origStart = String(m.ui_preferences?.workStartCT || '').trim();
                const origEnd = String(m.ui_preferences?.workEndCT || '').trim();
                const effId = getEffectiveStaffId(m);
                const effStart = getEffectiveWorkStart(m);
                const effEnd = getEffectiveWorkEnd(m);
                const isDirty = pendingChanges.has(uid);
                const isAssigned = Boolean(effId);
                const canEditRow = callerIsAdmin || m.email === state.user?.email || !['Admin', 'Manager'].includes(m.role);
                const missingSavedOpt = origId && !resourceIds.has(origId)
                    ? `<option value="${esc(origId)}" data-sname="${esc(origName || origId)}" ${effId === origId ? 'selected' : ''}>${esc(origName || origId)} (đã lưu)</option>`
                    : '';

                return `
                    <tr class="wt-ob-assign-row ${isDirty ? 'is-dirty' : ''} ${isAssigned ? 'is-assigned' : ''}">
                        <td>
                            <div class="wt-ob-assign-member">
                                <div class="wt-ob-assign-name">
                                    <span>${esc(m.nickname)}</span>
                                    ${isDirty ? `<span class="wt-ob-dirty-dot">● Đã đổi</span>` : ''}
                                </div>
                                <div class="wt-ob-assign-sub">${esc(m.full_name || m.email)}</div>
                            </div>
                        </td>
                        <td><span class="wt-role-badge role-${esc(m.role)}">${esc(m.role)}</span></td>
                        <td>
                            <select class="wt-select wt-ob-assign-select ${isAssigned ? 'is-assigned' : ''} ${isDirty ? 'is-dirty' : ''}" data-assign-uid="${esc(uid)}" data-orig-sid="${esc(origId)}" ${!canEditRow || isViewingAs() ? 'disabled title="Chỉ Admin mới có quyền gán cho Admin / Manager khác"' : ''}>
                                <option value="">— Chưa gán —</option>
                                ${missingSavedOpt}
                                ${resources.map((r) => `
                                    <option value="${esc(r.id)}" data-sname="${esc(r.title)}" ${String(r.id) === effId ? 'selected' : ''}>${esc(r.title)}</option>
                                `).join('')}
                            </select>
                        </td>
                        <td>
                            <div class="wt-row" style="gap:4px;align-items:center;flex-wrap:nowrap;">
                                <input type="time" class="wt-input" style="padding:4px 6px;font-size:12px;width:96px;" data-ob-start-uid="${esc(uid)}" data-orig-start="${esc(origStart)}" value="${esc(effStart)}" title="Giờ vào ca (Central Time)" ${!canEditRow || isViewingAs() ? 'disabled' : ''}>
                                <span style="font-size:11px;color:var(--wt-text-muted);">–</span>
                                <input type="time" class="wt-input" style="padding:4px 6px;font-size:12px;width:96px;" data-ob-end-uid="${esc(uid)}" data-orig-end="${esc(origEnd)}" value="${esc(effEnd)}" title="Giờ tan ca (Central Time)" ${!canEditRow || isViewingAs() ? 'disabled' : ''}>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        };

        const initialCounts = getCounts();

        openModal(
            '🛠 Gán nhân viên Lịch Onboard cho thành viên',
            `
                <div class="wt-ob-assign-body">
                    <div class="wt-ob-assign-top">
                        <div class="wt-ob-assign-desc">
                            Chọn sẵn cột nhân viên trên Lịch Onboard để thành viên tự động nhận thông báo. Không bắt buộc gán hết — bạn có thể gán từng người rồi bấm <strong>Lưu</strong> ngay.
                        </div>
                        <div class="wt-ob-assign-toolbar">
                            <input type="text" id="ob-assign-search" class="wt-input" style="flex:1;min-width:200px;" placeholder="🔍 Tìm tên, nickname hoặc email thành viên...">
                            <div class="wt-ob-assign-filters" role="tablist">
                                <button type="button" class="wt-ob-filter-pill active" data-ob-filter="all">Tất cả (<span id="ob-cnt-all">${initialCounts.all}</span>)</button>
                                <button type="button" class="wt-ob-filter-pill" data-ob-filter="assigned">Đã gán (<span id="ob-cnt-assigned">${initialCounts.assigned}</span>)</button>
                                <button type="button" class="wt-ob-filter-pill" data-ob-filter="unassigned">Chưa gán (<span id="ob-cnt-unassigned">${initialCounts.unassigned}</span>)</button>
                            </div>
                        </div>
                    </div>

                    <div class="wt-ob-assign-scroll">
                        <table class="wt-table wt-ob-assign-table">
                            <thead>
                                <tr>
                                    <th>Thành viên</th>
                                    <th style="width:92px;">Vai trò</th>
                                    <th style="width:210px;">Nhân viên trên Lịch Onboard</th>
                                    <th style="width:225px;">Giờ làm (CT — Check-in / Out)</th>
                                </tr>
                            </thead>
                            <tbody id="ob-assign-tbody">
                                ${buildRowsHtml()}
                            </tbody>
                        </table>
                    </div>

                    <div class="wt-ob-assign-footer">
                        <div id="ob-assign-status" class="wt-ob-assign-status">
                            Đã gán <b>${initialCounts.assigned}/${initialCounts.all}</b> thành viên • Không bắt buộc gán hết
                        </div>
                        <div class="wt-row" style="gap:8px;">
                            <button type="button" class="wt-btn" id="ob-assign-cancel">Đóng</button>
                            <button type="button" class="wt-btn wt-btn-primary" id="ob-assign-save-all" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu thay đổi</button>
                        </div>
                    </div>
                </div>
            `,
            (backdrop) => {
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-assign');

                const updateSummaryUI = () => {
                    const c = getCounts();
                    const elAll = document.getElementById('ob-cnt-all');
                    const elAsg = document.getElementById('ob-cnt-assigned');
                    const elUna = document.getElementById('ob-cnt-unassigned');
                    if (elAll) elAll.textContent = String(c.all);
                    if (elAsg) elAsg.textContent = String(c.assigned);
                    if (elUna) elUna.textContent = String(c.unassigned);

                    const statusEl = document.getElementById('ob-assign-status');
                    if (statusEl) {
                        if (pendingChanges.size > 0) {
                            statusEl.innerHTML = `<span class="wt-ob-status-dirty">⚡ ${pendingChanges.size} thay đổi chưa lưu</span> <span>• Đã gán ${c.assigned}/${c.all}</span>`;
                        } else {
                            statusEl.innerHTML = `Đã gán <b>${c.assigned}/${c.all}</b> thành viên • Không bắt buộc gán hết`;
                        }
                    }

                    const saveBtn = document.getElementById('ob-assign-save-all');
                    if (saveBtn && !saveBtn.dataset.saving) {
                        saveBtn.textContent = pendingChanges.size > 0
                            ? `💾 Lưu (${pendingChanges.size})`
                            : '💾 Lưu thay đổi';
                    }
                };

                const rerenderRows = () => {
                    const tbody = document.getElementById('ob-assign-tbody');
                    if (tbody) {
                        tbody.innerHTML = buildRowsHtml();
                        bindSelectListeners();
                    }
                    updateSummaryUI();
                };

                const bindSelectListeners = () => {
                    const syncRowChange = (uid, row) => {
                        const sel = row?.querySelector(`[data-assign-uid="${uid}"]`);
                        const sInp = row?.querySelector(`[data-ob-start-uid="${uid}"]`);
                        const eInp = row?.querySelector(`[data-ob-end-uid="${uid}"]`);
                        if (!sel) return;
                        const origSid = sel.getAttribute('data-orig-sid') || '';
                        const origStart = sInp?.getAttribute('data-orig-start') || '';
                        const origEnd = eInp?.getAttribute('data-orig-end') || '';
                        const valSid = sel.value || '';
                        const opt = sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
                        const sname = valSid && opt ? (opt.getAttribute('data-sname') || opt.textContent || '').trim() : '';
                        const valStart = String(sInp?.value || '').trim();
                        const valEnd = String(eInp?.value || '').trim();
                        if (valSid === origSid && valStart === origStart && valEnd === origEnd) {
                            pendingChanges.delete(uid);
                        } else {
                            pendingChanges.set(uid, { staffId: valSid, staffName: sname, workStartCT: valStart, workEndCT: valEnd });
                        }
                        const isDirty = pendingChanges.has(uid);
                        const isAssigned = Boolean(valSid);
                        sel.classList.toggle('is-assigned', isAssigned);
                        sel.classList.toggle('is-dirty', isDirty);
                        if (row) {
                            row.classList.toggle('is-assigned', isAssigned);
                            row.classList.toggle('is-dirty', isDirty);
                            const nameWrap = row.querySelector('.wt-ob-assign-name');
                            const existingDot = nameWrap?.querySelector('.wt-ob-dirty-dot');
                            if (isDirty && nameWrap && !existingDot) {
                                const dot = document.createElement('span');
                                dot.className = 'wt-ob-dirty-dot';
                                dot.textContent = '● Đã đổi';
                                nameWrap.appendChild(dot);
                            } else if (!isDirty && existingDot) {
                                existingDot.remove();
                            }
                        }
                        updateSummaryUI();
                    };

                    document.querySelectorAll('#ob-assign-tbody [data-assign-uid]').forEach((sel) => {
                        const uid = sel.getAttribute('data-assign-uid');
                        sel.addEventListener('change', () => syncRowChange(uid, sel.closest('tr')));
                    });
                    document.querySelectorAll('#ob-assign-tbody [data-ob-start-uid], #ob-assign-tbody [data-ob-end-uid]').forEach((inp) => {
                        const uid = inp.getAttribute('data-ob-start-uid') || inp.getAttribute('data-ob-end-uid');
                        inp.addEventListener('change', () => syncRowChange(uid, inp.closest('tr')));
                    });
                };

                bindSelectListeners();
                updateSummaryUI();

                document.getElementById('ob-assign-search')?.addEventListener('input', (e) => {
                    searchQuery = e.target.value || '';
                    rerenderRows();
                });

                document.querySelectorAll('[data-ob-filter]').forEach((pill) => {
                    pill.addEventListener('click', () => {
                        activeFilter = pill.getAttribute('data-ob-filter') || 'all';
                        document.querySelectorAll('[data-ob-filter]').forEach((p) => {
                            p.classList.toggle('active', p === pill);
                        });
                        rerenderRows();
                    });
                });

                document.getElementById('ob-assign-cancel')?.addEventListener('click', closeModal);

                document.getElementById('ob-assign-save-all')?.addEventListener('click', async () => {
                    if (pendingChanges.size === 0) {
                        closeModal();
                        toast('Không có thay đổi mới nào cần lưu.', 'info');
                        return;
                    }
                    const btn = document.getElementById('ob-assign-save-all');
                    if (btn) {
                        btn.disabled = true;
                        btn.dataset.saving = '1';
                        btn.textContent = `Đang lưu (${pendingChanges.size})...`;
                    }
                    try {
                        const entries = Array.from(pendingChanges.entries());
                        const results = await Promise.allSettled(
                            entries.map(([uid, { staffId, staffName, workStartCT, workEndCT }]) =>
                                global.WebToolAPI.setMemberOnboardStaff(uid, staffId, staffName, workStartCT, workEndCT)
                            )
                        );

                        const succeeded = [];
                        const failed = [];
                        results.forEach((res, idx) => {
                            const [uid, data] = entries[idx];
                            if (res.status === 'fulfilled') {
                                succeeded.push([uid, data]);
                            } else {
                                failed.push({ uid, err: res.reason });
                            }
                        });

                        // Update local state for current user if self was modified & succeeded
                        const myUid = String(state.user?.id || '');
                        const selfHit = succeeded.find(([uid]) => uid === myUid);
                        if (selfHit) {
                            const mine = selfHit[1];
                            state.user.ui_preferences = Object.assign({}, state.user.ui_preferences || {}, {
                                onboardStaffId: mine.staffId,
                                onboardStaffName: mine.staffName
                            });
                            state.onboardAlertSnapshot = null;
                            state.onboardRemindedKeys = new Set();
                        }

                        if (succeeded.length > 0) {
                            await reloadUsers();
                            updateBadges();
                            if (state.activeView === 'onboard') renderActiveView();
                        }

                        if (failed.length === 0) {
                            closeModal();
                            toast(`Đã lưu phân công Lịch Onboard cho ${succeeded.length} thành viên!`, 'success');
                        } else {
                            succeeded.forEach(([uid, data]) => {
                                pendingChanges.delete(uid);
                                const member = activeMembers.find((m) => String(m.id) === uid);
                                if (member) {
                                    member.ui_preferences = Object.assign({}, member.ui_preferences || {}, {
                                        onboardStaffId: data.staffId,
                                        onboardStaffName: data.staffName
                                    });
                                }
                            });
                            const firstMsg = failed[0]?.err?.message || 'Không thể lưu một số thành viên.';
                            toast(
                                succeeded.length > 0
                                    ? `Đã lưu ${succeeded.length} thành viên, nhưng ${failed.length} mục lỗi: ${firstMsg}`
                                    : firstMsg,
                                'error'
                            );
                            if (btn) {
                                delete btn.dataset.saving;
                                btn.disabled = false;
                            }
                            rerenderRows();
                        }
                    } catch (err) {
                        toast(err.message || 'Không thể lưu phân công nhân viên.', 'error');
                        if (btn) {
                            delete btn.dataset.saving;
                            btn.disabled = false;
                        }
                        updateSummaryUI();
                    }
                });
            }
        );
    }

    function openOnboardEventModal(ev) {
        const custName = ev?.customer?.full_name || ev?.title || '—';
        const phone = ev?.customer?.phone || '';
        const serviceName = ev?.services?.name || ev?.custom_service || '—';
        const duration = ev?.services?.duration ? `${ev.services.duration} phút` : `${Math.max(0, ev._endMin - ev._startMin)} phút`;
        const staffName = ev?.staff?.name || ev._staffTitle || 'Chưa phân công';
        const note = String(ev?.note || '').trim();
        const statusRaw = String(ev?.status || '').toLowerCase();
        const statusLabelMap = {
            confirmed: 'Confirmed',
            done: 'Done',
            canceled: 'Canceled',
            scheduled: 'Scheduled'
        };
        const statusLabel = statusLabelMap[statusRaw] || (ev?.status || '—');
        const timeRange = `${formatMinutes12h(ev._startMin)} – ${formatMinutes12h(ev._endMin)} (CT)`;

        const bodyHtml = `
            <div class="wt-stack-md">
                <div class="wt-ob-detail-grid">
                    <div class="wt-ob-detail-label">Khách hàng</div>
                    <div class="wt-ob-detail-val" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong>${esc(custName)}</strong>
                        <button type="button" id="ob-copy-cust" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">📋 Copy</button>
                    </div>

                    <div class="wt-ob-detail-label">Số điện thoại</div>
                    <div class="wt-ob-detail-val" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span>${phone ? esc(phone) : '—'}</span>
                        ${phone ? `<button type="button" id="ob-copy-phone" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">📋 Copy SĐT</button>` : ''}
                    </div>

                    <div class="wt-ob-detail-label">Nhân viên</div>
                    <div class="wt-ob-detail-val"><strong>${esc(staffName)}</strong></div>

                    <div class="wt-ob-detail-label">Dịch vụ</div>
                    <div class="wt-ob-detail-val">${esc(serviceName)} <span style="color:var(--wt-text-muted);">(${esc(duration)})</span></div>

                    <div class="wt-ob-detail-label">Thời gian</div>
                    <div class="wt-ob-detail-val">${esc(state.onboardDate)} • ${esc(timeRange)}</div>

                    <div class="wt-ob-detail-label">Trạng thái</div>
                    <div class="wt-ob-detail-val"><span class="wt-ob-ev-status st-${esc(statusRaw)}">${esc(statusLabel)}</span></div>

                    <div class="wt-ob-detail-label">Ghi chú</div>
                    <div class="wt-ob-detail-val" style="white-space:pre-wrap;">${note ? esc(note) : '<span style="color:var(--wt-text-muted);">Không có ghi chú</span>'}</div>

                    <div class="wt-ob-detail-label">Mã lịch hẹn</div>
                    <div class="wt-ob-detail-val" style="color:var(--wt-text-muted);font-size:12px;">#${esc(ev.id)}${ev.child_appointment_id && ev.child_appointment_id !== ev.id ? ` (Child #${esc(ev.child_appointment_id)})` : ''}</div>
                </div>
                <div class="wt-row" style="justify-content:flex-end;margin-top:6px;">
                    ${note ? `<button type="button" id="ob-copy-note" class="wt-btn wt-btn-sm">📋 Copy ghi chú</button>` : ''}
                    <button type="button" id="ob-close-modal" class="wt-btn wt-btn-primary wt-btn-sm">Đóng</button>
                </div>
            </div>
        `;

        openModal('Chi tiết lịch hẹn (Chỉ xem)', bodyHtml, () => {
            document.getElementById('ob-copy-cust')?.addEventListener('click', () => copyText(custName, 'Đã copy tên khách hàng'));
            document.getElementById('ob-copy-phone')?.addEventListener('click', () => copyText(phone, `Đã copy SĐT: ${phone}`));
            document.getElementById('ob-copy-note')?.addEventListener('click', () => copyText(note, 'Đã copy ghi chú'));
            document.getElementById('ob-close-modal')?.addEventListener('click', closeModal);
        });
    }

    function renderOnboardView(el) {
        if (!state.onboardDate) {
            state.onboardDate = getHoustonTodayStr();
        }
        const hasApiConfig = Boolean(getOnboardApiConfig());

        if (hasApiConfig && !state.onboardLoading && !state.onboardError && state.onboardLoadedDate !== state.onboardDate) {
            loadOnboardCalendarData(state.onboardDate, false);
        }

        const dow = getDayOfWeekFromDateStr(state.onboardDate);
        const searchQ = state.onboardSearch.trim().toLowerCase();
        const statusFilter = state.onboardStatusFilter || 'all';

        // Separate Block Time events (rendering === 'background' or no customer & no service_id & no status) from real appointments
        const blockTimesByResource = new Map();
        const rawAppointments = [];

        state.onboardAppointments.forEach((raw) => {
            const isBlock =
                String(raw.rendering || '').toLowerCase() === 'background' ||
                (!raw.customer && raw.service_id == null && !raw.status);
            if (isBlock) {
                const rKey = raw.resourceId != null ? String(raw.resourceId) : '';
                if (rKey) {
                    if (!blockTimesByResource.has(rKey)) blockTimesByResource.set(rKey, []);
                    blockTimesByResource.get(rKey).push({
                        allDay: Boolean(raw.allDay),
                        startMin: parseTimeToMinutes(raw.start),
                        endMin: parseTimeToMinutes(raw.end),
                        note: String(raw.note || '').trim(),
                        title: String(raw.title || '').trim()
                    });
                }
            } else {
                rawAppointments.push(raw);
            }
        });

        // Normalize real appointments
        const normalizedEvents = rawAppointments.map((raw, idx) => {
            const startMin = parseTimeToMinutes(raw.start) ?? (9 * 60);
            const rawEnd = parseTimeToMinutes(raw.end);
            const endMin = rawEnd != null && rawEnd > startMin ? rawEnd : startMin + (Number(raw?.services?.duration) || 30);
            const status = String(raw.status || 'confirmed').toLowerCase();
            const searchBlob = [
                raw.title,
                raw.note,
                raw?.customer?.full_name,
                raw?.customer?.phone,
                raw?.services?.name,
                raw?.staff?.name
            ].join(' ').toLowerCase();

            return {
                ...raw,
                _idx: idx,
                _startMin: startMin,
                _endMin: endMin,
                _status: status,
                _matchesSearch: !searchQ || searchBlob.includes(searchQ)
            };
        });

        const visibleByStatus = normalizedEvents.filter((ev) => statusFilter === 'all' || ev._status === statusFilter);

        // Group appointments by resourceId
        const eventsByResource = new Map();
        const knownResourceIds = new Set(state.onboardResources.map((r) => String(r.id)));
        const unassignedEvents = [];

        visibleByStatus.forEach((ev) => {
            const rKey = ev.resourceId != null ? String(ev.resourceId) : '';
            if (rKey && knownResourceIds.has(rKey)) {
                if (!eventsByResource.has(rKey)) eventsByResource.set(rKey, []);
                eventsByResource.get(rKey).push(ev);
            } else {
                unassignedEvents.push(ev);
            }
        });

        // Build staff columns list (all staff by default, optionally filtered to busy staff)
        let columns = state.onboardResources.map((r) => ({
            id: String(r.id),
            title: r.title || `Staff #${r.id}`,
            color_code: r.color_code || '#4f46e5',
            businessHours: Array.isArray(r.businessHours) ? r.businessHours : [],
            events: eventsByResource.get(String(r.id)) || [],
            blocks: blockTimesByResource.get(String(r.id)) || []
        }));

        if (unassignedEvents.length > 0) {
            columns.push({
                id: '__unassigned__',
                title: 'Chưa phân công / Khác',
                color_code: '#64748b',
                businessHours: [],
                events: unassignedEvents,
                blocks: []
            });
        }

        if (state.onboardOnlyBusy) {
            columns = columns.filter((c) => c.events.length > 0);
        }

        // Compute time axis bounds (default 07:00 -> 24:00 / 0:00 midnight, auto-expanding if appointments earlier)
        let startHour = 7;
        let endHour = 24;
        visibleByStatus.forEach((ev) => {
            startHour = Math.min(startHour, Math.floor(ev._startMin / 60));
            endHour = Math.max(endHour, Math.ceil(ev._endMin / 60));
        });
        startHour = Math.max(0, startHour);
        endHour = Math.min(24, Math.max(startHour + 1, endHour));

        const PX_PER_MIN = 1.25; // 75px per hour
        const gridStartMin = startHour * 60;
        const gridEndMin = endHour * 60;
        const gridTotalPx = (gridEndMin - gridStartMin) * PX_PER_MIN;

        const todayHouston = getHoustonTodayStr();
        const isToday = state.onboardDate === todayHouston;
        const nowMin = getHoustonNowMinutes();
        const showNowLine = isToday && nowMin >= gridStartMin && nowMin <= gridEndMin;
        const nowTopPx = (nowMin - gridStartMin) * PX_PER_MIN;

        // Status counts
        const counts = { total: normalizedEvents.length, confirmed: 0, done: 0, canceled: 0, scheduled: 0 };
        normalizedEvents.forEach((ev) => {
            if (counts[ev._status] !== undefined) counts[ev._status]++;
        });

        const externalUrl = buildOnboardExternalUrl();

        // Build time ticks
        const isFitAll = state.onboardFitAll !== false;
        const timeTicksHtml = [];
        for (let h = startHour; h <= endHour; h++) {
            const topPx = (h * 60 - gridStartMin) * PX_PER_MIN;
            const label = isFitAll
                ? (h === 24 ? '12A' : `${h % 12 || 12}${h >= 12 ? 'P' : 'A'}`)
                : (h === 24 ? '12:00 AM' : formatMinutes12h(h * 60));
            timeTicksHtml.push(`<div class="wt-ob-time-tick" style="top:${topPx}px;">${label}</div>`);
        }

        // Build hour grid lines template
        const gridLinesHtml = [];
        for (let h = startHour; h < endHour; h++) {
            const topPx = (h * 60 - gridStartMin) * PX_PER_MIN;
            gridLinesHtml.push(`<div class="wt-ob-hour-line" style="top:${topPx}px;"></div>`);
            gridLinesHtml.push(`<div class="wt-ob-half-line" style="top:${topPx + 30 * PX_PER_MIN}px;"></div>`);
        }
        const gridLinesStr = gridLinesHtml.join('');

        // Map event lookup for click modal
        const eventLookup = new Map();
        const myIdentity = getMyOnboardIdentity();

        const staffColumnsHtml = columns.map((col) => {
            const isMyCol = Boolean(myIdentity.staffId && col.id === myIdentity.staffId) ||
                Boolean(!myIdentity.staffId && myIdentity.staffName && col.title.toLowerCase() === myIdentity.staffName.toLowerCase());
            const dayBh = col.businessHours.find((bh) => Array.isArray(bh.daysOfWeek) && bh.daysOfWeek.includes(dow));
            const bhStart = dayBh ? parseTimeToMinutes(dayBh.startTime) : null;
            const bhEnd = dayBh ? parseTimeToMinutes(dayBh.endTime) : null;
            const bhLabel = (bhStart != null && bhEnd != null)
                ? (isFitAll
                    ? `${Math.floor(bhStart / 60)}–${Math.floor(bhEnd / 60)}`
                    : `${formatMinutesHHMM(bhStart)} – ${formatMinutesHHMM(bhEnd)}`)
                : (isFitAll ? 'Off' : 'Không có ca');

            // Off-hours shading bands + clear framed working-hours window
            let offHoursHtml = '';
            let workHoursHtml = '';
            if (col.id !== '__unassigned__') {
                if (bhStart == null || bhEnd == null) {
                    offHoursHtml = `<div class="wt-ob-offhours" style="top:0;height:${gridTotalPx}px;"></div>`;
                } else {
                    if (bhStart > gridStartMin) {
                        const h1 = Math.min(gridTotalPx, (bhStart - gridStartMin) * PX_PER_MIN);
                        offHoursHtml += `<div class="wt-ob-offhours" style="top:0;height:${h1}px;"></div>`;
                    }
                    if (bhEnd < gridEndMin) {
                        const t2 = Math.max(0, (bhEnd - gridStartMin) * PX_PER_MIN);
                        offHoursHtml += `<div class="wt-ob-offhours" style="top:${t2}px;height:${Math.max(0, gridTotalPx - t2)}px;"></div>`;
                    }
                    const whStart = Math.max(gridStartMin, bhStart);
                    const whEnd = Math.min(gridEndMin, bhEnd);
                    if (whEnd > whStart) {
                        const whTop = (whStart - gridStartMin) * PX_PER_MIN;
                        const whHeight = (whEnd - whStart) * PX_PER_MIN;
                        workHoursHtml = `<div class="wt-ob-workhours-frame" style="top:${whTop}px;height:${whHeight}px;" title="Giờ làm việc: ${esc(bhLabel)}"></div>`;
                    }
                }
            }

            const blocksHtml = (col.blocks || []).map((blk) => {
                const topPx = blk.allDay
                    ? 0
                    : Math.max(0, ((blk.startMin ?? gridStartMin) - gridStartMin) * PX_PER_MIN);
                const heightPx = blk.allDay
                    ? gridTotalPx
                    : Math.max(20, ((blk.endMin ?? gridEndMin) - (blk.startMin ?? gridStartMin)) * PX_PER_MIN);
                const tipText = blk.allDay
                    ? `Block cả ngày${blk.note ? ' — ' + blk.note : ''}`
                    : `Block: ${formatMinutes12h(blk.startMin ?? gridStartMin)} – ${formatMinutes12h(blk.endMin ?? gridEndMin)}${blk.note ? ' — ' + blk.note : ''}`;
                return `
                    <div class="wt-ob-block-time" style="top:${topPx}px;height:${heightPx}px;" title="${esc(tipText)}">
                        <span class="wt-ob-block-label">BLOCKED</span>
                        ${blk.note ? `<span class="wt-ob-block-note">${esc(blk.note)}</span>` : ''}
                    </div>
                `;
            }).join('');

            const positioned = layoutColumnEvents(col.events);
            const eventsHtml = positioned.map((ev) => {
                ev._staffTitle = col.title;
                eventLookup.set(String(ev._idx), ev);

                const topPx = Math.max(0, (ev._startMin - gridStartMin) * PX_PER_MIN);
                const heightPx = Math.max(28, (ev._endMin - ev._startMin) * PX_PER_MIN - 2);
                const widthPct = 100 / ev._totalCols;
                const leftPct = ev._col * widthPct;
                const evColor = ev.backgroundColor || col.color_code || '#4f46e5';
                const statusClass = ev._status === 'canceled' ? 'is-canceled' : ev._status === 'done' ? 'is-done' : '';
                const searchClass = searchQ ? (ev._matchesSearch ? 'is-match' : 'is-dimmed') : '';
                const serviceLabel = ev?.services?.name || '';
                const phone = ev?.customer?.phone || '';
                const note = String(ev.note || '').trim();
                const displayTitle = ev?.customer?.full_name || ev.title || '(Không tên)';

                return `
                    <button type="button"
                        class="wt-ob-event ${statusClass} ${searchClass}"
                        data-ob-ev="${ev._idx}"
                        style="top:${topPx}px;height:${heightPx}px;left:calc(${leftPct}% + ${isFitAll ? '1px' : '3px'});width:calc(${widthPct}% - ${isFitAll ? '2px' : '6px'});--ev-color:${esc(evColor)};"
                        title="${esc(`${formatMinutes12h(ev._startMin)} - ${formatMinutes12h(ev._endMin)} | ${displayTitle} | ${serviceLabel}${note ? ' | Note: ' + note : ''}`)}">
                        <div class="wt-ob-ev-head">
                            <span>${isFitAll ? formatMinutesHHMM(ev._startMin) : `${formatMinutesHHMM(ev._startMin)}–${formatMinutesHHMM(ev._endMin)}`}</span>
                            <span class="wt-ob-ev-status st-${esc(ev._status)}">${esc(ev._status)}</span>
                        </div>
                        <div class="wt-ob-ev-title">${esc(displayTitle)}</div>
                        ${!isFitAll && heightPx >= 46 && serviceLabel ? `<div class="wt-ob-ev-meta">🏷 ${esc(serviceLabel)}</div>` : ''}
                        ${!isFitAll && heightPx >= 64 && (phone || note) ? `<div class="wt-ob-ev-meta">${phone ? `📞 ${esc(phone)}` : ''}${phone && note ? ' • ' : ''}${note ? `📝 ${esc(note)}` : ''}</div>` : ''}
                    </button>
                `;
            }).join('');

            return `
                <div class="wt-ob-staff-col ${isMyCol ? 'is-my-col' : ''}">
                    <div class="wt-ob-staff-header" style="border-top-color:${esc(col.color_code)};">
                        <div class="wt-ob-staff-top">
                            <span class="wt-ob-staff-name" title="${esc(col.title)}">${isMyCol ? '★ ' : ''}${esc(col.title)}</span>
                            <span class="wt-ob-staff-count ${col.events.length ? 'has-appts' : ''}">${col.events.length}</span>
                        </div>
                        <div class="wt-ob-staff-hours">${isFitAll ? esc(bhLabel) : `🕒 ${esc(bhLabel)}`}</div>
                    </div>
                    <div class="wt-ob-col-body" style="height:${gridTotalPx}px;">
                        ${offHoursHtml}
                        ${workHoursHtml}
                        ${blocksHtml}
                        ${gridLinesStr}
                        ${showNowLine ? `<div class="wt-ob-now-line" style="top:${nowTopPx}px;"></div>` : ''}
                        ${eventsHtml}
                    </div>
                </div>
            `;
        }).join('');

        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card wt-ob-toolbar">
                    <div class="wt-ob-date-nav">
                        <button type="button" id="ob-prev-day" class="wt-btn wt-btn-sm" title="Ngày trước">◀</button>
                        <input type="date" id="ob-date-input" value="${esc(state.onboardDate)}">
                        <button type="button" id="ob-next-day" class="wt-btn wt-btn-sm" title="Ngày sau">▶</button>
                        <button type="button" id="ob-today-btn" class="wt-btn wt-btn-sm ${isToday ? 'wt-btn-primary' : ''}">Hôm nay (CT)</button>
                    </div>

                    <div class="wt-ob-filters">
                        <label class="wt-ob-toggle">
                            <input type="checkbox" id="ob-only-busy" ${state.onboardOnlyBusy ? 'checked' : ''}>
                            <span>Chỉ NV có lịch</span>
                        </label>
                        <button type="button" id="ob-fit-toggle" class="wt-btn wt-btn-sm ${isFitAll ? 'wt-btn-primary' : ''}" title="Chuyển giữa chế độ thấy toàn bộ cột nhân viên trên 1 màn hình và chế độ cột rộng">
                            ${isFitAll ? '📐 Đủ tất cả cột' : '↔ Cột rộng'}
                        </button>
                    </div>

                    <div class="wt-row">
                        <button type="button" id="ob-identity-btn" class="wt-btn wt-btn-primary wt-btn-sm" title="Chọn bạn là nhân viên nào để nhận thông báo lịch hẹn">
                            👤 ${myIdentity.staffName ? `Tôi: ${esc(myIdentity.staffName)}` : 'Tôi là ai?'}
                        </button>
                        ${isManagerOrAdmin() ? `<button type="button" id="ob-assign-staff-btn" class="wt-btn wt-btn-sm" style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.15;padding:4px 10px;" title="Gán sẵn nhân viên Lịch Onboard cho các thành viên"><span>🛠 Gán nhân viên</span><span style="font-size:9.5px;font-weight:500;color:var(--wt-text-muted);">Chỉ Admin &amp; Manager thấy</span></button>` : ''}
                        ${isManagerOrAdmin() ? `<button type="button" id="ob-monitor-toggle-btn" class="wt-btn wt-btn-sm ${state.onboardMonitorOpen ? 'wt-btn-primary' : ''}" title="Bật / tắt bảng nổi theo dõi Fetch API toàn team &amp; chu kỳ tải">📡 <span id="ob-monitor-btn-badge">${state.onboardFetchTableReady ? getOnboardFetchStats().history.length : getOnboardFetchStats().sessionCount}</span></button>` : ''}
                        <button type="button" id="onboard-reload-btn" class="wt-btn wt-btn-sm" ${state.onboardLoading ? 'disabled' : ''}>🔄 Làm mới</button>
                        <button type="button" id="onboard-open-newtab" class="wt-btn wt-btn-primary wt-btn-sm" ${!hasApiConfig && !externalUrl ? 'disabled' : ''}>Mở GoBooking (Tab mới) ↗</button>
                    </div>
                </div>

                <div class="wt-ob-summary">
                    <div class="wt-ob-pills">
                        <span class="wt-ob-pill">👥 <strong>${columns.length}</strong> / ${state.onboardResources.length} nhân viên</span>
                        <span class="wt-ob-pill">📅 <strong>${counts.total}</strong> lịch hẹn</span>
                    </div>
                    <div>
                        <span>Chế độ <strong>Chỉ xem</strong> • Múi giờ <strong>Central Time (CT)</strong>${state.onboardLastUpdated ? ` • Cập nhật ${esc(state.onboardLastUpdated)}` : ''}</span>
                    </div>
                </div>

                ${!hasApiConfig
                    ? `<div class="wt-card" style="text-align:center;padding:36px;color:var(--wt-text-muted);">Chưa cấu hình <code>onboard_api_config</code> trong bảng <code>wt3_app_settings</code> trên Supabase.</div>`
                    : state.onboardLoading
                        ? `<div class="wt-card" style="text-align:center;padding:48px;"><div class="wt-spinner" style="margin:0 auto 12px;"></div>Đang tải Lịch Onboard ngày <strong>${esc(state.onboardDate)}</strong>...</div>`
                        : state.onboardError
                            ? `<div class="wt-card" style="text-align:center;padding:36px;color:var(--wt-danger);">
                                    <div style="font-weight:700;margin-bottom:8px;">Không thể tải dữ liệu Lịch Onboard</div>
                                    <div style="font-size:13px;color:var(--wt-text-muted);margin-bottom:14px;">${esc(state.onboardError)}</div>
                                    <button type="button" id="ob-retry-btn" class="wt-btn wt-btn-primary wt-btn-sm">Thử lại</button>
                               </div>`
                            : columns.length === 0
                                ? `<div class="wt-card" style="text-align:center;padding:36px;color:var(--wt-text-muted);">Không có cột nhân viên nào phù hợp với bộ lọc hiện tại.</div>`
                                : `<div class="wt-ob-board-wrap" id="wt-ob-board-wrap">
                                        <div class="wt-ob-grid ${isFitAll ? 'is-fit-all' : ''}">
                                            <div class="wt-ob-time-col">
                                                <div class="wt-ob-corner"><span>CT</span></div>
                                                <div class="wt-ob-time-body" style="height:${gridTotalPx}px;">
                                                    ${timeTicksHtml.join('')}
                                                    ${showNowLine ? `<div class="wt-ob-now-line" style="top:${nowTopPx}px;"><span class="wt-ob-now-dot"></span></div>` : ''}
                                                </div>
                                            </div>
                                            ${staffColumnsHtml}
                                        </div>
                                   </div>`}
            </div>
        `;

        // Bind controls
        document.getElementById('ob-prev-day')?.addEventListener('click', () => {
            loadOnboardCalendarData(shiftDateStr(state.onboardDate, -1), true);
        });
        document.getElementById('ob-next-day')?.addEventListener('click', () => {
            loadOnboardCalendarData(shiftDateStr(state.onboardDate, 1), true);
        });
        document.getElementById('ob-today-btn')?.addEventListener('click', () => {
            loadOnboardCalendarData(getHoustonTodayStr(), true);
        });
        document.getElementById('ob-date-input')?.addEventListener('change', (e) => {
            if (e.target.value) loadOnboardCalendarData(e.target.value, true);
        });
        document.getElementById('ob-search-input')?.addEventListener('input', (e) => {
            state.onboardSearch = e.target.value;
            renderOnboardView(el);
            const inp = document.getElementById('ob-search-input');
            if (inp) {
                inp.focus();
                inp.setSelectionRange(inp.value.length, inp.value.length);
            }
        });
        document.getElementById('ob-status-filter')?.addEventListener('change', (e) => {
            state.onboardStatusFilter = e.target.value;
            renderOnboardView(el);
        });
        document.getElementById('ob-only-busy')?.addEventListener('change', (e) => {
            state.onboardOnlyBusy = e.target.checked;
            renderOnboardView(el);
        });
        document.getElementById('ob-fit-toggle')?.addEventListener('click', () => {
            state.onboardFitAll = !(state.onboardFitAll !== false);
            renderOnboardView(el);
        });
        document.getElementById('ob-identity-btn')?.addEventListener('click', () => {
            openOnboardIdentityModal();
        });
        document.getElementById('ob-assign-staff-btn')?.addEventListener('click', () => {
            openAssignOnboardStaffModal();
        });
        document.getElementById('ob-monitor-toggle-btn')?.addEventListener('click', (e) => {
            state.onboardMonitorOpen = !state.onboardMonitorOpen;
            e.currentTarget.classList.toggle('wt-btn-primary', state.onboardMonitorOpen);
            syncOnboardFetchMonitor();
        });
        document.getElementById('onboard-reload-btn')?.addEventListener('click', () => {
            loadOnboardCalendarData(state.onboardDate, true);
        });
        document.getElementById('ob-retry-btn')?.addEventListener('click', () => {
            loadOnboardCalendarData(state.onboardDate, true);
        });
        document.getElementById('onboard-open-newtab')?.addEventListener('click', () => {
            const url = externalUrl || getOnboardApiConfig()?.baseUrl;
            if (url) window.open(url, '_blank', 'noopener,noreferrer');
        });
        el.querySelectorAll('[data-ob-ev]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ev = eventLookup.get(String(btn.getAttribute('data-ob-ev')));
                if (ev) openOnboardEventModal(ev);
            });
        });

        if (isManagerOrAdmin()) syncOnboardFetchMonitor();
    }

    // ========================================================================
    // VIEW 6: LỊCH TRỰC & ĐIỀN CHẤM CÔNG LỊCH TRỰC (PRESERVING LIVE APPS SCRIPT API)
    // ========================================================================

    let activeLichTrucReqId = 0;

    const LICH_TRUC_NAME_MAP = {
        'Loc Nguyen (SS-02)': { code: 'SS-15', name: 'Nguyễn Trọng Tấn Lộc' },
        'Tra Le Leader (SS-02)': { code: 'SS-17', name: 'Lê Thị Mỹ Trà' },
        'Long Ngo Leader (SS-01) (Ryan)': { code: 'SS-20', name: 'Ngô Thành Long' },
        'Triet Huynh (SS-03)': { code: 'SS-21', name: 'Huỳnh Minh Triết' },
        'Phuc Phan (SS-02)': { code: 'SS-23', name: 'Phan Vĩnh Phúc' },
        'Vinh Dang Leader (SS-03)': { code: 'SS-27', name: 'Đặng Quang Vinh' },
        'Lan Anh Tran (SS 03)': { code: 'SS-30', name: 'Trần Thị Lan Anh' },
        'Dung Pham (SS-03)': { code: 'SS-34', name: 'Phạm Trung Dũng' },
        'Khoi Le (SS-03)': { code: 'SS-36', name: 'Lê Minh Khôi' },
        'Phong Nguyen (SS-01)': { code: 'SS-37', name: 'Nguyễn Thanh Phong' },
        'Nhu Tran (Derek SS-01)': { code: 'SS-44', name: 'Trần Thị Quỳnh Như' },
        'Tai Tran (SS-01)': { code: 'SS-13', name: 'Trần Thiện Tài' },
        'Nhu Tran (Oliver SS-02)': { code: 'SS-50', name: 'Trần Quỳnh Như' },
        'Dai Phan (SS-01)': { code: 'SS-54', name: 'Phan Lê Quang Đại' },
        'Minh Nguyen (SS-02)': { code: 'SS-51', name: 'Nguyễn Văn Duy Minh' },
        'Tien Vo (SS-01)': { code: 'SS-52', name: 'Võ Minh Tiến' },
        'Thuan Ho (SS-01)': { code: 'SS-53', name: 'Hồ Trần Công Thuận' },
        'Hanh An SS_02': { code: 'SS-55', name: 'Cù Vũ Hạnh Ân' },
        'Triet Vu (SS - 01)': { code: 'SS-09', name: 'Vũ Dương Minh Triết' },
        'Gia Huy SS - 03': { code: 'SS-56', name: 'Nguyễn Ngô Gia Huy' },
        'Huyen Ngo (SS-03)': { code: 'SS-62', name: 'Ngô Thị Ngọc Huyền' },
        'Phuong Pham (SS-02)': { code: '', name: 'Phạm Lam Phương' },
        'Thong Tran (SS-03)': { code: '', name: 'Trần Minh Thông' },
        'Long Bui (SS-02)': { code: 'SS-10', name: 'Bùi Thiên Long' }
    };

    function formatStaffCodeSS(rawCode) {
        const c = String(rawCode || '').trim();
        if (!c) return '';
        if (/^ss[-\s]?\d+/i.test(c)) return c.toUpperCase().replace(/^SS\s*/i, 'SS-').replace(/^SS--/, 'SS-');
        if (/^\d+$/.test(c)) return `SS-${c.padStart(2, '0')}`;
        return c;
    }

    function resolveChamCongStaffInfo(originalName) {
        const cleaned = String(originalName || '').trim();
        const key = cleaned.toLowerCase();

        // Check live linked members in state.usersList & state.user first
        const allUsers = [...(state.usersList || [])];
        if (state.user && !allUsers.some((u) => u.email === state.user.email)) {
            allUsers.push(state.user);
        }
        const linkedUser = allUsers.find(
            (u) => String(u.ui_preferences?.lichTrucStaffName || '').trim().toLowerCase() === key
        );

        // Fallback static NAME_MAP (case-insensitive)
        let staticInfo = LICH_TRUC_NAME_MAP[cleaned] || null;
        if (!staticInfo) {
            const matchedKey = Object.keys(LICH_TRUC_NAME_MAP).find((k) => k.toLowerCase() === key);
            if (matchedKey) staticInfo = LICH_TRUC_NAME_MAP[matchedKey];
        }

        const code = (linkedUser?.staff_code ? formatStaffCodeSS(linkedUser.staff_code) : '') || (staticInfo?.code || '');
        const name = (linkedUser?.full_name ? linkedUser.full_name.trim() : '') || (staticInfo?.name || cleaned);
        return { code, name, originalName: cleaned };
    }

    function parseTimeToMinutes12h(timeStr) {
        const match = String(timeStr || '').match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i);
        if (!match) return null;
        let hour = parseInt(match[1], 10);
        const minute = parseInt(match[2], 10);
        const period = match[3].toUpperCase();
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        return hour * 60 + minute;
    }

    function buildChamCongData(rows) {
        const DEPARTMENT = 'Software Support';
        const TITLE = 'Nhân viên hỗ trợ kỹ thuật';
        if (!Array.isArray(rows) || rows.length < 2) {
            return { entries: [], staffNames: [] };
        }
        const header = Array.isArray(rows[0]) ? rows[0] : [];
        const entries = [];
        const uniqueNames = new Set();

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!Array.isArray(row) || row.length === 0) continue;
            const originalName = String(row[0] ?? '').trim();
            if (!originalName) continue;
            const upperOrig = originalName.toUpperCase();
            if (upperOrig.includes('LỊCH TRỰC THÁNG') || upperOrig.includes('SOFTWARE SUPPORT')) continue;

            const info = resolveChamCongStaffInfo(originalName);
            const code = info.code;
            const name = info.name;
            if (name && name.trim() !== '') uniqueNames.add(name.trim());

            for (let col = 1; col < row.length; col++) {
                const shiftStr = String(row[col] ?? '').trim();
                const headerText = String(header[col] ?? '');
                if (!shiftStr || !headerText) continue;

                const dateMatch = headerText.match(/(\d{2})\/(\d{2})\/(\d{4})/);
                if (!dateMatch) continue;
                const [, dd, mm, yyyy] = dateMatch;
                const dayDisplay = `${dd}/${mm}/${yyyy}`;
                const dateFormula = `=DATE(${yyyy},${Number(mm)},${Number(dd)})`;

                const timeMatch = shiftStr.match(/(\d{1,2}:\d{2}\s?[AP]M)\s*-\s*(\d{1,2}:\d{2}\s?[AP]M)/i);
                if (!timeMatch) continue;

                const startTime = timeMatch[1].replace(/\s+/g, '').toUpperCase();
                const endTime = timeMatch[2].replace(/\s+/g, '').toUpperCase();
                const startMin = parseTimeToMinutes12h(startTime);
                const endMin = parseTimeToMinutes12h(endTime);
                if (startMin === null || endMin === null) continue;

                let diffMin = endMin - startMin;
                if (diffMin < 0) diffMin += 24 * 60;
                let hours = diffMin / 60;
                hours = Number.isInteger(hours) ? hours : Number(hours.toFixed(1));

                entries.push({
                    code,
                    name,
                    originalName,
                    department: DEPARTMENT,
                    title: TITLE,
                    dayDisplay,
                    dateFormula,
                    startTime,
                    endTime,
                    hours
                });
            }
        }

        const staffNames = Array.from(uniqueNames).sort((a, b) => a.localeCompare(b, 'vi'));
        return { entries, staffNames };
    }

    function getMyLichTrucStaffName() {
        return String(state.user?.ui_preferences?.lichTrucStaffName || '').trim();
    }

    function getLichTrucStaffNames() {
        const seen = new Set();
        const names = [];
        (state.lichTrucRows || []).slice(1).forEach((r) => {
            if (!Array.isArray(r) || r.every((c) => String(c ?? '').trim() === '')) return;
            const joinedLower = r.map((c) => String(c ?? '')).join(' ').toLowerCase();
            if (joinedLower.includes('software support') || joinedLower.includes('lịch trực')) return;
            const name = String(r[0] ?? '').trim();
            if (!name) return;
            const key = name.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                names.push(name);
            }
        });
        return names;
    }

    function openLichTrucIdentityModal() {
        const curName = getMyLichTrucStaffName();
        const staffNames = getLichTrucStaffNames();
        const hasExact = curName && staffNames.some((n) => n.toLowerCase() === curName.toLowerCase());
        const missingSavedOpt = curName && !hasExact
            ? `<option value="${esc(curName)}" selected>${esc(curName)} (đã lưu)</option>`
            : '';

        openModal(
            '👤 Chọn tên của bạn trên Lịch trực',
            `
                <form id="wt-lt-identity-form" class="wt-stack-md">
                    <div style="font-size:12.5px;color:var(--wt-text-secondary);line-height:1.5;">
                        Chọn đúng dòng tên của bạn trên Lịch trực để dòng của bạn luôn được ghim lên đầu bảng và đánh dấu nổi bật khi xem lịch trực hàng tháng.<br>
                        <span style="color:var(--wt-text-muted);">💡 Không bắt buộc: nếu chưa thấy tên trong danh sách tức là bạn là nhân viên mới, cứ để trống — khi nào có tên trên Lịch trực rồi thì nhớ chọn vào nhé.</span>
                    </div>
                    <div>
                        <label for="lt-my-staff-select" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Bạn là nhân viên nào trên Lịch trực?</label>
                        <select id="lt-my-staff-select" class="wt-select">
                            <option value="">— Chưa chọn —</option>
                            ${missingSavedOpt}
                            ${staffNames.map((n) => `
                                <option value="${esc(n)}" ${n.toLowerCase() === curName.toLowerCase() ? 'selected' : ''}>${esc(n)}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="wt-row" style="justify-content:flex-end;">
                        <button type="button" class="wt-btn" id="lt-id-cancel">Hủy</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="lt-id-save" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu cài đặt</button>
                    </div>
                </form>
            `,
            () => {
                document.getElementById('lt-id-cancel')?.addEventListener('click', closeModal);
                document.getElementById('wt-lt-identity-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const sel = document.getElementById('lt-my-staff-select');
                    const staffName = sel ? String(sel.value || '').trim() : '';
                    const btn = document.getElementById('lt-id-save');
                    if (btn) { btn.disabled = true; btn.textContent = 'Đang lưu...'; }
                    try {
                        const merged = await global.WebToolAPI.updateUiPreferences({
                            lichTrucStaffName: staffName
                        });
                        if (state.user) state.user.ui_preferences = merged;
                        if (!isViewingAs() && state.realUser) state.realUser.ui_preferences = merged;
                        closeModal();
                        if (staffName) {
                            toast(`Đã chọn "${staffName}" trên Lịch trực!`, 'success');
                        } else {
                            toast('Đã bỏ liên kết tên trên Lịch trực.', 'info');
                        }
                        updateBadges();
                        if (state.activeView === 'schedule') renderActiveView();
                    } catch (err) {
                        toast(err.message || 'Không thể lưu cài đặt.', 'error');
                        if (btn) { btn.disabled = false; btn.textContent = '💾 Lưu cài đặt'; }
                    }
                });
            }
        );
    }

    function openAssignLichTrucStaffModal() {
        if (!isManagerOrAdmin()) return;
        const staffNames = getLichTrucStaffNames();
        const staffKeySet = new Set(staffNames.map((n) => n.toLowerCase()));
        const activeMembers = (state.usersList || [])
            .filter((u) => ['Admin', 'Manager', 'User'].includes(u.role))
            .sort((a, b) => (a.nickname || '').localeCompare(b.nickname || '', 'vi'));

        const pendingChanges = new Map();
        let activeFilter = 'all';
        let searchQuery = '';

        const getEffectiveName = (m) => {
            const uid = String(m.id);
            if (pendingChanges.has(uid)) return String(pendingChanges.get(uid).staffName || '').trim();
            return String(m.ui_preferences?.lichTrucStaffName || '').trim();
        };
        const getEffectiveCode = (m) => {
            const uid = String(m.id);
            if (pendingChanges.has(uid)) return String(pendingChanges.get(uid).staffCode || '').trim();
            return String(m.staff_code || '').trim();
        };

        const getCounts = () => {
            let assigned = 0;
            activeMembers.forEach((m) => {
                if (getEffectiveName(m)) assigned++;
            });
            return {
                all: activeMembers.length,
                assigned,
                unassigned: activeMembers.length - assigned
            };
        };

        const buildRowsHtml = () => {
            const q = searchQuery.trim().toLowerCase();
            const list = activeMembers.filter((m) => {
                const eff = getEffectiveName(m);
                const effCode = getEffectiveCode(m);
                if (activeFilter === 'assigned' && !eff) return false;
                if (activeFilter === 'unassigned' && eff) return false;
                if (q && !`${m.nickname} ${m.full_name} ${m.email} ${eff} ${effCode}`.toLowerCase().includes(q)) return false;
                return true;
            });
            if (!list.length) {
                return `<tr><td colspan="4" class="wt-ob-assign-empty">Không tìm thấy thành viên phù hợp.</td></tr>`;
            }
            const callerIsAdmin = isAdmin();
            return list.map((m) => {
                const uid = String(m.id);
                const origName = String(m.ui_preferences?.lichTrucStaffName || '').trim();
                const origCode = String(m.staff_code || '').trim();
                const effName = getEffectiveName(m);
                const effCode = getEffectiveCode(m);
                const isDirty = pendingChanges.has(uid);
                const isAssigned = Boolean(effName);
                const canEditRow = callerIsAdmin || m.email === state.user?.email || !['Admin', 'Manager'].includes(m.role);
                const missingSavedOpt = origName && !staffKeySet.has(origName.toLowerCase())
                    ? `<option value="${esc(origName)}" ${effName.toLowerCase() === origName.toLowerCase() ? 'selected' : ''}>${esc(origName)} (đã lưu)</option>`
                    : '';

                return `
                    <tr class="wt-ob-assign-row ${isDirty ? 'is-dirty' : ''} ${isAssigned ? 'is-assigned' : ''}">
                        <td>
                            <div class="wt-ob-assign-member">
                                <div class="wt-ob-assign-name">
                                    <span>${esc(m.nickname)}</span>
                                    ${isDirty ? `<span class="wt-ob-dirty-dot">● Đã đổi</span>` : ''}
                                </div>
                                <div class="wt-ob-assign-sub">${esc(m.full_name || m.email)}</div>
                            </div>
                        </td>
                        <td><span class="wt-role-badge role-${esc(m.role)}">${esc(m.role)}</span></td>
                        <td>
                            <input type="text" class="wt-input" style="width:82px;padding:6px 8px;font-family:monospace;font-size:12.5px;" maxlength="20" placeholder="VD: 15" data-lt-code-uid="${esc(uid)}" data-orig-code="${esc(origCode)}" value="${esc(effCode)}" ${!canEditRow || isViewingAs() ? 'disabled' : ''}>
                        </td>
                        <td>
                            <select class="wt-select wt-ob-assign-select ${isAssigned ? 'is-assigned' : ''} ${isDirty ? 'is-dirty' : ''}" data-lt-assign-uid="${esc(uid)}" data-orig-name="${esc(origName)}" ${!canEditRow || isViewingAs() ? 'disabled title="Chỉ Admin mới có quyền gán cho Admin / Manager khác"' : ''}>
                                <option value="">— Chưa gán —</option>
                                ${missingSavedOpt}
                                ${staffNames.map((n) => `
                                    <option value="${esc(n)}" ${n.toLowerCase() === effName.toLowerCase() ? 'selected' : ''}>${esc(n)}</option>
                                `).join('')}
                            </select>
                        </td>
                    </tr>
                `;
            }).join('');
        };

        const initialCounts = getCounts();

        openModal(
            '🛠 Gán nhân viên Lịch trực cho thành viên',
            `
                <div class="wt-ob-assign-body">
                    <div class="wt-ob-assign-top">
                        <div class="wt-ob-assign-desc">
                            Chọn sẵn dòng tên trên Lịch trực cho từng thành viên để lịch trực của họ tự động nổi bật trên cùng. Không bắt buộc gán hết — bạn có thể gán từng người rồi bấm <strong>Lưu</strong> ngay.
                        </div>
                        <div class="wt-ob-assign-toolbar">
                            <input type="text" id="lt-assign-search" class="wt-input" style="flex:1;min-width:200px;" placeholder="🔍 Tìm tên, nickname hoặc email thành viên...">
                            <div class="wt-ob-assign-filters" role="tablist">
                                <button type="button" class="wt-ob-filter-pill active" data-lt-filter="all">Tất cả (<span id="lt-cnt-all">${initialCounts.all}</span>)</button>
                                <button type="button" class="wt-ob-filter-pill" data-lt-filter="assigned">Đã gán (<span id="lt-cnt-assigned">${initialCounts.assigned}</span>)</button>
                                <button type="button" class="wt-ob-filter-pill" data-lt-filter="unassigned">Chưa gán (<span id="lt-cnt-unassigned">${initialCounts.unassigned}</span>)</button>
                            </div>
                        </div>
                    </div>

                    <div class="wt-ob-assign-scroll">
                        <table class="wt-table wt-ob-assign-table">
                            <thead>
                                <tr>
                                    <th>Thành viên</th>
                                    <th style="width:96px;">Vai trò</th>
                                    <th style="width:100px;">Số / Mã NV</th>
                                    <th style="width:260px;">Nhân viên trên Lịch trực</th>
                                </tr>
                            </thead>
                            <tbody id="lt-assign-tbody">
                                ${buildRowsHtml()}
                            </tbody>
                        </table>
                    </div>

                    <div class="wt-ob-assign-footer">
                        <div id="lt-assign-status" class="wt-ob-assign-status">
                            Đã gán <b>${initialCounts.assigned}/${initialCounts.all}</b> thành viên • Không bắt buộc gán hết
                        </div>
                        <div class="wt-row" style="gap:8px;">
                            <button type="button" class="wt-btn" id="lt-assign-cancel">Đóng</button>
                            <button type="button" class="wt-btn wt-btn-primary" id="lt-assign-save-all" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu thay đổi</button>
                        </div>
                    </div>
                </div>
            `,
            (backdrop) => {
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-assign');

                const updateSummaryUI = () => {
                    const c = getCounts();
                    const elAll = document.getElementById('lt-cnt-all');
                    const elAsg = document.getElementById('lt-cnt-assigned');
                    const elUna = document.getElementById('lt-cnt-unassigned');
                    if (elAll) elAll.textContent = String(c.all);
                    if (elAsg) elAsg.textContent = String(c.assigned);
                    if (elUna) elUna.textContent = String(c.unassigned);

                    const statusEl = document.getElementById('lt-assign-status');
                    if (statusEl) {
                        if (pendingChanges.size > 0) {
                            statusEl.innerHTML = `<span class="wt-ob-status-dirty">⚡ ${pendingChanges.size} thay đổi chưa lưu</span> <span>• Đã gán ${c.assigned}/${c.all}</span>`;
                        } else {
                            statusEl.innerHTML = `Đã gán <b>${c.assigned}/${c.all}</b> thành viên • Không bắt buộc gán hết`;
                        }
                    }

                    const saveBtn = document.getElementById('lt-assign-save-all');
                    if (saveBtn && !saveBtn.dataset.saving) {
                        saveBtn.textContent = pendingChanges.size > 0
                            ? `💾 Lưu (${pendingChanges.size})`
                            : '💾 Lưu thay đổi';
                    }
                };

                const rerenderRows = () => {
                    const tbody = document.getElementById('lt-assign-tbody');
                    if (tbody) {
                        tbody.innerHTML = buildRowsHtml();
                        bindSelectListeners();
                    }
                    updateSummaryUI();
                };

                const bindSelectListeners = () => {
                    const syncRowChange = (uid, row) => {
                        const sel = row?.querySelector(`[data-lt-assign-uid="${uid}"]`);
                        const codeInp = row?.querySelector(`[data-lt-code-uid="${uid}"]`);
                        if (!sel) return;
                        const origName = sel.getAttribute('data-orig-name') || '';
                        const origCode = codeInp?.getAttribute('data-orig-code') || '';
                        const valName = String(sel.value || '').trim();
                        const valCode = String(codeInp?.value || '').trim();
                        if (valName === origName && valCode === origCode) {
                            pendingChanges.delete(uid);
                        } else {
                            pendingChanges.set(uid, { staffName: valName, staffCode: valCode });
                        }
                        const isDirty = pendingChanges.has(uid);
                        const isAssigned = Boolean(valName);
                        sel.classList.toggle('is-assigned', isAssigned);
                        sel.classList.toggle('is-dirty', isDirty);
                        if (row) {
                            row.classList.toggle('is-assigned', isAssigned);
                            row.classList.toggle('is-dirty', isDirty);
                            const nameWrap = row.querySelector('.wt-ob-assign-name');
                            const existingDot = nameWrap?.querySelector('.wt-ob-dirty-dot');
                            if (isDirty && nameWrap && !existingDot) {
                                const dot = document.createElement('span');
                                dot.className = 'wt-ob-dirty-dot';
                                dot.textContent = '● Đã đổi';
                                nameWrap.appendChild(dot);
                            } else if (!isDirty && existingDot) {
                                existingDot.remove();
                            }
                        }
                        updateSummaryUI();
                    };

                    document.querySelectorAll('#lt-assign-tbody [data-lt-assign-uid]').forEach((sel) => {
                        const uid = sel.getAttribute('data-lt-assign-uid');
                        sel.addEventListener('change', () => syncRowChange(uid, sel.closest('tr')));
                    });
                    document.querySelectorAll('#lt-assign-tbody [data-lt-code-uid]').forEach((inp) => {
                        const uid = inp.getAttribute('data-lt-code-uid');
                        inp.addEventListener('input', () => syncRowChange(uid, inp.closest('tr')));
                    });
                };

                bindSelectListeners();
                updateSummaryUI();

                document.getElementById('lt-assign-search')?.addEventListener('input', (e) => {
                    searchQuery = e.target.value || '';
                    rerenderRows();
                });

                document.querySelectorAll('[data-lt-filter]').forEach((pill) => {
                    pill.addEventListener('click', () => {
                        activeFilter = pill.getAttribute('data-lt-filter') || 'all';
                        document.querySelectorAll('[data-lt-filter]').forEach((p) => {
                            p.classList.toggle('active', p === pill);
                        });
                        rerenderRows();
                    });
                });

                document.getElementById('lt-assign-cancel')?.addEventListener('click', closeModal);

                document.getElementById('lt-assign-save-all')?.addEventListener('click', async () => {
                    if (pendingChanges.size === 0) {
                        closeModal();
                        toast('Không có thay đổi mới nào cần lưu.', 'info');
                        return;
                    }
                    const btn = document.getElementById('lt-assign-save-all');
                    if (btn) {
                        btn.disabled = true;
                        btn.dataset.saving = '1';
                        btn.textContent = `Đang lưu (${pendingChanges.size})...`;
                    }
                    try {
                        const entries = Array.from(pendingChanges.entries());
                        const results = await Promise.allSettled(
                            entries.map(([uid, data]) =>
                                global.WebToolAPI.setMemberLichTrucStaff(uid, data.staffName, data.staffCode)
                            )
                        );

                        const succeeded = [];
                        const failed = [];
                        results.forEach((res, idx) => {
                            const [uid, data] = entries[idx];
                            if (res.status === 'fulfilled') {
                                succeeded.push([uid, data]);
                            } else {
                                failed.push({ uid, err: res.reason });
                            }
                        });

                        const myUid = String(state.user?.id || '');
                        const selfHit = succeeded.find(([uid]) => uid === myUid);
                        if (selfHit) {
                            state.user.ui_preferences = Object.assign({}, state.user.ui_preferences || {}, {
                                lichTrucStaffName: selfHit[1].staffName
                            });
                            state.user.staff_code = selfHit[1].staffCode;
                            if (!isViewingAs() && state.realUser) {
                                state.realUser.ui_preferences = state.user.ui_preferences;
                                state.realUser.staff_code = selfHit[1].staffCode;
                            }
                        }

                        if (succeeded.length > 0) {
                            await reloadUsers();
                            updateBadges();
                            if (state.activeView === 'schedule') renderActiveView();
                        }

                        if (failed.length === 0) {
                            closeModal();
                            toast(`Đã lưu gán nhân viên & mã NV Lịch trực cho ${succeeded.length} thành viên!`, 'success');
                        } else {
                            succeeded.forEach(([uid, data]) => {
                                pendingChanges.delete(uid);
                                const member = activeMembers.find((m) => String(m.id) === uid);
                                if (member) {
                                    member.ui_preferences = Object.assign({}, member.ui_preferences || {}, {
                                        lichTrucStaffName: data.staffName
                                    });
                                    member.staff_code = data.staffCode;
                                }
                            });
                            const firstMsg = failed[0]?.err?.message || 'Không thể lưu một số thành viên.';
                            toast(
                                succeeded.length > 0
                                    ? `Đã lưu ${succeeded.length} thành viên, nhưng ${failed.length} mục lỗi: ${firstMsg}`
                                    : firstMsg,
                                'error'
                            );
                            if (btn) {
                                delete btn.dataset.saving;
                                btn.disabled = false;
                            }
                            rerenderRows();
                        }
                    } catch (err) {
                        toast(err.message || 'Không thể lưu phân công nhân viên Lịch trực.', 'error');
                        if (btn) {
                            delete btn.dataset.saving;
                            btn.disabled = false;
                        }
                        updateSummaryUI();
                    }
                });
            }
        );
    }

    function pickDefaultLichTrucSheet(sheets) {
        if (!Array.isArray(sheets) || sheets.length === 0) return '';
        const saved = localStorage.getItem('webtool3_lich_truc_selected_sheet');
        if (saved && sheets.some((x) => x.raw === saved)) return saved;

        const now = new Date();
        const target = `${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
        const matchNow = sheets.find((s) => s.label === target);
        if (matchNow) return matchNow.raw;

        const official = sheets.slice(0, 3).find((s) => !s.label.toUpperCase().startsWith('ĐK'));
        if (official) return official.raw;

        return sheets[0].raw;
    }

    const LICH_TRUC_CACHE_KEY = 'wt4_lich_truc_cache_v1';

    function readLichTrucCache() {
        try {
            const parsed = JSON.parse(localStorage.getItem(LICH_TRUC_CACHE_KEY) || 'null');
            if (parsed && typeof parsed === 'object') {
                return {
                    sheets: Array.isArray(parsed.sheets) ? parsed.sheets : [],
                    sheetsByRaw: (parsed.sheetsByRaw && typeof parsed.sheetsByRaw === 'object') ? parsed.sheetsByRaw : {}
                };
            }
        } catch (_) { }
        return { sheets: [], sheetsByRaw: {} };
    }

    function writeLichTrucCache(cacheObj) {
        try {
            const safeByRaw = {};
            const entries = Object.entries(cacheObj.sheetsByRaw || {})
                .sort((a, b) => (Number(b[1]?.fetchedAt) || 0) - (Number(a[1]?.fetchedAt) || 0))
                .slice(0, 12); // keep up to 12 most recent months in localStorage
            entries.forEach(([k, v]) => { safeByRaw[k] = v; });
            localStorage.setItem(LICH_TRUC_CACHE_KEY, JSON.stringify({
                sheets: Array.isArray(cacheObj.sheets) ? cacheObj.sheets : [],
                sheetsByRaw: safeByRaw
            }));
        } catch (_) { }
    }

    function cancelPendingLichTrucDiff() {
        if (state.lichTrucDiffTimer) {
            clearInterval(state.lichTrucDiffTimer);
            state.lichTrucDiffTimer = null;
        }
        state.lichTrucPendingDiff = null;
    }

    function applyPendingLichTrucDiffNow() {
        const diff = state.lichTrucPendingDiff;
        if (!diff) return;
        cancelPendingLichTrucDiff();
        const cache = readLichTrucCache();
        cache.sheets = state.lichTrucSheets;
        cache.sheetsByRaw[diff.sheetRaw] = { rows: diff.freshRows, fetchedAt: Date.now() };
        writeLichTrucCache(cache);
        if (state.lichTrucSelected === diff.sheetRaw) {
            state.lichTrucRows = diff.freshRows;
        }
        if (state.myMonthLichTrucRawSheet === diff.sheetRaw) {
            state.myMonthLichTrucRows = diff.freshRows;
        }
        toast(`Đã cập nhật Lịch trực "${diff.sheetLabel}" mới nhất!`, 'success');
        if (state.activeView === 'schedule') renderActiveView();
    }

    function normalizeRowsSignature(rows) {
        if (!Array.isArray(rows)) return '[]';
        return JSON.stringify(rows.map((r) => Array.isArray(r) ? r.map((c) => String(c ?? '').trim()) : []));
    }

    async function loadLichTrucData(forceReloadSheets = false) {
        const apiBase = getPrivateUrl('lich_truc_api_base');
        if (!apiBase) {
            state.lichTrucLoading = false;
            if (state.activeView === 'schedule') renderActiveView();
            return;
        }
        const reqId = ++activeLichTrucReqId;
        cancelPendingLichTrucDiff();

        const cache = readLichTrucCache();
        const prevCachedSheetRaws = new Set((cache.sheets || []).map((s) => s.raw));

        // 1. Hydrate instantly from localStorage cache when available
        if (state.lichTrucSheets.length === 0 && cache.sheets.length > 0) {
            state.lichTrucSheets = cache.sheets;
            if (!state.lichTrucSelected) {
                state.lichTrucSelected = pickDefaultLichTrucSheet(state.lichTrucSheets);
            }
        }
        const initialSelected = state.lichTrucSelected;
        const cachedEntry = initialSelected ? cache.sheetsByRaw[initialSelected] : null;
        const hasCachedRows = Boolean(cachedEntry && Array.isArray(cachedEntry.rows) && cachedEntry.rows.length > 0);
        const cachedSigBefore = hasCachedRows ? normalizeRowsSignature(cachedEntry.rows) : '';

        if (hasCachedRows) {
            state.lichTrucRows = cachedEntry.rows;
            state.lichTrucLoading = false;
            if (state.activeView === 'schedule') renderActiveView();
        } else {
            state.lichTrucLoading = true;
            if (state.activeView === 'schedule') renderActiveView();
        }

        try {
            const needSheetsFetch = forceReloadSheets || !state.lichTrucSheetsSyncedThisSession || state.lichTrucSheets.length === 0;
            if (needSheetsFetch) {
                const res = await fetch(apiBase);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const json = await res.json();
                if (reqId !== activeLichTrucReqId) return;
                const list = Array.isArray(json) ? json : (json?.value || json?.data || []);
                const freshSheets = Array.isArray(list)
                    ? list
                        .map((s) => ({
                            label: String(s.sheetName || '').trim(),
                            raw: String(s.sheetName || ''),
                            isHidden: Boolean(s.isHidden)
                        }))
                        .filter((s) => s.label)
                    : [];

                // Notify Bell if a brand new month sheet appeared compared to browser cache
                if (prevCachedSheetRaws.size > 0 && freshSheets.length > 0) {
                    const newlyAdded = freshSheets.filter((s) => !prevCachedSheetRaws.has(s.raw) && !s.isHidden);
                    if (newlyAdded.length > 0) {
                        pushOnboardAlert(
                            '🗓 Có Lịch trực tháng mới!',
                            `Vừa cập nhật sheet mới: ${newlyAdded.map((s) => s.label).join(', ')}`
                        );
                    }
                }

                state.lichTrucSheets = freshSheets;
                state.lichTrucSheetsSyncedThisSession = true;
                cache.sheets = freshSheets;
                writeLichTrucCache(cache);

                if (
                    (!state.lichTrucSelected || !state.lichTrucSheets.some((x) => x.raw === state.lichTrucSelected)) &&
                    state.lichTrucSheets.length > 0
                ) {
                    state.lichTrucSelected = pickDefaultLichTrucSheet(state.lichTrucSheets);
                }
            }

            if (state.lichTrucSelected) {
                const targetRaw = state.lichTrucSelected;
                const targetLabel = state.lichTrucSheets.find((s) => s.raw === targetRaw)?.label || targetRaw;
                localStorage.setItem('webtool3_lich_truc_selected_sheet', targetRaw);

                const targetCached = cache.sheetsByRaw[targetRaw];
                const targetHadCache = Boolean(targetCached && Array.isArray(targetCached.rows) && targetCached.rows.length > 0);
                const targetCachedSig = targetHadCache ? normalizeRowsSignature(targetCached.rows) : (targetRaw === initialSelected ? cachedSigBefore : '');

                const res2 = await fetch(`${apiBase}?sheet=${encodeURIComponent(targetRaw)}`);
                if (!res2.ok) throw new Error(`HTTP ${res2.status}`);
                const json2 = await res2.json();
                if (reqId !== activeLichTrucReqId) return;
                const freshRows = Array.isArray(json2)
                    ? json2
                    : (Array.isArray(json2?.data) ? json2.data : (Array.isArray(json2?.values) ? json2.values : []));
                const freshSig = normalizeRowsSignature(freshRows);

                if (targetHadCache && targetCachedSig && freshSig !== targetCachedSig) {
                    // Difference detected between browser local cache and fresh fetch -> notify & apply after 3 seconds!
                    pushOnboardAlert(
                        `🗓 Lịch trực "${targetLabel}" có thay đổi mới`,
                        'Phát hiện dữ liệu mới khác với bản đã lưu — bảng sẽ tự động cập nhật.'
                    );
                    toast(`Phát hiện Lịch trực "${targetLabel}" có thay đổi mới — sẽ cập nhật sau 3 giây...`, 'warning');
                    state.lichTrucPendingDiff = {
                        sheetRaw: targetRaw,
                        sheetLabel: targetLabel,
                        freshRows,
                        countdown: 3
                    };
                    state.lichTrucLoading = false;
                    if (state.activeView === 'schedule') renderActiveView();

                    state.lichTrucDiffTimer = setInterval(() => {
                        if (!state.lichTrucPendingDiff) {
                            cancelPendingLichTrucDiff();
                            return;
                        }
                        state.lichTrucPendingDiff.countdown -= 1;
                        if (state.lichTrucPendingDiff.countdown <= 0) {
                            applyPendingLichTrucDiffNow();
                        } else {
                            const cdEl = document.getElementById('lt-diff-countdown');
                            if (cdEl) cdEl.textContent = String(state.lichTrucPendingDiff.countdown);
                        }
                    }, 1000);
                } else {
                    state.lichTrucRows = freshRows;
                    cache.sheets = state.lichTrucSheets;
                    cache.sheetsByRaw[targetRaw] = { rows: freshRows, fetchedAt: Date.now() };
                    writeLichTrucCache(cache);
                }
            }
        } catch (err) {
            if (reqId !== activeLichTrucReqId) return;
            toast('Không thể tải Lịch trực: ' + err.message, 'error');
        } finally {
            if (reqId === activeLichTrucReqId) {
                state.lichTrucLoading = false;
                if (state.activeView === 'schedule') renderActiveView();
            }
        }
    }

    function closeLichTrucColFilterPopover() {
        document.getElementById('wt-lt-col-popover')?.remove();
        if (state.lichTrucColFilterCloseHandler) {
            document.removeEventListener('mousedown', state.lichTrucColFilterCloseHandler);
            state.lichTrucColFilterCloseHandler = null;
        }
    }

    function resetLichTrucInteractions() {
        state.lichTrucHiddenCols = new Set();
        state.lichTrucHiddenRows = new Set();
        state.lichTrucColFilters = {};
        state.lichTrucColSort = null;
        state.lichTrucCustomOrder = null;
        state.lichTrucMovingRowKey = null;
        closeLichTrucColFilterPopover();
    }

    function parseLichTrucCellTimeRange(cellVal) {
        const raw = String(cellVal ?? '').trim();
        if (!raw || raw === 'x' || raw === 'X') {
            return { raw: '', startMin: null, endMin: null, sortStart: null, sortEnd: null, hasShift: false };
        }
        // US-hours workday in VN time runs PM (evening/night) -> AM (early morning/noon):
        // Map 12:00PM..11:59PM -> 0..719, then 12:00AM..11:59AM -> 720..1439
        const toPmFirstMin = (min24) => (min24 === null || min24 === undefined) ? null : ((min24 + 720) % 1440);
        const buildRange = (startMin, endMin) => {
            const sortStart = toPmFirstMin(startMin);
            let sortEnd = null;
            if (sortStart !== null && endMin !== null) {
                let dur = endMin - startMin;
                if (dur <= 0) dur += 1440;
                sortEnd = sortStart + dur;
            }
            return { raw, startMin, endMin, sortStart, sortEnd, hasShift: true };
        };
        const m12 = raw.match(/(\d{1,2}:\d{2}\s?[AP]M)(?:\s*-\s*(\d{1,2}:\d{2}\s?[AP]M))?/i);
        if (m12) {
            const startMin = parseTimeToMinutes12h(m12[1]);
            const endMin = m12[2] ? parseTimeToMinutes12h(m12[2]) : null;
            return buildRange(startMin, endMin);
        }
        const m24 = raw.match(/(\d{1,2}):(\d{2})/);
        if (m24) {
            const startMin = parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
            return buildRange(startMin, null);
        }
        return { raw, startMin: null, endMin: null, sortStart: null, sortEnd: null, hasShift: true };
    }

    function isLichTrucColFilterActive(colIdx) {
        const f = state.lichTrucColFilters?.[colIdx];
        if (!f) return false;
        return f.mode && f.mode !== 'all';
    }

    function renderScheduleView(el, opts = {}) {
        if (!opts.keepPopover) {
            closeLichTrucColFilterPopover();
        }
        const prevWrap = el.querySelector('.wt-lt-wrap');
        const savedScrollTop = opts.preserveScroll && prevWrap ? prevWrap.scrollTop : null;
        const savedScrollLeft = opts.preserveScroll && prevWrap ? prevWrap.scrollLeft : null;

        const apiBase = getPrivateUrl('lich_truc_api_base');
        const sheetUrl = getPrivateUrl('lich_truc_sheet_url');
        if (apiBase && !state.lichTrucLoading) {
            if (state.lichTrucSheets.length === 0) {
                loadLichTrucData(true);
            } else if (!state.lichTrucSelected || state.lichTrucRows.length === 0) {
                if (!state.lichTrucSelected) {
                    state.lichTrucSelected = pickDefaultLichTrucSheet(state.lichTrucSheets);
                }
                if (state.myMonthLichTrucRawSheet && state.lichTrucSelected === state.myMonthLichTrucRawSheet && state.myMonthLichTrucRows.length > 0) {
                    state.lichTrucRows = state.myMonthLichTrucRows;
                } else {
                    loadLichTrucData(false);
                }
            }
        }

        const q = state.lichTrucStaffFilter.trim().toLowerCase();
        const rawHeader = Array.isArray(state.lichTrucRows[0]) ? state.lichTrucRows[0] : [];
        // Keep column indices excluding any "Tổng" summary column (matches WebTool 3.0)
        const baseColIndices = rawHeader
            .map((h, idx) => ({ h: String(h ?? '').trim(), idx }))
            .filter(({ h, idx }) => idx === 0 || !h.toLowerCase().includes('tổng'))
            .map((x) => x.idx);

        const hiddenColsSet = state.lichTrucHiddenCols instanceof Set ? state.lichTrucHiddenCols : new Set();
        const hiddenRowsSet = state.lichTrucHiddenRows instanceof Set ? state.lichTrucHiddenRows : new Set();

        const visibleColIndices = baseColIndices.filter((idx) => idx === 0 || !hiddenColsSet.has(idx));
        const hiddenColEntries = baseColIndices
            .filter((idx) => idx !== 0 && hiddenColsSet.has(idx))
            .map((idx) => ({ idx, label: String(rawHeader[idx] ?? '').replace(/\n/g, ' ').trim() || `Cột ${idx}` }));
        const headerRow = visibleColIndices.map((idx) => rawHeader[idx] ?? '');

        const cleanCell = (val) => {
            const s = String(val ?? '').trim();
            return (s === 'x' || s === 'X') ? '' : String(val ?? '');
        };

        const myLichTrucName = getMyLichTrucStaffName();
        const myLichTrucKey = myLichTrucName.toLowerCase();

        const isRowMine = (r) => Boolean(myLichTrucKey && String(r[0] ?? '').trim().toLowerCase() === myLichTrucKey);
        const isRowSubHeader = (r) => r.some((c) => String(c ?? '').toLowerCase().includes('lịch trực'));
        const getRowStaffKey = (r) => String(r[0] ?? '').trim().toLowerCase();

        const allStaffItems = getLichTrucStaffNames().map((orig) => {
            const info = resolveChamCongStaffInfo(orig);
            return {
                orig,
                key: orig.toLowerCase(),
                fullName: info.name,
                code: info.code
            };
        });
        const staffNameByKey = new Map(allStaffItems.map((s) => [s.key, s.orig]));
        const totalStaffCount = allStaffItems.length;
        const selectedStaffSet = state.lichTrucChamCongSelected instanceof Set ? state.lichTrucChamCongSelected : null;
        const allStaffChecked = selectedStaffSet === null || (totalStaffCount > 0 && allStaffItems.every((s) => selectedStaffSet.has(s.key)));
        const selectedStaffCount = selectedStaffSet === null
            ? totalStaffCount
            : allStaffItems.filter((s) => selectedStaffSet.has(s.key)).length;
        const isStaffFiltered = selectedStaffSet !== null && selectedStaffCount < totalStaffCount;

        // Base valid rows (used to build per-column unique shift time options)
        const baseStaffRows = state.lichTrucRows.slice(1).filter((r) => {
            if (!Array.isArray(r) || r.every((c) => String(c ?? '').trim() === '')) return false;
            const joinedLower = r.map((c) => String(c ?? '')).join(' ').toLowerCase();
            if (joinedLower.includes('software support')) return false;
            return true;
        });

        const activeColFilterEntries = Object.entries(state.lichTrucColFilters || {})
            .map(([k, f]) => ({ colIdx: Number(k), filter: f }))
            .filter(({ colIdx, filter }) => filter && filter.mode && filter.mode !== 'all' && baseColIndices.includes(colIdx));

        const bodyRows = baseStaffRows.filter((r) => {
            const isSubHdr = isRowSubHeader(r);
            if (isSubHdr) return true;
            const rowOrig = String(r[0] ?? '').trim();
            const rowKey = rowOrig.toLowerCase();
            if (hiddenRowsSet.has(rowKey)) return false;
            if (selectedStaffSet !== null && !selectedStaffSet.has(rowKey)) return false;
            if (q) {
                const joinedLower = r.map((c) => String(c ?? '')).join(' ').toLowerCase();
                const resolved = resolveChamCongStaffInfo(rowOrig);
                if (!joinedLower.includes(q) && !`${resolved.code} ${resolved.name}`.toLowerCase().includes(q)) return false;
            }
            // Per-column time filters (AND across active columns)
            for (const { colIdx, filter } of activeColFilterEntries) {
                const cellVal = cleanCell(r[colIdx] ?? '').trim();
                if (filter.mode === 'has_shift' && !cellVal) return false;
                if (filter.mode === 'empty' && cellVal) return false;
                if (filter.mode === 'values') {
                    const allowed = filter.values instanceof Set ? filter.values : new Set();
                    const normVal = cellVal || '__EMPTY__';
                    if (!allowed.has(normVal)) return false;
                }
            }
            return true;
        });

        // Row ordering:
        // 1. Column time sort (when active)
        // 2. Manual custom row order (when user has moved rows)
        // 3. Default: pin own schedule row to the top (when no subheaders)
        const hasSubHeaders = bodyRows.some((r) => isRowSubHeader(r));
        const activeSort = state.lichTrucColSort && baseColIndices.includes(state.lichTrucColSort.colIdx)
            ? state.lichTrucColSort
            : null;

        if (!hasSubHeaders) {
            if (activeSort) {
                const { colIdx, dir } = activeSort;
                bodyRows.sort((a, b) => {
                    const pa = parseLichTrucCellTimeRange(a[colIdx]);
                    const pb = parseLichTrucCellTimeRange(b[colIdx]);
                    const aHas = pa.hasShift;
                    const bHas = pb.hasShift;
                    if (aHas && !bHas) return -1;
                    if (!aHas && bHas) return 1;
                    if (!aHas && !bHas) return String(a[0] ?? '').localeCompare(String(b[0] ?? ''), 'vi');
                    const aMin = pa.sortStart !== null ? pa.sortStart : 99999;
                    const bMin = pb.sortStart !== null ? pb.sortStart : 99999;
                    if (aMin !== bMin) return dir === 'asc' ? (aMin - bMin) : (bMin - aMin);
                    const aEnd = pa.sortEnd !== null ? pa.sortEnd : 99999;
                    const bEnd = pb.sortEnd !== null ? pb.sortEnd : 99999;
                    if (aEnd !== bEnd) return dir === 'asc' ? (aEnd - bEnd) : (bEnd - aEnd);
                    return pa.raw.localeCompare(pb.raw, 'vi');
                });
            } else if (Array.isArray(state.lichTrucCustomOrder) && state.lichTrucCustomOrder.length > 0) {
                const orderIdxMap = new Map(state.lichTrucCustomOrder.map((k, i) => [k, i]));
                bodyRows.sort((a, b) => {
                    const ia = orderIdxMap.has(getRowStaffKey(a)) ? orderIdxMap.get(getRowStaffKey(a)) : 99999;
                    const ib = orderIdxMap.has(getRowStaffKey(b)) ? orderIdxMap.get(getRowStaffKey(b)) : 99999;
                    return ia - ib;
                });
            } else if (myLichTrucKey) {
                bodyRows.sort((a, b) => {
                    const aMine = isRowMine(a);
                    const bMine = isRowMine(b);
                    if (aMine && !bMine) return -1;
                    if (!aMine && bMine) return 1;
                    return 0;
                });
            }
        }

        // Validate moving row still exists in visible bodyRows
        if (state.lichTrucMovingRowKey && !bodyRows.some((r) => !isRowSubHeader(r) && getRowStaffKey(r) === state.lichTrucMovingRowKey)) {
            state.lichTrucMovingRowKey = null;
        }
        const movingRowKey = state.lichTrucMovingRowKey;
        const movingRowName = movingRowKey ? (staffNameByKey.get(movingRowKey) || movingRowKey) : '';

        const hasCustomOrder = Array.isArray(state.lichTrucCustomOrder) && state.lichTrucCustomOrder.length > 0;
        const hasAnyInteraction = hiddenColEntries.length > 0 || hiddenRowsSet.size > 0 || activeColFilterEntries.length > 0 || Boolean(activeSort) || hasCustomOrder;

        const formatCellHtml = (val) => esc(cleanCell(val)).replace(/\n/g, '<br>');

        // Build Chấm Công dataset from the same monthly sheet
        const chamCong = buildChamCongData(state.lichTrucRows);
        const myChamCongName = myLichTrucName ? resolveChamCongStaffInfo(myLichTrucName).name : '';
        const isChamCongMode = state.lichTrucMode === 'chamcong';

        // Filter Chấm Công entries by unified selected staff checkboxes AND search input
        const visibleChamCongEntries = chamCong.entries.filter((item) => {
            const origKey = String(item.originalName || '').trim().toLowerCase();
            if (selectedStaffSet !== null && !selectedStaffSet.has(origKey)) return false;
            if (q && !`${item.code} ${item.name} ${item.originalName} ${item.dayDisplay}`.toLowerCase().includes(q)) return false;
            return true;
        });
        const totalChamCongHours = visibleChamCongEntries.reduce((sum, x) => sum + (Number(x.hours) || 0), 0);
        const totalChamCongHoursLabel = Number.isInteger(totalChamCongHours) ? totalChamCongHours : Number(totalChamCongHours.toFixed(1));

        const dropdownStaffItems = allStaffItems.filter((s) => {
            if (!q) return true;
            return `${s.orig} ${s.fullName} ${s.code}`.toLowerCase().includes(q);
        });

        const myShortLichTrucName = myLichTrucName ? myLichTrucName.replace(/\s*\([^)]*\)/g, '').trim() : '';

        const buildColFilterSummaryLabel = (colIdx) => {
            const hLabel = String(rawHeader[colIdx] ?? '').replace(/\n/g, ' ').trim();
            const f = state.lichTrucColFilters?.[colIdx];
            if (!f) return hLabel;
            if (f.mode === 'has_shift') return `${hLabel}: Có ca`;
            if (f.mode === 'empty') return `${hLabel}: Trống ca`;
            if (f.mode === 'values') {
                const count = f.values instanceof Set ? f.values.size : 0;
                return `${hLabel}: ${count} khung giờ`;
            }
            return hLabel;
        };

        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card wt-lt-toolbar-card">
                    <div class="wt-lt-toolbar">
                        <div class="wt-lt-toolbar-left">
                            <select id="lt-sheet-select" class="wt-select wt-lt-month-select" title="Chọn tháng Lịch trực">
                                ${state.lichTrucSheets.length === 0
                ? `<option value="">${apiBase ? 'Đang tải...' : 'Chưa cấu hình'}</option>`
                : state.lichTrucSheets.map((s) => `<option value="${esc(s.raw)}" ${s.raw === state.lichTrucSelected ? 'selected' : ''}>📅 ${esc(s.label)}</option>`).join('')}
                            </select>
                            <div class="wt-subtabs wt-lt-mode-tabs" role="tablist">
                                <button type="button" class="wt-subtab-btn ${!isChamCongMode ? 'active' : ''}" data-lt-mode="schedule" title="Xem Lịch trực cuối tuần">📅 Lịch trực</button>
                                <button type="button" class="wt-subtab-btn ${isChamCongMode ? 'active' : ''}" data-lt-mode="chamcong" title="Xem &amp; copy bảng Điền Chấm Công Lịch Trực">📝 Chấm công</button>
                            </div>
                            <div class="wt-lt-combo" id="lt-staff-combo">
                                <div class="wt-lt-combo-box ${state.lichTrucFilterPanelOpen ? 'is-open' : ''}">
                                    <input id="lt-staff-filter" class="wt-lt-combo-input" type="text" autocomplete="off" placeholder="🔍 Tìm nhân viên..." value="${esc(state.lichTrucStaffFilter)}">
                                    ${state.lichTrucStaffFilter ? `<button type="button" id="lt-staff-clear-q" class="wt-lt-combo-clear" title="Xóa từ khóa tìm kiếm">✕</button>` : ''}
                                    <button type="button" id="lt-staff-dd-toggle" class="wt-lt-combo-count ${isStaffFiltered ? 'is-filtered' : ''}" title="Chọn / bỏ chọn nhân viên (${selectedStaffCount}/${totalStaffCount})">
                                        <span>${selectedStaffCount}/${totalStaffCount}</span>
                                        <span style="font-size:10px;opacity:0.8;">▾</span>
                                    </button>
                                </div>
                                <div id="lt-staff-dropdown" class="wt-lt-combo-dropdown ${state.lichTrucFilterPanelOpen ? '' : 'hidden-el'}">
                                    <div class="wt-lt-combo-dd-head">
                                        <label class="wt-lt-combo-all-row">
                                            <input type="checkbox" id="lt-dd-all-staffs" ${allStaffChecked ? 'checked' : ''}>
                                            <span>All Staffs (${selectedStaffCount}/${totalStaffCount})</span>
                                        </label>
                                        ${myLichTrucKey ? `
                                            <button type="button" id="lt-dd-only-me" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">
                                                ${selectedStaffSet && selectedStaffSet.size === 1 && selectedStaffSet.has(myLichTrucKey) ? 'Hiện tất cả' : 'Chỉ tôi'}
                                            </button>
                                        ` : ''}
                                    </div>
                                    <div class="wt-lt-combo-dd-list" id="lt-staff-dd-list">
                                        ${dropdownStaffItems.length === 0
                                            ? `<div style="padding:14px;text-align:center;font-size:12px;color:var(--wt-text-muted);">Không tìm thấy nhân viên phù hợp.</div>`
                                            : dropdownStaffItems.map((s) => {
                                                const checked = selectedStaffSet === null || selectedStaffSet.has(s.key);
                                                const showSub = s.fullName && s.fullName.toLowerCase() !== s.orig.toLowerCase();
                                                return `
                                                    <label class="wt-lt-combo-item ${checked ? 'is-checked' : ''}">
                                                        <input type="checkbox" data-lt-staff-key="${esc(s.key)}" ${checked ? 'checked' : ''}>
                                                        <span class="wt-lt-combo-item-text">
                                                            <span class="wt-lt-combo-item-main">${esc(isChamCongMode ? s.fullName : s.orig)}</span>
                                                            ${showSub ? `<span class="wt-lt-combo-item-sub">${esc(isChamCongMode ? s.orig : s.fullName)}${s.code ? ` • ${esc(s.code)}` : ''}</span>` : ''}
                                                        </span>
                                                    </label>
                                                `;
                                            }).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="wt-lt-toolbar-right">
                            <button type="button" id="lt-identity-btn" class="wt-btn wt-btn-primary wt-btn-sm wt-lt-id-btn" title="${myLichTrucName ? `Đang chọn: ${esc(myLichTrucName)} — bấm để đổi` : 'Chọn tên của bạn trên Lịch trực để ghim lên đầu bảng'}">
                                <span>👤</span>
                                <span class="wt-lt-id-text">${myShortLichTrucName ? esc(myShortLichTrucName) : 'Tôi là ai?'}</span>
                            </button>
                            ${isManagerOrAdmin() ? `<button type="button" id="lt-assign-staff-btn" class="wt-btn wt-btn-sm" style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.12;padding:3px 9px;height:34px;justify-content:center;" title="Gán sẵn tên Lịch trực cho các thành viên"><span style="font-size:11.5px;">🛠 Gán nhân viên</span><span style="font-size:9px;font-weight:500;color:var(--wt-text-muted);">Chỉ Admin &amp; Manager thấy</span></button>` : ''}
                            <button type="button" id="lt-copy-rows" class="wt-btn wt-btn-sm wt-lt-icon-btn ${isChamCongMode ? 'wt-btn-primary' : ''}" title="${isChamCongMode ? 'Copy các dòng chấm công (tự đổi Ngày sang =DATE(yyyy,mm,dd) cho Google Sheet)' : 'Copy các dòng lịch trực đang hiển thị'}" aria-label="Copy">📋</button>
                            ${sheetUrl ? `<a class="wt-btn wt-btn-sm wt-lt-icon-btn" href="${esc(sheetUrl)}" target="_blank" rel="noopener noreferrer" title="Mở Google Sheet gốc" aria-label="Google Sheet"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path fill="#87CEAC" d="M14.5 2v5.5H20L14.5 2z"/><path fill="#FFFFFF" d="M7.5 11h9v1.5h-9V11zm0 3h9v1.5h-9V14zm0 3h9v1.5h-9V17zm3.5-6h1.5v7.5H11V11z"/></svg></a>` : ''}
                            <button type="button" id="lt-refresh" class="wt-btn wt-btn-sm wt-lt-icon-btn" title="Làm mới dữ liệu Lịch trực" aria-label="Làm mới">🔄</button>
                        </div>
                    </div>

                    ${state.lichTrucPendingDiff ? `
                        <div class="wt-lt-diff-banner">
                            <div>
                                <span>🔄 <b>Phát hiện Lịch trực "${esc(state.lichTrucPendingDiff.sheetLabel)}" có thay đổi mới</b> so với bản đã lưu — tự động cập nhật sau <b id="lt-diff-countdown">${state.lichTrucPendingDiff.countdown}</b> giây...</span>
                            </div>
                            <button type="button" id="lt-diff-apply-now" class="wt-btn wt-btn-primary wt-btn-sm">Cập nhật ngay</button>
                        </div>
                    ` : ''}

                    ${!isChamCongMode && movingRowKey ? `
                        <div class="wt-lt-moving-banner">
                            <div class="wt-lt-moving-banner-text">
                                <span>⠿ Đang di chuyển hàng: <b>${esc(movingRowName)}</b></span>
                                <span class="wt-lt-moving-banner-hint">— Bấm nút <b>"↓ Đặt ở dưới đây"</b> ở hàng mong muốn để chèn vào ngay bên dưới.</span>
                            </div>
                            <div class="wt-row" style="gap:6px;flex-shrink:0;">
                                <button type="button" id="lt-move-to-top" class="wt-btn wt-btn-primary wt-btn-sm">↑ Đặt lên đầu bảng</button>
                                <button type="button" id="lt-move-cancel" class="wt-btn wt-btn-sm">✕ Hủy</button>
                            </div>
                        </div>
                    ` : ''}

                    ${!isChamCongMode && hasAnyInteraction ? `
                        <div class="wt-lt-status-bar">
                            <div class="wt-lt-status-chips">
                                ${hiddenColEntries.map((c) => `
                                    <button type="button" class="wt-lt-status-chip" data-lt-unhide-col="${c.idx}" title="Bấm để hiện lại cột ${esc(c.label)}">
                                        <span>👁 Cột ẩn: ${esc(c.label)}</span>
                                        <span class="wt-lt-chip-x">+</span>
                                    </button>
                                `).join('')}
                                ${hiddenRowsSet.size > 0 ? `
                                    <button type="button" id="lt-unhide-all-rows" class="wt-lt-status-chip" title="Bấm để hiện lại ${hiddenRowsSet.size} hàng nhân viên đã tạm ẩn">
                                        <span>👤 Đang ẩn ${hiddenRowsSet.size} hàng</span>
                                        <span class="wt-lt-chip-x">Hiện lại</span>
                                    </button>
                                ` : ''}
                                ${activeColFilterEntries.map(({ colIdx }) => `
                                    <button type="button" class="wt-lt-status-chip is-filter" data-lt-clear-col-filter="${colIdx}" title="Bấm để bỏ lọc thời gian cột này">
                                        <span>⏱ ${esc(buildColFilterSummaryLabel(colIdx))}</span>
                                        <span class="wt-lt-chip-x">✕</span>
                                    </button>
                                `).join('')}
                                ${activeSort ? `
                                    <button type="button" id="lt-clear-col-sort" class="wt-lt-status-chip is-filter" title="Bấm để bỏ sắp xếp theo giờ">
                                        <span>${activeSort.dir === 'asc' ? '↑ PM → AM' : '↓ AM → PM'}: ${esc(String(rawHeader[activeSort.colIdx] ?? '').replace(/\n/g, ' ').trim())}</span>
                                        <span class="wt-lt-chip-x">✕</span>
                                    </button>
                                ` : ''}
                                ${hasCustomOrder ? `
                                    <button type="button" id="lt-reset-row-order" class="wt-lt-status-chip" title="Khôi phục thứ tự hàng mặc định">
                                        <span>↕ Đã sắp xếp lại hàng</span>
                                        <span class="wt-lt-chip-x">Mặc định</span>
                                    </button>
                                ` : ''}
                            </div>
                            <button type="button" id="lt-reset-all-interactions" class="wt-btn wt-btn-sm" style="padding:3px 9px;font-size:11.5px;flex-shrink:0;" title="Hiện lại tất cả cột/hàng đã ẩn, bỏ lọc giờ và khôi phục thứ tự gốc">↺ Khôi phục tất cả</button>
                        </div>
                    ` : ''}

                    ${isChamCongMode ? `
                        <div class="wt-lt-cc-banner">
                            <div>
                                <strong>📝 Bạn đang xem mục Điền Chấm Công Lịch Trực</strong>
                                <span style="margin-left:8px;opacity:0.85;">• ${visibleChamCongEntries.length} dòng • Tổng <b>${totalChamCongHoursLabel}</b> giờ • Khi copy, cột Ngày tự đổi sang <code>=DATE(yyyy,mm,dd)</code> để dán thẳng vào Google Sheet.</span>
                            </div>
                            ${myLichTrucKey ? `
                                <button type="button" id="lt-cc-only-me" class="wt-btn wt-btn-sm">
                                    ${selectedStaffSet && selectedStaffSet.size === 1 && selectedStaffSet.has(myLichTrucKey) ? '👥 Hiện tất cả NV' : '👤 Chỉ chấm công của tôi'}
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}
                </div>

                ${!apiBase
                ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);padding:32px;">Chưa cấu hình <code>lich_truc_api_base</code> trong bảng <code>wt3_app_settings</code> trên Supabase.</div>`
                : state.lichTrucLoading
                ? `<div class="wt-card" style="text-align:center;padding:36px;"><div class="wt-spinner" style="margin:0 auto 10px;"></div>Đang tải Lịch trực...</div>`
                : isChamCongMode
                    ? (visibleChamCongEntries.length === 0
                        ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);padding:32px;">Không có dòng chấm công nào phù hợp với bộ lọc hiện tại.</div>`
                        : `<div class="wt-table-wrap wt-lt-wrap">
                                <table class="wt-table wt-lt-table wt-lt-cc-table">
                                    <thead>
                                        <tr>
                                            <th>Mã số</th>
                                            <th>Họ tên</th>
                                            <th>Phòng</th>
                                            <th>Chức vụ</th>
                                            <th>Ngày làm việc</th>
                                            <th>Ngoài giờ từ</th>
                                            <th>Ngoài giờ đến</th>
                                            <th>Tổng giờ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${visibleChamCongEntries.map((item) => {
                                            const isMine = Boolean(myChamCongName && item.name.toLowerCase() === myChamCongName.toLowerCase());
                                            return `
                                                <tr class="${isMine ? 'wt-lt-my-row' : ''}">
                                                    <td style="font-family:monospace;font-weight:700;">${esc(item.code)}</td>
                                                    <td style="font-weight:700;">${isMine ? `★ ${esc(item.name)}` : esc(item.name)}</td>
                                                    <td>${esc(item.department)}</td>
                                                    <td>${esc(item.title)}</td>
                                                    <td style="font-family:monospace;font-weight:600;" title="Copy ra Google Sheet: ${esc(item.dateFormula)}">${esc(item.dayDisplay)}</td>
                                                    <td style="font-family:monospace;">${esc(item.startTime)}</td>
                                                    <td style="font-family:monospace;">${esc(item.endTime)}</td>
                                                    <td style="font-weight:700;text-align:center;">${esc(item.hours)}</td>
                                                </tr>
                                            `;
                                        }).join('')}
                                    </tbody>
                                </table>
                           </div>`)
                : bodyRows.length === 0
                    ? `<div class="wt-card" style="text-align:center;color:var(--wt-text-muted);padding:32px;">Không có dữ liệu lịch trực phù hợp.${hasAnyInteraction ? ` <button type="button" id="lt-empty-reset-btn" class="wt-btn wt-btn-sm wt-btn-primary" style="margin-left:8px;">↺ Khôi phục bảng</button>` : ''}</div>`
                    : `<div class="wt-table-wrap wt-lt-wrap">
                            <table class="wt-table wt-lt-table ${movingRowKey ? 'is-moving-mode' : ''}">
                                <thead>
                                    <tr>${visibleColIndices.map((colIdx, pos) => {
                                        const h = rawHeader[colIdx] ?? '';
                                        if (pos === 0) {
                                            return `<th>
                                                <div class="wt-lt-th-first">
                                                    <div>${formatCellHtml(h)}</div>
                                                    ${movingRowKey ? `<button type="button" class="wt-lt-insert-below-btn wt-lt-insert-top-btn" data-lt-insert-top="1" title="Đặt hàng đang di chuyển lên đầu bảng">↑ Đặt lên đầu</button>` : ''}
                                                </div>
                                            </th>`;
                                        }
                                        const colFiltered = isLichTrucColFilterActive(colIdx);
                                        const colSortedDir = activeSort && activeSort.colIdx === colIdx ? activeSort.dir : '';
                                        const filterActive = colFiltered || Boolean(colSortedDir);
                                        const sortBadge = colSortedDir === 'asc' ? '↑' : (colSortedDir === 'desc' ? '↓' : '');
                                        return `<th class="${filterActive ? 'wt-lt-th-filtered' : ''}">
                                            <div class="wt-lt-th-inner">
                                                <div class="wt-lt-th-actions">
                                                    <button type="button" class="wt-lt-th-btn wt-lt-th-btn-filter ${filterActive ? 'is-active' : ''}" data-lt-col-filter="${colIdx}" title="Lọc / sắp xếp thời gian của cột này">
                                                        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 3h13v1.8h-13V3zm2.2 4.1h8.6v1.8H3.7V7.1zm2.5 4.1h3.6V13H6.2v-1.8z"/></svg>
                                                        ${sortBadge ? `<span class="wt-lt-th-sort-dir">${sortBadge}</span>` : ''}
                                                        ${colFiltered ? `<span class="wt-lt-th-dot"></span>` : ''}
                                                    </button>
                                                    <button type="button" class="wt-lt-th-btn wt-lt-th-btn-hide" data-lt-hide-col="${colIdx}" title="Tạm ẩn cột này">✕</button>
                                                </div>
                                                <div class="wt-lt-th-label">${formatCellHtml(h)}</div>
                                            </div>
                                        </th>`;
                                    }).join('')}</tr>
                                </thead>
                                <tbody>
                                    ${bodyRows.map((row) => {
                                        const isSubHeader = isRowSubHeader(row);
                                        const rowKey = getRowStaffKey(row);
                                        const isMine = !isSubHeader && isRowMine(row);
                                        const isMovingThis = !isSubHeader && Boolean(movingRowKey && rowKey === movingRowKey);
                                        const canInsertBelow = !isSubHeader && Boolean(movingRowKey && rowKey !== movingRowKey);
                                        return `<tr class="${isSubHeader ? 'wt-lt-subheader' : ''} ${isMine ? 'wt-lt-my-row' : ''} ${isMovingThis ? 'wt-lt-row-is-moving' : ''}">${visibleColIndices.map((colIdx, pos) => {
                                            const rawVal = cleanCell(row[colIdx] ?? '');
                                            const hasShift = pos > 0 && !isSubHeader && rawVal.trim() !== '';
                                            if (pos === 0 && !isSubHeader) {
                                                const nameHtml = isMine
                                                    ? `<span class="wt-lt-my-name">★ ${formatCellHtml(rawVal)} <span class="wt-self-pill">Bạn</span></span>`
                                                    : `<span class="wt-lt-row-name">${formatCellHtml(rawVal)}</span>`;
                                                return `<td class="wt-lt-staff-col">
                                                    <div class="wt-lt-row-cell">
                                                        <div class="wt-lt-row-actions">
                                                            <button type="button" class="wt-lt-row-btn wt-lt-row-btn-hide" data-lt-hide-row="${esc(rowKey)}" title="Tạm ẩn hàng này">✕</button>
                                                            <button type="button" class="wt-lt-row-btn wt-lt-row-btn-move ${isMovingThis ? 'is-active' : ''}" data-lt-move-row="${esc(rowKey)}" title="${isMovingThis ? 'Hủy di chuyển hàng này' : 'Di chuyển hàng này'}">
                                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="2" r="1.15"/><circle cx="8.5" cy="2" r="1.15"/><circle cx="3.5" cy="6" r="1.15"/><circle cx="8.5" cy="6" r="1.15"/><circle cx="3.5" cy="10" r="1.15"/><circle cx="8.5" cy="10" r="1.15"/></svg>
                                                            </button>
                                                        </div>
                                                        <div class="wt-lt-row-main">
                                                            ${nameHtml}
                                                            ${isMovingThis ? `<span class="wt-lt-moving-tag">Đang di chuyển</span>` : ''}
                                                            ${canInsertBelow ? `<button type="button" class="wt-lt-insert-below-btn" data-lt-insert-after="${esc(rowKey)}" title="Chèn '${esc(movingRowName)}' xuống ngay dưới hàng này">↓ Đặt ở dưới đây</button>` : ''}
                                                        </div>
                                                    </div>
                                                </td>`;
                                            }
                                            return `<td class="${pos === 0 ? 'wt-lt-staff-col' : ''} ${hasShift ? 'wt-lt-has-shift' : ''}">${formatCellHtml(rawVal)}</td>`;
                                        }).join('')}</tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>`}
            </div>
        `;

        if (savedScrollTop !== null || savedScrollLeft !== null) {
            const newWrap = el.querySelector('.wt-lt-wrap');
            if (newWrap) {
                if (savedScrollTop !== null) newWrap.scrollTop = savedScrollTop;
                if (savedScrollLeft !== null) newWrap.scrollLeft = savedScrollLeft;
            }
        }

        const rerenderPreserve = (keepPopover = false) => renderScheduleView(el, { preserveScroll: true, keepPopover });

        const applyRowMove = (targetKeyOrTop) => {
            const srcKey = state.lichTrucMovingRowKey;
            if (!srcKey) return;
            // Build complete baseline order from current displayed rows + any hidden rows
            const currentOrder = [];
            const seen = new Set();
            bodyRows.forEach((r) => {
                if (isRowSubHeader(r)) return;
                const k = getRowStaffKey(r);
                if (k && !seen.has(k)) { seen.add(k); currentOrder.push(k); }
            });
            allStaffItems.forEach((s) => {
                if (s.key && !seen.has(s.key)) { seen.add(s.key); currentOrder.push(s.key); }
            });
            const withoutSrc = currentOrder.filter((k) => k !== srcKey);
            if (targetKeyOrTop === '__TOP__') {
                withoutSrc.unshift(srcKey);
            } else {
                const targetIdx = withoutSrc.indexOf(targetKeyOrTop);
                if (targetIdx >= 0) withoutSrc.splice(targetIdx + 1, 0, srcKey);
                else withoutSrc.push(srcKey);
            }
            state.lichTrucCustomOrder = withoutSrc;
            state.lichTrucColSort = null;
            state.lichTrucMovingRowKey = null;
            rerenderPreserve(false);
        };

        // Open floating column time filter/sort popover
        const openColFilterPopover = (colIdx, anchorBtn) => {
            const existing = document.getElementById('wt-lt-col-popover');
            const alreadySame = existing && Number(existing.getAttribute('data-col-idx')) === colIdx;
            closeLichTrucColFilterPopover();
            if (alreadySame) return;

            const colTitle = String(rawHeader[colIdx] ?? '').replace(/\n/g, ' ').trim() || `Cột ${colIdx}`;
            // Count unique shift values across all non-subheader rows for this column
            const valueCounts = new Map();
            let emptyCount = 0;
            let hasShiftCount = 0;
            baseStaffRows.forEach((r) => {
                if (isRowSubHeader(r)) return;
                const val = cleanCell(r[colIdx] ?? '').trim();
                if (!val) {
                    emptyCount++;
                } else {
                    hasShiftCount++;
                    valueCounts.set(val, (valueCounts.get(val) || 0) + 1);
                }
            });

            const uniqueTimeOptions = Array.from(valueCounts.entries())
                .map(([val, count]) => ({
                    val,
                    count,
                    parsed: parseLichTrucCellTimeRange(val)
                }))
                .sort((a, b) => {
                    const am = a.parsed.sortStart !== null ? a.parsed.sortStart : 99999;
                    const bm = b.parsed.sortStart !== null ? b.parsed.sortStart : 99999;
                    if (am !== bm) return am - bm;
                    const ae = a.parsed.sortEnd !== null ? a.parsed.sortEnd : 99999;
                    const be = b.parsed.sortEnd !== null ? b.parsed.sortEnd : 99999;
                    if (ae !== be) return ae - be;
                    return a.val.localeCompare(b.val, 'vi');
                });

            const popover = document.createElement('div');
            popover.id = 'wt-lt-col-popover';
            popover.className = 'wt-lt-col-popover';
            popover.setAttribute('data-col-idx', String(colIdx));

            const renderPopoverContent = () => {
                const curSort = state.lichTrucColSort && state.lichTrucColSort.colIdx === colIdx ? state.lichTrucColSort.dir : '';
                const curFilter = state.lichTrucColFilters?.[colIdx] || { mode: 'all', values: null };
                const mode = curFilter.mode || 'all';
                const checkedSet = mode === 'values' && curFilter.values instanceof Set
                    ? curFilter.values
                    : (mode === 'has_shift'
                        ? new Set(uniqueTimeOptions.map((o) => o.val))
                        : (mode === 'empty'
                            ? new Set(['__EMPTY__'])
                            : new Set([...uniqueTimeOptions.map((o) => o.val), '__EMPTY__'])));

                popover.innerHTML = `
                    <div class="wt-lt-col-pop-head">
                        <div class="wt-lt-col-pop-title" title="${esc(colTitle)}">⏱ ${esc(colTitle)}</div>
                        <button type="button" class="wt-lt-col-pop-close" data-pop-close="1" title="Đóng">✕</button>
                    </div>
                    <div class="wt-lt-col-pop-section">
                        <div class="wt-lt-col-pop-label">Sắp xếp theo giờ ca (VN: PM → AM)</div>
                        <div class="wt-lt-col-pop-btn-row">
                            <button type="button" class="wt-btn wt-btn-sm ${curSort === 'asc' ? 'wt-btn-primary' : ''}" data-pop-sort="asc" title="Từ ca tối/khuya (PM) tới ca sáng (AM)">↑ PM → AM</button>
                            <button type="button" class="wt-btn wt-btn-sm ${curSort === 'desc' ? 'wt-btn-primary' : ''}" data-pop-sort="desc" title="Từ ca sáng (AM) ngược về ca tối/khuya (PM)">↓ AM → PM</button>
                        </div>
                    </div>
                    <div class="wt-lt-col-pop-section">
                        <div class="wt-lt-col-pop-label">Lọc nhanh</div>
                        <div class="wt-lt-col-pop-btn-row">
                            <button type="button" class="wt-btn wt-btn-sm ${mode === 'all' ? 'wt-btn-primary' : ''}" data-pop-mode="all">Tất cả (${hasShiftCount + emptyCount})</button>
                            <button type="button" class="wt-btn wt-btn-sm ${mode === 'has_shift' ? 'wt-btn-primary' : ''}" data-pop-mode="has_shift">Có ca (${hasShiftCount})</button>
                            <button type="button" class="wt-btn wt-btn-sm ${mode === 'empty' ? 'wt-btn-primary' : ''}" data-pop-mode="empty">Trống (${emptyCount})</button>
                        </div>
                    </div>
                    <div class="wt-lt-col-pop-section">
                        <div class="wt-row-between" style="margin-bottom:6px;">
                            <span class="wt-lt-col-pop-label" style="margin:0;">Lọc theo khung giờ</span>
                            <button type="button" class="wt-lt-col-pop-link" data-pop-toggle-all="1">${checkedSet.size >= uniqueTimeOptions.length + (emptyCount > 0 ? 1 : 0) ? 'Bỏ chọn hết' : 'Chọn tất cả'}</button>
                        </div>
                        <div class="wt-lt-col-pop-list">
                            ${uniqueTimeOptions.length === 0
                                ? `<div style="padding:10px;text-align:center;font-size:12px;color:var(--wt-text-muted);">Chưa có ca trực trong cột này.</div>`
                                : uniqueTimeOptions.map((opt) => {
                                    const isChecked = checkedSet.has(opt.val);
                                    return `
                                        <div class="wt-lt-col-pop-item ${isChecked ? 'is-checked' : ''}">
                                            <label class="wt-lt-col-pop-item-label">
                                                <input type="checkbox" data-pop-val="${esc(opt.val)}" ${isChecked ? 'checked' : ''}>
                                                <span class="wt-lt-col-pop-val">${esc(opt.val)}</span>
                                                <span class="wt-lt-col-pop-cnt">${opt.count}</span>
                                            </label>
                                            <button type="button" class="wt-lt-col-pop-only" data-pop-only="${esc(opt.val)}" title="Chỉ xem khung giờ này">Chỉ</button>
                                        </div>
                                    `;
                                }).join('')}
                            ${emptyCount > 0 ? `
                                <div class="wt-lt-col-pop-item ${checkedSet.has('__EMPTY__') ? 'is-checked' : ''}">
                                    <label class="wt-lt-col-pop-item-label">
                                        <input type="checkbox" data-pop-val="__EMPTY__" ${checkedSet.has('__EMPTY__') ? 'checked' : ''}>
                                        <span class="wt-lt-col-pop-val" style="font-style:italic;opacity:0.8;">(Không có ca trực)</span>
                                        <span class="wt-lt-col-pop-cnt">${emptyCount}</span>
                                    </label>
                                    <button type="button" class="wt-lt-col-pop-only" data-pop-only="__EMPTY__" title="Chỉ xem người không có ca">Chỉ</button>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="wt-lt-col-pop-foot">
                        <button type="button" class="wt-btn wt-btn-sm" data-pop-reset="1" style="width:100%;">↺ Xóa lọc &amp; sắp xếp cột này</button>
                    </div>
                `;

                popover.querySelector('[data-pop-close]')?.addEventListener('click', closeLichTrucColFilterPopover);

                popover.querySelectorAll('[data-pop-sort]').forEach((b) => {
                    b.addEventListener('click', () => {
                        const dir = b.getAttribute('data-pop-sort');
                        if (state.lichTrucColSort && state.lichTrucColSort.colIdx === colIdx && state.lichTrucColSort.dir === dir) {
                            state.lichTrucColSort = null;
                        } else {
                            state.lichTrucColSort = { colIdx, dir };
                        }
                        rerenderPreserve(true);
                        renderPopoverContent();
                    });
                });

                popover.querySelectorAll('[data-pop-mode]').forEach((b) => {
                    b.addEventListener('click', () => {
                        const nextMode = b.getAttribute('data-pop-mode');
                        if (nextMode === 'all') {
                            delete state.lichTrucColFilters[colIdx];
                        } else {
                            state.lichTrucColFilters[colIdx] = { mode: nextMode, values: null };
                        }
                        rerenderPreserve(true);
                        renderPopoverContent();
                    });
                });

                popover.querySelector('[data-pop-toggle-all]')?.addEventListener('click', () => {
                    const allKeys = [...uniqueTimeOptions.map((o) => o.val), ...(emptyCount > 0 ? ['__EMPTY__'] : [])];
                    if (checkedSet.size >= allKeys.length) {
                        state.lichTrucColFilters[colIdx] = { mode: 'values', values: new Set() };
                    } else {
                        delete state.lichTrucColFilters[colIdx];
                    }
                    rerenderPreserve(true);
                    renderPopoverContent();
                });

                popover.querySelectorAll('[data-pop-val]').forEach((cb) => {
                    cb.addEventListener('change', () => {
                        const val = cb.getAttribute('data-pop-val');
                        const allKeys = [...uniqueTimeOptions.map((o) => o.val), ...(emptyCount > 0 ? ['__EMPTY__'] : [])];
                        const nextSet = new Set(checkedSet);
                        if (cb.checked) nextSet.add(val);
                        else nextSet.delete(val);
                        if (nextSet.size >= allKeys.length) {
                            delete state.lichTrucColFilters[colIdx];
                        } else {
                            state.lichTrucColFilters[colIdx] = { mode: 'values', values: nextSet };
                        }
                        rerenderPreserve(true);
                        renderPopoverContent();
                    });
                });

                popover.querySelectorAll('[data-pop-only]').forEach((b) => {
                    b.addEventListener('click', () => {
                        const val = b.getAttribute('data-pop-only');
                        state.lichTrucColFilters[colIdx] = { mode: 'values', values: new Set([val]) };
                        rerenderPreserve(true);
                        renderPopoverContent();
                    });
                });

                popover.querySelector('[data-pop-reset]')?.addEventListener('click', () => {
                    delete state.lichTrucColFilters[colIdx];
                    if (state.lichTrucColSort && state.lichTrucColSort.colIdx === colIdx) {
                        state.lichTrucColSort = null;
                    }
                    rerenderPreserve(true);
                    renderPopoverContent();
                });
            };

            renderPopoverContent();
            document.body.appendChild(popover);

            // Position smartly near anchor button without overflowing viewport
            const rect = anchorBtn.getBoundingClientRect();
            const popW = Math.min(290, window.innerWidth - 20);
            popover.style.width = `${popW}px`;
            const popRect = popover.getBoundingClientRect();
            let left = rect.left + (rect.width / 2) - (popW / 2);
            left = Math.max(10, Math.min(left, window.innerWidth - popW - 10));
            let top = rect.bottom + 6;
            if (top + popRect.height > window.innerHeight - 10) {
                top = Math.max(10, rect.top - popRect.height - 6);
            }
            popover.style.left = `${Math.round(left)}px`;
            popover.style.top = `${Math.round(top)}px`;

            state.lichTrucColFilterCloseHandler = (ev) => {
                if (!popover.contains(ev.target) && !ev.target.closest?.('[data-lt-col-filter]')) {
                    closeLichTrucColFilterPopover();
                }
            };
            document.addEventListener('mousedown', state.lichTrucColFilterCloseHandler);
        };

        // Table interactive buttons: Hide column, Filter/Sort column, Hide row, Move row, Insert below/top
        el.querySelectorAll('[data-lt-hide-col]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const colIdx = Number(b.getAttribute('data-lt-hide-col'));
                if (!Number.isFinite(colIdx) || colIdx === 0) return;
                if (!(state.lichTrucHiddenCols instanceof Set)) state.lichTrucHiddenCols = new Set();
                state.lichTrucHiddenCols.add(colIdx);
                rerenderPreserve(false);
            });
        });

        el.querySelectorAll('[data-lt-col-filter]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const colIdx = Number(b.getAttribute('data-lt-col-filter'));
                if (!Number.isFinite(colIdx)) return;
                openColFilterPopover(colIdx, b);
            });
        });

        el.querySelectorAll('[data-lt-hide-row]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const key = b.getAttribute('data-lt-hide-row');
                if (!key) return;
                if (!(state.lichTrucHiddenRows instanceof Set)) state.lichTrucHiddenRows = new Set();
                state.lichTrucHiddenRows.add(key);
                if (state.lichTrucMovingRowKey === key) state.lichTrucMovingRowKey = null;
                rerenderPreserve(false);
            });
        });

        el.querySelectorAll('[data-lt-move-row]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const key = b.getAttribute('data-lt-move-row');
                if (!key) return;
                state.lichTrucMovingRowKey = state.lichTrucMovingRowKey === key ? null : key;
                rerenderPreserve(false);
            });
        });

        el.querySelectorAll('[data-lt-insert-after]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const targetKey = b.getAttribute('data-lt-insert-after');
                if (!targetKey) return;
                applyRowMove(targetKey);
            });
        });

        el.querySelectorAll('[data-lt-insert-top]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                applyRowMove('__TOP__');
            });
        });

        document.getElementById('lt-move-to-top')?.addEventListener('click', () => applyRowMove('__TOP__'));
        document.getElementById('lt-move-cancel')?.addEventListener('click', () => {
            state.lichTrucMovingRowKey = null;
            rerenderPreserve(false);
        });

        // Restoration status bar actions
        el.querySelectorAll('[data-lt-unhide-col]').forEach((b) => {
            b.addEventListener('click', () => {
                const colIdx = Number(b.getAttribute('data-lt-unhide-col'));
                state.lichTrucHiddenCols?.delete(colIdx);
                rerenderPreserve(false);
            });
        });
        document.getElementById('lt-unhide-all-rows')?.addEventListener('click', () => {
            state.lichTrucHiddenRows = new Set();
            rerenderPreserve(false);
        });
        el.querySelectorAll('[data-lt-clear-col-filter]').forEach((b) => {
            b.addEventListener('click', () => {
                const colIdx = Number(b.getAttribute('data-lt-clear-col-filter'));
                delete state.lichTrucColFilters[colIdx];
                rerenderPreserve(false);
            });
        });
        document.getElementById('lt-clear-col-sort')?.addEventListener('click', () => {
            state.lichTrucColSort = null;
            rerenderPreserve(false);
        });
        document.getElementById('lt-reset-row-order')?.addEventListener('click', () => {
            state.lichTrucCustomOrder = null;
            rerenderPreserve(false);
        });
        const handleResetAllInteractions = () => {
            resetLichTrucInteractions();
            rerenderPreserve(false);
        };
        document.getElementById('lt-reset-all-interactions')?.addEventListener('click', handleResetAllInteractions);
        document.getElementById('lt-empty-reset-btn')?.addEventListener('click', handleResetAllInteractions);

        document.getElementById('lt-diff-apply-now')?.addEventListener('click', applyPendingLichTrucDiffNow);

        // Mouse drag-to-scroll (grab) on Lịch trực table wrapper
        const ltWrap = el.querySelector('.wt-lt-wrap');
        if (ltWrap) {
            let isGrabbing = false;
            let startX = 0;
            let startScrollLeft = 0;
            ltWrap.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                if (e.target.closest('button, a, input, select, label, textarea')) return;
                isGrabbing = true;
                startX = e.pageX;
                startScrollLeft = ltWrap.scrollLeft;
                ltWrap.classList.add('is-grabbing');
            });
            const stopGrab = () => {
                if (!isGrabbing) return;
                isGrabbing = false;
                ltWrap.classList.remove('is-grabbing');
            };
            ltWrap.addEventListener('mousemove', (e) => {
                if (!isGrabbing) return;
                e.preventDefault();
                ltWrap.scrollLeft = startScrollLeft - (e.pageX - startX);
            });
            ltWrap.addEventListener('mouseup', stopGrab);
            ltWrap.addEventListener('mouseleave', stopGrab);
        }

        document.getElementById('lt-sheet-select')?.addEventListener('change', (e) => {
            state.lichTrucSelected = e.target.value;
            state.lichTrucChamCongSelected = null;
            resetLichTrucInteractions();
            loadLichTrucData(false);
        });

        el.querySelectorAll('[data-lt-mode]').forEach((b) => {
            b.addEventListener('click', () => {
                closeLichTrucColFilterPopover();
                state.lichTrucMovingRowKey = null;
                state.lichTrucMode = b.getAttribute('data-lt-mode') || 'schedule';
                renderScheduleView(el);
            });
        });

        document.getElementById('lt-identity-btn')?.addEventListener('click', openLichTrucIdentityModal);
        document.getElementById('lt-assign-staff-btn')?.addEventListener('click', openAssignLichTrucStaffModal);

        // Unified Search + Multi-select Dropdown Combobox handlers
        const comboEl = document.getElementById('lt-staff-combo');
        const ddEl = document.getElementById('lt-staff-dropdown');
        const comboBoxEl = comboEl?.querySelector('.wt-lt-combo-box');
        const fInput = document.getElementById('lt-staff-filter');

        const openStaffDropdown = () => {
            state.lichTrucFilterPanelOpen = true;
            ddEl?.classList.remove('hidden-el');
            comboBoxEl?.classList.add('is-open');
        };
        const closeStaffDropdown = () => {
            state.lichTrucFilterPanelOpen = false;
            ddEl?.classList.add('hidden-el');
            comboBoxEl?.classList.remove('is-open');
        };

        if (state.ltOutsideClickHandler) {
            document.removeEventListener('mousedown', state.ltOutsideClickHandler);
            state.ltOutsideClickHandler = null;
        }
        state.ltOutsideClickHandler = (e) => {
            if (!state.lichTrucFilterPanelOpen) return;
            const liveCombo = document.getElementById('lt-staff-combo');
            if (liveCombo && !liveCombo.contains(e.target)) {
                state.lichTrucFilterPanelOpen = false;
                document.getElementById('lt-staff-dropdown')?.classList.add('hidden-el');
                liveCombo.querySelector('.wt-lt-combo-box')?.classList.remove('is-open');
            }
        };
        document.addEventListener('mousedown', state.ltOutsideClickHandler);

        fInput?.addEventListener('focus', openStaffDropdown);
        fInput?.addEventListener('click', openStaffDropdown);
        fInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                closeStaffDropdown();
                fInput.blur();
            }
        });
        fInput?.addEventListener('input', () => {
            state.lichTrucStaffFilter = fInput.value;
            state.lichTrucFilterPanelOpen = true;
            renderScheduleView(el);
            const r = document.getElementById('lt-staff-filter');
            if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
        });

        document.getElementById('lt-staff-clear-q')?.addEventListener('click', (e) => {
            e.stopPropagation();
            state.lichTrucStaffFilter = '';
            state.lichTrucFilterPanelOpen = true;
            renderScheduleView(el);
            document.getElementById('lt-staff-filter')?.focus();
        });

        document.getElementById('lt-staff-dd-toggle')?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (state.lichTrucFilterPanelOpen) closeStaffDropdown();
            else {
                openStaffDropdown();
                fInput?.focus();
            }
        });

        const rerenderKeepDropdownScroll = () => {
            const prevTop = document.getElementById('lt-staff-dd-list')?.scrollTop || 0;
            state.lichTrucFilterPanelOpen = true;
            renderScheduleView(el);
            const nextList = document.getElementById('lt-staff-dd-list');
            if (nextList) nextList.scrollTop = prevTop;
        };

        document.getElementById('lt-dd-all-staffs')?.addEventListener('change', (e) => {
            state.lichTrucChamCongSelected = e.target.checked ? null : new Set();
            rerenderKeepDropdownScroll();
        });

        const toggleOnlyMe = () => {
            if (!myLichTrucKey) return;
            const onlyMeActive = state.lichTrucChamCongSelected instanceof Set &&
                state.lichTrucChamCongSelected.size === 1 &&
                state.lichTrucChamCongSelected.has(myLichTrucKey);
            state.lichTrucChamCongSelected = onlyMeActive ? null : new Set([myLichTrucKey]);
            renderScheduleView(el);
        };
        document.getElementById('lt-dd-only-me')?.addEventListener('click', toggleOnlyMe);
        document.getElementById('lt-cc-only-me')?.addEventListener('click', toggleOnlyMe);

        el.querySelectorAll('[data-lt-staff-key]').forEach((cb) => {
            cb.addEventListener('change', () => {
                const key = cb.getAttribute('data-lt-staff-key');
                const nextSet = state.lichTrucChamCongSelected instanceof Set
                    ? new Set(state.lichTrucChamCongSelected)
                    : new Set(allStaffItems.map((s) => s.key));
                if (cb.checked) nextSet.add(key);
                else nextSet.delete(key);
                state.lichTrucChamCongSelected = nextSet.size === totalStaffCount ? null : nextSet;
                rerenderKeepDropdownScroll();
            });
        });

        document.getElementById('lt-refresh')?.addEventListener('click', () => {
            resetLichTrucInteractions();
            loadLichTrucData(true);
        });
        document.getElementById('lt-copy-rows')?.addEventListener('click', () => {
            if (isChamCongMode) {
                if (visibleChamCongEntries.length === 0) {
                    toast('Không có dòng chấm công nào đang hiển thị để copy.', 'warning');
                    return;
                }
                // Copy ONLY body rows with =DATE(yyyy,m,d) formula in column 5 for direct Google Sheet paste
                const text = visibleChamCongEntries
                    .map((item) => [
                        item.code,
                        item.name,
                        item.department,
                        item.title,
                        item.dateFormula,
                        item.startTime,
                        item.endTime,
                        item.hours
                    ].join('\t'))
                    .join('\n') + '\n';
                copyText(text, `Đã copy ${visibleChamCongEntries.length} dòng chấm công (định dạng =DATE cho Google Sheet)!`);
                return;
            }
            const cleanedBody = bodyRows.map((r) => visibleColIndices.map((idx) => cleanCell(r[idx] ?? '').replace(/\n/g, ' ')));
            const cleanedHeader = headerRow.map((h) => String(h ?? '').replace(/\n/g, ' '));
            const text = [cleanedHeader, ...cleanedBody].map((r) => r.join('\t')).join('\n');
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

    const SESSION_ONLINE_WINDOW_MS = 150000; // 2.5 minutes (heartbeat is 60s)
    let isHandlingForceLogout = false;

    function getSessionForceLogoutTs(sess) {
        if (!sess || !global.WebToolAPI?.getForceLogoutTsForSession) return 0;
        return global.WebToolAPI.getForceLogoutTsForSession(
            state.forceLogoutRules,
            sess.user_email,
            sess.device_id
        );
    }

    function isSessionForceLoggedOut(sess) {
        if (!sess) return false;
        const ruleTs = getSessionForceLogoutTs(sess);
        if (!ruleTs) return false;
        const lastSeenMs = Date.parse(sess.last_seen_at || 0) || 0;
        return ruleTs >= lastSeenMs;
    }

    function isSessionOnline(sess) {
        if (!sess || !sess.is_online || !sess.last_seen_at) return false;
        if (isSessionForceLoggedOut(sess)) return false;
        const ts = Date.parse(sess.last_seen_at);
        return Number.isFinite(ts) && (Date.now() - ts) <= SESSION_ONLINE_WINDOW_MS;
    }

    function triggerRemoteForceLogout() {
        if (isHandlingForceLogout) return;
        isHandlingForceLogout = true;
        toast('Thiết bị này đã được đăng xuất từ xa.', 'warning');
        setTimeout(() => {
            if (typeof state.callbacks.onForceLoggedOut === 'function') {
                state.callbacks.onForceLoggedOut();
            } else if (typeof state.callbacks.onLogout === 'function') {
                state.callbacks.onLogout();
            }
        }, 350);
    }

    function formatRelativeTimeVN(isoStr) {
        if (!isoStr) return 'Chưa ghi nhận';
        const ts = Date.parse(isoStr);
        if (!Number.isFinite(ts)) return 'Chưa ghi nhận';
        const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
        if (diffSec < 60) return 'Vừa xong';
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin} phút trước`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr} giờ trước`;
        const diffDay = Math.floor(diffHr / 24);
        if (diffDay < 30) return `${diffDay} ngày trước`;
        return formatDateTimeVN(isoStr);
    }

    function formatDateTimeVN(isoStr) {
        if (!isoStr) return '—';
        const d = new Date(isoStr);
        if (Number.isNaN(d.getTime())) return String(isoStr);
        return d.toLocaleString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }

    function getSessionsForEmail(email) {
        const key = String(email || '').trim().toLowerCase();
        return (state.userSessions || []).filter((s) => String(s.user_email || '').trim().toLowerCase() === key);
    }

    function openUserDevicesModal(acc) {
        openUserActionModal(acc);
    }

    function openUserActionModal(accInput) {
        const acc = (state.usersList || []).find((x) => String(x.id) === String(accInput?.id)) || accInput;
        if (!acc) return;

        const callerIsAdmin = isAdmin();
        const isSelf = acc.email === state.user?.email;
        const isGuestAcc = acc.email === 'guest@softwaresupport.net';
        const canTouch = !isSelf && (callerIsAdmin || !['Admin', 'Manager'].includes(acc.role));
        const canChangeRole = canTouch && !isGuestAcc;
        const canDeleteUser = canTouch && !isGuestAcc;
        const canSuspendUser = canTouch && !isGuestAcc && !['Inactive', 'Pending'].includes(acc.role);
        const canChangeGuestPwd = isGuestAcc && !isSelf && isManagerOrAdmin();
        const canLogoutDevices = isSelf || canTouch;
        const canSaveForm = canChangeRole || canChangeGuestPwd;
        const myDeviceId = global.WebToolAPI?.getDeviceId?.() || '';

        const list = getSessionsForEmail(acc.email);
        const onlineList = list.filter(isSessionOnline);
        const whitelistSet = new Set((state.ipWhitelist?.ips || []).map((x) => String(x.ip || '').trim().toLowerCase()));

        const buildRoleOptions = () => {
            if (isGuestAcc) {
                return `<option value="User" selected>User (Cố định)</option>`;
            }
            const opts = [];
            if (acc.role === 'Pending') {
                opts.push(`<option value="Pending" selected>Pending (Chờ duyệt)</option>`);
            } else if (acc.role === 'Inactive') {
                opts.push(`<option value="Inactive" selected>Inactive (Tạm ngưng)</option>`);
            }
            const roles = [
                { val: 'Admin', label: callerIsAdmin ? 'Admin' : 'Admin (Chỉ Admin)', disabled: !callerIsAdmin && acc.role !== 'Admin' },
                { val: 'Manager', label: callerIsAdmin ? 'Manager' : 'Manager (Chỉ Admin)', disabled: !callerIsAdmin && acc.role !== 'Manager' },
                { val: 'User', label: 'User', disabled: false }
            ];
            roles.forEach((r) => {
                opts.push(`<option value="${r.val}" ${acc.role === r.val ? 'selected' : ''} ${r.disabled ? 'disabled' : ''}>${r.label}</option>`);
            });
            return opts.join('');
        };

        const curGuestPwd = state.guestPassword || '';

        openModal(
            `👤 ${acc.nickname}`,
            `
                <form id="wt-user-action-form" class="wt-um-modal">
                    <div class="wt-um-scroll wt-stack-md">
                    <!-- User summary header -->
                    <div class="wt-um-summary">
                        <div class="wt-um-summary-main">
                            <div class="wt-um-name-row">
                                <strong>${esc(acc.nickname)}</strong>
                                <span class="wt-role-badge role-${esc(acc.role)}">${esc(acc.role)}</span>
                                ${isSelf ? `<span class="wt-self-pill">Tài khoản của bạn</span>` : ''}
                                ${isGuestAcc ? `<span class="wt-guest-pill">Guest</span>` : ''}
                            </div>
                            <div class="wt-um-sub">
                                <span>${esc(acc.full_name || '—')}${acc.staff_code ? ` • #${esc(acc.staff_code)}` : ''}</span>
                                <span>•</span>
                                <span style="font-family:monospace;">${esc(acc.email)}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Role & Quick Actions -->
                    <div class="wt-um-section">
                        <div class="wt-um-section-head">
                            <span class="wt-um-section-title">🛡 Vai trò &amp; Thao tác</span>
                        </div>
                        <div class="wt-um-role-row">
                            <label for="um-role-select" style="font-size:12.5px;font-weight:600;color:var(--wt-text-secondary);min-width:68px;">Vai trò</label>
                            <select id="um-role-select" class="wt-select" style="flex:1;" ${!canChangeRole ? 'disabled' : ''}>
                                ${buildRoleOptions()}
                            </select>
                        </div>
                        ${isGuestAcc
                            ? `<div class="wt-um-hint">🔒 Tài khoản Guest luôn cố định vai trò <b>User</b> và không thể xóa.</div>`
                            : (isSelf
                                ? `<div class="wt-um-hint">Bạn không thể tự thay đổi vai trò của tài khoản đang đăng nhập.</div>`
                                : (!canTouch ? `<div class="wt-um-hint">🔒 Chỉ Admin mới có quyền chỉnh sửa vai trò hoặc thao tác trên tài khoản này.</div>` : ''))}

                        ${(isRealAdmin() && !isSelf) || canSuspendUser || canDeleteUser ? `
                            <div class="wt-um-actions-bar">
                                ${isRealAdmin() && !isSelf
                                    ? `<button type="button" class="wt-btn wt-btn-sm" id="um-act-viewas" title="Xem Web-Tools dưới góc nhìn của ${esc(acc.nickname)}">👁 Xem góc nhìn</button>`
                                    : ''}
                                ${canSuspendUser
                                    ? `<button type="button" class="wt-btn wt-btn-sm" id="um-act-suspend">⏸ Tạm ngưng</button>`
                                    : ''}
                                ${canDeleteUser
                                    ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" id="um-act-delete">${acc.role === 'Pending' ? '✕ Từ chối' : '🗑 Xóa tài khoản'}</button>`
                                    : ''}
                            </div>
                        ` : ''}
                    </div>

                    ${isGuestAcc ? `
                        <!-- Guest Account Password -->
                        <div class="wt-um-section wt-um-guest-box">
                            <div class="wt-um-section-head">
                                <span class="wt-um-section-title">🔑 Mật khẩu tài khoản Guest</span>
                            </div>
                            <div>
                                <div style="font-size:12px;font-weight:600;color:var(--wt-text-secondary);margin-bottom:5px;">Mật khẩu hiện tại</div>
                                <div class="wt-um-pwd-row">
                                    <input id="um-guest-cur-pwd" class="wt-input wt-um-pwd-input" type="text" readonly value="${esc(curGuestPwd)}" placeholder="Chưa có bản lưu — nhập mật khẩu mới bên dưới và bấm Save">
                                    <button type="button" class="wt-btn wt-btn-sm" id="um-guest-cur-toggle" title="Ẩn / Hiện mật khẩu" ${curGuestPwd ? '' : 'disabled'}>🙈</button>
                                    <button type="button" class="wt-btn wt-btn-sm" id="um-guest-cur-copy" title="Sao chép mật khẩu hiện tại" ${curGuestPwd ? '' : 'disabled'}>📋 Copy</button>
                                </div>
                            </div>
                            ${canChangeGuestPwd ? `
                                <div>
                                    <label for="um-guest-new-pwd" style="display:block;font-size:12px;font-weight:600;color:var(--wt-text-secondary);margin-bottom:5px;">Đổi mật khẩu mới (tuỳ chọn, tối thiểu 6 ký tự)</label>
                                    <div class="wt-um-pwd-row">
                                        <input id="um-guest-new-pwd" class="wt-input wt-um-pwd-input" type="password" maxlength="100" autocomplete="new-password" placeholder="Nhập mật khẩu mới nếu muốn đổi...">
                                        <button type="button" class="wt-btn wt-btn-sm" id="um-guest-new-toggle" title="Ẩn / Hiện mật khẩu mới">👁</button>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}

                    <!-- Devices & Sessions -->
                    <div class="wt-um-section">
                        <div class="wt-um-section-head">
                            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                <span class="wt-um-section-title">📱 Thiết bị &amp; Phiên đăng nhập</span>
                                <span style="font-size:11.5px;color:${onlineList.length > 0 ? 'var(--wt-success)' : 'var(--wt-text-muted)'};font-weight:700;">
                                    ${onlineList.length > 0 ? `🟢 ${onlineList.length} đang mở` : '⚪ Offline'}${list.length ? ` • ${list.length} thiết bị` : ''}
                                </span>
                            </div>
                            ${canLogoutDevices
                                ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" id="um-logout-all-btn" title="Buộc đăng xuất toàn bộ thiết bị của tài khoản này">🚪 Logout All</button>`
                                : ''}
                        </div>

                        ${list.length === 0
                            ? `<div class="wt-um-empty-dev">Chưa có thiết bị nào được ghi nhận cho tài khoản này.</div>`
                            : `<div class="wt-um-device-list">
                                    ${list.map((s) => {
                                        const online = isSessionOnline(s);
                                        const forcedOut = isSessionForceLoggedOut(s);
                                        const ip = String(s.ip_address || '').trim();
                                        const inWl = ip && whitelistSet.has(ip.toLowerCase());
                                        const isThisDevice = isSelf && myDeviceId && s.device_id === myDeviceId;
                                        return `
                                            <div class="wt-um-device-item ${online ? 'is-online' : ''}">
                                                <div class="wt-um-device-info">
                                                    <div class="wt-um-device-title">
                                                        <span>${esc(s.device_label || 'Thiết bị')}</span>
                                                        ${isThisDevice ? `<span class="wt-self-pill">Thiết bị này</span>` : ''}
                                                        ${online
                                                            ? `<span class="wt-um-dev-status is-online">🟢 Đang mở</span>`
                                                            : (forcedOut
                                                                ? `<span class="wt-um-dev-status is-forced">🔴 Đã logout</span>`
                                                                : `<span class="wt-um-dev-status">⚪ Offline</span>`)}
                                                    </div>
                                                    <div class="wt-um-device-meta">
                                                        <span title="${esc(formatDateTimeVN(s.last_seen_at))}">Lần cuối: <b>${esc(formatRelativeTimeVN(s.last_seen_at))}</b></span>
                                                        ${ip ? `<span>•</span><span style="font-family:monospace;">${esc(ip)}</span>` : ''}
                                                        <span>•</span>
                                                        <span style="font-family:monospace;opacity:0.75;">${esc(s.device_id)}</span>
                                                    </div>
                                                </div>
                                                <div class="wt-um-device-btns">
                                                    ${ip && !inWl
                                                        ? `<button type="button" class="wt-btn wt-btn-sm" data-quick-wl-ip="${esc(ip)}" data-quick-wl-label="${esc(acc.nickname)}" title="Thêm IP vào Whitelist">+ IP</button>`
                                                        : ''}
                                                    ${canLogoutDevices
                                                        ? `<button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-um-logout-dev="${esc(s.device_id)}" data-um-logout-label="${esc(s.device_label || 'Thiết bị')}" title="Đăng xuất thiết bị này">🚪 Logout</button>`
                                                        : ''}
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                               </div>`}
                    </div>

                    </div>

                    <!-- Footer: Cancel & Save -->
                    <div class="wt-um-footer">
                        <button type="button" class="wt-btn" id="um-modal-cancel">Cancel</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="um-modal-save" ${!canSaveForm ? 'disabled title="Không có quyền chỉnh sửa tài khoản này"' : ''}>💾 Save</button>
                    </div>
                </form>
            `,
            (backdrop) => {
                // Slightly widen modal for comfortable device list
                backdrop.querySelector('.wt-modal')?.classList.add('wt-modal-user');

                document.getElementById('um-modal-cancel')?.addEventListener('click', closeModal);

                // Refresh Guest current password live from Supabase when opening Guest panel
                if (isGuestAcc && global.WebToolAPI?.getGuestPassword) {
                    global.WebToolAPI.getGuestPassword().then((freshPwd) => {
                        state.guestPassword = freshPwd || '';
                        const curEl = document.getElementById('um-guest-cur-pwd');
                        const togBtn = document.getElementById('um-guest-cur-toggle');
                        const cpyBtn = document.getElementById('um-guest-cur-copy');
                        if (curEl) curEl.value = state.guestPassword;
                        if (togBtn) togBtn.disabled = !state.guestPassword;
                        if (cpyBtn) cpyBtn.disabled = !state.guestPassword;
                    }).catch(() => { });
                }

                // Guest password visibility toggles & copy
                document.getElementById('um-guest-cur-toggle')?.addEventListener('click', (e) => {
                    const inp = document.getElementById('um-guest-cur-pwd');
                    if (!inp) return;
                    const hide = inp.type === 'text';
                    inp.type = hide ? 'password' : 'text';
                    e.currentTarget.textContent = hide ? '👁' : '🙈';
                });

                document.getElementById('um-guest-cur-copy')?.addEventListener('click', () => {
                    const val = document.getElementById('um-guest-cur-pwd')?.value || '';
                    if (!val) {
                        toast('Chưa có mật khẩu để sao chép.', 'warning');
                        return;
                    }
                    copyText(val, 'Đã sao chép mật khẩu tài khoản Guest!');
                });

                document.getElementById('um-guest-new-toggle')?.addEventListener('click', (e) => {
                    const inp = document.getElementById('um-guest-new-pwd');
                    if (!inp) return;
                    const show = inp.type === 'password';
                    inp.type = show ? 'text' : 'password';
                    e.currentTarget.textContent = show ? '🙈' : '👁';
                });

                // View As
                document.getElementById('um-act-viewas')?.addEventListener('click', () => {
                    closeModal();
                    switchViewAsUser(acc);
                });

                // Suspend (Inactive)
                document.getElementById('um-act-suspend')?.addEventListener('click', async () => {
                    const ok = await openConfirmDialog({
                        title: 'Tạm ngưng tài khoản',
                        message: `Tạm ngưng tài khoản "${acc.nickname}" (${acc.email})?\nTài khoản sẽ chuyển sang trạng thái Inactive và không thể truy cập hệ thống.`,
                        confirmText: 'Tạm ngưng',
                        variant: 'warning'
                    });
                    if (!ok) return;
                    try {
                        await global.WebToolAPI.updateUserRole(acc.id, 'Inactive');
                        toast(`Đã tạm ngưng tài khoản ${acc.nickname}.`, 'success');
                        closeModal();
                        await reloadUsers();
                    } catch (err) { toast(err.message, 'error'); }
                });

                // Delete / Reject
                document.getElementById('um-act-delete')?.addEventListener('click', async () => {
                    const ok = await openConfirmDialog({
                        title: acc.role === 'Pending' ? 'Từ chối yêu cầu đăng ký' : 'Xóa vĩnh viễn thành viên',
                        message: `Xóa vĩnh viễn "${acc.nickname}" (${acc.email}) khỏi hệ thống?\nHành động này không thể hoàn tác.`,
                        confirmText: acc.role === 'Pending' ? 'Từ chối & Xóa' : 'Xóa vĩnh viễn',
                        variant: 'danger'
                    });
                    if (!ok) return;
                    try {
                        await global.WebToolAPI.deleteUser(acc.id);
                        toast(`Đã xóa ${acc.email}`, 'success');
                        closeModal();
                        await reloadUsers();
                    } catch (err) { toast(err.message, 'error'); }
                });

                // Quick Whitelist IP
                document.querySelectorAll('[data-quick-wl-ip]').forEach((btn) => {
                    btn.addEventListener('click', async () => {
                        const ip = btn.getAttribute('data-quick-wl-ip');
                        const lbl = btn.getAttribute('data-quick-wl-label') || '';
                        try {
                            const nextIps = [...(state.ipWhitelist?.ips || [])];
                            if (!nextIps.some((x) => x.ip.toLowerCase() === ip.toLowerCase())) {
                                nextIps.push({
                                    ip,
                                    label: lbl ? `IP của ${lbl}` : '',
                                    addedBy: state.user?.email || '',
                                    addedAt: new Date().toISOString()
                                });
                            }
                            state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                                enabled: Boolean(state.ipWhitelist?.enabled),
                                ips: nextIps
                            });
                            toast(`Đã thêm ${ip} vào IP Whitelist!`, 'success');
                            openUserActionModal(acc);
                        } catch (err) { toast(err.message, 'error'); }
                    });
                });

                // Logout single device
                document.querySelectorAll('[data-um-logout-dev]').forEach((btn) => {
                    btn.addEventListener('click', async () => {
                        const devId = btn.getAttribute('data-um-logout-dev');
                        const devLabel = btn.getAttribute('data-um-logout-label') || 'Thiết bị';
                        const isThisDevice = isSelf && myDeviceId && devId === myDeviceId;
                        const ok = await openConfirmDialog({
                            title: 'Đăng xuất thiết bị',
                            message: isThisDevice
                                ? `Đây là thiết bị bạn đang sử dụng (${devLabel}). Bạn có chắc muốn đăng xuất ngay bây giờ?`
                                : `Buộc đăng xuất thiết bị "${devLabel}" (${devId}) của tài khoản ${acc.nickname}?`,
                            confirmText: 'Logout thiết bị',
                            variant: 'danger'
                        });
                        if (!ok) return;
                        btn.disabled = true;
                        try {
                            state.forceLogoutRules = await global.WebToolAPI.forceLogoutDevice(acc.email, devId);
                            if (isThisDevice) {
                                closeModal();
                                if (typeof state.callbacks.onLogout === 'function') state.callbacks.onLogout();
                                return;
                            }
                            toast(`Đã gửi lệnh đăng xuất thiết bị "${devLabel}"!`, 'success');
                            await reloadUsers();
                            openUserActionModal(acc);
                        } catch (err) {
                            toast(err.message || 'Không thể đăng xuất thiết bị.', 'error');
                            btn.disabled = false;
                        }
                    });
                });

                // Logout ALL devices
                document.getElementById('um-logout-all-btn')?.addEventListener('click', async (e) => {
                    const btn = e.currentTarget;
                    const ok = await openConfirmDialog({
                        title: 'Đăng xuất tất cả thiết bị',
                        message: isSelf
                            ? `Buộc đăng xuất TẤT CẢ thiết bị đang đăng nhập tài khoản của bạn (${acc.email}), bao gồm cả thiết bị hiện tại?`
                            : `Buộc đăng xuất TẤT CẢ thiết bị đang đăng nhập của "${acc.nickname}" (${acc.email})?`,
                        confirmText: 'Logout All',
                        variant: 'danger'
                    });
                    if (!ok) return;
                    btn.disabled = true;
                    try {
                        state.forceLogoutRules = await global.WebToolAPI.forceLogoutAllDevices(acc.email);
                        if (isSelf) {
                            closeModal();
                            if (typeof state.callbacks.onLogout === 'function') state.callbacks.onLogout();
                            return;
                        }
                        toast(`Đã gửi lệnh đăng xuất tất cả thiết bị của ${acc.nickname}!`, 'success');
                        await reloadUsers();
                        openUserActionModal(acc);
                    } catch (err) {
                        toast(err.message || 'Không thể đăng xuất tất cả thiết bị.', 'error');
                        btn.disabled = false;
                    }
                });

                // Save button (Role change + optional Guest password update)
                document.getElementById('wt-user-action-form')?.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    if (!canSaveForm) return;

                    const roleSelect = document.getElementById('um-role-select');
                    const nextRole = roleSelect ? roleSelect.value : acc.role;
                    const roleChanged = canChangeRole && nextRole && nextRole !== acc.role;

                    const newPwdInput = document.getElementById('um-guest-new-pwd');
                    const newGuestPwd = canChangeGuestPwd && newPwdInput ? newPwdInput.value : '';
                    const pwdChanged = newGuestPwd.length > 0;

                    if (pwdChanged && newGuestPwd.trim().length < 6) {
                        toast('Mật khẩu mới cho Guest phải có tối thiểu 6 ký tự.', 'error');
                        newPwdInput?.focus();
                        return;
                    }

                    if (!roleChanged && !pwdChanged) {
                        closeModal();
                        return;
                    }

                    const saveBtn = document.getElementById('um-modal-save');
                    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Đang lưu...'; }

                    try {
                        const savedNotes = [];
                        if (roleChanged) {
                            await global.WebToolAPI.updateUserRole(acc.id, nextRole);
                            savedNotes.push(`vai trò → ${nextRole}`);
                        }
                        if (pwdChanged) {
                            await global.WebToolAPI.updateGuestPassword(newGuestPwd);
                            state.guestPassword = newGuestPwd;
                            savedNotes.push('mật khẩu Guest');
                        }
                        closeModal();
                        toast(`Đã lưu thành công (${savedNotes.join(', ')})!`, 'success');
                        await reloadUsers();
                    } catch (err) {
                        toast(err.message || 'Không thể lưu thay đổi.', 'error');
                        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '💾 Save'; }
                    }
                });
            }
        );
    }

    // ========================================================================
    // VIEW 7A: REMINDERS MANAGER (/reminders — PERSONAL & SYSTEM REMINDERS HUB)
    // ========================================================================

    const REMINDERS_STORAGE_KEY = 'wt4_personal_reminders_v1';

    function normalizeReminderItem(r, idx = 0) {
        if (!r || typeof r !== 'object') return null;
        const title = String(r.title || '').trim();
        if (!title) return null;
        return {
            id: String(r.id || `rem_${Date.now()}_${idx}`),
            title,
            note: String(r.note || '').trim(),
            date: String(r.date || '').trim(),
            time: String(r.time || '09:00').trim(),
            timezone: r.timezone === 'CT' ? 'CT' : 'VN',
            repeat: ['none', 'daily', 'weekly', 'monthly'].includes(r.repeat) ? r.repeat : 'none',
            remindBeforeMin: Math.max(0, Math.min(1440, Number(r.remindBeforeMin) || 0)),
            priority: r.priority === 'high' ? 'high' : 'normal',
            notifyEmail: Boolean(r.notifyEmail),
            notifyChat: Boolean(r.notifyChat),
            completed: Boolean(r.completed),
            completedAt: r.completedAt ? Number(r.completedAt) : null,
            createdAt: Number(r.createdAt) || Date.now(),
            updatedAt: Number(r.updatedAt) || Date.now()
        };
    }

    function loadPersonalRemindersPrefs() {
        const backend = state.user?.ui_preferences?.personalReminders;
        if (Array.isArray(backend)) {
            state.personalReminders = backend.map(normalizeReminderItem).filter(Boolean);
            return;
        }
        if (!isViewingAs()) {
            try {
                const raw = JSON.parse(localStorage.getItem(REMINDERS_STORAGE_KEY) || 'null');
                if (Array.isArray(raw)) {
                    state.personalReminders = raw.map(normalizeReminderItem).filter(Boolean);
                    return;
                }
            } catch (_) { }
        }
        state.personalReminders = [];
    }

    async function savePersonalRemindersPrefs() {
        if (isViewingAs()) {
            toast('Đang ở chế độ xem tài khoản khác — không thể lưu nhắc hẹn.', 'warning');
            return;
        }
        try {
            localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(state.personalReminders));
        } catch (_) { }
        if (global.WebToolAPI?.updateUiPreferences) {
            const merged = await global.WebToolAPI.updateUiPreferences({
                personalReminders: state.personalReminders
            });
            if (state.user) state.user.ui_preferences = merged;
            if (state.realUser) state.realUser.ui_preferences = merged;
        }
        updateBadges();
    }

    function getTodayDateStrInTz(tzCode) {
        const tz = tzCode === 'CT' ? 'America/Chicago' : 'Asia/Ho_Chi_Minh';
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());
        const map = {};
        parts.forEach((p) => { map[p.type] = p.value; });
        return `${map.year}-${map.month}-${map.day}`;
    }

    function getReminderTargetMs(rem) {
        if (!rem || !rem.date || !rem.time) return NaN;
        const dm = String(rem.date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const tm = String(rem.time).match(/^(\d{1,2}):(\d{2})$/);
        if (!dm || !tm) return NaN;
        const y = Number(dm[1]), mo = Number(dm[2]), d = Number(dm[3]);
        const h = Number(tm[1]), mi = Number(tm[2]);
        const tz = rem.timezone === 'CT' ? 'America/Chicago' : 'Asia/Ho_Chi_Minh';
        // Compute UTC epoch corresponding to wall-clock (y, mo, d, h, mi) in target IANA timezone
        const utcGuess = Date.UTC(y, mo - 1, d, h, mi, 0);
        const dGuess = new Date(utcGuess);
        const tzParts = new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false
        }).formatToParts(dGuess);
        const p = {};
        tzParts.forEach((x) => { p[x.type] = x.value; });
        const tzAsUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute), Number(p.second));
        const offsetMs = tzAsUtc - utcGuess;
        return utcGuess - offsetMs;
    }

    function computeNextRepeatDateStr(dateStr, repeat) {
        const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return dateStr;
        const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
        if (repeat === 'daily') dt.setUTCDate(dt.getUTCDate() + 1);
        else if (repeat === 'weekly') dt.setUTCDate(dt.getUTCDate() + 7);
        else if (repeat === 'monthly') dt.setUTCMonth(dt.getUTCMonth() + 1);
        return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    }

    function formatReminderRepeatLabel(rep) {
        switch (rep) {
            case 'daily': return '🔁 Hàng ngày';
            case 'weekly': return '🔁 Hàng tuần';
            case 'monthly': return '🔁 Hàng tháng';
            default: return '';
        }
    }

    function formatReminderDateVN(dateStr) {
        const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        return m ? `${m[3]}/${m[2]}/${m[1]}` : String(dateStr || '');
    }

    function checkCustomReminders() {
        const list = state.personalReminders || [];
        if (!list.length) return;
        const now = Date.now();
        if (!(state.customRemindedKeys instanceof Set)) {
            state.customRemindedKeys = new Set();
        }
        list.forEach((rem) => {
            if (rem.completed) return;
            const targetMs = getReminderTargetMs(rem);
            if (!Number.isFinite(targetMs)) return;
            const diffMin = Math.round((targetMs - now) / 60000);
            const tzLabel = rem.timezone === 'CT' ? 'CT' : 'VN';
            const timeDesc = `${rem.time} (${tzLabel}) • ${formatReminderDateVN(rem.date)}`;
            const body = `${timeDesc}${rem.note ? ` — ${rem.note}` : ''}`;

            // Stage 1: Pre-reminder (remindBeforeMin)
            if (rem.remindBeforeMin > 0 && diffMin >= 1 && diffMin <= rem.remindBeforeMin) {
                const preKey = `${rem.id}:${rem.date}:${rem.time}:pre:${rem.remindBeforeMin}`;
                if (!state.customRemindedKeys.has(preKey)) {
                    state.customRemindedKeys.add(preKey);
                    const preTitle = `⏰ Sắp tới nhắc hẹn (còn ${diffMin} phút): ${rem.title}`;
                    pushOnboardAlert(preTitle, body, 'reminders');
                    if (rem.notifyEmail || rem.notifyChat) {
                        sendExternalReminderNotification({
                            title: preTitle,
                            body: rem.note || '',
                            timeLabel: timeDesc,
                            priority: rem.priority,
                            channels: { email: Boolean(rem.notifyEmail), chat: Boolean(rem.notifyChat) }
                        }).catch(() => { });
                    }
                }
            }
            // Stage 2: Exact due time (-2 <= diffMin <= 0)
            if (diffMin <= 0 && diffMin >= -2) {
                const dueKey = `${rem.id}:${rem.date}:${rem.time}:due`;
                if (!state.customRemindedKeys.has(dueKey)) {
                    state.customRemindedKeys.add(dueKey);
                    const dueTitle = `🔔 ĐẾN GIỜ NHẮC HẸN: ${rem.title}`;
                    pushOnboardAlert(dueTitle, body, 'reminders');
                    if (rem.notifyEmail || rem.notifyChat) {
                        sendExternalReminderNotification({
                            title: dueTitle,
                            body: rem.note || '',
                            timeLabel: timeDesc,
                            priority: rem.priority,
                            channels: { email: Boolean(rem.notifyEmail), chat: Boolean(rem.notifyChat) }
                        }).catch(() => { });
                    }
                }
            }
        });
    }

    const REMINDER_DELIVERY_LS_KEY = 'wt4_reminder_delivery_v1';

    function getReminderDeliveryPrefs() {
        const up = state.user?.ui_preferences?.reminderDelivery || {};
        let ls = {};
        try {
            const raw = localStorage.getItem(REMINDER_DELIVERY_LS_KEY);
            if (raw) ls = JSON.parse(raw) || {};
        } catch (_) { }
        const fallbackEmail = String(state.user?.email || '').trim();
        return {
            emailEnabled: typeof up.emailEnabled === 'boolean' ? up.emailEnabled : Boolean(ls.emailEnabled),
            emailTo: String(up.emailTo ?? ls.emailTo ?? fallbackEmail).trim(),
            chatEnabled: typeof up.chatEnabled === 'boolean' ? up.chatEnabled : Boolean(ls.chatEnabled),
            chatWebhookUrl: String(up.chatWebhookUrl ?? ls.chatWebhookUrl ?? '').trim(),
            customGasUrl: String(up.customGasUrl ?? ls.customGasUrl ?? '').trim(),
            customGasSecret: String(up.customGasSecret ?? ls.customGasSecret ?? '').trim()
        };
    }

    async function saveReminderDeliveryPrefs(patch) {
        const cur = getReminderDeliveryPrefs();
        const next = {
            emailEnabled: typeof patch?.emailEnabled === 'boolean' ? patch.emailEnabled : cur.emailEnabled,
            emailTo: patch?.emailTo !== undefined ? String(patch.emailTo || '').trim() : cur.emailTo,
            chatEnabled: typeof patch?.chatEnabled === 'boolean' ? patch.chatEnabled : cur.chatEnabled,
            chatWebhookUrl: patch?.chatWebhookUrl !== undefined ? String(patch.chatWebhookUrl || '').trim() : cur.chatWebhookUrl,
            customGasUrl: patch?.customGasUrl !== undefined ? String(patch.customGasUrl || '').trim() : cur.customGasUrl,
            customGasSecret: patch?.customGasSecret !== undefined ? String(patch.customGasSecret || '').trim() : cur.customGasSecret
        };
        try { localStorage.setItem(REMINDER_DELIVERY_LS_KEY, JSON.stringify(next)); } catch (_) { }
        if (state.user) {
            state.user.ui_preferences = { ...(state.user.ui_preferences || {}), reminderDelivery: next };
        }
        if (state.realUser && !isViewingAs() && global.WebToolAPI?.updateUiPreferences) {
            const merged = await global.WebToolAPI.updateUiPreferences({ reminderDelivery: next });
            if (state.user) state.user.ui_preferences = merged;
            if (state.realUser) state.realUser.ui_preferences = merged;
        }
        return next;
    }

    const DEFAULT_REMINDER_GAS_URL = 'https://script.google.com/macros/s/AKfycbwwbw4TmBrNSU6IvQI66JXe2w_n1f6JYJim1lDUq2lsaC-CiAD2ZTBAUz_W2r_GJFyPeg/exec';

    function getEffectiveGasConfig() {
        const shared = state.reminderGasConfig || {};
        return {
            gasUrl: DEFAULT_REMINDER_GAS_URL,
            gasSecret: String(shared.gasSecret || '').trim(),
            source: 'code'
        };
    }

    function getEffectiveChatWebhookUrl() {
        const dp = getReminderDeliveryPrefs();
        return String(dp.chatWebhookUrl || '').trim();
    }

    async function sendExternalReminderNotification({ title, body = '', timeLabel = '', priority = 'normal', channels = {}, emailTo, chatWebhookUrl } = {}) {
        const gas = getEffectiveGasConfig();
        const dp = getReminderDeliveryPrefs();
        const wantEmail = Boolean(channels.email);
        const wantChat = Boolean(channels.chat);
        if (!wantEmail && !wantChat) {
            return { ok: false, error: 'Chưa chọn kênh gửi Email hoặc Google Chat.' };
        }
        if (!gas.gasUrl) {
            return { ok: false, error: 'Chưa cấu hình Google Apps Script Web App URL (bấm "⚙️ Kênh gửi").' };
        }
        const targetEmail = String(emailTo !== undefined ? emailTo : dp.emailTo).trim();
        const targetChat = String(chatWebhookUrl !== undefined ? chatWebhookUrl : getEffectiveChatWebhookUrl()).trim();
        const payload = {
            secret: gas.gasSecret || '',
            title: String(title || 'Nhắc hẹn WebTool 4.0'),
            body: String(body || ''),
            timeLabel: String(timeLabel || ''),
            priority: priority === 'high' ? 'high' : 'normal',
            userName: state.user?.nickname || state.user?.full_name || state.user?.email || '',
            channels: { email: wantEmail, chat: wantChat },
            emailTo: targetEmail,
            chatWebhookUrl: targetChat
        };

        try {
            const res = await fetch(gas.gasUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
                redirect: 'follow'
            });
            const text = await res.text();
            try {
                const parsed = JSON.parse(text);
                return parsed;
            } catch (_) {
                if (res.ok) {
                    return { ok: true, results: { email: { attempted: wantEmail, ok: wantEmail, message: 'Đã gửi' }, chat: { attempted: wantChat, ok: wantChat, message: 'Đã gửi' } } };
                }
                return { ok: false, error: `HTTP ${res.status}: Phản hồi không phải JSON từ Google Apps Script.` };
            }
        } catch (err) {
            return { ok: false, error: 'Không kết nối được Google Apps Script: ' + (err.message || err) };
        }
    }

    function openReminderDeliveryConfigModal() {
        const dp = getReminderDeliveryPrefs();
        const sp = getNotifSoundPrefs();

        openModal('⚙️ Cài đặt nhắc hẹn (Âm thanh, Email & Chat)', `
            <form id="wt-rem-delivery-form" class="wt-stack-md">
                <div class="wt-row-between" style="padding:10px 14px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:10px;flex-wrap:wrap;">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
                        <input id="rem-cfg-sound-on" type="checkbox" ${sp.enabled ? 'checked' : ''}>
                        <span>🔊 Âm thanh chuông thông báo</span>
                    </label>
                    <div class="wt-row" style="gap:6px;">
                        <select id="rem-cfg-sound-style" class="wt-select" style="width:auto;padding:4px 8px;font-size:12px;">
                            <option value="chime" ${sp.style === 'chime' ? 'selected' : ''}>Chuông nhẹ</option>
                            <option value="bell" ${sp.style === 'bell' ? 'selected' : ''}>Chuông rõ</option>
                            <option value="urgent" ${sp.style === 'urgent' ? 'selected' : ''}>Khẩn cấp</option>
                        </select>
                        <button type="button" id="rem-cfg-sound-test" class="wt-btn wt-btn-sm" title="Nghe thử">▶ Thử</button>
                    </div>
                </div>

                <div class="wt-stack-md" style="padding:12px 14px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
                        <input id="rem-cfg-email-on" type="checkbox" ${dp.emailEnabled ? 'checked' : ''}>
                        <span>📧 Mặc định bật gửi Email nhắc hẹn</span>
                    </label>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Địa chỉ Email nhận nhắc hẹn</label>
                        <input id="rem-cfg-email-to" class="wt-input" type="email" placeholder="ten_cua_ban@fastboy.net" value="${esc(dp.emailTo || '')}">
                    </div>
                </div>

                <div class="wt-stack-md" style="padding:12px 14px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
                        <input id="rem-cfg-chat-on" type="checkbox" ${dp.chatEnabled ? 'checked' : ''}>
                        <span>💬 Mặc định bật gửi Google Chat nhắc hẹn (riêng tư)</span>
                    </label>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Google Chat Incoming Webhook URL của bạn</label>
                        <input id="rem-cfg-chat-url" class="wt-input" type="url" placeholder="https://chat.googleapis.com/v1/spaces/.../messages?key=...&token=..." value="${esc(dp.chatWebhookUrl || '')}">
                        <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;">
                            🔒 Mỗi người tự tạo 1 Space cá nhân (chỉ có 1 mình bạn) để nhận nhắc hẹn riêng tư trên Google Chat (chỉ làm 1 lần duy nhất ~30 giây).
                        </div>
                    </div>

                    <details class="wt-gchat-guide-box" ${!dp.chatWebhookUrl ? 'open' : ''}>
                        <summary class="wt-gchat-guide-summary">📖 Xem hướng dẫn tự tạo Webhook Google Chat (4 bước có hình minh họa)</summary>
                        <div style="font-size:11.5px;color:var(--wt-text-secondary);margin-top:6px;line-height:1.45;">
                            💡 <b>Chuẩn bị:</b> Mở <a href="https://chat.google.com" target="_blank" rel="noopener noreferrer" style="color:var(--wt-accent);font-weight:700;">chat.google.com ↗</a> → vào Space cá nhân của bạn *(nếu chưa có thì bấm <b>New chat → Create a space</b>, đặt tên vd: "My Space" và không cần thêm ai khác)*.
                        </div>
                        <div class="wt-gchat-guide-grid">
                            <!-- Bước 1: Tên Space -> Apps & integrations (khớp ảnh 1) -->
                            <div class="wt-gchat-step">
                                <div class="wt-gchat-step-head"><span class="wt-gchat-num">1</span> <b>Bấm tên Space → Apps &amp; integrations</b></div>
                                <div class="wt-gchat-mockup">
                                    <svg viewBox="0 0 280 124" width="100%" aria-hidden="true">
                                        <rect width="280" height="124" rx="8" fill="#181714"/>
                                        <!-- Top space header bar -->
                                        <rect x="8" y="8" width="264" height="22" rx="6" fill="#23211d"/>
                                        <rect x="12" y="10" width="178" height="18" rx="5" fill="#2d2a24" stroke="#f43f5e" stroke-width="1.6"/>
                                        <text x="19" y="22.5" fill="#f5f5f4" font-size="9.5" font-weight="700" font-family="sans-serif">🔥 My Space - Tự tạo task ▾</text>
                                        <!-- Dropdown menu matching real Google Chat -->
                                        <rect x="14" y="34" width="174" height="84" rx="6" fill="#23211d" stroke="#3c3830" stroke-width="1"/>
                                        <text x="24" y="48" fill="#a8a29e" font-size="8.5" font-family="sans-serif">👤 Manage members</text>
                                        <text x="24" y="61" fill="#a8a29e" font-size="8.5" font-family="sans-serif">⚙️ Space settings</text>
                                        <text x="24" y="74" fill="#a8a29e" font-size="8.5" font-family="sans-serif">ℹ️ Space details</text>
                                        <rect x="18" y="80" width="166" height="18" rx="4" fill="#423925" stroke="#f43f5e" stroke-width="1.6"/>
                                        <text x="24" y="92.5" fill="#fef08a" font-size="9" font-weight="700" font-family="sans-serif">⊞ Apps &amp; integrations</text>
                                        <text x="24" y="111" fill="#78716c" font-size="8" font-family="sans-serif">Mark as unread / Mute</text>
                                    </svg>
                                </div>
                                <div class="wt-gchat-step-desc">
                                    Vào Space cá nhân → bấm vào <b>tên Space (▾)</b> ở trên cùng → chọn <b>Apps &amp; integrations</b>.
                                </div>
                            </div>

                            <!-- Bước 2: Mục Webhooks -> + Add webhooks (khớp ảnh 2) -->
                            <div class="wt-gchat-step">
                                <div class="wt-gchat-step-head"><span class="wt-gchat-num">2</span> <b>Chọn Webhooks → + Add webhooks</b></div>
                                <div class="wt-gchat-mockup">
                                    <svg viewBox="0 0 280 124" width="100%" aria-hidden="true">
                                        <rect width="280" height="124" rx="8" fill="#181714"/>
                                        <!-- Left mini sidebar -->
                                        <rect x="8" y="10" width="76" height="104" rx="5" fill="#1f1d19"/>
                                        <rect x="12" y="20" width="68" height="16" rx="8" fill="#524322"/>
                                        <text x="17" y="31" fill="#fde68a" font-size="7.5" font-weight="700" font-family="sans-serif">⊞ Apps &amp; int...</text>
                                        <text x="20" y="49" fill="#a8a29e" font-size="8" font-family="sans-serif">Apps</text>
                                        <rect x="14" y="55" width="64" height="16" rx="8" fill="#2d2a24" stroke="#eab308" stroke-width="1"/>
                                        <text x="20" y="66" fill="#fef08a" font-size="8" font-weight="700" font-family="sans-serif">Webhooks</text>
                                        <!-- Right content area -->
                                        <text x="94" y="26" fill="#a8a29e" font-size="9" font-family="sans-serif">Apps</text>
                                        <line x1="94" y1="42" x2="270" y2="42" stroke="#2d2a24" stroke-width="1"/>
                                        <text x="94" y="64" fill="#f5f5f4" font-size="11" font-weight="700" font-family="sans-serif">Webhooks</text>
                                        <text x="94" y="76" fill="#78716c" font-size="8" font-family="sans-serif">Name                    URL</text>
                                        <rect x="186" y="50" width="84" height="22" rx="11" fill="#4f462f" stroke="#f43f5e" stroke-width="1.8"/>
                                        <text x="195" y="64" fill="#fff" font-size="8.8" font-weight="700" font-family="sans-serif">+ Add webhooks</text>
                                        <line x1="94" y1="84" x2="270" y2="84" stroke="#2d2a24" stroke-width="1"/>
                                    </svg>
                                </div>
                                <div class="wt-gchat-step-desc">
                                    Ở mục <b>Webhooks</b> → bấm nút <b>+ Add webhooks</b> ở góc bên phải.
                                </div>
                            </div>

                            <!-- Bước 3: Popup Incoming webhooks -> Name + Save (khớp ảnh 3) -->
                            <div class="wt-gchat-step">
                                <div class="wt-gchat-step-head"><span class="wt-gchat-num">3</span> <b>Đặt tên Webhook → bấm Save</b></div>
                                <div class="wt-gchat-mockup">
                                    <svg viewBox="0 0 280 124" width="100%" aria-hidden="true">
                                        <rect width="280" height="124" rx="8" fill="#181714"/>
                                        <rect x="14" y="8" width="252" height="108" rx="8" fill="#262420" stroke="#3c3830" stroke-width="1"/>
                                        <text x="26" y="25" fill="#f5f5f4" font-size="10.5" font-weight="700" font-family="sans-serif">Incoming webhooks</text>
                                        <text x="250" y="24" fill="#a8a29e" font-size="11" font-family="sans-serif">✕</text>
                                        <!-- Name input highlighted -->
                                        <rect x="26" y="34" width="228" height="22" rx="4" fill="#1c1a17" stroke="#eab308" stroke-width="1.5"/>
                                        <text x="34" y="48.5" fill="#fef08a" font-size="9.2" font-weight="700" font-family="sans-serif">WebTool 4.0</text>
                                        <!-- Avatar URL optional -->
                                        <rect x="26" y="64" width="228" height="20" rx="4" fill="#1c1a17" stroke="#3c3830" stroke-width="1"/>
                                        <text x="34" y="77" fill="#78716c" font-size="8.5" font-family="sans-serif">Avatar URL (bỏ trống cũng được)</text>
                                        <!-- Save button -->
                                        <rect x="206" y="90" width="48" height="20" rx="10" fill="#4f462f" stroke="#f43f5e" stroke-width="1.8"/>
                                        <text x="219" y="103" fill="#fff" font-size="9" font-weight="700" font-family="sans-serif">Save</text>
                                    </svg>
                                </div>
                                <div class="wt-gchat-step-desc">
                                    Nhập <b>Name</b> (vd: <i>WebTool 4.0</i>), ô <b>Avatar URL</b> có thể bỏ trống → bấm <b>Save</b>.
                                </div>
                            </div>

                            <!-- Bước 4: Bấm ⋮ -> Copy link -> dán vào WebTool (khớp ảnh 4) -->
                            <div class="wt-gchat-step">
                                <div class="wt-gchat-step-head"><span class="wt-gchat-num">4</span> <b>Bấm ⋮ → Copy link → dán vào ô trên</b></div>
                                <div class="wt-gchat-mockup">
                                    <svg viewBox="0 0 280 124" width="100%" aria-hidden="true">
                                        <rect width="280" height="124" rx="8" fill="#181714"/>
                                        <text x="12" y="22" fill="#f5f5f4" font-size="10.5" font-weight="700" font-family="sans-serif">Webhooks</text>
                                        <text x="12" y="34" fill="#78716c" font-size="7.8" font-family="sans-serif">Name              URL</text>
                                        <line x1="12" y1="39" x2="268" y2="39" stroke="#2d2a24"/>
                                        <!-- Webhook row -->
                                        <circle cx="22" cy="54" r="8" fill="#e7e5e4"/>
                                        <text x="18" y="57.5" fill="#181714" font-size="9" font-weight="800" font-family="sans-serif">W</text>
                                        <text x="36" y="57" fill="#f5f5f4" font-size="8.8" font-weight="700" font-family="sans-serif">WebTool 4.0</text>
                                        <text x="98" y="57" fill="#a8a29e" font-size="7.5" font-family="monospace">https://chat.googleapis.com/...</text>
                                        <!-- 3 dots highlighted -->
                                        <rect x="250" y="44" width="18" height="20" rx="4" fill="#2d2a24" stroke="#f43f5e" stroke-width="1.6"/>
                                        <text x="256.5" y="58" fill="#fff" font-size="12" font-weight="800" font-family="sans-serif">⋮</text>
                                        <!-- Context menu -->
                                        <rect x="176" y="68" width="92" height="50" rx="6" fill="#262420" stroke="#3c3830" stroke-width="1"/>
                                        <rect x="180" y="72" width="84" height="17" rx="4" fill="#423925" stroke="#f43f5e" stroke-width="1.6"/>
                                        <text x="186" y="83.5" fill="#fef08a" font-size="8.8" font-weight="700" font-family="sans-serif">📋 Copy link</text>
                                        <text x="186" y="99" fill="#a8a29e" font-size="8.2" font-family="sans-serif">✏️ Edit</text>
                                        <text x="186" y="112" fill="#a8a29e" font-size="8.2" font-family="sans-serif">🗑 Delete</text>
                                        <!-- Paste hint -->
                                        <text x="12" y="96" fill="#cbd5e1" font-size="8.2" font-family="sans-serif">↓ Dán link vào ô trên</text>
                                        <text x="12" y="110" fill="#818cf8" font-size="8.2" font-weight="700" font-family="sans-serif">→ Lưu cấu hình &amp; Test!</text>
                                    </svg>
                                </div>
                                <div class="wt-gchat-step-desc">
                                    Bấm dấu <b>⋮</b> bên phải Webhook vừa tạo → chọn <b>Copy link</b> → dán vào ô phía trên → bấm <b>💾 Lưu cấu hình</b> rồi bấm <b>🧪 Test</b>!
                                </div>
                            </div>
                        </div>
                    </details>
                </div>

                <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                    <button type="button" class="wt-btn" id="rem-cfg-open-test">🧪 Mở bảng Test thông báo</button>
                    <div class="wt-row" style="gap:8px;">
                        <button type="button" class="wt-btn" id="rem-cfg-cancel">Đóng</button>
                        <button type="submit" class="wt-btn wt-btn-primary" id="rem-cfg-save" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu cấu hình</button>
                    </div>
                </div>
            </form>
        `, () => {
            document.getElementById('rem-cfg-cancel')?.addEventListener('click', closeModal);
            document.getElementById('rem-cfg-sound-test')?.addEventListener('click', () => {
                const st = document.getElementById('rem-cfg-sound-style')?.value || 'chime';
                playNotificationSound(st, true);
            });
            document.getElementById('rem-cfg-open-test')?.addEventListener('click', () => {
                openNotificationTestCenterModal();
            });
            document.getElementById('wt-rem-delivery-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const chatUrl = (document.getElementById('rem-cfg-chat-url')?.value || '').trim();
                if (chatUrl && !chatUrl.startsWith('https://chat.googleapis.com/')) {
                    toast('Google Chat Webhook URL phải bắt đầu bằng https://chat.googleapis.com/...', 'warning');
                    return;
                }
                const saveBtn = document.getElementById('rem-cfg-save');
                if (saveBtn) saveBtn.disabled = true;
                try {
                    await saveNotifSoundPrefs({
                        enabled: Boolean(document.getElementById('rem-cfg-sound-on')?.checked),
                        style: document.getElementById('rem-cfg-sound-style')?.value || 'chime'
                    });
                    await saveReminderDeliveryPrefs({
                        emailEnabled: Boolean(document.getElementById('rem-cfg-email-on')?.checked),
                        emailTo: (document.getElementById('rem-cfg-email-to')?.value || '').trim(),
                        chatEnabled: Boolean(document.getElementById('rem-cfg-chat-on')?.checked),
                        chatWebhookUrl: chatUrl
                    });
                    closeModal();
                    toast('Đã lưu cài đặt nhắc hẹn!', 'success');
                    if (state.activeView === 'reminders') renderActiveView();
                } catch (err) {
                    toast(err.message || 'Không thể lưu cấu hình kênh gửi.', 'error');
                    if (saveBtn) saveBtn.disabled = false;
                }
            });
        });
    }

    function openNotificationTestCenterModal() {
        const sp = getNotifSoundPrefs();
        const dp = getReminderDeliveryPrefs();
        const gas = getEffectiveGasConfig();
        const notifPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

        openModal('🧪 Trung tâm Test Thông báo (Đầy đủ mọi kênh)', `
            <div class="wt-stack-md">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                    <div>
                        <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Tiêu đề test</label>
                        <input id="ntest-title" class="wt-input" type="text" value="Test Nhắc hẹn từ WebTool 4.0">
                    </div>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Nội dung test</label>
                        <input id="ntest-body" class="wt-input" type="text" value="Đây là thông báo kiểm tra đầy đủ các kênh nhắc hẹn.">
                    </div>
                </div>

                <div class="wt-stack-md" style="gap:8px;">
                    <!-- 1. Sound -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">1. 🔊 Âm thanh chuông</div>
                            <div id="ntest-st-sound" style="font-size:11.5px;color:var(--wt-text-muted);">Kiểu hiện tại: ${sp.style === 'bell' ? 'Chuông rõ' : sp.style === 'urgent' ? 'Khẩn cấp' : 'Chuông nhẹ'}</div>
                        </div>
                        <div class="wt-row" style="gap:6px;">
                            <select id="ntest-sound-style" class="wt-input" style="width:auto;padding:4px 8px;font-size:12px;height:30px;">
                                <option value="chime" ${sp.style === 'chime' ? 'selected' : ''}>Chuông nhẹ</option>
                                <option value="bell" ${sp.style === 'bell' ? 'selected' : ''}>Chuông rõ</option>
                                <option value="urgent" ${sp.style === 'urgent' ? 'selected' : ''}>Khẩn cấp</option>
                            </select>
                            <button type="button" id="ntest-btn-sound" class="wt-btn wt-btn-sm">▶ Test</button>
                        </div>
                    </div>

                    <!-- 2. Toast -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">2. 🍞 Toast thông báo trên web</div>
                            <div id="ntest-st-toast" style="font-size:11.5px;color:var(--wt-text-muted);">Popup góc màn hình trong WebTool</div>
                        </div>
                        <button type="button" id="ntest-btn-toast" class="wt-btn wt-btn-sm">▶ Test</button>
                    </div>

                    <!-- 3. Bell badge -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">3. 🔔 Chuông thông báo (+1 số đỏ)</div>
                            <div id="ntest-st-bell" style="font-size:11.5px;color:var(--wt-text-muted);">Tăng số 1, 2, 3 trên biểu tượng chuông góc trên phải</div>
                        </div>
                        <button type="button" id="ntest-btn-bell" class="wt-btn wt-btn-sm">▶ Test</button>
                    </div>

                    <!-- 4. Desktop Notification -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">4. 🖥️ Thông báo trình duyệt / Windows</div>
                            <div id="ntest-st-desktop" style="font-size:11.5px;color:var(--wt-text-muted);">Quyền hiện tại: <b>${esc(notifPerm)}</b></div>
                        </div>
                        <button type="button" id="ntest-btn-desktop" class="wt-btn wt-btn-sm">▶ Test</button>
                    </div>

                    <!-- 5. Email via GAS -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">5. 📧 Gửi Email (Google Apps Script)</div>
                            <div id="ntest-st-email" style="font-size:11.5px;color:var(--wt-text-muted);">
                                ${gas.gasUrl ? (dp.emailTo ? `Sẽ gửi tới: <b>${esc(dp.emailTo)}</b>` : '⚠️ Chưa nhập Email nhận') : '⚠️ Chưa cấu hình Google Apps Script URL'}
                            </div>
                        </div>
                        <button type="button" id="ntest-btn-email" class="wt-btn wt-btn-sm">▶ Test</button>
                    </div>

                    <!-- 6. Google Chat via GAS -->
                    <div class="wt-row-between" style="padding:9px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);gap:8px;flex-wrap:wrap;">
                        <div style="min-width:190px;flex:1;">
                            <div style="font-size:13px;font-weight:700;">6. 💬 Gửi Google Chat (Webhook qua GAS)</div>
                            <div id="ntest-st-chat" style="font-size:11.5px;color:var(--wt-text-muted);">
                                ${gas.gasUrl && getEffectiveChatWebhookUrl() ? '✅ Đã lưu Webhook Google Chat cá nhân' : '⚠️ Chưa nhập Webhook Google Chat (bấm "⚙️ Cài đặt Mail / Chat" để xem hướng dẫn)'}
                            </div>
                        </div>
                        <button type="button" id="ntest-btn-chat" class="wt-btn wt-btn-sm">▶ Test</button>
                    </div>
                </div>

                <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;margin-top:4px;">
                    <button type="button" id="ntest-open-cfg" class="wt-btn wt-btn-sm">⚙️ Cài đặt Mail / Chat</button>
                    <div class="wt-row" style="gap:8px;">
                        <button type="button" id="ntest-close" class="wt-btn">Đóng</button>
                        <button type="button" id="ntest-run-all" class="wt-btn wt-btn-primary">🚀 Test TẤT CẢ các kênh</button>
                    </div>
                </div>
            </div>
        `, () => {
            const setStatus = (id, html, color = '') => {
                const el = document.getElementById(id);
                if (!el) return;
                el.innerHTML = html;
                el.style.color = color || 'var(--wt-text-muted)';
            };
            const getMsg = () => ({
                title: (document.getElementById('ntest-title')?.value || 'Test Nhắc hẹn từ WebTool 4.0').trim(),
                body: (document.getElementById('ntest-body')?.value || 'Thông báo kiểm tra từ WebTool 4.0').trim(),
                timeLabel: new Date().toLocaleString('vi-VN')
            });

            const testSound = () => {
                const st = document.getElementById('ntest-sound-style')?.value || 'chime';
                playNotificationSound(st, true);
                setStatus('ntest-st-sound', `✅ Đã phát âm thanh (${st === 'bell' ? 'Chuông rõ' : st === 'urgent' ? 'Khẩn cấp' : 'Chuông nhẹ'})`, 'var(--wt-success,#22c55e)');
            };

            const testToast = () => {
                const m = getMsg();
                toast(`${m.title}: ${m.body}`, 'info');
                setStatus('ntest-st-toast', '✅ Đã hiện Toast thông báo trên web', 'var(--wt-success,#22c55e)');
            };

            const testBell = () => {
                const m = getMsg();
                const item = { id: Date.now() + Math.random(), title: m.title, body: m.body, at: new Date().toISOString() };
                state.myOnboardAlerts = [item, ...(state.myOnboardAlerts || [])].slice(0, 20);
                updateBadges();
                setStatus('ntest-st-bell', `✅ Đã cộng +1 vào Chuông 🔔 (hiện có ${state.myOnboardAlerts.length} nhắc nhở mới)`, 'var(--wt-success,#22c55e)');
            };

            const testDesktop = async () => {
                if (typeof Notification === 'undefined') {
                    setStatus('ntest-st-desktop', '❌ Trình duyệt không hỗ trợ Desktop Notification', 'var(--wt-danger,#ef4444)');
                    return;
                }
                let perm = Notification.permission;
                if (perm === 'default') {
                    setStatus('ntest-st-desktop', '⏳ Đang xin quyền thông báo từ trình duyệt...', 'var(--wt-warning,#f59e0b)');
                    try { perm = await Notification.requestPermission(); } catch (_) { }
                }
                if (perm !== 'granted') {
                    setStatus('ntest-st-desktop', `❌ Trình duyệt đang chặn quyền thông báo (${perm}). Hãy bật Allow ở biểu tượng ổ khóa trên thanh địa chỉ.`, 'var(--wt-danger,#ef4444)');
                    return;
                }
                const m = getMsg();
                try {
                    const n = new Notification(m.title, { body: m.body, icon: 'image/logo icon/Logo192.jpg' });
                    n.onclick = () => { window.focus(); navigate('reminders'); n.close(); };
                    setStatus('ntest-st-desktop', '✅ Đã bắn Desktop Notification ra hệ thống!', 'var(--wt-success,#22c55e)');
                } catch (err) {
                    setStatus('ntest-st-desktop', `❌ Lỗi: ${esc(err.message || err)}`, 'var(--wt-danger,#ef4444)');
                }
            };

            const testEmail = async () => {
                const m = getMsg();
                setStatus('ntest-st-email', '⏳ Đang gửi Email qua Google Apps Script...', 'var(--wt-warning,#f59e0b)');
                const res = await sendExternalReminderNotification({
                    title: m.title,
                    body: m.body,
                    timeLabel: m.timeLabel,
                    priority: 'normal',
                    channels: { email: true, chat: false }
                });
                if (res?.results?.email?.ok || (res?.ok && !res?.results)) {
                    setStatus('ntest-st-email', `✅ ${esc(res?.results?.email?.message || 'Đã gửi Email thành công!')}`, 'var(--wt-success,#22c55e)');
                } else {
                    setStatus('ntest-st-email', `❌ ${esc(res?.results?.email?.message || res?.error || 'Gửi Email thất bại')}`, 'var(--wt-danger,#ef4444)');
                }
            };

            const testChat = async () => {
                const m = getMsg();
                setStatus('ntest-st-chat', '⏳ Đang gửi Google Chat qua Google Apps Script...', 'var(--wt-warning,#f59e0b)');
                const res = await sendExternalReminderNotification({
                    title: m.title,
                    body: m.body,
                    timeLabel: m.timeLabel,
                    priority: 'normal',
                    channels: { email: false, chat: true }
                });
                if (res?.results?.chat?.ok || (res?.ok && !res?.results)) {
                    setStatus('ntest-st-chat', `✅ ${esc(res?.results?.chat?.message || 'Đã gửi Google Chat thành công!')}`, 'var(--wt-success,#22c55e)');
                } else {
                    setStatus('ntest-st-chat', `❌ ${esc(res?.results?.chat?.message || res?.error || 'Gửi Google Chat thất bại')}`, 'var(--wt-danger,#ef4444)');
                }
            };

            document.getElementById('ntest-btn-sound')?.addEventListener('click', testSound);
            document.getElementById('ntest-btn-toast')?.addEventListener('click', testToast);
            document.getElementById('ntest-btn-bell')?.addEventListener('click', testBell);
            document.getElementById('ntest-btn-desktop')?.addEventListener('click', testDesktop);
            document.getElementById('ntest-btn-email')?.addEventListener('click', testEmail);
            document.getElementById('ntest-btn-chat')?.addEventListener('click', testChat);
            document.getElementById('ntest-open-cfg')?.addEventListener('click', () => openReminderDeliveryConfigModal());
            document.getElementById('ntest-close')?.addEventListener('click', closeModal);
            document.getElementById('ntest-run-all')?.addEventListener('click', async () => {
                const btn = document.getElementById('ntest-run-all');
                if (btn) btn.disabled = true;
                testSound();
                testToast();
                testBell();
                await testDesktop();
                await Promise.all([testEmail(), testChat()]);
                if (btn) btn.disabled = false;
            });
        });
    }

    function openReminderModal(existing, onSaved) {
        const isEdit = Boolean(existing);
        const defaultTz = existing?.timezone || 'CT';
        const nowPlus30 = new Date(Date.now() + 30 * 60000);
        const ianaDef = defaultTz === 'CT' ? 'America/Chicago' : 'Asia/Ho_Chi_Minh';
        const defParts = new Intl.DateTimeFormat('en-CA', {
            timeZone: ianaDef,
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hour12: false
        }).formatToParts(nowPlus30);
        const dpObj = {};
        defParts.forEach((x) => { dpObj[x.type] = x.value; });
        const defaultDate = existing?.date || `${dpObj.year}-${dpObj.month}-${dpObj.day}`;
        const defaultTime = existing?.time || `${String(Number(dpObj.hour) % 24).padStart(2, '0')}:${dpObj.minute}`;

        const dp = getReminderDeliveryPrefs();
        const chkEmail = isEdit ? Boolean(existing?.notifyEmail) : Boolean(dp.emailEnabled);
        const chkChat = isEdit ? Boolean(existing?.notifyChat) : Boolean(dp.chatEnabled);
        const openAdvanced = isEdit && ((existing?.repeat && existing.repeat !== 'none') || existing?.priority === 'high');

        openModal(isEdit ? `✏️ Sửa nhắc hẹn` : '⏰ Tạo nhắc hẹn mới', `
            <form id="wt-rem-form" class="wt-stack-md">
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tiêu đề nhắc hẹn *</label>
                    <input id="rem-f-title" class="wt-input" type="text" maxlength="100" placeholder="VD: Gọi lại tiệm #15411 kiểm tra máy POS..." value="${esc(existing?.title || '')}" required>
                </div>

                <div>
                    <div class="wt-row-between" style="gap:6px;flex-wrap:wrap;margin-bottom:5px;">
                        <label style="font-size:12.5px;font-weight:600;">Thời gian *</label>
                        <div class="wt-row" style="gap:4px;">
                            <button type="button" class="wt-btn wt-btn-sm" style="padding:2px 7px;font-size:11px;" data-rem-quick="15">+15p</button>
                            <button type="button" class="wt-btn wt-btn-sm" style="padding:2px 7px;font-size:11px;" data-rem-quick="30">+30p</button>
                            <button type="button" class="wt-btn wt-btn-sm" style="padding:2px 7px;font-size:11px;" data-rem-quick="60">+1h</button>
                            <button type="button" class="wt-btn wt-btn-sm" style="padding:2px 7px;font-size:11px;" data-rem-quick="tomorrow9">Mai 9h</button>
                        </div>
                    </div>
                    <div class="wt-grid-3" style="gap:8px;">
                        <input id="rem-f-date" class="wt-input" type="date" value="${esc(defaultDate)}" required>
                        <input id="rem-f-time" class="wt-input" type="time" value="${esc(defaultTime)}" required>
                        <select id="rem-f-tz" class="wt-select">
                            <option value="VN" ${defaultTz === 'VN' ? 'selected' : ''}>🇻🇳 Giờ HCM</option>
                            <option value="CT" ${defaultTz === 'CT' ? 'selected' : ''}>🇺🇸 Giờ CT</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Ghi chú (tùy chọn)</label>
                    <textarea id="rem-f-note" class="wt-textarea" style="min-height:58px;" maxlength="400" placeholder="Số điện thoại, ID tiệm, nội dung cần trao đổi...">${esc(existing?.note || '')}</textarea>
                </div>

                <details style="padding:9px 11px;border-radius:9px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);" ${openAdvanced ? 'open' : ''}>
                    <summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--wt-text-secondary);">
                        ⚙️ Tùy chọn thêm (Nhắc trước • Lặp lại • Mức độ • Email / Chat)
                    </summary>
                    <div class="wt-stack-md" style="margin-top:10px;">
                        <div class="wt-grid-3" style="gap:8px;">
                            <div>
                                <label style="display:block;font-size:11.5px;font-weight:600;margin-bottom:4px;">Nhắc trước</label>
                                <select id="rem-f-before" class="wt-select">
                                    <option value="0" ${(existing?.remindBeforeMin ?? 15) === 0 ? 'selected' : ''}>Đúng giờ</option>
                                    <option value="5" ${(existing?.remindBeforeMin ?? 15) === 5 ? 'selected' : ''}>Trước 5p</option>
                                    <option value="15" ${(existing?.remindBeforeMin ?? 15) === 15 ? 'selected' : ''}>Trước 15p</option>
                                    <option value="30" ${(existing?.remindBeforeMin ?? 15) === 30 ? 'selected' : ''}>Trước 30p</option>
                                    <option value="60" ${(existing?.remindBeforeMin ?? 15) === 60 ? 'selected' : ''}>Trước 1h</option>
                                </select>
                            </div>
                            <div>
                                <label style="display:block;font-size:11.5px;font-weight:600;margin-bottom:4px;">Lặp lại</label>
                                <select id="rem-f-repeat" class="wt-select">
                                    <option value="none" ${(existing?.repeat || 'none') === 'none' ? 'selected' : ''}>Không lặp</option>
                                    <option value="daily" ${existing?.repeat === 'daily' ? 'selected' : ''}>🔁 Hàng ngày</option>
                                    <option value="weekly" ${existing?.repeat === 'weekly' ? 'selected' : ''}>🔁 Hàng tuần</option>
                                    <option value="monthly" ${existing?.repeat === 'monthly' ? 'selected' : ''}>🔁 Hàng tháng</option>
                                </select>
                            </div>
                            <div>
                                <label style="display:block;font-size:11.5px;font-weight:600;margin-bottom:4px;">Mức độ</label>
                                <select id="rem-f-prio" class="wt-select">
                                    <option value="normal" ${(existing?.priority || 'normal') === 'normal' ? 'selected' : ''}>Bình thường</option>
                                    <option value="high" ${existing?.priority === 'high' ? 'selected' : ''}>🔴 Quan trọng</option>
                                </select>
                            </div>
                        </div>
                        <div class="wt-row" style="gap:14px;flex-wrap:wrap;font-size:12px;">
                            <label style="display:inline-flex;align-items:center;gap:5px;opacity:0.8;">
                                <input type="checkbox" checked disabled>
                                <span>🔔 Web</span>
                            </label>
                            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                                <input id="rem-f-email" type="checkbox" ${chkEmail ? 'checked' : ''}>
                                <span>📧 Email</span>
                            </label>
                            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                                <input id="rem-f-chat" type="checkbox" ${chkChat ? 'checked' : ''}>
                                <span>💬 Google Chat</span>
                            </label>
                        </div>
                    </div>
                </details>

                <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                    <button type="button" class="wt-btn" id="rem-f-cancel">Huỷ</button>
                    <button type="submit" class="wt-btn wt-btn-primary" id="rem-f-save">💾 ${isEdit ? 'Lưu thay đổi' : 'Tạo nhắc hẹn'}</button>
                </div>
            </form>
        `, () => {
            document.getElementById('rem-f-cancel')?.addEventListener('click', closeModal);

            document.querySelectorAll('[data-rem-quick]').forEach((b) => {
                b.addEventListener('click', () => {
                    const mode = b.getAttribute('data-rem-quick');
                    const tzSel = document.getElementById('rem-f-tz');
                    const tzCode = tzSel?.value === 'CT' ? 'CT' : 'VN';
                    const iana = tzCode === 'CT' ? 'America/Chicago' : 'Asia/Ho_Chi_Minh';
                    const target = mode === 'tomorrow9'
                        ? new Date(Date.now() + 24 * 60 * 60000)
                        : new Date(Date.now() + Number(mode) * 60000);
                    const parts = new Intl.DateTimeFormat('en-CA', {
                        timeZone: iana,
                        year: 'numeric', month: '2-digit', day: '2-digit',
                        hour: '2-digit', minute: '2-digit', hour12: false
                    }).formatToParts(target);
                    const p = {};
                    parts.forEach((x) => { p[x.type] = x.value; });
                    const dateInp = document.getElementById('rem-f-date');
                    const timeInp = document.getElementById('rem-f-time');
                    if (dateInp) dateInp.value = `${p.year}-${p.month}-${p.day}`;
                    if (timeInp) timeInp.value = mode === 'tomorrow9' ? '09:00' : `${String(Number(p.hour) % 24).padStart(2, '0')}:${p.minute}`;
                });
            });

            document.getElementById('wt-rem-form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const title = (document.getElementById('rem-f-title')?.value || '').trim();
                const date = (document.getElementById('rem-f-date')?.value || '').trim();
                const time = (document.getElementById('rem-f-time')?.value || '').trim();
                const timezone = document.getElementById('rem-f-tz')?.value === 'CT' ? 'CT' : 'VN';
                const remindBeforeMin = Number(document.getElementById('rem-f-before')?.value || 0);
                const repeat = document.getElementById('rem-f-repeat')?.value || 'none';
                const priority = document.getElementById('rem-f-prio')?.value === 'high' ? 'high' : 'normal';
                const notifyEmail = Boolean(document.getElementById('rem-f-email')?.checked);
                const notifyChat = Boolean(document.getElementById('rem-f-chat')?.checked);
                const note = (document.getElementById('rem-f-note')?.value || '').trim();

                if (!title || !date || !time) {
                    toast('Vui lòng nhập đầy đủ tiêu đề, ngày và giờ.', 'warning');
                    return;
                }

                const saveBtn = document.getElementById('rem-f-save');
                if (saveBtn) saveBtn.disabled = true;
                try {
                    const now = Date.now();
                    if (isEdit) {
                        state.personalReminders = state.personalReminders.map((r) => r.id === existing.id
                            ? { ...r, title, date, time, timezone, remindBeforeMin, repeat, priority, notifyEmail, notifyChat, note, updatedAt: now }
                            : r
                        );
                    } else {
                        state.personalReminders.unshift({
                            id: `rem_${now}_${Math.random().toString(36).slice(2, 6)}`,
                            title, note, date, time, timezone, repeat, remindBeforeMin, priority,
                            notifyEmail, notifyChat,
                            completed: false, completedAt: null, createdAt: now, updatedAt: now
                        });
                    }
                    await savePersonalRemindersPrefs();
                    checkCustomReminders();
                    closeModal();
                    toast(isEdit ? `Đã cập nhật nhắc hẹn "${title}"!` : `Đã tạo nhắc hẹn "${title}"!`, 'success');
                    if (typeof onSaved === 'function') onSaved();
                    else if (state.activeView === 'reminders') renderActiveView();
                } catch (err) {
                    toast(err.message || 'Không thể lưu nhắc hẹn.', 'error');
                    if (saveBtn) saveBtn.disabled = false;
                }
            });
        });
    }

    function renderRemindersView(el) {
        const now = Date.now();
        const todayVN = getTodayDateStrInTz('VN');
        const todayCT = getTodayDateStrInTz('CT');
        const q = (state.remindersSearch || '').trim().toLowerCase();
        const filter = state.remindersFilter || 'upcoming';

        const enriched = (state.personalReminders || []).map((r) => {
            const targetMs = getReminderTargetMs(r);
            const diffMin = Number.isFinite(targetMs) ? Math.round((targetMs - now) / 60000) : null;
            const isOverdue = !r.completed && diffMin !== null && diffMin < 0;
            const isToday = r.date === (r.timezone === 'CT' ? todayCT : todayVN);
            return { ...r, _targetMs: targetMs, _diffMin: diffMin, _isOverdue: isOverdue, _isToday: isToday };
        });

        const counts = {
            upcoming: enriched.filter((r) => !r.completed).length,
            today: enriched.filter((r) => !r.completed && r._isToday).length,
            overdue: enriched.filter((r) => r._isOverdue).length,
            completed: enriched.filter((r) => r.completed).length,
            all: enriched.length
        };

        const filtered = enriched.filter((r) => {
            if (filter === 'upcoming' && r.completed) return false;
            if (filter === 'today' && (r.completed || !r._isToday)) return false;
            if (filter === 'overdue' && !r._isOverdue) return false;
            if (filter === 'completed' && !r.completed) return false;
            if (q && !`${r.title} ${r.note} ${r.date} ${r.time} ${r.timezone}`.toLowerCase().includes(q)) return false;
            return true;
        }).sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (!a.completed) {
                if (a._isOverdue !== b._isOverdue) return a._isOverdue ? -1 : 1;
                return (a._targetMs || 0) - (b._targetMs || 0);
            }
            return (b.completedAt || b.updatedAt || 0) - (a.completedAt || a.updatedAt || 0);
        });

        // Automatic system reminders overview
        const prefs = state.user?.ui_preferences || {};
        const ws = parseHHMMToMinutes24(prefs.workStartCT);
        const we = parseHHMMToMinutes24(prefs.workEndCT);
        const todayOnboardCount = (state.myTodayOnboardDate === todayCT ? (state.myTodayOnboardEvents || []) : []).length;
        const weekShiftsCount = getMyThisWeekLichTrucShifts().length;

        const formatCountdownPill = (r) => {
            if (r.completed) return `<span class="wt-notif-cd is-past">✅ Đã xong</span>`;
            if (r._diffMin === null) return '';
            if (r._diffMin < 0) {
                const late = Math.abs(r._diffMin);
                return `<span class="wt-notif-cd is-urgent">⚠️ Quá hạn ${late >= 1440 ? `${Math.floor(late / 1440)} ngày` : formatMinutesCountdownVN(late)}</span>`;
            }
            if (r._diffMin === 0) return `<span class="wt-notif-cd is-live">🔔 Đang tới giờ!</span>`;
            if (r._diffMin >= 1440) {
                const days = Math.floor(r._diffMin / 1440);
                return `<span class="wt-notif-cd is-upcoming">⏳ Còn ${days} ngày</span>`;
            }
            return `<span class="wt-notif-cd ${r._diffMin <= 60 ? 'is-soon' : 'is-upcoming'}">⏳ Còn ${esc(formatMinutesCountdownVN(r._diffMin))}</span>`;
        };

        el.innerHTML = `
            <div class="wt-stack-md">
                <!-- Automatic System Reminders Hub -->
                ${(() => {
                    const me = getMonthEndAutoRemindersState();
                    const drMin = we !== null ? ((we - 30 + 1440) % 1440) : null;
                    return `
                        <div class="wt-rem-sys-grid">
                            <div class="wt-card wt-rem-sys-card">
                                <div class="wt-row-between" style="gap:6px;">
                                    <span style="font-size:12.5px;font-weight:800;">🕒 Check-in / Check-out (CT &amp; HCM)</span>
                                    <button type="button" id="rem-go-profile" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Chỉnh giờ →</button>
                                </div>
                                <div style="font-size:12px;color:var(--wt-text-secondary);line-height:1.5;">
                                    ${ws !== null || we !== null
                                        ? `${ws !== null ? `<div>🟢 Vào: <b>${esc(formatCtWithHcm(ws))}</b></div>` : ''}${we !== null ? `<div>🔵 Ra: <b>${esc(formatCtWithHcm(we))}</b></div>` : ''}`
                                        : `<span style="color:var(--wt-text-muted);">Chưa đặt giờ làm — bấm Chỉnh giờ để bật nhắc tự động.</span>`}
                                </div>
                            </div>

                            <div class="wt-card wt-rem-sys-card">
                                <div class="wt-row-between" style="gap:6px;">
                                    <span style="font-size:12.5px;font-weight:800;">📋 Báo Cáo "Daily Report"</span>
                                    <span class="wt-rem-tag">Tự động -30p</span>
                                </div>
                                <div style="font-size:12px;color:var(--wt-text-secondary);line-height:1.5;">
                                    ${drMin !== null
                                        ? `Tự động nhắc trước 30 phút Check-out: <b>${esc(formatCtWithHcm(drMin))}</b>.`
                                        : `<span style="color:var(--wt-text-muted);">Đặt giờ Check-out trong Hồ sơ để tự động nhắc làm Daily Report trước 30 phút.</span>`}
                                </div>
                            </div>

                            <div class="wt-card wt-rem-sys-card">
                                <div class="wt-row-between" style="gap:6px;">
                                    <span style="font-size:12.5px;font-weight:800;">📅 Lịch Onboard hôm nay</span>
                                    <button type="button" id="rem-go-onboard" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Xem Lịch →</button>
                                </div>
                                <div style="font-size:12px;color:var(--wt-text-secondary);">
                                    Bạn có <b>${todayOnboardCount}</b> lịch Onboard hôm nay (nhắc trước 1 tiếng, 5 phút &amp; đúng giờ).
                                </div>
                            </div>

                            <div class="wt-card wt-rem-sys-card">
                                <div class="wt-row-between" style="gap:6px;">
                                    <span style="font-size:12.5px;font-weight:800;">🗓 Lịch trực cuối tuần</span>
                                    <button type="button" id="rem-go-schedule" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11px;">Xem Lịch trực →</button>
                                </div>
                                <div style="font-size:12px;color:var(--wt-text-secondary);">
                                    Tuần này bạn có <b>${weekShiftsCount}</b> ca trực (tới T7 &amp; CN).
                                </div>
                            </div>

                            <div class="wt-card wt-rem-sys-card" style="${me.inLast7Days && !me.chamCongDone ? 'border-color:var(--wt-warning);' : ''}">
                                <div class="wt-row-between" style="gap:6px;flex-wrap:wrap;">
                                    <span style="font-size:12.5px;font-weight:800;">📝 Chấm công Lịch trực</span>
                                    <div class="wt-row" style="gap:4px;">
                                        <a class="wt-btn wt-btn-sm wt-btn-primary" style="padding:2px 8px;font-size:11px;" href="${esc(CHAM_CONG_SHEET_URL)}" target="_blank" rel="noopener noreferrer">Mở Sheet ↗</a>
                                        <button type="button" id="rem-me-cc-done" class="wt-btn wt-btn-sm ${me.chamCongDone ? 'wt-btn-success' : ''}" style="padding:2px 8px;font-size:11px;" ${isViewingAs() ? 'disabled' : ''}>${me.chamCongDone ? '✓ Đã xong' : 'Xong tháng này'}</button>
                                    </div>
                                </div>
                                <div style="font-size:11.5px;color:var(--wt-text-secondary);line-height:1.45;">
                                    ${me.chamCongDone
                                        ? `<span style="color:var(--wt-success,#22c55e);font-weight:700;">✓ Đã hoàn thành chấm công tháng ${me.monthNum}/${me.year}.</span>`
                                        : (me.inLast7Days
                                            ? `<span style="color:var(--wt-warning,#f59e0b);font-weight:700;">🔥 Đang trong 7 ngày cuối tháng (còn ${me.daysLeft} ngày)</span> — nhắc mỗi ngày điền Google Sheet.`
                                            : `Tự động nhắc mỗi ngày trong <b>7 ngày cuối tháng</b> (từ ${me.startRemindDay}/${me.monthNum} → ${me.lastDay}/${me.monthNum}).`)}
                                </div>
                            </div>

                            <div class="wt-card wt-rem-sys-card" style="${me.inLast7Days && !me.attendanceDone ? 'border-color:var(--wt-warning);' : ''}">
                                <div class="wt-row-between" style="gap:6px;flex-wrap:wrap;">
                                    <span style="font-size:12.5px;font-weight:800;">✅ Request Attendance</span>
                                    <div class="wt-row" style="gap:4px;">
                                        <a class="wt-btn wt-btn-sm wt-btn-primary" style="padding:2px 8px;font-size:11px;" href="${esc(ATTENDANCE_CRM_URL)}" target="_blank" rel="noopener noreferrer">Mở CRM ↗</a>
                                        <button type="button" id="rem-me-att-done" class="wt-btn wt-btn-sm ${me.attendanceDone ? 'wt-btn-success' : ''}" style="padding:2px 8px;font-size:11px;" ${isViewingAs() ? 'disabled' : ''}>${me.attendanceDone ? '✓ Đã xong' : 'Xong tháng này'}</button>
                                    </div>
                                </div>
                                <div style="font-size:11.5px;color:var(--wt-text-secondary);line-height:1.45;">
                                    ${me.attendanceDone
                                        ? `<span style="color:var(--wt-success,#22c55e);font-weight:700;">✓ Đã hoàn thành Request Attendance tháng ${me.monthNum}/${me.year}.</span>`
                                        : (me.inLast7Days
                                            ? `<span style="color:var(--wt-warning,#f59e0b);font-weight:700;">🔥 Đang trong 7 ngày cuối tháng (còn ${me.daysLeft} ngày)</span> — nhắc mỗi ngày gửi CRM.`
                                            : `Tự động nhắc mỗi ngày trong <b>7 ngày cuối tháng</b> (từ ${me.startRemindDay}/${me.monthNum} → ${me.lastDay}/${me.monthNum}).`)}
                                </div>
                            </div>
                        </div>
                    `;
                })()}

                <!-- Toolbar (1 single clean row) -->
                <div class="wt-card" style="padding:10px 14px;">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                        <div class="wt-subtabs" role="tablist">
                            <button type="button" class="wt-subtab-btn ${filter === 'upcoming' ? 'active' : ''}" data-rem-filter="upcoming">📌 Sắp tới (${counts.upcoming})</button>
                            ${counts.overdue > 0 ? `<button type="button" class="wt-subtab-btn ${filter === 'overdue' ? 'active' : ''}" data-rem-filter="overdue">⚠️ Quá hạn (${counts.overdue})</button>` : ''}
                            <button type="button" class="wt-subtab-btn ${filter === 'completed' ? 'active' : ''}" data-rem-filter="completed">✅ Đã xong (${counts.completed})</button>
                            <button type="button" class="wt-subtab-btn ${filter === 'all' ? 'active' : ''}" data-rem-filter="all">Tất cả (${counts.all})</button>
                        </div>
                        <div class="wt-row" style="gap:8px;flex:1;justify-content:flex-end;min-width:220px;">
                            <input id="rem-search-input" class="wt-input" style="max-width:220px;flex:1;min-width:130px;padding:6px 10px;font-size:12.5px;" type="text" placeholder="🔍 Tìm nhắc hẹn..." value="${esc(state.remindersSearch || '')}">
                            <button type="button" id="rem-delivery-btn" class="wt-btn wt-btn-sm" title="Cài đặt âm thanh, Email, Google Chat &amp; Test thông báo">⚙️ Cài đặt</button>
                            <button type="button" id="rem-add-btn" class="wt-btn wt-btn-primary wt-btn-sm" ${isViewingAs() ? 'disabled' : ''}>➕ Tạo nhắc hẹn</button>
                        </div>
                    </div>
                </div>

                <!-- Reminder Cards -->
                ${filtered.length === 0
                    ? `<div class="wt-card" style="text-align:center;padding:42px 20px;color:var(--wt-text-muted);">
                            <div style="font-size:32px;margin-bottom:8px;">⏰</div>
                            <div style="font-size:13.5px;margin-bottom:12px;">${q ? 'Không tìm thấy nhắc hẹn nào khớp từ khóa.' : 'Chưa có nhắc hẹn nào trong mục này.'}</div>
                            ${!isViewingAs() ? `<button type="button" id="rem-empty-add" class="wt-btn wt-btn-primary wt-btn-sm">➕ Tạo nhắc hẹn đầu tiên</button>` : ''}
                       </div>`
                    : `<div class="wt-rem-list">
                        ${filtered.map((r) => {
                            const repLabel = formatReminderRepeatLabel(r.repeat);
                            return `
                                <div class="wt-card wt-rem-card ${r.completed ? 'is-completed' : ''} ${r._isOverdue ? 'is-overdue' : ''} ${r.priority === 'high' && !r.completed ? 'is-high' : ''}">
                                    <button type="button" class="wt-rem-check ${r.completed ? 'is-done' : ''}" data-rem-toggle="${esc(r.id)}" title="${r.completed ? 'Đánh dấu chưa xong' : (r.repeat !== 'none' ? 'Hoàn thành & chuyển sang kỳ lặp tiếp theo' : 'Đánh dấu hoàn thành')}" ${isViewingAs() ? 'disabled' : ''}>
                                        ${r.completed ? '✓' : ''}
                                    </button>
                                    <div class="wt-rem-main">
                                        <div class="wt-rem-top">
                                            <span class="wt-rem-title">${esc(r.title)}</span>
                                            <div class="wt-row" style="gap:5px;flex-wrap:wrap;">
                                                ${r.priority === 'high' ? `<span class="wt-rem-tag is-high">🔴 Quan trọng</span>` : ''}
                                                ${repLabel ? `<span class="wt-rem-tag">${esc(repLabel)}</span>` : ''}
                                                ${r.remindBeforeMin > 0 ? `<span class="wt-rem-tag">🔔 Trước ${r.remindBeforeMin}p</span>` : ''}
                                                ${r.notifyEmail ? `<span class="wt-rem-tag">📧 Mail</span>` : ''}
                                                ${r.notifyChat ? `<span class="wt-rem-tag">💬 Chat</span>` : ''}
                                                ${formatCountdownPill(r)}
                                            </div>
                                        </div>
                                        ${r.note ? `<div class="wt-rem-note">${esc(r.note)}</div>` : ''}
                                        <div class="wt-rem-meta">
                                            <span>🕒 <b>${esc(r.time)}</b> • ${esc(formatReminderDateVN(r.date))} (${r.timezone === 'CT' ? '🇺🇸 Texas CT' : '🇻🇳 Giờ VN'})</span>
                                        </div>
                                    </div>
                                    <div class="wt-row" style="gap:5px;flex-shrink:0;">
                                        ${!r.completed ? `<button type="button" class="wt-btn wt-btn-sm" data-rem-snooze="${esc(r.id)}" title="Hoãn thêm 15 phút" ${isViewingAs() ? 'disabled' : ''}>⏱ +15p</button>` : ''}
                                        <button type="button" class="wt-btn wt-btn-sm" data-rem-edit="${esc(r.id)}" title="Sửa nhắc hẹn" ${isViewingAs() ? 'disabled' : ''}>✏️</button>
                                        <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-rem-del="${esc(r.id)}" title="Xóa nhắc hẹn" ${isViewingAs() ? 'disabled' : ''}>🗑</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>`}
            </div>
        `;

        // Navigation shortcuts
        document.getElementById('rem-go-profile')?.addEventListener('click', () => navigate('profile'));
        document.getElementById('rem-go-onboard')?.addEventListener('click', () => navigate('onboard'));
        document.getElementById('rem-go-schedule')?.addEventListener('click', () => navigate('schedule'));
        document.getElementById('rem-me-cc-done')?.addEventListener('click', async () => {
            await toggleMonthEndAutoDone('chamCong');
            renderRemindersView(el);
        });
        document.getElementById('rem-me-att-done')?.addEventListener('click', async () => {
            await toggleMonthEndAutoDone('attendance');
            renderRemindersView(el);
        });

        // Notification sound controls
        document.getElementById('rem-sound-toggle')?.addEventListener('click', async () => {
            const cur = getNotifSoundPrefs();
            const next = await saveNotifSoundPrefs({ enabled: !cur.enabled });
            if (next.enabled) playNotificationSound(next.style, true);
            toast(next.enabled ? '🔊 Đã bật âm thanh thông báo' : '🔇 Đã tắt âm thanh thông báo', 'info');
            renderRemindersView(el);
        });
        document.getElementById('rem-sound-style')?.addEventListener('change', async (e) => {
            const style = e.target.value;
            await saveNotifSoundPrefs({ style });
            playNotificationSound(style, true);
        });
        document.getElementById('rem-sound-test')?.addEventListener('click', () => {
            const sp = getNotifSoundPrefs();
            playNotificationSound(sp.style, true);
        });
        document.getElementById('rem-delivery-btn')?.addEventListener('click', () => openReminderDeliveryConfigModal());
        document.getElementById('rem-test-all-btn')?.addEventListener('click', () => openNotificationTestCenterModal());

        el.querySelectorAll('[data-rem-filter]').forEach((b) => {
            b.addEventListener('click', () => {
                state.remindersFilter = b.getAttribute('data-rem-filter') || 'upcoming';
                renderRemindersView(el);
            });
        });

        const sInp = document.getElementById('rem-search-input');
        sInp?.addEventListener('input', () => {
            state.remindersSearch = sInp.value;
            renderRemindersView(el);
            const r = document.getElementById('rem-search-input');
            if (r) { r.focus(); try { r.setSelectionRange(r.value.length, r.value.length); } catch (_) { } }
        });

        const openNew = () => openReminderModal(null, () => renderRemindersView(el));
        document.getElementById('rem-add-btn')?.addEventListener('click', openNew);
        document.getElementById('rem-empty-add')?.addEventListener('click', openNew);

        el.querySelectorAll('[data-rem-toggle]').forEach((b) => {
            b.addEventListener('click', async () => {
                const id = b.getAttribute('data-rem-toggle');
                const target = state.personalReminders.find((x) => x.id === id);
                if (!target) return;
                if (!target.completed && target.repeat && target.repeat !== 'none') {
                    const nextDate = computeNextRepeatDateStr(target.date, target.repeat);
                    target.date = nextDate;
                    target.updatedAt = Date.now();
                    await savePersonalRemindersPrefs();
                    toast(`Đã xong kỳ này! Chuyển "${target.title}" sang ${formatReminderDateVN(nextDate)}.`, 'success');
                } else {
                    target.completed = !target.completed;
                    target.completedAt = target.completed ? Date.now() : null;
                    target.updatedAt = Date.now();
                    await savePersonalRemindersPrefs();
                    toast(target.completed ? `Đã hoàn thành "${target.title}"!` : `Đã mở lại "${target.title}".`, 'info');
                }
                renderRemindersView(el);
            });
        });

        el.querySelectorAll('[data-rem-snooze]').forEach((b) => {
            b.addEventListener('click', async () => {
                const id = b.getAttribute('data-rem-snooze');
                const target = state.personalReminders.find((x) => x.id === id);
                if (!target) return;
                const baseMs = Math.max(Date.now(), getReminderTargetMs(target) || Date.now());
                const nextDt = new Date(baseMs + 15 * 60000);
                const iana = target.timezone === 'CT' ? 'America/Chicago' : 'Asia/Ho_Chi_Minh';
                const parts = new Intl.DateTimeFormat('en-CA', {
                    timeZone: iana,
                    year: 'numeric', month: '2-digit', day: '2-digit',
                    hour: '2-digit', minute: '2-digit', hour12: false
                }).formatToParts(nextDt);
                const p = {};
                parts.forEach((x) => { p[x.type] = x.value; });
                target.date = `${p.year}-${p.month}-${p.day}`;
                target.time = `${String(Number(p.hour) % 24).padStart(2, '0')}:${p.minute}`;
                target.updatedAt = Date.now();
                await savePersonalRemindersPrefs();
                toast(`Đã hoãn "${target.title}" thêm 15 phút (${target.time} ${target.timezone}).`, 'info');
                renderRemindersView(el);
            });
        });

        el.querySelectorAll('[data-rem-edit]').forEach((b) => {
            b.addEventListener('click', () => {
                const id = b.getAttribute('data-rem-edit');
                const target = state.personalReminders.find((x) => x.id === id);
                if (target) openReminderModal(target, () => renderRemindersView(el));
            });
        });

        el.querySelectorAll('[data-rem-del]').forEach((b) => {
            b.addEventListener('click', async () => {
                const id = b.getAttribute('data-rem-del');
                const target = state.personalReminders.find((x) => x.id === id);
                if (!target) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa nhắc hẹn',
                    message: `Bạn có chắc muốn xóa nhắc hẹn "${target.title}"?`,
                    confirmText: 'Xóa',
                    variant: 'danger'
                });
                if (!ok) return;
                state.personalReminders = state.personalReminders.filter((x) => x.id !== id);
                await savePersonalRemindersPrefs();
                toast(`Đã xóa nhắc hẹn "${target.title}".`, 'info');
                renderRemindersView(el);
            });
        });
    }

    // ========================================================================
    // VIEW 7B: GIẢI TRÍ — GAME (RẮN SĂN MỒI & KHỦNG LONG CHẠY VÔ CỰC + BXH)
    // ========================================================================

    const GAME_LOCAL_SCORES_KEY = 'wt4_game_scores_v1';
    let _activeGameCleanup = null;
    let _activeGameTab = null; // null = Lobby | 'snake' | 'dino'
    let _snakeSpeedLevel = 'normal'; // 'slow' | 'normal' | 'fast'
    let _gameSoundMuted = false;
    const _gameLeaderboardCache = { snake: null, dino: null };

    function cleanupActiveGame() {
        if (typeof _activeGameCleanup === 'function') {
            try { _activeGameCleanup(); } catch (_) { }
            _activeGameCleanup = null;
        }
    }

    function playGameSfx(type) {
        if (_gameSoundMuted) return;
        try {
            const AudioCtx = global.AudioContext || global.webkitAudioContext;
            if (!AudioCtx) return;
            if (!_wtAudioCtx) _wtAudioCtx = new AudioCtx();
            if (_wtAudioCtx.state === 'suspended') _wtAudioCtx.resume().catch(() => { });
            const ctx = _wtAudioCtx;
            const now = ctx.currentTime + 0.01;
            const beep = (freq, dur, wave = 'square', vol = 0.07, delay = 0) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = wave;
                osc.frequency.setValueAtTime(freq, now + delay);
                g.gain.setValueAtTime(vol, now + delay);
                g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now + delay);
                osc.stop(now + delay + dur + 0.02);
            };
            if (type === 'eat') {
                beep(587.3, 0.07, 'triangle', 0.12, 0);
                beep(880.0, 0.11, 'triangle', 0.12, 0.05);
            } else if (type === 'gold') {
                beep(784.0, 0.07, 'sine', 0.14, 0);
                beep(1046.5, 0.09, 'sine', 0.14, 0.06);
                beep(1318.5, 0.14, 'sine', 0.14, 0.12);
            } else if (type === 'jump') {
                beep(420, 0.08, 'triangle', 0.10, 0);
                beep(620, 0.07, 'triangle', 0.08, 0.04);
            } else if (type === 'milestone') {
                beep(659.2, 0.08, 'sine', 0.12, 0);
                beep(987.8, 0.15, 'sine', 0.12, 0.07);
            } else if (type === 'gameover') {
                beep(240, 0.14, 'sawtooth', 0.09, 0);
                beep(160, 0.24, 'sawtooth', 0.09, 0.12);
            }
        } catch (_) { }
    }

    function getMyGameBestScore(gameKey) {
        const backendBest = Number(state.user?.ui_preferences?.gameScores?.[gameKey]?.best || 0);
        let localBest = 0;
        try {
            const ls = JSON.parse(localStorage.getItem(GAME_LOCAL_SCORES_KEY) || '{}') || {};
            localBest = Number(ls[gameKey] || 0);
        } catch (_) { }
        return Math.max(
            Number.isFinite(backendBest) ? Math.round(backendBest) : 0,
            Number.isFinite(localBest) ? Math.round(localBest) : 0
        );
    }

    async function submitMyGameResult(gameKey, score) {
        const cleanScore = Math.max(0, Math.round(Number(score) || 0));
        if (cleanScore <= 0) return { isNewBest: false, best: getMyGameBestScore(gameKey) };
        const prevBest = getMyGameBestScore(gameKey);
        if (cleanScore <= prevBest) {
            return { isNewBest: false, best: prevBest };
        }
        // Only write to localStorage & Supabase ONCE when breaking personal best!
        try {
            const ls = JSON.parse(localStorage.getItem(GAME_LOCAL_SCORES_KEY) || '{}') || {};
            ls[gameKey] = cleanScore;
            localStorage.setItem(GAME_LOCAL_SCORES_KEY, JSON.stringify(ls));
        } catch (_) { }

        const nextGameScores = {
            ...(state.user?.ui_preferences?.gameScores || {}),
            [gameKey]: { best: cleanScore, updatedAt: Date.now() }
        };
        if (state.user) {
            state.user.ui_preferences = { ...(state.user.ui_preferences || {}), gameScores: nextGameScores };
        }
        if (state.realUser && !isViewingAs() && global.WebToolAPI?.updateUiPreferences) {
            try {
                const merged = await global.WebToolAPI.updateUiPreferences({ gameScores: nextGameScores });
                if (state.user) state.user.ui_preferences = merged;
                if (state.realUser) state.realUser.ui_preferences = merged;
            } catch (err) {
                console.warn('Could not sync game high score:', err);
            }
        }
        _gameLeaderboardCache[gameKey] = null; // Force leaderboard refresh
        return { isNewBest: true, best: cleanScore };
    }

    async function renderGameLeaderboardBox(gameKey, forceReload = false) {
        const listEl = document.getElementById('wt-game-lb-list');
        if (!listEl) return;
        const myEmail = String(state.user?.email || '').trim().toLowerCase();
        const myName = state.user?.nickname || state.user?.full_name || 'Bạn';
        const myBest = getMyGameBestScore(gameKey);

        if (forceReload || !_gameLeaderboardCache[gameKey]) {
            listEl.innerHTML = `<div style="padding:18px;text-align:center;font-size:12px;color:var(--wt-text-muted);">Đang tải bảng xếp hạng...</div>`;
            try {
                const rows = global.WebToolAPI?.getGameLeaderboard
                    ? await global.WebToolAPI.getGameLeaderboard(gameKey)
                    : [];
                _gameLeaderboardCache[gameKey] = Array.isArray(rows) ? rows : [];
            } catch (_) {
                _gameLeaderboardCache[gameKey] = [];
            }
        }

        // Merge local user's best in case Supabase hasn't returned it yet
        const merged = [...(_gameLeaderboardCache[gameKey] || [])];
        if (myBest > 0) {
            const idx = merged.findIndex((r) => r.email === myEmail);
            if (idx >= 0) {
                if (myBest > merged[idx].best) merged[idx] = { ...merged[idx], best: myBest };
            } else {
                merged.push({ email: myEmail, name: myName, best: myBest, updatedAt: Date.now() });
            }
            merged.sort((a, b) => b.best - a.best);
        }

        const top = merged.slice(0, 12);
        if (!top.length) {
            listEl.innerHTML = `
                <div style="padding:26px 12px;text-align:center;font-size:12.5px;color:var(--wt-text-muted);">
                    <div style="font-size:26px;margin-bottom:6px;">🏆</div>
                    Chưa có kỷ lục nào.<br>Hãy chơi ván đầu tiên để lên Top 1!
                </div>
            `;
            return;
        }

        const medals = ['🥇', '🥈', '🥉'];
        listEl.innerHTML = top.map((r, i) => {
            const isMe = myEmail && r.email === myEmail;
            return `
                <div class="wt-game-lb-row ${isMe ? 'is-me' : ''}">
                    <span class="wt-game-lb-rank">${medals[i] || `#${i + 1}`}</span>
                    <span class="wt-game-lb-name" title="${esc(r.name)}">${esc(r.name)}${isMe ? ' <span class="wt-self-pill">Bạn</span>' : ''}</span>
                    <span class="wt-game-lb-score">${r.best.toLocaleString('en-US')}</span>
                </div>
            `;
        }).join('');
    }

    function renderGameView(el) {
        cleanupActiveGame();

        // 1. LOBBY SCREEN: Show available games first, click a game to enter & play
        if (!_activeGameTab) {
            const snakeBest = getMyGameBestScore('snake');
            const dinoBest = getMyGameBestScore('dino');
            el.innerHTML = `
                <div class="wt-stack-md">
                    <div class="wt-card" style="padding:14px 18px;">
                        <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                            <div>
                                <div style="font-size:17px;font-weight:800;">🎮 Khu vực Giải trí</div>
                                <div style="font-size:12.5px;color:var(--wt-text-muted);margin-top:2px;">Chọn một trò chơi bên dưới để bắt đầu — chạy nhẹ 100% trên trình duyệt, chỉ lưu điểm khi phá kỷ lục.</div>
                            </div>
                        </div>
                    </div>

                    <div class="wt-game-lobby-grid">
                        <div class="wt-card wt-game-lobby-card" data-enter-game="snake" role="button" tabindex="0">
                            <div class="wt-game-lobby-banner is-snake">
                                <span class="wt-game-lobby-emoji">🐍</span>
                            </div>
                            <div class="wt-game-lobby-body">
                                <div class="wt-row-between" style="gap:8px;">
                                    <h3 style="margin:0;font-size:16px;font-weight:800;">Rắn săn mồi</h3>
                                    <span class="wt-game-stat-pill is-best">🏆 Kỷ lục: <b>${snakeBest.toLocaleString('en-US')}</b></span>
                                </div>
                                <p style="margin:6px 0 12px;font-size:12.5px;color:var(--wt-text-secondary);line-height:1.5;">
                                    3 mức tốc độ (Chậm / Vừa / Nhanh), giữ phím hướng đang chạy để tăng tốc Turbo, ăn táo đỏ +10đ và táo vàng +30đ!
                                </p>
                                <button type="button" class="wt-btn wt-btn-primary wt-btn-sm" data-enter-game="snake">▶ Vào chơi ngay</button>
                            </div>
                        </div>

                        <div class="wt-card wt-game-lobby-card" data-enter-game="dino" role="button" tabindex="0">
                            <div class="wt-game-lobby-banner is-dino">
                                <span class="wt-game-lobby-emoji">🦖</span>
                            </div>
                            <div class="wt-game-lobby-body">
                                <div class="wt-row-between" style="gap:8px;">
                                    <h3 style="margin:0;font-size:16px;font-weight:800;">Khủng long chạy vô cực</h3>
                                    <span class="wt-game-stat-pill is-best">🏆 Kỷ lục: <b>${dinoBest.toLocaleString('en-US')}</b></span>
                                </div>
                                <p style="margin:6px 0 12px;font-size:12.5px;color:var(--wt-text-secondary);line-height:1.5;">
                                    Nhảy qua xương rồng, cúi thấp né chim bay tầm trung &amp; cao, tốc độ tăng dần cùng chế độ ngày/đêm cổ điển!
                                </p>
                                <button type="button" class="wt-btn wt-btn-primary wt-btn-sm" data-enter-game="dino">▶ Vào chơi ngay</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            el.querySelectorAll('[data-enter-game]').forEach((node) => {
                node.addEventListener('click', (e) => {
                    e.stopPropagation();
                    _activeGameTab = node.getAttribute('data-enter-game');
                    renderGameView(el);
                });
            });
            return;
        }

        // 2. ACTIVE GAME SCREEN
        const activeTab = _activeGameTab === 'dino' ? 'dino' : 'snake';
        const myBest = getMyGameBestScore(activeTab);

        el.innerHTML = `
            <div class="wt-stack-md">
                <div class="wt-card" style="padding:10px 14px;">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                        <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                            <button type="button" id="wt-game-back-lobby" class="wt-btn wt-btn-sm">← Chọn game khác</button>
                            <span style="font-size:14.5px;font-weight:800;">${activeTab === 'snake' ? '🐍 Rắn săn mồi' : '🦖 Khủng long chạy vô cực'}</span>
                        </div>
                        <div class="wt-row" style="gap:6px;flex-wrap:wrap;">
                            ${activeTab === 'snake' ? `
                                <div class="wt-subtabs" style="padding:2px;">
                                    <button type="button" class="wt-subtab-btn ${_snakeSpeedLevel === 'slow' ? 'active' : ''}" style="padding:3px 9px;font-size:11.5px;" data-snake-speed="slow">🐢 Chậm</button>
                                    <button type="button" class="wt-subtab-btn ${_snakeSpeedLevel === 'normal' ? 'active' : ''}" style="padding:3px 9px;font-size:11.5px;" data-snake-speed="normal">⚡ Vừa</button>
                                    <button type="button" class="wt-subtab-btn ${_snakeSpeedLevel === 'fast' ? 'active' : ''}" style="padding:3px 9px;font-size:11.5px;" data-snake-speed="fast">🚀 Nhanh</button>
                                </div>
                            ` : ''}
                            <button type="button" id="wt-game-mute" class="wt-btn wt-btn-sm" title="Bật / Tắt âm thanh game">${_gameSoundMuted ? '🔇 Tắt tiếng' : '🔊 Âm thanh'}</button>
                        </div>
                    </div>
                </div>

                <div class="wt-game-grid">
                    <!-- Left: Game Stage -->
                    <div id="wt-game-stage" class="wt-card wt-game-stage-card">
                        <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                            <div class="wt-row" style="gap:8px;align-items:center;flex-wrap:wrap;">
                                <span class="wt-game-stat-pill">Điểm: <b id="wt-game-score">0</b></span>
                                <span class="wt-game-stat-pill is-best">Kỷ lục: <b id="wt-game-best">${myBest.toLocaleString('en-US')}</b></span>
                                ${activeTab === 'snake' ? `<span id="wt-snake-boost-pill" class="wt-game-stat-pill hidden-el" style="border-color:#facc15;color:#facc15;font-weight:800;">⚡ BOOST</span>` : ''}
                            </div>
                            <div class="wt-row" style="gap:6px;">
                                ${activeTab === 'snake' ? `<button type="button" id="wt-game-pause" class="wt-btn wt-btn-sm">⏸ Tạm dừng</button>` : ''}
                                <button type="button" id="wt-game-fullscreen" class="wt-btn wt-btn-sm" title="Chơi toàn màn hình">⛶ Toàn màn hình</button>
                                <button type="button" id="wt-game-restart" class="wt-btn wt-btn-primary wt-btn-sm">▶ Chơi mới</button>
                            </div>
                        </div>

                        <div class="wt-game-canvas-wrap">
                            <canvas id="wt-game-canvas" width="${activeTab === 'snake' ? 528 : 640}" height="${activeTab === 'snake' ? 384 : 240}"></canvas>
                            <div id="wt-game-overlay" class="wt-game-overlay">
                                <div id="wt-game-ov-title" class="wt-game-ov-title">${activeTab === 'snake' ? '🐍 Rắn săn mồi' : '🦖 Khủng long chạy vô cực'}</div>
                                <div id="wt-game-ov-sub" class="wt-game-ov-sub">
                                    ${activeTab === 'snake'
                                        ? 'Dùng <b>↑ ↓ ← →</b> hoặc <b>W A S D</b> để di chuyển • <b>Giữ phím đang đi</b> để tăng tốc.<br>Táo đỏ +10đ • Táo vàng +30đ!'
                                        : 'Nhấn <b>Space / ↑</b> hoặc <b>Click</b> để nhảy • Giữ <b>↓</b> để cúi thấp né chim bay!'}
                                </div>
                                <button type="button" id="wt-game-start-btn" class="wt-btn wt-btn-primary">▶ Bắt đầu chơi</button>
                            </div>
                        </div>

                        <div class="wt-row-between" style="margin-top:10px;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--wt-text-muted);">
                            <span>${activeTab === 'snake'
                                ? '🎮 <b>↑ ↓ ← →</b> / <b>WASD</b> • <b>Giữ nút tới</b>: Tăng tốc • <b>Space</b>: Tạm dừng'
                                : '🎮 <b>Space / ↑ / W / Click</b>: Nhảy • <b>↓ / S</b>: Cúi thấp né chim / Rơi nhanh'}</span>
                            ${activeTab === 'snake' ? `
                                <div class="wt-game-dpad">
                                    <button type="button" class="wt-btn wt-btn-sm" data-snake-dir="up">▲</button>
                                    <div class="wt-row" style="gap:4px;">
                                        <button type="button" class="wt-btn wt-btn-sm" data-snake-dir="left">◀</button>
                                        <button type="button" class="wt-btn wt-btn-sm" data-snake-dir="down">▼</button>
                                        <button type="button" class="wt-btn wt-btn-sm" data-snake-dir="right">▶</button>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Right: Team Leaderboard -->
                    <div class="wt-card wt-game-lb-card">
                        <div class="wt-row-between" style="margin-bottom:10px;gap:6px;">
                            <span style="font-size:14px;font-weight:800;">🏆 Bảng xếp hạng Team</span>
                            <div class="wt-row" style="gap:5px;">
                                ${isManagerOrAdmin() && !isViewingAs() ? `<button type="button" id="wt-game-lb-reset" class="wt-btn wt-btn-danger wt-btn-sm" style="padding:3px 8px;font-size:11px;" title="Reset toàn bộ điểm &amp; bảng xếp hạng của trò này (chỉ Admin &amp; Manager)">🗑 Reset</button>` : ''}
                                <button type="button" id="wt-game-lb-refresh" class="wt-btn wt-btn-sm" style="padding:3px 8px;font-size:11px;" title="Làm mới bảng xếp hạng">🔄</button>
                            </div>
                        </div>
                        <div id="wt-game-lb-list" class="wt-game-lb-list"></div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('wt-game-back-lobby')?.addEventListener('click', () => {
            if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
            _activeGameTab = null;
            renderGameView(el);
        });

        // Fullscreen toggle
        const stageEl = document.getElementById('wt-game-stage');
        const fsBtn = document.getElementById('wt-game-fullscreen');
        const syncFsLabel = () => {
            if (!fsBtn) return;
            fsBtn.textContent = document.fullscreenElement === stageEl ? '⛶ Thoát' : '⛶ Toàn màn hình';
        };
        const onFsChange = () => syncFsLabel();
        document.addEventListener('fullscreenchange', onFsChange);
        fsBtn?.addEventListener('click', () => {
            if (!stageEl) return;
            if (document.fullscreenElement === stageEl) {
                document.exitFullscreen().catch(() => { });
            } else {
                stageEl.requestFullscreen?.().catch(() => {
                    toast('Trình duyệt không hỗ trợ chế độ toàn màn hình.', 'warning');
                });
            }
        });

        document.getElementById('wt-game-mute')?.addEventListener('click', (e) => {
            _gameSoundMuted = !_gameSoundMuted;
            e.currentTarget.textContent = _gameSoundMuted ? '🔇 Tắt tiếng' : '🔊 Âm thanh';
        });

        document.getElementById('wt-game-lb-refresh')?.addEventListener('click', () => {
            renderGameLeaderboardBox(activeTab, true);
        });

        document.getElementById('wt-game-lb-reset')?.addEventListener('click', async () => {
            if (!isManagerOrAdmin() || isViewingAs()) return;
            const gameLabel = activeTab === 'snake' ? 'Rắn săn mồi' : 'Khủng long chạy vô cực';
            const ok = await openConfirmDialog({
                title: `Reset bảng xếp hạng — ${gameLabel}`,
                message: `Xóa toàn bộ điểm kỷ lục của tất cả thành viên trong trò "${gameLabel}" để bắt đầu lại từ 0?`,
                confirmText: 'Reset bảng xếp hạng',
                variant: 'danger'
            });
            if (!ok) return;
            const btn = document.getElementById('wt-game-lb-reset');
            if (btn) btn.disabled = true;
            try {
                await global.WebToolAPI.resetGameLeaderboard(activeTab);
                // Clear local cached best for current user too
                try {
                    const ls = JSON.parse(localStorage.getItem(GAME_LOCAL_SCORES_KEY) || '{}') || {};
                    delete ls[activeTab];
                    localStorage.setItem(GAME_LOCAL_SCORES_KEY, JSON.stringify(ls));
                } catch (_) { }
                if (state.user?.ui_preferences?.gameScores) {
                    delete state.user.ui_preferences.gameScores[activeTab];
                }
                if (state.realUser?.ui_preferences?.gameScores) {
                    delete state.realUser.ui_preferences.gameScores[activeTab];
                }
                _gameLeaderboardCache[activeTab] = null;
                const bestEl = document.getElementById('wt-game-best');
                if (bestEl) bestEl.textContent = '0';
                await renderGameLeaderboardBox(activeTab, true);
                toast(`Đã reset toàn bộ bảng xếp hạng trò ${gameLabel}!`, 'success');
            } catch (err) {
                toast(err.message || 'Không thể reset bảng xếp hạng.', 'error');
            } finally {
                if (btn) btn.disabled = false;
            }
        });

        renderGameLeaderboardBox(activeTab, false);

        if (activeTab === 'snake') {
            mountSnakeGame(el, onFsChange);
        } else {
            mountDinoGame(onFsChange);
        }
    }

    function mountSnakeGame(el, onFsChange) {
        const canvas = document.getElementById('wt-game-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const scoreEl = document.getElementById('wt-game-score');
        const bestEl = document.getElementById('wt-game-best');
        const boostPill = document.getElementById('wt-snake-boost-pill');
        const overlay = document.getElementById('wt-game-overlay');
        const ovTitle = document.getElementById('wt-game-ov-title');
        const ovSub = document.getElementById('wt-game-ov-sub');
        const startBtn = document.getElementById('wt-game-start-btn');
        const pauseBtn = document.getElementById('wt-game-pause');

        const CELL = 24;
        const COLS = Math.floor(canvas.width / CELL); // 22
        const ROWS = Math.floor(canvas.height / CELL); // 16

        let snake = [];
        let dir = { x: 1, y: 0 };
        let dirQueue = [];
        let heldDir = null; // { x, y } while holding arrow/WASD
        let boosting = false;
        let food = { x: 15, y: 8 };
        let bonus = null; // { x, y, expiresAt }
        let score = 0;
        let running = false;
        let paused = false;
        let gameOver = false;
        let tickTimer = null;

        const spawnFreeCell = (avoid) => {
            for (let tries = 0; tries < 200; tries++) {
                const x = Math.floor(Math.random() * COLS);
                const y = Math.floor(Math.random() * ROWS);
                const hitSnake = snake.some((s) => s.x === x && s.y === y);
                const hitAvoid = avoid && avoid.x === x && avoid.y === y;
                if (!hitSnake && !hitAvoid) return { x, y };
            }
            return { x: 0, y: 0 };
        };

        const getTickMs = () => {
            const baseMap = { slow: 235, normal: 165, fast: 112 };
            const minMap = { slow: 140, normal: 95, fast: 68 };
            const base = baseMap[_snakeSpeedLevel] || 165;
            const floor = minMap[_snakeSpeedLevel] || 95;
            const ramped = Math.max(floor, base - Math.floor(score / 80) * 3);
            const isBoostNow = Boolean(heldDir && heldDir.x === dir.x && heldDir.y === dir.y);
            boosting = isBoostNow;
            if (boostPill) boostPill.classList.toggle('hidden-el', !isBoostNow || !running || paused || gameOver);
            return isBoostNow ? Math.max(52, Math.round(ramped * 0.54)) : ramped;
        };

        const draw = () => {
            // Board checkerboard background
            for (let y = 0; y < ROWS; y++) {
                for (let x = 0; x < COLS; x++) {
                    ctx.fillStyle = (x + y) % 2 === 0 ? '#121826' : '#161e2f';
                    ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
                }
            }

            // Regular red apple
            const fx = food.x * CELL + CELL / 2;
            const fy = food.y * CELL + CELL / 2;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(fx, fy, CELL * 0.36, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(fx - 1, fy - CELL * 0.44, 3, 5);

            // Golden bonus fruit
            if (bonus) {
                const remain = Math.max(0, (bonus.expiresAt - Date.now()) / 6000);
                const bx = bonus.x * CELL + CELL / 2;
                const by = bonus.y * CELL + CELL / 2;
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(bx, by, CELL * 0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(bx, by, CELL * 0.48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remain);
                ctx.stroke();
            }

            // Snake segments
            snake.forEach((seg, i) => {
                const isHead = i === 0;
                const pad = isHead ? 1.5 : 2.5;
                const ratio = 1 - (i / Math.max(12, snake.length)) * 0.45;
                ctx.fillStyle = isHead ? '#34d399' : `rgba(16, 185, 129, ${ratio.toFixed(2)})`;
                const rx = seg.x * CELL + pad;
                const ry = seg.y * CELL + pad;
                const rw = CELL - pad * 2;
                ctx.beginPath();
                ctx.roundRect ? ctx.roundRect(rx, ry, rw, rw, isHead ? 6 : 5) : ctx.fillRect(rx, ry, rw, rw);
                ctx.fill();

                if (isHead) {
                    // Cute eyes facing direction
                    ctx.fillStyle = '#0f172a';
                    const cx = seg.x * CELL + CELL / 2;
                    const cy = seg.y * CELL + CELL / 2;
                    const ex1 = cx + dir.x * 4 - dir.y * 4;
                    const ey1 = cy + dir.y * 4 + dir.x * 4;
                    const ex2 = cx + dir.x * 4 + dir.y * 4;
                    const ey2 = cy + dir.y * 4 - dir.x * 4;
                    ctx.beginPath();
                    ctx.arc(ex1, ey1, 2.2, 0, Math.PI * 2);
                    ctx.arc(ex2, ey2, 2.2, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        };

        const scheduleNextTick = () => {
            if (tickTimer) clearTimeout(tickTimer);
            if (!running || paused || gameOver) return;
            tickTimer = setTimeout(step, getTickMs());
        };

        const handleGameOver = async () => {
            running = false;
            gameOver = true;
            if (tickTimer) { clearTimeout(tickTimer); tickTimer = null; }
            playGameSfx('gameover');
            const res = await submitMyGameResult('snake', score);
            if (bestEl) bestEl.textContent = res.best.toLocaleString('en-US');
            if (ovTitle) ovTitle.textContent = res.isNewBest ? `🎉 Kỷ lục mới: ${score} điểm!` : `💀 Hết lượt — ${score} điểm`;
            if (ovSub) ovSub.innerHTML = res.isNewBest
                ? 'Đã lưu kỷ lục mới của bạn lên Bảng xếp hạng Team!'
                : `Kỷ lục của bạn: <b>${res.best}</b> điểm. Nhấn <b>Space</b> hoặc bấm nút để chơi lại.`;
            if (startBtn) startBtn.textContent = '🔄 Chơi lại';
            overlay?.classList.remove('hidden-el');
            if (res.isNewBest) renderGameLeaderboardBox('snake', true);
        };

        const step = () => {
            if (!running || paused || gameOver) return;
            if (dirQueue.length) {
                dir = dirQueue.shift();
            }
            const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

            // Wall or self collision
            if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
                snake.some((s) => s.x === head.x && s.y === head.y)) {
                handleGameOver();
                return;
            }

            snake.unshift(head);

            if (bonus && Date.now() > bonus.expiresAt) bonus = null;

            if (head.x === food.x && head.y === food.y) {
                score += 10;
                if (scoreEl) scoreEl.textContent = String(score);
                playGameSfx('eat');
                food = spawnFreeCell(bonus);
                if (!bonus && score > 0 && score % 50 === 0) {
                    const bPos = spawnFreeCell(food);
                    bonus = { x: bPos.x, y: bPos.y, expiresAt: Date.now() + 6000 };
                }
            } else if (bonus && head.x === bonus.x && head.y === bonus.y) {
                score += 30;
                if (scoreEl) scoreEl.textContent = String(score);
                playGameSfx('gold');
                bonus = null;
            } else {
                snake.pop();
            }

            draw();
            scheduleNextTick();
        };

        const startNew = () => {
            snake = [
                { x: 7, y: 8 },
                { x: 6, y: 8 },
                { x: 5, y: 8 }
            ];
            dir = { x: 1, y: 0 };
            dirQueue = [];
            food = spawnFreeCell(null);
            bonus = null;
            score = 0;
            running = true;
            paused = false;
            gameOver = false;
            if (scoreEl) scoreEl.textContent = '0';
            if (pauseBtn) pauseBtn.textContent = '⏸ Tạm dừng';
            overlay?.classList.add('hidden-el');
            draw();
            scheduleNextTick();
        };

        const queueDir = (nx, ny) => {
            const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
            if (last.x + nx === 0 && last.y + ny === 0) return; // Prevent 180° reverse
            if (last.x === nx && last.y === ny) return;
            if (dirQueue.length < 2) dirQueue.push({ x: nx, y: ny });
        };

        const togglePause = () => {
            if (!running || gameOver) return;
            paused = !paused;
            if (pauseBtn) pauseBtn.textContent = paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
            if (paused) {
                if (tickTimer) { clearTimeout(tickTimer); tickTimer = null; }
                if (ovTitle) ovTitle.textContent = '⏸ Đang tạm dừng';
                if (ovSub) ovSub.textContent = 'Nhấn Space hoặc bấm Tiếp tục để chơi tiếp.';
                if (startBtn) startBtn.textContent = '▶ Tiếp tục';
                overlay?.classList.remove('hidden-el');
            } else {
                overlay?.classList.add('hidden-el');
                scheduleNextTick();
            }
        };

        const keyToDir = (k) => {
            if (k === 'ArrowUp' || k === 'w' || k === 'W') return { x: 0, y: -1 };
            if (k === 'ArrowDown' || k === 's' || k === 'S') return { x: 0, y: 1 };
            if (k === 'ArrowLeft' || k === 'a' || k === 'A') return { x: -1, y: 0 };
            if (k === 'ArrowRight' || k === 'd' || k === 'D') return { x: 1, y: 0 };
            return null;
        };

        const onKeyDown = (e) => {
            if (document.getElementById('wt-modal-backdrop')) return;
            const tag = (e.target?.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
            const k = e.key;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) {
                e.preventDefault();
            }
            if (k === ' ') {
                if (!running || gameOver) startNew();
                else togglePause();
                return;
            }
            const nd = keyToDir(k);
            if (!nd) return;
            if (!running && !gameOver) {
                startNew();
            }
            const wasSameHeld = heldDir && heldDir.x === nd.x && heldDir.y === nd.y;
            heldDir = nd;
            if (!e.repeat) {
                queueDir(nd.x, nd.y);
            }
            // If player starts holding the current moving direction, kick into boost immediately
            if (running && !paused && !gameOver && nd.x === dir.x && nd.y === dir.y && !wasSameHeld) {
                scheduleNextTick();
            }
        };

        const onKeyUp = (e) => {
            const nd = keyToDir(e.key);
            if (nd && heldDir && heldDir.x === nd.x && heldDir.y === nd.y) {
                heldDir = null;
                if (boostPill) boostPill.classList.add('hidden-el');
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
        startBtn?.addEventListener('click', () => {
            if (paused && running) togglePause();
            else startNew();
        });
        document.getElementById('wt-game-restart')?.addEventListener('click', startNew);
        pauseBtn?.addEventListener('click', togglePause);
        el.querySelectorAll('[data-snake-speed]').forEach((b) => {
            b.addEventListener('click', () => {
                _snakeSpeedLevel = b.getAttribute('data-snake-speed') || 'normal';
                el.querySelectorAll('[data-snake-speed]').forEach((x) => x.classList.toggle('active', x === b));
                if (running && !paused && !gameOver) scheduleNextTick();
            });
        });
        el.querySelectorAll('[data-snake-dir]').forEach((b) => {
            const getBtnDir = () => {
                const d = b.getAttribute('data-snake-dir');
                if (d === 'up') return { x: 0, y: -1 };
                if (d === 'down') return { x: 0, y: 1 };
                if (d === 'left') return { x: -1, y: 0 };
                return { x: 1, y: 0 };
            };
            b.addEventListener('pointerdown', () => {
                if (!running || gameOver) startNew();
                const nd = getBtnDir();
                heldDir = nd;
                queueDir(nd.x, nd.y);
            });
            const clearHeld = () => {
                heldDir = null;
                if (boostPill) boostPill.classList.add('hidden-el');
            };
            b.addEventListener('pointerup', clearHeld);
            b.addEventListener('pointerleave', clearHeld);
        });

        // Initial idle board preview
        snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }];
        food = { x: 15, y: 8 };
        draw();

        _activeGameCleanup = () => {
            if (tickTimer) { clearTimeout(tickTimer); tickTimer = null; }
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
            if (onFsChange) document.removeEventListener('fullscreenchange', onFsChange);
        };
    }

    function mountDinoGame(onFsChange) {
        const canvas = document.getElementById('wt-game-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const scoreEl = document.getElementById('wt-game-score');
        const bestEl = document.getElementById('wt-game-best');
        const overlay = document.getElementById('wt-game-overlay');
        const ovTitle = document.getElementById('wt-game-ov-title');
        const ovSub = document.getElementById('wt-game-ov-sub');
        const startBtn = document.getElementById('wt-game-start-btn');

        const W = canvas.width;  // 640
        const H = canvas.height; // 240
        const GROUND_Y = H - 38;
        const GRAVITY = 0.56;
        const JUMP_VEL = -11.6;

        let dino = { x: 62, y: GROUND_Y - 44, w: 36, h: 44, vy: 0, ducking: false, onGround: true };
        let obstacles = [];
        let clouds = [
            { x: 140, y: 42, w: 46 },
            { x: 380, y: 66, w: 58 },
            { x: 560, y: 36, w: 40 }
        ];
        let groundOffset = 0;
        let speed = 5.0;
        let dist = 0;
        let score = 0;
        let lastMilestone = 0;
        let spawnTimer = 55;
        let frame = 0;
        let lastTs = 0;
        let running = false;
        let gameOver = false;
        let rafId = null;

        const drawDino = () => {
            const x = Math.round(dino.x);
            const y = Math.round(dino.y);
            ctx.fillStyle = '#38bdf8';
            if (dino.ducking && dino.onGround) {
                // Ducking wide pose (48x26)
                ctx.fillRect(x, y + 6, 36, 14);
                ctx.fillRect(x + 30, y + 2, 18, 12); // head forward
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(x + 41, y + 5, 3, 3); // eye
                ctx.fillStyle = '#38bdf8';
                const legA = Math.floor(frame / 6) % 2 === 0;
                ctx.fillRect(x + 8, y + 20, 6, legA ? 6 : 3);
                ctx.fillRect(x + 22, y + 20, 6, legA ? 3 : 6);
            } else {
                // Standing / running T-Rex (36x44)
                ctx.fillRect(x + 14, y, 22, 16); // head
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(x + 27, y + 4, 3, 3); // eye
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(x + 6, y + 14, 22, 18); // body
                ctx.fillRect(x, y + 18, 8, 10); // tail
                ctx.fillRect(x + 26, y + 19, 8, 4); // arm
                const legA = !dino.onGround ? true : (Math.floor(frame / 6) % 2 === 0);
                ctx.fillRect(x + 10, y + 32, 6, legA ? 12 : 7);
                ctx.fillRect(x + 20, y + 32, 6, legA ? 7 : 12);
            }
        };

        const drawObstacle = (ob) => {
            if (ob.kind === 'bird') {
                const flap = Math.floor(frame / 9) % 2 === 0;
                ctx.fillStyle = '#f472b6';
                ctx.fillRect(ob.x + 6, ob.y + 8, 22, 10); // body
                ctx.fillRect(ob.x, ob.y + 10, 8, 5); // beak
                ctx.fillRect(ob.x + 12, flap ? ob.y : ob.y + 16, 10, 8); // wing
                return;
            }
            // Cactus cluster
            ctx.fillStyle = '#22c55e';
            const drawSingle = (cx, cw, ch) => {
                const cy = GROUND_Y - ch;
                ctx.fillRect(cx + cw * 0.32, cy, cw * 0.36, ch);
                ctx.fillRect(cx, cy + ch * 0.28, cw * 0.32, 5);
                ctx.fillRect(cx, cy + ch * 0.14, 5, ch * 0.22);
                ctx.fillRect(cx + cw * 0.68, cy + ch * 0.38, cw * 0.32, 5);
                ctx.fillRect(cx + cw - 5, cy + ch * 0.22, 5, ch * 0.22);
            };
            if (ob.kind === 'double') {
                drawSingle(ob.x, 18, ob.h);
                drawSingle(ob.x + 20, 18, Math.round(ob.h * 0.8));
            } else {
                drawSingle(ob.x, ob.w, ob.h);
            }
        };

        const draw = () => {
            // Subtle night shift every 500 pts
            const isNight = Math.floor(score / 500) % 2 === 1;
            ctx.fillStyle = isNight ? '#0b1020' : '#121826';
            ctx.fillRect(0, 0, W, H);

            // Clouds
            ctx.fillStyle = isNight ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.22)';
            clouds.forEach((c) => {
                ctx.beginPath();
                ctx.roundRect ? ctx.roundRect(c.x, c.y, c.w, 12, 6) : ctx.fillRect(c.x, c.y, c.w, 12);
                ctx.fill();
            });

            // Ground line & pebbles
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, GROUND_Y);
            ctx.lineTo(W, GROUND_Y);
            ctx.stroke();

            ctx.fillStyle = '#475569';
            for (let gx = -Math.floor(groundOffset % 36); gx < W; gx += 36) {
                ctx.fillRect(gx, GROUND_Y + 8, 12, 2);
                ctx.fillRect(gx + 18, GROUND_Y + 15, 6, 2);
            }

            obstacles.forEach(drawObstacle);
            drawDino();
        };

        const handleGameOver = async () => {
            running = false;
            gameOver = true;
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            playGameSfx('gameover');
            const res = await submitMyGameResult('dino', score);
            if (bestEl) bestEl.textContent = res.best.toLocaleString('en-US');
            if (ovTitle) ovTitle.textContent = res.isNewBest ? `🎉 Kỷ lục mới: ${score} điểm!` : `💥 Đụng chướng ngại vật — ${score} điểm`;
            if (ovSub) ovSub.innerHTML = res.isNewBest
                ? 'Đã lưu kỷ lục mới của bạn lên Bảng xếp hạng Team!'
                : `Kỷ lục của bạn: <b>${res.best}</b> điểm. Nhấn <b>Space</b> hoặc bấm để chạy lại!`;
            if (startBtn) startBtn.textContent = '🔄 Chạy lại';
            overlay?.classList.remove('hidden-el');
            if (res.isNewBest) renderGameLeaderboardBox('dino', true);
        };

        const loop = (ts) => {
            if (!running || gameOver) return;
            // Normalize physics to 60 FPS so 120Hz/144Hz/240Hz monitors play at the exact same speed
            const dt = lastTs ? Math.min(2.2, Math.max(0.25, (ts - lastTs) / (1000 / 60))) : 1;
            lastTs = ts;

            frame += dt;
            speed = Math.min(10.2, 5.0 + score * 0.0028);
            dist += speed * 0.16 * dt;
            score = Math.floor(dist);
            if (scoreEl) scoreEl.textContent = String(score);

            if (score >= lastMilestone + 100 && score > 0) {
                lastMilestone = Math.floor(score / 100) * 100;
                playGameSfx('milestone');
            }

            groundOffset += speed * dt;
            clouds.forEach((c) => {
                c.x -= speed * 0.22 * dt;
                if (c.x + c.w < 0) {
                    c.x = W + 20 + Math.random() * 80;
                    c.y = 26 + Math.random() * 55;
                }
            });

            // Dino physics
            const targetH = (dino.ducking && dino.onGround) ? 26 : 44;
            const targetW = (dino.ducking && dino.onGround) ? 48 : 36;
            dino.w = targetW;
            dino.h = targetH;

            if (!dino.onGround) {
                dino.vy += (dino.ducking ? GRAVITY * 2.1 : GRAVITY) * dt;
                dino.y += dino.vy * dt;
                if (dino.y >= GROUND_Y - dino.h) {
                    dino.y = GROUND_Y - dino.h;
                    dino.vy = 0;
                    dino.onGround = true;
                }
            } else {
                dino.y = GROUND_Y - dino.h;
            }

            // Spawn obstacles (including high / mid / low flying birds starting from 60 pts!)
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
                const canBird = score >= 60 && Math.random() < 0.36;
                if (canBird) {
                    const roll = Math.random();
                    // high (safe to run under, hits if jumping), mid (must duck ↓!), low (jump over!)
                    const birdY = roll < 0.45
                        ? (GROUND_Y - 52) // mid-air: hits standing dino (44px), ducking (26px) clears safely!
                        : (roll < 0.78
                            ? (GROUND_Y - 82) // high sky: fly overhead, punishes careless jumping!
                            : (GROUND_Y - 26)); // low skim: jump over!
                    obstacles.push({
                        kind: 'bird',
                        x: W + 20,
                        y: birdY,
                        w: 32,
                        h: 22
                    });
                } else {
                    const isDouble = score >= 80 && Math.random() < 0.35;
                    const h = isDouble ? 36 : (28 + Math.floor(Math.random() * 18));
                    obstacles.push({
                        kind: isDouble ? 'double' : 'cactus',
                        x: W + 20,
                        y: GROUND_Y - h,
                        w: isDouble ? 38 : 20,
                        h
                    });
                }
                const minGap = Math.max(44, Math.floor(92 - speed * 3.5));
                spawnTimer = minGap + Math.floor(Math.random() * 44);
            }

            // Move & collide (forgiving hitbox padding 5px)
            const pad = 5;
            for (let i = obstacles.length - 1; i >= 0; i--) {
                const ob = obstacles[i];
                ob.x -= speed * dt;
                if (ob.x + ob.w < -10) {
                    obstacles.splice(i, 1);
                    continue;
                }
                const hit =
                    dino.x + pad < ob.x + ob.w - pad &&
                    dino.x + dino.w - pad > ob.x + pad &&
                    dino.y + pad < ob.y + ob.h - pad &&
                    dino.y + dino.h - pad > ob.y + pad;
                if (hit) {
                    draw();
                    handleGameOver();
                    return;
                }
            }

            draw();
            rafId = requestAnimationFrame(loop);
        };

        const jump = () => {
            if (!running || gameOver) {
                startNew();
                return;
            }
            if (dino.onGround) {
                dino.vy = JUMP_VEL;
                dino.onGround = false;
                dino.ducking = false;
                playGameSfx('jump');
            }
        };

        const startNew = () => {
            dino = { x: 62, y: GROUND_Y - 44, w: 36, h: 44, vy: 0, ducking: false, onGround: true };
            obstacles = [];
            speed = 5.0;
            dist = 0;
            score = 0;
            lastMilestone = 0;
            spawnTimer = 50;
            frame = 0;
            lastTs = 0;
            running = true;
            gameOver = false;
            if (scoreEl) scoreEl.textContent = '0';
            overlay?.classList.add('hidden-el');
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(loop);
        };

        const onKeyDown = (e) => {
            if (document.getElementById('wt-modal-backdrop')) return;
            const tag = (e.target?.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
            if ([' ', 'ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(e.key)) {
                e.preventDefault();
            }
            if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                jump();
            } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
                dino.ducking = true;
            }
        };

        const onKeyUp = (e) => {
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
                dino.ducking = false;
            }
        };

        const onPointerDown = () => jump();

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
        canvas.addEventListener('pointerdown', onPointerDown);
        startBtn?.addEventListener('click', startNew);
        document.getElementById('wt-game-restart')?.addEventListener('click', startNew);

        draw();

        _activeGameCleanup = () => {
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
            canvas.removeEventListener('pointerdown', onPointerDown);
            if (onFsChange) document.removeEventListener('fullscreenchange', onFsChange);
        };
    }

    // ========================================================================
    // VIEW 7C: GÓP Ý CHO WEBSITE (USER & MANAGER -> ADMIN, BASE64 IMAGES)
    // ========================================================================

    async function reloadFeedbacks(silent = false) {
        if (!global.WebToolAPI?.listFeedbacks) return;
        try {
            const res = await global.WebToolAPI.listFeedbacks();
            state.feedbacksMissingTable = Boolean(res?.missingTable);
            state.feedbacks = Array.isArray(res?.items) ? res.items : [];
            updateBadges();
            if (state.activeView === 'feedback') renderActiveView();
        } catch (err) {
            if (!silent) toast(err.message || 'Không thể tải danh sách góp ý.', 'error');
        }
    }

    function renderFeedbackView(el) {
        if (!Array.isArray(state.feedbacks)) state.feedbacks = [];
        if (!Array.isArray(state.feedbackDraftImages)) state.feedbackDraftImages = [];
        const filter = state.feedbackFilter || 'all';
        const admin = isAdmin();
        const myEmail = String(state.user?.email || '').trim().toLowerCase();

        const CAT_MAP = {
            feature: { label: '✨ Đề xuất tính năng', color: '#6366f1' },
            bug: { label: '🐛 Báo lỗi', color: '#ef4444' },
            ui: { label: '🎨 Giao diện', color: '#ec4899' },
            other: { label: '💬 Khác', color: '#64748b' }
        };
        const STATUS_MAP = {
            new: { label: '🆕 Mới gửi', cls: 'st-new' },
            reviewing: { label: '👀 Đang xem', cls: 'st-reviewing' },
            planned: { label: '🗓 Lên kế hoạch', cls: 'st-planned' },
            done: { label: '✅ Đã cập nhật', cls: 'st-done' },
            declined: { label: '❌ Không phù hợp', cls: 'st-declined' }
        };

        const counts = {
            all: state.feedbacks.length,
            new: state.feedbacks.filter((f) => f.status === 'new').length,
            reviewing: state.feedbacks.filter((f) => f.status === 'reviewing').length,
            planned: state.feedbacks.filter((f) => f.status === 'planned').length,
            done: state.feedbacks.filter((f) => f.status === 'done').length
        };

        const filtered = state.feedbacks.filter((f) => filter === 'all' || f.status === filter);

        el.innerHTML = `
            <div class="wt-stack-md">
                ${state.feedbacksMissingTable ? `
                    <div class="wt-card" style="border-color:var(--wt-warning);background:color-mix(in srgb, var(--wt-warning) 10%, var(--wt-bg-elevated));padding:13px 16px;font-size:13px;">
                        <b>⚠️ Chưa khởi tạo bảng <code>wt3_feedbacks</code> trên Supabase:</b>
                        ${admin
                            ? `Hãy mở <b>Supabase → SQL Editor</b>, chạy 1 lần file <code>supabase-setup-feedbacks.sql</code> có sẵn trong thư mục dự án rồi bấm <b>Làm mới</b>.`
                            : `Vui lòng báo Admin chạy file <code>supabase-setup-feedbacks.sql</code> trên Supabase để kích hoạt tính năng Góp ý.`}
                    </div>
                ` : ''}

                <div class="wt-fb-grid">
                    <!-- Left: Submit Feedback Form -->
                    <section class="wt-card wt-stack-md" style="padding:16px 18px;">
                        <div>
                            <h3 class="wt-card-title" style="margin-bottom:3px;">💡 Gửi góp ý cho Admin</h3>
                            <div style="font-size:12px;color:var(--wt-text-muted);">
                                Đề xuất tính năng mới, báo lỗi hoặc cải thiện giao diện để Admin nâng cấp WebTool 4.0.
                            </div>
                        </div>

                        <form id="wt-fb-form" class="wt-stack-md">
                            <div>
                                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Phân loại</label>
                                <select id="fb-f-cat" class="wt-select" ${isViewingAs() ? 'disabled' : ''}>
                                    <option value="feature" ${(state.feedbackDraftCategory || 'feature') === 'feature' ? 'selected' : ''}>✨ Đề xuất tính năng mới</option>
                                    <option value="bug" ${state.feedbackDraftCategory === 'bug' ? 'selected' : ''}>🐛 Báo lỗi / sự cố</option>
                                    <option value="ui" ${state.feedbackDraftCategory === 'ui' ? 'selected' : ''}>🎨 Cải thiện giao diện</option>
                                    <option value="other" ${state.feedbackDraftCategory === 'other' ? 'selected' : ''}>💬 Góp ý khác</option>
                                </select>
                            </div>

                            <div>
                                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Tiêu đề *</label>
                                <input id="fb-f-title" class="wt-input" type="text" maxlength="140" placeholder="VD: Thêm nút xuất Excel ở Lịch trực..." value="${esc(state.feedbackDraftTitle || '')}" required ${isViewingAs() ? 'disabled' : ''}>
                            </div>

                            <div>
                                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Nội dung chi tiết * <span style="font-weight:500;color:var(--wt-text-muted);">(hỗ trợ Ctrl + V dán ảnh trực tiếp)</span></label>
                                <textarea id="fb-f-content" class="wt-textarea" style="min-height:110px;" maxlength="2000" placeholder="Mô tả chi tiết ý tưởng hoặc lỗi bạn gặp phải — có thể nhấn Ctrl+V để dán thẳng ảnh chụp màn hình..." required ${isViewingAs() ? 'disabled' : ''}>${esc(state.feedbackDraftContent || '')}</textarea>
                            </div>

                            <div>
                                <div class="wt-row-between" style="gap:8px;margin-bottom:6px;">
                                    <span style="font-size:12px;font-weight:700;">🖼️ Hình ảnh đính kèm (${state.feedbackDraftImages.length}/4 — mã Base64)</span>
                                    <label class="wt-btn wt-btn-sm" style="cursor:pointer;${isViewingAs() || state.feedbackDraftImages.length >= 4 ? 'opacity:0.5;pointer-events:none;' : ''}">
                                        ➕ Chọn ảnh
                                        <input id="fb-f-img-file" type="file" accept="image/*" multiple style="display:none;" ${isViewingAs() ? 'disabled' : ''}>
                                    </label>
                                </div>
                                ${state.feedbackDraftImages.length ? `
                                    <div class="wt-note-images">
                                        ${state.feedbackDraftImages.map((src, idx) => `
                                            <div class="wt-note-img-thumb" data-fb-draft-view="${idx}" title="Bấm để xem ảnh lớn">
                                                <img src="${src}" alt="Ảnh góp ý #${idx + 1}">
                                                <button type="button" class="wt-note-img-del" data-fb-draft-del="${idx}" title="Xóa ảnh">✕</button>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : `<div style="font-size:11.5px;color:var(--wt-text-muted);padding:8px 10px;border-radius:8px;border:1px dashed var(--wt-border);text-align:center;">Chưa có ảnh — bấm <b>➕ Chọn ảnh</b> hoặc dán <b>Ctrl + V</b> vào ô nội dung.</div>`}
                            </div>

                            <button type="submit" id="fb-f-submit" class="wt-btn wt-btn-primary" ${isViewingAs() ? 'disabled' : ''}>🚀 Gửi góp ý cho Admin</button>
                        </form>
                    </section>

                    <!-- Right: Feedback List -->
                    <section class="wt-card wt-stack-md" style="padding:16px 18px;">
                        <div class="wt-row-between" style="flex-wrap:wrap;gap:8px;">
                            <div>
                                <h3 class="wt-card-title" style="margin-bottom:2px;">
                                    ${admin ? `📥 Hộp thư góp ý từ Team (${state.feedbacks.length})` : `📋 Góp ý của bạn (${state.feedbacks.length})`}
                                </h3>
                                <div style="font-size:11.5px;color:var(--wt-text-muted);">
                                    ${admin ? 'Admin có thể xem toàn bộ góp ý, cập nhật trạng thái và phản hồi trực tiếp.' : 'Theo dõi trạng thái xử lý và phản hồi từ Admin cho các góp ý bạn đã gửi.'}
                                </div>
                            </div>
                            <button type="button" id="fb-refresh-btn" class="wt-btn wt-btn-sm">🔄 Làm mới</button>
                        </div>

                        <div class="wt-subtabs" style="flex-wrap:wrap;">
                            <button type="button" class="wt-subtab-btn ${filter === 'all' ? 'active' : ''}" data-fb-filter="all">Tất cả (${counts.all})</button>
                            <button type="button" class="wt-subtab-btn ${filter === 'new' ? 'active' : ''}" data-fb-filter="new">🆕 Mới (${counts.new})</button>
                            <button type="button" class="wt-subtab-btn ${filter === 'reviewing' ? 'active' : ''}" data-fb-filter="reviewing">👀 Đang xem (${counts.reviewing})</button>
                            <button type="button" class="wt-subtab-btn ${filter === 'planned' ? 'active' : ''}" data-fb-filter="planned">🗓 Kế hoạch (${counts.planned})</button>
                            <button type="button" class="wt-subtab-btn ${filter === 'done' ? 'active' : ''}" data-fb-filter="done">✅ Đã xong (${counts.done})</button>
                        </div>

                        ${filtered.length === 0
                            ? `<div style="text-align:center;padding:38px 16px;color:var(--wt-text-muted);font-size:13px;">
                                    <div style="font-size:30px;margin-bottom:6px;">💡</div>
                                    Chưa có góp ý nào trong mục này.
                               </div>`
                            : `<div class="wt-fb-list">
                                ${filtered.map((fb) => {
                                    const cat = CAT_MAP[fb.category] || CAT_MAP.other;
                                    const st = STATUS_MAP[fb.status] || STATUS_MAP.new;
                                    const canDelete = !isViewingAs() && (admin || (fb.user_email === myEmail && fb.status === 'new'));
                                    return `
                                        <article class="wt-fb-item" data-fb-id="${esc(fb.id)}">
                                            <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;">
                                                <div class="wt-row" style="gap:6px;flex-wrap:wrap;align-items:center;">
                                                    <span class="wt-fb-cat" style="--fb-cat-color:${cat.color};">${cat.label}</span>
                                                    <span class="wt-fb-status ${st.cls}">${st.label}</span>
                                                </div>
                                                <div class="wt-row" style="gap:6px;align-items:center;">
                                                    <span style="font-size:11px;color:var(--wt-text-muted);">${esc(formatDateTimeVN(fb.created_at))}</span>
                                                    ${canDelete ? `<button type="button" class="wt-btn wt-btn-danger wt-btn-sm" style="padding:2px 7px;font-size:11px;" data-fb-del="${esc(fb.id)}" title="Xóa góp ý">🗑</button>` : ''}
                                                </div>
                                            </div>

                                            <div class="wt-fb-title">${esc(fb.title)}</div>
                                            <div class="wt-fb-author">
                                                👤 <b>${esc(fb.user_name)}</b>
                                                <span class="wt-role-badge role-${esc(fb.user_role)}" style="font-size:9.5px;padding:1px 6px;">${esc(fb.user_role)}</span>
                                            </div>
                                            <div class="wt-fb-content">${esc(fb.content)}</div>

                                            ${fb.images && fb.images.length ? `
                                                <div class="wt-note-images" style="margin-top:4px;">
                                                    ${fb.images.map((imgSrc, iIdx) => `
                                                        <div class="wt-note-img-thumb" data-fb-item-img="${esc(fb.id)}:${iIdx}" title="Bấm để phóng to ảnh">
                                                            <img src="${imgSrc}" alt="Ảnh góp ý">
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            ` : ''}

                                            ${fb.admin_reply && !admin ? `
                                                <div class="wt-fb-reply-box">
                                                    <div style="font-size:11.5px;font-weight:800;color:var(--wt-accent);margin-bottom:3px;">💬 Phản hồi từ Admin (${esc(fb.replied_by || 'Admin')}):</div>
                                                    <div style="font-size:12.5px;white-space:pre-wrap;user-select:text;">${esc(fb.admin_reply)}</div>
                                                </div>
                                            ` : ''}

                                            ${admin && !isViewingAs() ? `
                                                <div class="wt-fb-admin-bar">
                                                    <div class="wt-row" style="gap:6px;flex-wrap:wrap;width:100%;">
                                                        <select class="wt-select" style="width:auto;padding:4px 8px;font-size:12px;" data-fb-status-sel="${esc(fb.id)}">
                                                            <option value="new" ${fb.status === 'new' ? 'selected' : ''}>🆕 Mới gửi</option>
                                                            <option value="reviewing" ${fb.status === 'reviewing' ? 'selected' : ''}>👀 Đang xem</option>
                                                            <option value="planned" ${fb.status === 'planned' ? 'selected' : ''}>🗓 Lên kế hoạch</option>
                                                            <option value="done" ${fb.status === 'done' ? 'selected' : ''}>✅ Đã cập nhật</option>
                                                            <option value="declined" ${fb.status === 'declined' ? 'selected' : ''}>❌ Không phù hợp</option>
                                                        </select>
                                                        <input type="text" class="wt-input" style="flex:1;min-width:160px;padding:5px 9px;font-size:12px;" data-fb-reply-inp="${esc(fb.id)}" placeholder="Viết phản hồi cho thành viên..." value="${esc(fb.admin_reply || '')}">
                                                        <button type="button" class="wt-btn wt-btn-primary wt-btn-sm" data-fb-admin-save="${esc(fb.id)}">💾 Lưu</button>
                                                    </div>
                                                </div>
                                            ` : ''}
                                        </article>
                                    `;
                                }).join('')}
                            </div>`}
                    </section>
                </div>
            </div>
        `;

        // Sync draft inputs while typing so adding images never wipes text
        const catEl = document.getElementById('fb-f-cat');
        const titleEl = document.getElementById('fb-f-title');
        const contentEl = document.getElementById('fb-f-content');
        catEl?.addEventListener('change', () => { state.feedbackDraftCategory = catEl.value; });
        titleEl?.addEventListener('input', () => { state.feedbackDraftTitle = titleEl.value; });
        contentEl?.addEventListener('input', () => { state.feedbackDraftContent = contentEl.value; });

        const addFeedbackFiles = async (fileList) => {
            const files = Array.from(fileList || []).filter((f) => f && f.type && f.type.startsWith('image/'));
            if (!files.length) return;
            for (const f of files) {
                if (state.feedbackDraftImages.length >= 4) {
                    toast('Mỗi góp ý đính kèm tối đa 4 hình ảnh.', 'warning');
                    break;
                }
                try {
                    const b64 = await fileToCompressedNoteImage(f);
                    state.feedbackDraftImages.push(b64);
                } catch (err) {
                    toast(err.message || 'Không thể nén hình ảnh.', 'error');
                }
            }
            renderFeedbackView(el);
        };

        document.getElementById('fb-f-img-file')?.addEventListener('change', (e) => {
            addFeedbackFiles(e.target.files);
        });

        contentEl?.addEventListener('paste', (e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            const imgFiles = [];
            for (const it of items) {
                if (it.type && it.type.startsWith('image/')) {
                    const f = it.getAsFile();
                    if (f) imgFiles.push(f);
                }
            }
            if (imgFiles.length) {
                e.preventDefault();
                addFeedbackFiles(imgFiles);
            }
        });

        el.querySelectorAll('[data-fb-draft-del]').forEach((b) => {
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = Number(b.getAttribute('data-fb-draft-del'));
                state.feedbackDraftImages = state.feedbackDraftImages.filter((_, i) => i !== idx);
                renderFeedbackView(el);
            });
        });

        el.querySelectorAll('[data-fb-draft-view]').forEach((thumb) => {
            thumb.addEventListener('click', (e) => {
                if (e.target.closest('[data-fb-draft-del]')) return;
                const idx = Number(thumb.getAttribute('data-fb-draft-view'));
                if (state.feedbackDraftImages[idx]) {
                    openNoteImagePreviewModal([...state.feedbackDraftImages], idx, 'Ảnh đính kèm góp ý');
                }
            });
        });

        document.getElementById('wt-fb-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('fb-f-submit');
            if (submitBtn) submitBtn.disabled = true;
            try {
                await global.WebToolAPI.createFeedback({
                    category: catEl?.value || 'feature',
                    title: (titleEl?.value || '').trim(),
                    content: (contentEl?.value || '').trim(),
                    images: [...state.feedbackDraftImages]
                });
                state.feedbackDraftTitle = '';
                state.feedbackDraftContent = '';
                state.feedbackDraftCategory = 'feature';
                state.feedbackDraftImages = [];
                toast('🎉 Đã gửi góp ý tới Admin thành công!', 'success');
                await reloadFeedbacks(true);
            } catch (err) {
                toast(err.message || 'Không thể gửi góp ý.', 'error');
                if (submitBtn) submitBtn.disabled = false;
            }
        });

        document.getElementById('fb-refresh-btn')?.addEventListener('click', () => reloadFeedbacks(false));

        el.querySelectorAll('[data-fb-filter]').forEach((b) => {
            b.addEventListener('click', () => {
                state.feedbackFilter = b.getAttribute('data-fb-filter') || 'all';
                renderFeedbackView(el);
            });
        });

        el.querySelectorAll('[data-fb-item-img]').forEach((thumb) => {
            thumb.addEventListener('click', () => {
                const [fbId, idxStr] = thumb.getAttribute('data-fb-item-img').split(':');
                const fb = state.feedbacks.find((x) => String(x.id) === String(fbId));
                if (fb && fb.images && fb.images[Number(idxStr)]) {
                    openNoteImagePreviewModal([...fb.images], Number(idxStr), fb.title);
                }
            });
        });

        el.querySelectorAll('[data-fb-admin-save]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-fb-admin-save');
                const sel = el.querySelector(`[data-fb-status-sel="${id}"]`);
                const inp = el.querySelector(`[data-fb-reply-inp="${id}"]`);
                btn.disabled = true;
                try {
                    await global.WebToolAPI.updateFeedback(id, {
                        status: sel?.value || 'reviewing',
                        admin_reply: inp?.value || ''
                    });
                    toast('Đã cập nhật trạng thái & phản hồi góp ý!', 'success');
                    await reloadFeedbacks(true);
                } catch (err) {
                    toast(err.message || 'Không thể cập nhật góp ý.', 'error');
                    btn.disabled = false;
                }
            });
        });

        el.querySelectorAll('[data-fb-del]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-fb-del');
                const ok = await openConfirmDialog({
                    title: 'Xóa góp ý',
                    message: 'Bạn có chắc muốn xóa góp ý này vĩnh viễn?',
                    confirmText: 'Xóa',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    await global.WebToolAPI.deleteFeedback(id);
                    toast('Đã xóa góp ý.', 'info');
                    await reloadFeedbacks(true);
                } catch (err) {
                    toast(err.message || 'Không thể xóa góp ý.', 'error');
                }
            });
        });
    }

    function renderUsersView(el) {
        if (!isManagerOrAdmin()) {
            el.innerHTML = `<div class="wt-card">Bạn không có quyền truy cập mục này.</div>`;
            return;
        }
        const pendingCount = state.usersList.filter((u) => u.role === 'Pending').length;
        const activeCount = state.usersList.filter((u) => ['Admin', 'Manager', 'User'].includes(u.role)).length;
        const inactiveCount = state.usersList.filter((u) => u.role === 'Inactive').length;
        const ipWl = state.ipWhitelist || { enabled: false, ips: [] };

        const myEmail = String(state.user?.email || '').trim().toLowerCase();
        const q = state.userSearch.trim().toLowerCase();
        const filtered = state.usersList
            .filter((u) => {
                if (state.userSubtab === 'pending' && u.role !== 'Pending') return false;
                if (state.userSubtab === 'active' && !['Admin', 'Manager', 'User'].includes(u.role)) return false;
                if (state.userSubtab === 'inactive' && u.role !== 'Inactive') return false;
                if (q && !(u.nickname + ' ' + u.full_name + ' ' + u.email + ' ' + u.role).toLowerCase().includes(q)) return false;
                return true;
            })
            .sort((a, b) => {
                // Always pin the current user's own account at the very top
                const aSelf = String(a.email || '').trim().toLowerCase() === myEmail;
                const bSelf = String(b.email || '').trim().toLowerCase() === myEmail;
                if (aSelf && !bSelf) return -1;
                if (!aSelf && bSelf) return 1;
                return 0;
            });

        const totalOnlineDevices = (state.userSessions || []).filter(isSessionOnline).length;
        const totalOnlineUsers = new Set(
            (state.userSessions || []).filter(isSessionOnline).map((s) => String(s.user_email || '').toLowerCase())
        ).size;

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
                        <button type="button" class="wt-subtab-btn ${state.userSubtab === 'ip_whitelist' ? 'active' : ''}" data-u-tab="ip_whitelist">
                            🛡 IP Whitelist (${ipWl.enabled ? `Bật • ${ipWl.ips.length}` : 'Tắt'})
                        </button>
                    </div>
                    <div class="wt-row">
                        <button type="button" id="um-refresh-sessions" class="wt-btn" title="Tải lại danh sách thành viên & trạng thái thiết bị">🔄 Làm mới</button>
                        <button type="button" id="um-push-refresh" class="wt-btn">⚡ Push Refresh toàn hệ thống</button>
                        <button type="button" id="um-add-btn" class="wt-btn wt-btn-primary">+ Thêm thành viên</button>
                    </div>
                </div>

                ${state.userSubtab === 'ip_whitelist' ? `
                    <section class="wt-card wt-stack-md">
                        <div class="wt-row-between" style="flex-wrap:wrap;gap:12px;">
                            <div>
                                <h3 class="wt-card-title">🛡 Kiểm soát truy cập theo IP Whitelist</h3>
                                <div style="font-size:12.5px;color:var(--wt-text-muted);margin-top:4px;">
                                    Khi bật, <strong>chỉ tài khoản vai trò User</strong> mới bị kiểm tra IP. Tài khoản <strong>Admin</strong> và <strong>Manager</strong> luôn được truy cập từ mọi IP. Hỗ trợ IP chính xác (<code>118.69.123.45</code>) hoặc wildcard (<code>118.69.123.*</code>). <span style="opacity:0.85;">• 🔄 Bấm <strong>Làm mới</strong> để đồng bộ nếu Admin/Manager khác vừa cập nhật.</span>
                                </div>
                            </div>
                            <label class="wt-ob-toggle" style="padding:8px 14px;font-size:13px;">
                                <input type="checkbox" id="ipwl-enabled-toggle" ${ipWl.enabled ? 'checked' : ''}>
                                <span>${ipWl.enabled ? '🟢 Đang BẬT chặn IP cho User' : '⚪ Đang TẮT'}</span>
                            </label>
                        </div>

                        <div style="padding:12px 14px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                            <div style="font-size:13px;">
                                IP hiện tại của bạn: <strong style="font-family:monospace;">${esc(state.myPublicIp || 'Đang dò...')}</strong>
                            </div>
                            <button type="button" id="ipwl-add-my-ip" class="wt-btn wt-btn-sm wt-btn-primary" ${state.myPublicIp ? '' : 'disabled'}>+ Thêm IP hiện tại của tôi</button>
                        </div>

                        <form id="ipwl-add-form" class="wt-row" style="gap:8px;flex-wrap:wrap;">
                            <input id="ipwl-ip-input" class="wt-input" style="flex:1;min-width:200px;font-family:monospace;" type="text" placeholder="Nhập IP (VD: 118.69.123.45 hoặc 118.69.123.*)" required>
                            <input id="ipwl-label-input" class="wt-input" style="flex:1;min-width:200px;" type="text" placeholder="Ghi chú (VD: Văn phòng HCM, Mạng công ty...)" maxlength="80">
                            <button type="submit" class="wt-btn wt-btn-primary">+ Thêm IP</button>
                        </form>

                        <div class="wt-table-wrap">
                            <table class="wt-table">
                                <thead>
                                    <tr>
                                        <th>Địa chỉ IP / Quy tắc</th>
                                        <th>Ghi chú</th>
                                        <th>Người thêm</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${ipWl.ips.length === 0
                                        ? `<tr><td colspan="4" style="text-align:center;color:var(--wt-text-muted);padding:24px;">Chưa có IP nào trong Whitelist. Hãy thêm IP văn phòng trước khi bật.</td></tr>`
                                        : ipWl.ips.map((entry, idx) => `
                                            <tr>
                                                <td style="font-family:monospace;font-weight:700;">${esc(entry.ip)}</td>
                                                <td>${esc(entry.label || '—')}</td>
                                                <td style="font-size:12px;color:var(--wt-text-muted);">${esc(entry.addedBy || '—')}${entry.addedAt ? `<br>${esc(formatDateTimeVN(entry.addedAt))}` : ''}</td>
                                                <td>
                                                    <div class="wt-row" style="gap:6px;">
                                                        <button type="button" class="wt-btn wt-btn-sm" data-ipwl-edit="${idx}" title="Sửa địa chỉ IP và ghi chú">✏️ Sửa</button>
                                                        <button type="button" class="wt-btn wt-btn-sm wt-btn-danger" data-ipwl-del="${idx}">🗑 Xóa</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ` : `
                    <div class="wt-card" style="padding:12px 16px;">
                        <div class="wt-row-between" style="flex-wrap:wrap;gap:10px;">
                            <input id="um-search-input" class="wt-input" style="max-width:320px;" type="text" placeholder="🔍 Tìm theo tên, nickname, email..." value="${esc(state.userSearch)}">
                            <div style="font-size:12px;color:var(--wt-text-muted);display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                                <span>🟢 Đang trực tuyến: <b>${totalOnlineUsers}</b> người (<b>${totalOnlineDevices}</b> thiết bị)</span>
                                <span>•</span>
                                <span>💡 Bấm vào thành viên để mở bảng thao tác &amp; thiết bị</span>
                            </div>
                        </div>
                        <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--wt-border);font-size:11.5px;color:var(--wt-text-muted);display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                            <span>⚡ <b>Thành viên &amp; lệnh đăng xuất:</b> Realtime tức thì</span>
                            <span>•</span>
                            <span>⏱ <b>Trạng thái Online / Thiết bị:</b> tự cập nhật mỗi 60 giây (hoặc bấm <b>Làm mới</b>)</span>
                        </div>
                    </div>

                    <div class="wt-table-wrap">
                        <table class="wt-table wt-users-table">
                            <thead>
                                <tr>
                                    <th>Thành viên</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Hoạt động &amp; Thiết bị</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filtered.length === 0
                    ? `<tr><td colspan="4" style="text-align:center;color:var(--wt-text-muted);padding:24px;">Không có thành viên nào trong mục này.</td></tr>`
                    : filtered.map((acc) => {
                        const isSelf = String(acc.email || '').trim().toLowerCase() === myEmail;
                        const isGuestAcc = acc.email === 'guest@softwaresupport.net';
                        const accSessions = getSessionsForEmail(acc.email);
                        const onlineDevices = accSessions.filter(isSessionOnline);
                        const latestSess = accSessions[0] || null;

                        return `
                                            <tr class="wt-user-row ${isSelf ? 'wt-user-row-self' : ''}" data-u-open="${esc(acc.id)}" tabindex="0" role="button" title="Bấm để mở bảng quản lý ${esc(acc.nickname)}">
                                                <td>
                                                    <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                                                        <span style="font-weight:700;">${esc(acc.nickname)}</span>
                                                        ${isSelf ? `<span class="wt-self-pill">Tài khoản của bạn</span>` : ''}
                                                        ${isGuestAcc ? `<span class="wt-guest-pill">Guest</span>` : ''}
                                                    </div>
                                                    <div style="font-size:12px;color:var(--wt-text-muted);">${esc(acc.full_name || '—')}${acc.staff_code ? ` • #${esc(acc.staff_code)}` : ''}</div>
                                                </td>
                                                <td style="font-family:monospace;font-size:12.5px;">${esc(acc.email)}</td>
                                                <td><span class="wt-role-badge role-${esc(acc.role)}">${esc(acc.role)}</span></td>
                                                <td>
                                                    <div class="wt-user-activity-cell">
                                                        <div style="display:flex;flex-direction:column;gap:3px;">
                                                            <div>
                                                                <span class="wt-user-status-pill ${onlineDevices.length > 0 ? 'is-online' : ''}">
                                                                    ${onlineDevices.length > 0
                                                                        ? `🟢 Đang mở (${onlineDevices.length} thiết bị)`
                                                                        : `⚪ Offline${accSessions.length ? ` (${accSessions.length} TB)` : ''}`}
                                                                </span>
                                                            </div>
                                                            <div style="font-size:11.5px;color:var(--wt-text-muted);" title="${esc(latestSess ? formatDateTimeVN(latestSess.last_seen_at) : '')}">
                                                                Lần cuối: <b>${esc(latestSess ? formatRelativeTimeVN(latestSess.last_seen_at) : 'Chưa ghi nhận')}</b>
                                                                ${latestSess?.ip_address ? ` • <span style="font-family:monospace;">${esc(latestSess.ip_address)}</span>` : ''}
                                                            </div>
                                                        </div>
                                                        <span class="wt-user-row-chevron" aria-hidden="true">›</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        `;
                    }).join('')}
                            </tbody>
                        </table>
                    </div>
                `}
            </div>
        `;

        el.querySelectorAll('[data-u-tab]').forEach((b) => {
            b.addEventListener('click', () => {
                state.userSubtab = b.getAttribute('data-u-tab');
                if (state.userSubtab === 'ip_whitelist' && !state.myPublicIp) {
                    global.WebToolAPI.getClientPublicIp(true).then((ip) => {
                        state.myPublicIp = ip || '';
                        if (state.activeView === 'users') renderUsersView(el);
                    }).catch(() => {});
                }
                renderUsersView(el);
            });
        });

        document.getElementById('um-refresh-sessions')?.addEventListener('click', async () => {
            try {
                await reloadUsers();
                toast('Đã cập nhật danh sách thành viên & thiết bị!', 'success');
            } catch (err) { toast(err.message, 'error'); }
        });

        // IP Whitelist bindings
        document.getElementById('ipwl-enabled-toggle')?.addEventListener('change', async (e) => {
            const wantEnable = e.target.checked;
            if (wantEnable && (!ipWl.ips || ipWl.ips.length === 0)) {
                const ok = await openConfirmDialog({
                    title: 'Danh sách IP Whitelist đang trống',
                    message: 'Bạn chưa thêm IP nào vào Whitelist. Nếu bật ngay bây giờ, tất cả tài khoản User sẽ bị chặn cho tới khi bạn thêm IP. Bạn có chắc chắn muốn bật?',
                    confirmText: 'Vẫn bật',
                    variant: 'warning'
                });
                if (!ok) {
                    e.target.checked = false;
                    return;
                }
            }
            try {
                state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                    enabled: wantEnable,
                    ips: ipWl.ips || []
                });
                toast(wantEnable ? 'Đã BẬT kiểm tra IP Whitelist cho User!' : 'Đã TẮT kiểm tra IP Whitelist.', 'success');
                renderUsersView(el);
            } catch (err) {
                e.target.checked = !wantEnable;
                toast(err.message, 'error');
            }
        });

        document.getElementById('ipwl-add-my-ip')?.addEventListener('click', async () => {
            if (!state.myPublicIp) return;
            const ip = state.myPublicIp.trim();
            if ((ipWl.ips || []).some((x) => x.ip.toLowerCase() === ip.toLowerCase())) {
                toast('IP hiện tại của bạn đã có trong Whitelist rồi.', 'info');
                return;
            }
            try {
                const nextIps = [...(ipWl.ips || []), {
                    ip,
                    label: `IP của ${state.user?.nickname || 'Admin'}`,
                    addedBy: state.user?.email || '',
                    addedAt: new Date().toISOString()
                }];
                state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                    enabled: Boolean(ipWl.enabled),
                    ips: nextIps
                });
                toast(`Đã thêm ${ip} vào IP Whitelist!`, 'success');
                renderUsersView(el);
            } catch (err) { toast(err.message, 'error'); }
        });

        document.getElementById('ipwl-add-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const ip = (document.getElementById('ipwl-ip-input')?.value || '').trim();
            const label = (document.getElementById('ipwl-label-input')?.value || '').trim();
            if (!ip) return;
            if ((ipWl.ips || []).some((x) => x.ip.toLowerCase() === ip.toLowerCase())) {
                toast('Địa chỉ IP này đã có trong danh sách.', 'warning');
                return;
            }
            try {
                const nextIps = [...(ipWl.ips || []), {
                    ip,
                    label,
                    addedBy: state.user?.email || '',
                    addedAt: new Date().toISOString()
                }];
                state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                    enabled: Boolean(ipWl.enabled),
                    ips: nextIps
                });
                toast(`Đã thêm ${ip} vào IP Whitelist!`, 'success');
                renderUsersView(el);
            } catch (err) { toast(err.message, 'error'); }
        });

        el.querySelectorAll('[data-ipwl-edit]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.getAttribute('data-ipwl-edit'));
                const target = (ipWl.ips || [])[idx];
                if (!target) return;

                openModal(`✏️ Sửa IP Whitelist`, `
                    <form id="ipwl-edit-form" class="wt-stack-md">
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Địa chỉ IP / Quy tắc *</label>
                            <input id="ipwl-edit-ip" class="wt-input" style="font-family:monospace;" type="text" placeholder="VD: 118.69.123.45 hoặc 118.69.123.*" value="${esc(target.ip)}" required>
                        </div>
                        <div>
                            <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Ghi chú / Tên nội dung</label>
                            <input id="ipwl-edit-label" class="wt-input" type="text" maxlength="80" placeholder="VD: Văn phòng HCM, Mạng công ty..." value="${esc(target.label || '')}">
                        </div>
                        <div class="wt-row" style="justify-content:flex-end;gap:8px;">
                            <button type="button" class="wt-btn" id="ipwl-edit-cancel">Huỷ</button>
                            <button type="submit" class="wt-btn wt-btn-primary" id="ipwl-edit-save">💾 Lưu thay đổi</button>
                        </div>
                    </form>
                `, () => {
                    document.getElementById('ipwl-edit-cancel')?.addEventListener('click', closeModal);
                    document.getElementById('ipwl-edit-form')?.addEventListener('submit', async (ev) => {
                        ev.preventDefault();
                        const newIp = (document.getElementById('ipwl-edit-ip')?.value || '').trim();
                        const newLabel = (document.getElementById('ipwl-edit-label')?.value || '').trim();
                        if (!newIp) {
                            toast('Vui lòng nhập địa chỉ IP hợp lệ.', 'warning');
                            return;
                        }
                        const isDup = (ipWl.ips || []).some((x, i) => i !== idx && String(x.ip || '').trim().toLowerCase() === newIp.toLowerCase());
                        if (isDup) {
                            toast('Địa chỉ IP này đã tồn tại trong danh sách Whitelist.', 'warning');
                            return;
                        }
                        const saveBtn = document.getElementById('ipwl-edit-save');
                        if (saveBtn) saveBtn.disabled = true;
                        try {
                            const nextIps = (ipWl.ips || []).map((x, i) => i === idx
                                ? { ...x, ip: newIp, label: newLabel }
                                : x
                            );
                            state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                                enabled: Boolean(ipWl.enabled),
                                ips: nextIps
                            });
                            toast(`Đã cập nhật IP ${newIp}!`, 'success');
                            closeModal();
                            renderUsersView(el);
                        } catch (err) {
                            toast(err.message || 'Không thể cập nhật IP Whitelist.', 'error');
                            if (saveBtn) saveBtn.disabled = false;
                        }
                    });
                });
            });
        });

        el.querySelectorAll('[data-ipwl-del]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = Number(btn.getAttribute('data-ipwl-del'));
                const target = (ipWl.ips || [])[idx];
                if (!target) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa IP khỏi Whitelist',
                    message: `Xóa IP "${target.ip}"${target.label ? ` (${target.label})` : ''} khỏi danh sách cho phép?`,
                    confirmText: 'Xóa IP',
                    variant: 'danger'
                });
                if (!ok) return;
                try {
                    const nextIps = (ipWl.ips || []).filter((_, i) => i !== idx);
                    state.ipWhitelist = await global.WebToolAPI.saveIpWhitelistConfig({
                        enabled: Boolean(ipWl.enabled),
                        ips: nextIps
                    });
                    toast(`Đã xóa IP ${target.ip}.`, 'success');
                    renderUsersView(el);
                } catch (err) { toast(err.message, 'error'); }
            });
        });

        // Click or press Enter/Space on any user row to open the user action modal
        el.querySelectorAll('[data-u-open]').forEach((row) => {
            const openRowUser = () => {
                const uid = row.getAttribute('data-u-open');
                const acc = state.usersList.find((x) => String(x.id) === String(uid));
                if (acc) openUserActionModal(acc);
            };
            row.addEventListener('click', openRowUser);
            row.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openRowUser();
                }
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
            const ok = await openConfirmDialog({
                title: 'Push Refresh toàn hệ thống',
                message: 'Gửi tín hiệu buộc toàn bộ người dùng đang mở Web-Tools tự tải lại trang?',
                confirmText: 'Gửi tín hiệu',
                variant: 'warning'
            });
            if (!ok) return;
            try {
                const ts = await global.WebToolAPI.pushRefreshAll();
                state.lastRefreshTs = ts;
                toast('Đã gửi tín hiệu Push Refresh thành công!', 'success');
            } catch (err) { toast(err.message, 'error'); }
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
    // VIEW 9: SETTINGS (APPEARANCE, CUSTOM THEME STUDIO, ZOOM & PERMISSIONS)
    // ========================================================================

    function renderSettingsView(el) {
        const curMode = global.WebToolTheme.getMode();
        const curAccent = global.WebToolTheme.getAccent();
        const savedThemes = global.WebToolTheme.getSavedThemes();
        const activePresetId = global.WebToolTheme.getActivePresetId();
        const curUiZoom = global.WebToolTheme.getUiZoom();
        const curFontScale = global.WebToolTheme.getFontScale();

        // Draft colors & zoom for live preview before saving
        const draftColors = Object.assign({}, global.WebToolTheme.getCustomColors());
        let draftUiZoom = curUiZoom;
        let draftFontScale = curFontScale;

        const COLOR_FIELDS = [
            { key: 'bg', label: 'Màu nền trang' },
            { key: 'surface', label: 'Màu nền khung / thẻ' },
            { key: 'text', label: 'Màu chữ chính' },
            { key: 'border', label: 'Màu viền' },
            { key: 'primaryBg', label: 'Màu nút bấm chính' },
            { key: 'primaryText', label: 'Màu chữ nút chính' },
            { key: 'secondaryBg', label: 'Màu nút bấm phụ' },
            { key: 'secondaryText', label: 'Màu chữ nút phụ' }
        ];

        const buildPreviewStyle = (colors, zPct, fPct) => {
            const v = global.WebToolTheme.computeCssVarMapFromColors(colors);
            return [
                `--pv-bg:${v['--wt-bg']}`,
                `--pv-surface:${v['--wt-bg-elevated']}`,
                `--pv-subtle:${v['--wt-bg-subtle']}`,
                `--pv-border:${v['--wt-border']}`,
                `--pv-text:${v['--wt-text']}`,
                `--pv-text-muted:${v['--wt-text-muted']}`,
                `--pv-primary-bg:${v['--wt-btn-primary-bg']}`,
                `--pv-primary-text:${v['--wt-btn-primary-text']}`,
                `--pv-secondary-bg:${v['--wt-btn-secondary-bg']}`,
                `--pv-secondary-text:${v['--wt-btn-secondary-text']}`,
                `--pv-accent-soft:${v['--wt-accent-soft']}`,
                `--pv-zoom:${zPct / 100}`,
                `--pv-font:${fPct / 100}`
            ].join(';');
        };

        el.innerHTML = `
            <div class="wt-stack-lg">
                <!-- Personalization & Theme Studio -->
                <section class="wt-card wt-stack-md">
                    <div class="wt-row-between" style="flex-wrap:wrap;gap:10px;">
                        <h3 class="wt-card-title">🎨 Giao diện &amp; Cá nhân hóa</h3>
                        <span style="font-size:12px;color:var(--wt-text-muted);">Chỉnh màu trực tiếp bên trái và xem thử ngay bên phải trước khi bấm Lưu.</span>
                    </div>

                    <div class="wt-row-between" style="flex-wrap:wrap;gap:14px;">
                        <div>
                            <div style="font-size:12.5px;font-weight:700;margin-bottom:7px;">Chế độ hiển thị (Theme)</div>
                            <div class="wt-row" style="flex-wrap:wrap;gap:6px;">
                                <button type="button" class="wt-btn wt-btn-sm ${curMode === 'system' ? 'wt-btn-primary' : ''}" data-pref-theme="system">🖥 Theo hệ thống</button>
                                <button type="button" class="wt-btn wt-btn-sm ${curMode === 'light' ? 'wt-btn-primary' : ''}" data-pref-theme="light">☀️ Sáng</button>
                                <button type="button" class="wt-btn wt-btn-sm ${curMode === 'dark' ? 'wt-btn-primary' : ''}" data-pref-theme="dark">🌙 Tối</button>
                                <button type="button" class="wt-btn wt-btn-sm ${curMode === 'custom' && !activePresetId ? 'wt-btn-primary' : ''}" data-pref-theme="custom">🎨 Tự chỉnh</button>
                            </div>
                        </div>
                        <div>
                            <div style="font-size:12.5px;font-weight:700;margin-bottom:7px;">Màu chủ đạo nhanh (Sáng / Tối)</div>
                            <div class="wt-swatch-grid">
                                ${ACCENT_META.map((a) => `
                                    <button type="button" class="wt-swatch ${curMode !== 'custom' && curAccent === a.id ? 'active' : ''}" style="background:${a.color};" data-pref-accent="${a.id}" title="${a.label}"></button>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Saved Personal Modes -->
                    <div style="padding-top:8px;border-top:1px dashed var(--wt-border);">
                        <div style="font-size:12.5px;font-weight:700;margin-bottom:7px;">⭐ Chế độ riêng đã lưu của bạn (${savedThemes.length})</div>
                        ${savedThemes.length === 0
                            ? `<div style="font-size:12px;color:var(--wt-text-muted);">Chưa có chế độ riêng nào. Hãy chọn màu sắc &amp; thu phóng bên dưới rồi bấm <b>⭐ Lưu chế độ riêng</b>.</div>`
                            : `<div class="wt-saved-themes-list">
                                    ${savedThemes.map((preset) => `
                                        <div class="wt-saved-theme-chip ${curMode === 'custom' && activePresetId === preset.id ? 'active' : ''}" data-apply-preset="${esc(preset.id)}" title="Áp dụng chế độ '${esc(preset.name)}' (Zoom ${preset.uiZoom}% • Chữ ${preset.fontScale}%)">
                                            <span class="wt-saved-theme-dots">
                                                <span class="wt-saved-theme-dot" style="background:${esc(preset.colors.bg)};"></span>
                                                <span class="wt-saved-theme-dot" style="background:${esc(preset.colors.surface)};"></span>
                                                <span class="wt-saved-theme-dot" style="background:${esc(preset.colors.primaryBg)};"></span>
                                            </span>
                                            <span>${esc(preset.name)}</span>
                                            <button type="button" class="wt-saved-theme-del" data-del-preset="${esc(preset.id)}" title="Xóa chế độ này">✕</button>
                                        </div>
                                    `).join('')}
                               </div>`}
                    </div>

                    <!-- 2-Column Customizer + Live Preview -->
                    <div class="wt-theme-studio" style="padding-top:10px;border-top:1px solid var(--wt-border);">
                        <!-- Left: Pickers + Dual Zoom -->
                        <div class="wt-stack-md">
                            <div class="wt-row-between" style="flex-wrap:wrap;gap:6px;">
                                <span style="font-size:13px;font-weight:700;">🖌 Tuỳ chỉnh màu sắc chi tiết</span>
                                <div class="wt-row" style="gap:6px;">
                                    <button type="button" class="wt-btn wt-btn-sm" id="pref-seed-dark" style="padding:3px 9px;font-size:11.5px;">🌙 Lấy nền Tối</button>
                                    <button type="button" class="wt-btn wt-btn-sm" id="pref-seed-light" style="padding:3px 9px;font-size:11.5px;">☀️ Lấy nền Sáng</button>
                                </div>
                            </div>

                            <div class="wt-color-grid">
                                ${COLOR_FIELDS.map((f) => `
                                    <label class="wt-color-field">
                                        <span class="wt-color-field-label">
                                            <span>${esc(f.label)}</span>
                                            <code id="pref-hex-${f.key}">${esc(draftColors[f.key])}</code>
                                        </span>
                                        <input type="color" class="wt-color-picker" data-custom-color="${f.key}" value="${esc(draftColors[f.key])}">
                                    </label>
                                `).join('')}
                            </div>

                            <!-- Dual Zoom: Whole UI + Font Size -->
                            <div class="wt-zoom-grid">
                                <div class="wt-zoom-box">
                                    <div class="wt-zoom-head">
                                        <span style="font-size:12.5px;font-weight:700;">🔍 Thu phóng toàn bộ</span>
                                        <button type="button" id="pref-uizoom-reset" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11.5px;" title="Đặt lại 100%">
                                            <span id="pref-uizoom-val">${draftUiZoom}%</span>
                                        </button>
                                    </div>
                                    <div class="wt-zoom-controls">
                                        <button type="button" id="pref-uizoom-out" class="wt-btn wt-btn-sm" style="width:32px;padding:4px 0;" title="Thu nhỏ toàn bộ (−5%)">−</button>
                                        <input type="range" id="pref-uizoom-range" min="75" max="125" step="5" value="${draftUiZoom}">
                                        <button type="button" id="pref-uizoom-in" class="wt-btn wt-btn-sm" style="width:32px;padding:4px 0;" title="Phóng to toàn bộ (+5%)">+</button>
                                    </div>
                                </div>

                                <div class="wt-zoom-box">
                                    <div class="wt-zoom-head">
                                        <span style="font-size:12.5px;font-weight:700;">🔤 Cỡ chữ (Font Size)</span>
                                        <button type="button" id="pref-font-reset" class="wt-btn wt-btn-sm" style="padding:2px 8px;font-size:11.5px;" title="Đặt lại 100%">
                                            <span id="pref-font-val">${draftFontScale}%</span>
                                        </button>
                                    </div>
                                    <div class="wt-zoom-controls">
                                        <button type="button" id="pref-font-out" class="wt-btn wt-btn-sm" style="width:34px;padding:4px 0;" title="Thu nhỏ chữ (−5%)">A−</button>
                                        <input type="range" id="pref-font-range" min="80" max="130" step="5" value="${draftFontScale}">
                                        <button type="button" id="pref-font-in" class="wt-btn wt-btn-sm" style="width:34px;padding:4px 0;" title="Phóng to chữ (+5%)">A+</button>
                                    </div>
                                </div>
                            </div>

                            <!-- Save / Apply / Save Personal Preset -->
                            <div class="wt-row" style="gap:8px;flex-wrap:wrap;padding-top:4px;">
                                <button type="button" id="pref-save-custom" class="wt-btn wt-btn-primary" ${isViewingAs() ? 'disabled' : ''}>💾 Lưu &amp; Áp dụng</button>
                                <button type="button" id="pref-reset-all" class="wt-btn" ${isViewingAs() ? 'disabled' : ''}>↩ Đặt lại mặc định</button>
                            </div>

                            <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                                <input type="text" id="pref-preset-name" class="wt-input" style="flex:1;min-width:170px;" maxlength="40" placeholder="Đặt tên chế độ riêng (VD: Mắt dịu, Tối xanh)...">
                                <button type="button" id="pref-save-preset" class="wt-btn wt-btn-sm" style="height:38px;" ${isViewingAs() ? 'disabled' : ''}>⭐ Lưu chế độ riêng</button>
                            </div>
                        </div>

                        <!-- Right: Live Interactive Preview -->
                        <div class="wt-stack-md" style="gap:8px;">
                            <div class="wt-row-between">
                                <span style="font-size:13px;font-weight:700;">👁 Xem trước (Review)</span>
                                <span id="pref-pv-scale-tag" style="font-size:11px;color:var(--wt-text-muted);">Toàn bộ: ${draftUiZoom}% • Chữ: ${draftFontScale}%</span>
                            </div>
                            <div id="pref-theme-preview" class="wt-theme-preview-shell" style="${buildPreviewStyle(draftColors, draftUiZoom, draftFontScale)}">
                                <div class="wt-theme-preview-inner">
                                    <div class="wt-pv-topbar">
                                        <span style="font-weight:800;font-size:calc(12.5px * var(--pv-font, 1));">Web-Tools 4.0</span>
                                        <span class="wt-pv-pill">${esc(state.user?.role || 'Admin')}</span>
                                    </div>
                                    <div class="wt-pv-card">
                                        <div class="wt-pv-title">Tiêu đề khung nội dung</div>
                                        <div class="wt-pv-desc">Đây là giao diện xem thử màu nền, màu chữ, khung thẻ, cỡ chữ và nút bấm trước khi bạn lưu.</div>
                                        <input type="text" class="wt-pv-input" value="Ví dụ ô tìm kiếm hoặc nhập dữ liệu..." readonly>
                                        <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                                            <button type="button" class="wt-pv-btn-primary">💾 Nút bấm chính</button>
                                            <button type="button" class="wt-pv-btn-secondary">Nút bấm phụ</button>
                                        </div>
                                    </div>
                                    <div class="wt-pv-card" style="padding:9px 11px;gap:5px;">
                                        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:calc(12px * var(--pv-font, 1));">
                                            <span>Thành viên mẫu</span>
                                            <span class="wt-pv-pill">Đang mở</span>
                                        </div>
                                        <div class="wt-pv-desc">Màu chữ phụ &amp; đường viền sẽ tự động cân chỉnh theo bộ màu bạn chọn.</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Browser Permissions -->
                <section class="wt-card wt-stack-md">
                    <h3 class="wt-card-title">🧩 Quyền trình duyệt</h3>
                    <div style="font-size:13px;color:var(--wt-text-secondary);">Cấp quyền Clipboard, Pop-ups và Thông báo Desktop để dùng mượt tính năng Dán nhanh, Mở Combo nhiều tab &amp; nhận nhắc lịch hẹn.</div>
                    <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                        <button type="button" id="perm-clipboard-btn" class="wt-btn wt-btn-sm">${isClipboardPermOk() ? '✓ Clipboard đã bật' : '📋 Kiểm tra quyền Clipboard'}</button>
                        <button type="button" id="perm-popup-btn" class="wt-btn wt-btn-sm">${isPopupPermOk() ? '✓ Pop-up đã bật' : '🪟 Kiểm tra mở Pop-up'}</button>
                        <button type="button" id="perm-notif-btn" class="wt-btn wt-btn-sm">${isNotificationPermOk() ? '✓ Thông báo đã bật' : (typeof Notification !== 'undefined' && Notification.permission === 'denied' ? '🚫 Thông báo đang bị chặn' : '🔔 Bật quyền Thông báo')}</button>
                    </div>
                </section>
            </div>
        `;

        const updatePreviewLive = () => {
            const pv = document.getElementById('pref-theme-preview');
            if (pv) pv.setAttribute('style', buildPreviewStyle(draftColors, draftUiZoom, draftFontScale));
            const tag = document.getElementById('pref-pv-scale-tag');
            if (tag) tag.textContent = `Toàn bộ: ${draftUiZoom}% • Chữ: ${draftFontScale}%`;
            const zVal = document.getElementById('pref-uizoom-val');
            if (zVal) zVal.textContent = `${draftUiZoom}%`;
            const zRange = document.getElementById('pref-uizoom-range');
            if (zRange) zRange.value = String(draftUiZoom);
            const fVal = document.getElementById('pref-font-val');
            if (fVal) fVal.textContent = `${draftFontScale}%`;
            const fRange = document.getElementById('pref-font-range');
            if (fRange) fRange.value = String(draftFontScale);
            COLOR_FIELDS.forEach((f) => {
                const hexEl = document.getElementById(`pref-hex-${f.key}`);
                if (hexEl) hexEl.textContent = draftColors[f.key];
                const inp = el.querySelector(`[data-custom-color="${f.key}"]`);
                if (inp && inp.value.toLowerCase() !== draftColors[f.key].toLowerCase()) {
                    inp.value = draftColors[f.key];
                }
            });
        };

        el.querySelectorAll('[data-pref-theme]').forEach((b) => {
            b.addEventListener('click', () => {
                const mode = b.getAttribute('data-pref-theme');
                global.WebToolTheme.setMode(mode);
                global.WebToolAPI.updateUiPreferences({ theme: mode, activePresetId: '' });
                syncAppThemeButtons();
                renderSettingsView(el);
            });
        });

        el.querySelectorAll('[data-pref-accent]').forEach((b) => {
            b.addEventListener('click', () => {
                const accent = b.getAttribute('data-pref-accent');
                global.WebToolTheme.setAccent(accent);
                global.WebToolAPI.updateUiPreferences({ accent, theme: global.WebToolTheme.getMode(), activePresetId: '' });
                renderSettingsView(el);
            });
        });

        el.querySelectorAll('[data-custom-color]').forEach((inp) => {
            inp.addEventListener('input', () => {
                const key = inp.getAttribute('data-custom-color');
                if (key) {
                    draftColors[key] = inp.value.toLowerCase();
                    updatePreviewLive();
                }
            });
        });

        document.getElementById('pref-seed-dark')?.addEventListener('click', () => {
            Object.assign(draftColors, global.WebToolTheme.getDefaultColors('dark'));
            updatePreviewLive();
        });
        document.getElementById('pref-seed-light')?.addEventListener('click', () => {
            Object.assign(draftColors, global.WebToolTheme.getDefaultColors('light'));
            updatePreviewLive();
        });

        // Live Page Zoom controls (applies immediately + previews + syncs)
        const applyUiZoomChange = (nextPct) => {
            draftUiZoom = global.WebToolTheme.setUiZoom(nextPct);
            updatePreviewLive();
            global.WebToolAPI.updateUiPreferences({ uiZoom: draftUiZoom });
        };
        document.getElementById('pref-uizoom-out')?.addEventListener('click', () => applyUiZoomChange(draftUiZoom - 5));
        document.getElementById('pref-uizoom-in')?.addEventListener('click', () => applyUiZoomChange(draftUiZoom + 5));
        document.getElementById('pref-uizoom-reset')?.addEventListener('click', () => applyUiZoomChange(100));
        document.getElementById('pref-uizoom-range')?.addEventListener('input', (e) => applyUiZoomChange(Number(e.target.value)));

        // Live Font Size Zoom controls (applies immediately + previews + syncs)
        const applyFontScaleChange = (nextPct) => {
            draftFontScale = global.WebToolTheme.setFontScale(nextPct);
            updatePreviewLive();
            global.WebToolAPI.updateUiPreferences({ fontScale: draftFontScale });
        };
        document.getElementById('pref-font-out')?.addEventListener('click', () => applyFontScaleChange(draftFontScale - 5));
        document.getElementById('pref-font-in')?.addEventListener('click', () => applyFontScaleChange(draftFontScale + 5));
        document.getElementById('pref-font-reset')?.addEventListener('click', () => applyFontScaleChange(100));
        document.getElementById('pref-font-range')?.addEventListener('input', (e) => applyFontScaleChange(Number(e.target.value)));

        // Save & Apply custom theme
        document.getElementById('pref-save-custom')?.addEventListener('click', async () => {
            try {
                const saved = global.WebToolTheme.setCustomColors(draftColors, { activate: true, presetId: '' });
                global.WebToolTheme.setUiZoom(draftUiZoom);
                global.WebToolTheme.setFontScale(draftFontScale);
                await global.WebToolAPI.updateUiPreferences({
                    theme: 'custom',
                    customColors: saved,
                    activePresetId: '',
                    uiZoom: draftUiZoom,
                    fontScale: draftFontScale
                });
                syncAppThemeButtons();
                toast('Đã lưu & áp dụng giao diện tuỳ chỉnh!', 'success');
                renderSettingsView(el);
            } catch (err) { toast(err.message || 'Không thể lưu giao diện.', 'error'); }
        });

        // Save as named Personal Mode preset
        document.getElementById('pref-save-preset')?.addEventListener('click', async () => {
            const nameInput = document.getElementById('pref-preset-name');
            const name = String(nameInput?.value || '').trim();
            if (!name) {
                toast('Vui lòng nhập tên cho chế độ riêng của bạn.', 'warning');
                nameInput?.focus();
                return;
            }
            try {
                const existingList = global.WebToolTheme.getSavedThemes();
                const id = 'preset_' + Date.now().toString(36);
                const newPreset = {
                    id,
                    name,
                    colors: global.WebToolTheme.normalizeCustomColors(draftColors),
                    uiZoom: draftUiZoom,
                    fontScale: draftFontScale
                };
                const nextList = [...existingList.filter((x) => x.name.toLowerCase() !== name.toLowerCase()), newPreset];
                const cleanedList = global.WebToolTheme.setSavedThemes(nextList);
                global.WebToolTheme.setCustomColors(newPreset.colors, { activate: true, presetId: id });
                global.WebToolTheme.setUiZoom(draftUiZoom);
                global.WebToolTheme.setFontScale(draftFontScale);
                await global.WebToolAPI.updateUiPreferences({
                    theme: 'custom',
                    customColors: newPreset.colors,
                    savedThemes: cleanedList,
                    activePresetId: id,
                    uiZoom: draftUiZoom,
                    fontScale: draftFontScale
                });
                syncAppThemeButtons();
                toast(`Đã lưu chế độ riêng "${name}"!`, 'success');
                renderSettingsView(el);
            } catch (err) { toast(err.message || 'Không thể lưu chế độ riêng.', 'error'); }
        });

        // Apply or delete Saved Personal Presets
        el.querySelectorAll('[data-apply-preset]').forEach((chip) => {
            chip.addEventListener('click', async (e) => {
                if (e.target.closest('[data-del-preset]')) return;
                const pid = chip.getAttribute('data-apply-preset');
                const preset = savedThemes.find((x) => x.id === pid);
                if (!preset) return;
                global.WebToolTheme.setCustomColors(preset.colors, { activate: true, presetId: preset.id });
                global.WebToolTheme.setUiZoom(preset.uiZoom);
                global.WebToolTheme.setFontScale(preset.fontScale);
                await global.WebToolAPI.updateUiPreferences({
                    theme: 'custom',
                    customColors: preset.colors,
                    activePresetId: preset.id,
                    uiZoom: preset.uiZoom,
                    fontScale: preset.fontScale
                });
                syncAppThemeButtons();
                toast(`Đã chuyển sang chế độ "${preset.name}"!`, 'success');
                renderSettingsView(el);
            });
        });

        el.querySelectorAll('[data-del-preset]').forEach((btn) => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const pid = btn.getAttribute('data-del-preset');
                const target = savedThemes.find((x) => x.id === pid);
                if (!target) return;
                const ok = await openConfirmDialog({
                    title: 'Xóa chế độ riêng',
                    message: `Xóa chế độ giao diện "${target.name}" khỏi danh sách đã lưu?`,
                    confirmText: 'Xóa',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextList = global.WebToolTheme.setSavedThemes(savedThemes.filter((x) => x.id !== pid));
                const nextActive = activePresetId === pid ? '' : activePresetId;
                await global.WebToolAPI.updateUiPreferences({ savedThemes: nextList, activePresetId: nextActive });
                toast(`Đã xóa chế độ "${target.name}".`, 'success');
                renderSettingsView(el);
            });
        });

        // Reset defaults
        document.getElementById('pref-reset-all')?.addEventListener('click', async () => {
            global.WebToolTheme.setMode('system');
            global.WebToolTheme.setAccent('indigo');
            global.WebToolTheme.setUiZoom(100);
            global.WebToolTheme.setFontScale(100);
            await global.WebToolAPI.updateUiPreferences({
                theme: 'system',
                accent: 'indigo',
                activePresetId: '',
                uiZoom: 100,
                fontScale: 100
            });
            syncAppThemeButtons();
            toast('Đã đặt lại giao diện & thu phóng về mặc định!', 'success');
            renderSettingsView(el);
        });

        document.getElementById('perm-clipboard-btn')?.addEventListener('click', async () => {
            await checkClipboardPermission();
            renderSettingsView(el);
        });

        document.getElementById('perm-popup-btn')?.addEventListener('click', () => {
            checkPopupPermission();
            renderSettingsView(el);
        });

        document.getElementById('perm-notif-btn')?.addEventListener('click', async () => {
            await checkNotificationPermission();
            renderSettingsView(el);
        });
    }

    // ========================================================================
    // VIEW 10: PROFILE & SESSION SECURITY
    // ========================================================================

    function renderProfileView(el) {
        const u = state.user;
        const prefs = u.ui_preferences || {};
        const curOnboard = getMyOnboardIdentity();
        const curLichTrucName = getMyLichTrucStaffName();
        const resources = state.onboardResources || [];
        const lichTrucNames = getLichTrucStaffNames();
        const timing = global.WebToolAPI.getSessionTiming();
        const loginDateStr = formatDateVN(timing.loginAt);
        const logoutDateStr = formatDateVN(timing.expiresAt);

        const buildOnboardStaffOptionsHtml = (resList, selectedId, savedName) => {
            const ids = new Set((resList || []).map((r) => String(r.id)));
            const missingSavedOpt = selectedId && !ids.has(selectedId)
                ? `<option value="${esc(selectedId)}" data-name="${esc(savedName || selectedId)}" selected>${esc(savedName || selectedId)}</option>`
                : '';
            return `
                <option value="">— Chưa gán (tắt thông báo lịch cá nhân) —</option>
                ${missingSavedOpt}
                ${(resList || []).map((r) => `
                    <option value="${esc(r.id)}" data-name="${esc(r.title)}" ${String(r.id) === selectedId ? 'selected' : ''}>${esc(r.title)}</option>
                `).join('')}
            `;
        };

        const buildLichTrucOptionsHtml = (namesList, selectedName) => {
            const selKey = String(selectedName || '').trim().toLowerCase();
            const hasExact = selKey && (namesList || []).some((n) => n.toLowerCase() === selKey);
            const missingSavedOpt = selectedName && !hasExact
                ? `<option value="${esc(selectedName)}" selected>${esc(selectedName)}</option>`
                : '';
            return `
                <option value="">— Chưa gán —</option>
                ${missingSavedOpt}
                ${(namesList || []).map((n) => `
                    <option value="${esc(n)}" ${n.toLowerCase() === selKey ? 'selected' : ''}>${esc(n)}</option>
                `).join('')}
            `;
        };

        el.innerHTML = `
            <div class="wt-grid-2">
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
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Họ và tên *</label>
                                <input id="pf-fullname" class="wt-input" value="${esc(u.full_name)}" maxlength="100" required>
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Mã nhân viên</label>
                                <input id="pf-code" class="wt-input" value="${esc(u.staff_code)}" maxlength="20">
                            </div>
                        </div>
                        <div class="wt-grid-2">
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên VN (dùng trong SMS)</label>
                                <input id="pf-name-vn" class="wt-input" value="${esc(prefs.smsNameVn || '')}" maxlength="60" placeholder="VD: Lộc Nguyễn">
                            </div>
                            <div>
                                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">Tên EN (dùng trong SMS)</label>
                                <input id="pf-name-en" class="wt-input" value="${esc(prefs.smsNameEn || '')}" maxlength="60" placeholder="VD: Loc Nguyen">
                            </div>
                        </div>
                        <div>
                            <label for="pf-onboard-staff" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">
                                Nhân viên trên Lịch Onboard <span style="font-weight:500;color:var(--wt-text-muted);">(không bắt buộc)</span>
                            </label>
                            <div class="wt-row" style="gap:6px;">
                                <select id="pf-onboard-staff" class="wt-select" style="flex:1;" ${isViewingAs() ? 'disabled' : ''}>
                                    ${buildOnboardStaffOptionsHtml(resources, curOnboard.staffId, curOnboard.staffName)}
                                </select>
                                <button type="button" id="pf-onboard-reload" class="wt-btn wt-btn-sm" title="Tải lại danh sách nhân viên Lịch Onboard" ${isViewingAs() ? 'disabled' : ''}>🔄</button>
                            </div>
                            <div id="pf-onboard-hint" style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;">
                                ${resources.length === 0
                                    ? 'Đang tải danh sách nhân viên từ Lịch Onboard...'
                                    : (curOnboard.staffId
                                        ? `✓ Đang liên kết với cột "${esc(curOnboard.staffName || curOnboard.staffId)}" để nhận nhắc lịch hẹn cá nhân.`
                                        : 'Chưa chọn — bạn có thể để trống nếu chưa có tên trên Lịch Onboard.')}
                            </div>
                            <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;line-height:1.45;">
                                💡 <em>Nếu chưa thấy tên của bạn trong danh sách tức là bạn là nhân viên mới, bạn cứ để trống. Khi nào có tên trên Lịch Onboard rồi thì nhớ chọn vào để chúng tôi nhắc hẹn cho bạn nhé.</em>
                            </div>
                        </div>
                        <div>
                            <label for="pf-lichtruc-staff" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px;">
                                Nhân viên trên Lịch trực <span style="font-weight:500;color:var(--wt-text-muted);">(không bắt buộc)</span>
                            </label>
                            <div class="wt-row" style="gap:6px;">
                                <select id="pf-lichtruc-staff" class="wt-select" style="flex:1;" ${isViewingAs() ? 'disabled' : ''}>
                                    ${buildLichTrucOptionsHtml(lichTrucNames, curLichTrucName)}
                                </select>
                                <button type="button" id="pf-lichtruc-reload" class="wt-btn wt-btn-sm" title="Tải lại danh sách nhân viên Lịch trực" ${isViewingAs() ? 'disabled' : ''}>🔄</button>
                            </div>
                            <div id="pf-lichtruc-hint" style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;">
                                ${lichTrucNames.length === 0
                                    ? 'Đang tải danh sách nhân viên từ Lịch trực...'
                                    : (curLichTrucName
                                        ? `✓ Đang liên kết với dòng "${esc(curLichTrucName)}" trên Lịch trực.`
                                        : 'Chưa chọn — bạn có thể để trống nếu chưa có tên trên Lịch trực.')}
                            </div>
                            <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:4px;line-height:1.45;">
                                💡 <em>Nếu chưa thấy tên của bạn trong danh sách tức là bạn là nhân viên mới, bạn cứ để trống. Khi nào có tên trên Lịch trực rồi thì nhớ chọn vào để ghim lịch trực &amp; chấm công nhanh nhé.</em>
                            </div>
                        </div>
                        ${(() => {
                            const workTz = prefs.workHoursTz === 'VN' ? 'VN' : 'CT';
                            const sCt = parseHHMMToMinutes24(prefs.workStartCT);
                            const eCt = parseHHMMToMinutes24(prefs.workEndCT);
                            const dispStart = workTz === 'VN' && sCt !== null ? formatMinutes24HHMM(ctMinutesToHcmMinutes(sCt)) : (prefs.workStartCT || '');
                            const dispEnd = workTz === 'VN' && eCt !== null ? formatMinutes24HHMM(ctMinutesToHcmMinutes(eCt)) : (prefs.workEndCT || '');
                            return `
                                <div style="padding:11px 12px;border-radius:10px;background:var(--wt-bg-subtle);border:1px solid var(--wt-border);">
                                    <div class="wt-row-between" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                                        <label style="font-size:12.5px;font-weight:700;">
                                            🕒 Giờ làm việc của bạn <span style="font-weight:500;color:var(--wt-text-muted);">(không bắt buộc)</span>
                                        </label>
                                        <select id="pf-work-tz" class="wt-select" style="width:auto;padding:4px 9px;font-size:12px;" ${isViewingAs() ? 'disabled' : ''}>
                                            <option value="CT" ${workTz === 'CT' ? 'selected' : ''}>🇺🇸 Nhập theo Central Time (CT)</option>
                                            <option value="VN" ${workTz === 'VN' ? 'selected' : ''}>🇻🇳 Nhập theo Giờ HCM (VN)</option>
                                        </select>
                                    </div>
                                    <div class="wt-grid-2">
                                        <div>
                                            <label id="pf-work-start-lbl" for="pf-work-start-ct" style="display:block;font-size:11.5px;color:var(--wt-text-muted);margin-bottom:4px;">Giờ vào ca (Check-in ${workTz === 'VN' ? 'HCM' : 'CT'})</label>
                                            <input id="pf-work-start-ct" type="time" class="wt-input" value="${esc(dispStart)}" ${isViewingAs() ? 'disabled' : ''}>
                                        </div>
                                        <div>
                                            <label id="pf-work-end-lbl" for="pf-work-end-ct" style="display:block;font-size:11.5px;color:var(--wt-text-muted);margin-bottom:4px;">Giờ tan ca (Check-out ${workTz === 'VN' ? 'HCM' : 'CT'})</label>
                                            <input id="pf-work-end-ct" type="time" class="wt-input" value="${esc(dispEnd)}" ${isViewingAs() ? 'disabled' : ''}>
                                        </div>
                                    </div>
                                    <div id="pf-work-dual-preview" style="font-size:12px;color:var(--wt-text);margin-top:7px;padding:6px 9px;border-radius:8px;background:var(--wt-bg-elevated);border:1px solid var(--wt-border);">
                                        ${sCt !== null || eCt !== null
                                            ? `${sCt !== null ? `🟢 Vào: <b>${esc(formatCtWithHcm(sCt))}</b>` : ''}${sCt !== null && eCt !== null ? ' &nbsp;•&nbsp; ' : ''}${eCt !== null ? `🔵 Ra: <b>${esc(formatCtWithHcm(eCt))}</b>` : ''}`
                                            : `<span style="color:var(--wt-text-muted);">Nhập giờ vào / ra để xem quy đổi song song giữa giờ CT và giờ HCM.</span>`}
                                    </div>
                                    <div style="font-size:11.5px;color:var(--wt-text-muted);margin-top:5px;line-height:1.45;">
                                        🔔 Tự động nhắc <b>Check-in / Check-out</b> (trước 15p, đúng giờ, sau 5p) &amp; nhắc làm <b>Báo Cáo "Daily Report"</b> trước 30 phút Check-out.
                                    </div>
                                </div>
                            `;
                        })()}
                        <button type="submit" class="wt-btn wt-btn-primary" ${isViewingAs() ? 'disabled title="Đang ở chế độ xem tài khoản khác"' : ''}>💾 ${isViewingAs() ? 'Chế độ chỉ xem' : 'Lưu hồ sơ'}</button>
                    </form>
                </section>

                <!-- Session & Security -->
                <div class="wt-stack-md">
                    <section class="wt-card wt-stack-md">
                        <h3 class="wt-card-title">🔐 Bảo mật &amp; Phiên đăng nhập</h3>
                        <div style="font-size:13px;color:var(--wt-text-secondary);line-height:1.6;">
                            • Vai trò hiện tại: <span class="wt-role-badge role-${esc(u.role)}">${esc(u.role)}</span><br>
                            • Ngày đăng nhập: <b>${esc(loginDateStr)}</b><br>
                            • Dự kiến tự đăng xuất: <b>${esc(logoutDateStr)}</b> (còn khoảng <b>${timing.daysRemaining} ngày</b> / ${timing.maxAgeDays} ngày)<br>
                            • Phiên đăng nhập của Web-Tools hoạt động độc lập, đăng xuất tại đây không ảnh hưởng Team-SS02-Portal.
                        </div>
                        <div class="wt-row" style="flex-wrap:wrap;">
                            <a class="wt-btn wt-btn-sm" href="./policy.html" target="_blank" rel="noopener noreferrer">📄 Chính sách bảo mật (Policy)</a>
                            <a class="wt-btn wt-btn-sm" href="${OLD_VERSION_URL}" target="_blank" rel="noopener noreferrer">↩ Mở WebTool 3.0 cũ</a>
                            <button type="button" id="st-signout-btn" class="wt-btn wt-btn-sm wt-btn-danger">🚪 Đăng xuất</button>
                        </div>
                    </section>

                    ${isRealAdmin() ? `
                        <section class="wt-card wt-stack-md" style="border-color:rgba(139,92,246,0.4);">
                            <div>
                                <h3 class="wt-card-title">👁 Xem Web-Tools của thành viên khác</h3>
                                <div style="font-size:12px;color:var(--wt-text-muted);margin-top:3px;">
                                    Chỉ Admin có quyền nhảy qua xem giao diện, ghi chú, SMS cá nhân, liên kết &amp; cài đặt của bất kỳ thành viên nào (chế độ chỉ xem, không làm thay đổi dữ liệu).
                                </div>
                            </div>
                            <div class="wt-row" style="gap:8px;flex-wrap:wrap;">
                                <select id="pf-viewas-select" class="wt-select" style="flex:1;min-width:210px;">
                                    <option value="">— Chọn thành viên cần xem —</option>
                                    ${(state.usersList || []).filter((x) => x.email !== state.realUser?.email).map((x) => `
                                        <option value="${esc(x.id)}" ${isViewingAs() && x.email === u.email ? 'selected' : ''}>${esc(x.nickname)} — ${esc(x.email)} [${esc(x.role)}]</option>
                                    `).join('')}
                                </select>
                                <button type="button" id="pf-viewas-go" class="wt-btn wt-btn-primary wt-btn-sm">👁 Xem ngay</button>
                                ${isViewingAs() ? `<button type="button" id="pf-viewas-exit" class="wt-btn wt-btn-sm wt-btn-danger">↩ Về tài khoản Admin</button>` : ''}
                            </div>
                        </section>
                    ` : ''}
                </div>
            </div>
        `;

        const refreshProfileOnboardSelect = async (forceReload = false) => {
            const sel = document.getElementById('pf-onboard-staff');
            const hint = document.getElementById('pf-onboard-hint');
            const rBtn = document.getElementById('pf-onboard-reload');
            if (!sel) return;
            const prevSelected = sel.value || curOnboard.staffId;
            if (rBtn) rBtn.disabled = true;
            if (hint && forceReload) hint.textContent = 'Đang tải danh sách nhân viên từ Lịch Onboard...';
            try {
                await loadOnboardCalendarData(state.onboardDate || getHoustonTodayStr(), forceReload);
                if (state.activeView !== 'profile') return;
                const liveSel = document.getElementById('pf-onboard-staff');
                const liveHint = document.getElementById('pf-onboard-hint');
                const freshList = state.onboardResources || [];
                if (liveSel) {
                    liveSel.innerHTML = buildOnboardStaffOptionsHtml(freshList, prevSelected, curOnboard.staffName);
                }
                if (liveHint) {
                    if (freshList.length === 0) {
                        liveHint.textContent = 'Chưa tải được danh sách nhân viên Lịch Onboard. Bấm 🔄 để thử lại.';
                    } else if (prevSelected) {
                        const opt = liveSel && liveSel.selectedIndex >= 0 ? liveSel.options[liveSel.selectedIndex] : null;
                        const label = opt ? (opt.getAttribute('data-name') || opt.textContent || prevSelected) : prevSelected;
                        liveHint.textContent = `✓ Đang liên kết với cột "${label}" để nhận nhắc lịch hẹn cá nhân.`;
                    } else {
                        liveHint.textContent = 'Chưa chọn — bạn có thể để trống nếu chưa có tên trên Lịch Onboard.';
                    }
                }
            } catch (_) {
                if (hint) hint.textContent = 'Không thể tải danh sách nhân viên Lịch Onboard. Bấm 🔄 để thử lại.';
            } finally {
                if (rBtn && !isViewingAs()) rBtn.disabled = false;
            }
        };

        if (resources.length === 0) {
            refreshProfileOnboardSelect(false);
        }

        document.getElementById('pf-onboard-reload')?.addEventListener('click', () => {
            refreshProfileOnboardSelect(true);
        });

        const refreshProfileLichTrucSelect = async (forceReload = false) => {
            const sel = document.getElementById('pf-lichtruc-staff');
            const hint = document.getElementById('pf-lichtruc-hint');
            const rBtn = document.getElementById('pf-lichtruc-reload');
            if (!sel) return;
            const prevSelected = sel.value || curLichTrucName;
            if (rBtn) rBtn.disabled = true;
            if (hint && forceReload) hint.textContent = 'Đang tải danh sách nhân viên từ Lịch trực...';
            try {
                await loadLichTrucData(forceReload || state.lichTrucSheets.length === 0);
                if (state.activeView !== 'profile') return;
                const liveSel = document.getElementById('pf-lichtruc-staff');
                const liveHint = document.getElementById('pf-lichtruc-hint');
                const freshNames = getLichTrucStaffNames();
                if (liveSel) {
                    liveSel.innerHTML = buildLichTrucOptionsHtml(freshNames, prevSelected);
                }
                if (liveHint) {
                    if (freshNames.length === 0) {
                        liveHint.textContent = 'Chưa tải được danh sách nhân viên Lịch trực. Bấm 🔄 để thử lại.';
                    } else if (prevSelected) {
                        liveHint.textContent = `✓ Đang liên kết với dòng "${prevSelected}" trên Lịch trực.`;
                    } else {
                        liveHint.textContent = 'Chưa chọn — bạn có thể để trống nếu chưa có tên trên Lịch trực.';
                    }
                }
            } catch (_) {
                if (hint) hint.textContent = 'Không thể tải danh sách nhân viên Lịch trực. Bấm 🔄 để thử lại.';
            } finally {
                if (rBtn && !isViewingAs()) rBtn.disabled = false;
            }
        };

        if (lichTrucNames.length === 0) {
            refreshProfileLichTrucSelect(false);
        }

        document.getElementById('pf-lichtruc-reload')?.addEventListener('click', () => {
            refreshProfileLichTrucSelect(true);
        });

        // Live CT <-> HCM work-hours timezone switcher & dual-time preview
        const pfWorkTzSel = document.getElementById('pf-work-tz');
        const pfWorkStartInp = document.getElementById('pf-work-start-ct');
        const pfWorkEndInp = document.getElementById('pf-work-end-ct');
        const pfWorkPreview = document.getElementById('pf-work-dual-preview');
        const pfWorkStartLbl = document.getElementById('pf-work-start-lbl');
        const pfWorkEndLbl = document.getElementById('pf-work-end-lbl');
        let lastPfWorkTz = pfWorkTzSel?.value === 'VN' ? 'VN' : 'CT';

        const updateProfileWorkDualPreview = () => {
            if (!pfWorkPreview) return;
            const tz = pfWorkTzSel?.value === 'VN' ? 'VN' : 'CT';
            const sRaw = parseHHMMToMinutes24(pfWorkStartInp?.value);
            const eRaw = parseHHMMToMinutes24(pfWorkEndInp?.value);
            const sCt = sRaw !== null ? (tz === 'VN' ? hcmMinutesToCtMinutes(sRaw) : sRaw) : null;
            const eCt = eRaw !== null ? (tz === 'VN' ? hcmMinutesToCtMinutes(eRaw) : eRaw) : null;
            if (sCt === null && eCt === null) {
                pfWorkPreview.innerHTML = `<span style="color:var(--wt-text-muted);">Nhập giờ vào / ra để xem quy đổi song song giữa giờ CT và giờ HCM.</span>`;
                return;
            }
            pfWorkPreview.innerHTML =
                `${sCt !== null ? `🟢 Vào: <b>${esc(formatCtWithHcm(sCt))}</b>` : ''}` +
                `${sCt !== null && eCt !== null ? ' &nbsp;•&nbsp; ' : ''}` +
                `${eCt !== null ? `🔵 Ra: <b>${esc(formatCtWithHcm(eCt))}</b>` : ''}`;
        };

        pfWorkTzSel?.addEventListener('change', () => {
            const nextTz = pfWorkTzSel.value === 'VN' ? 'VN' : 'CT';
            if (nextTz !== lastPfWorkTz) {
                const conv = (inp) => {
                    const m = parseHHMMToMinutes24(inp?.value);
                    if (m === null || !inp) return;
                    const nextMin = nextTz === 'VN' ? ctMinutesToHcmMinutes(m) : hcmMinutesToCtMinutes(m);
                    inp.value = formatMinutes24HHMM(nextMin);
                };
                conv(pfWorkStartInp);
                conv(pfWorkEndInp);
                lastPfWorkTz = nextTz;
            }
            if (pfWorkStartLbl) pfWorkStartLbl.textContent = `Giờ vào ca (Check-in ${nextTz === 'VN' ? 'HCM' : 'CT'})`;
            if (pfWorkEndLbl) pfWorkEndLbl.textContent = `Giờ tan ca (Check-out ${nextTz === 'VN' ? 'HCM' : 'CT'})`;
            updateProfileWorkDualPreview();
        });
        pfWorkStartInp?.addEventListener('input', updateProfileWorkDualPreview);
        pfWorkEndInp?.addEventListener('input', updateProfileWorkDualPreview);

        document.getElementById('wt-profile-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const smsNameVn = document.getElementById('pf-name-vn').value.trim();
                const smsNameEn = document.getElementById('pf-name-en').value.trim();
                const obSel = document.getElementById('pf-onboard-staff');
                const onboardStaffId = obSel ? String(obSel.value || '').trim() : curOnboard.staffId;
                const obOpt = obSel && obSel.selectedIndex >= 0 ? obSel.options[obSel.selectedIndex] : null;
                const onboardStaffName = onboardStaffId && obOpt
                    ? (obOpt.getAttribute('data-name') || obOpt.textContent || '').trim()
                    : '';
                const onboardChanged = onboardStaffId !== curOnboard.staffId || onboardStaffName !== curOnboard.staffName;

                const ltSel = document.getElementById('pf-lichtruc-staff');
                const lichTrucStaffName = ltSel ? String(ltSel.value || '').trim() : curLichTrucName;
                const workHoursTz = document.getElementById('pf-work-tz')?.value === 'VN' ? 'VN' : 'CT';
                const rawStart = String(document.getElementById('pf-work-start-ct')?.value || '').trim();
                const rawEnd = String(document.getElementById('pf-work-end-ct')?.value || '').trim();
                const sMin = parseHHMMToMinutes24(rawStart);
                const eMin = parseHHMMToMinutes24(rawEnd);
                const workStartCT = sMin !== null ? (workHoursTz === 'VN' ? formatMinutes24HHMM(hcmMinutesToCtMinutes(sMin)) : formatMinutes24HHMM(sMin)) : '';
                const workEndCT = eMin !== null ? (workHoursTz === 'VN' ? formatMinutes24HHMM(hcmMinutesToCtMinutes(eMin)) : formatMinutes24HHMM(eMin)) : '';

                const updated = await global.WebToolAPI.updateOwnProfile({
                    nickname: document.getElementById('pf-nickname').value,
                    full_name: document.getElementById('pf-fullname').value,
                    staff_code: document.getElementById('pf-code').value
                });
                const mergedPrefs = await global.WebToolAPI.updateUiPreferences({
                    smsNameVn,
                    smsNameEn,
                    onboardStaffId,
                    onboardStaffName,
                    lichTrucStaffName,
                    workStartCT,
                    workEndCT,
                    workHoursTz
                });
                updated.ui_preferences = mergedPrefs;
                state.user = updated;
                if (!isViewingAs()) state.realUser = updated;
                if (onboardChanged) {
                    state.onboardAlertSnapshot = null;
                    state.onboardRemindedKeys = new Set();
                    if (onboardStaffId) checkMyOnboardNotifications(true);
                }
                state.workShiftRemindedKeys = new Set();
                checkWorkShiftReminders();
                const nameEl = document.getElementById('wt-topbar-username');
                if (nameEl) nameEl.textContent = updated.nickname;
                updateBadges();
                renderCustomDock();
                renderProfileView(el);
                toast('Đã cập nhật hồ sơ cá nhân!', 'success');
            } catch (err) { toast(err.message, 'error'); }
        });

        document.getElementById('st-signout-btn')?.addEventListener('click', () => {
            if (state.callbacks.onLogout) state.callbacks.onLogout();
        });

        document.getElementById('pf-viewas-go')?.addEventListener('click', () => {
            const sel = document.getElementById('pf-viewas-select');
            const uid = sel?.value;
            if (!uid) {
                toast('Vui lòng chọn thành viên cần xem.', 'warning');
                return;
            }
            const target = (state.usersList || []).find((x) => String(x.id) === String(uid));
            if (target) switchViewAsUser(target);
        });

        document.getElementById('pf-viewas-exit')?.addEventListener('click', () => {
            switchViewAsUser(null);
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
        const [users, sessions, ipWl, logoutRules, guestPwd] = await Promise.all([
            global.WebToolAPI.listUsers(),
            global.WebToolAPI.listUserSessions().catch(() => []),
            global.WebToolAPI.getIpWhitelistConfig().catch(() => ({ enabled: false, ips: [] })),
            global.WebToolAPI.getForceLogoutRules().catch(() => ({ devices: {}, users: {} })),
            global.WebToolAPI.getGuestPassword().catch(() => '')
        ]);
        state.usersList = users;
        state.userSessions = sessions;
        state.ipWhitelist = ipWl;
        state.forceLogoutRules = logoutRules || { devices: {}, users: {} };
        state.guestPassword = guestPwd || '';
        updateBadges();
        if (state.activeView === 'users' || state.activeView === 'dashboard') renderActiveView();
    }

    async function loadInitialData() {
        // Record initial device heartbeat immediately (non-blocking)
        global.WebToolAPI.sendHeartbeat().then((hb) => {
            if (hb && hb.ip) state.myPublicIp = hb.ip;
        }).catch(() => {});

        const [mainRes, docs, tags, sharedSms, anns, refreshRes, privateConfig, reqs, users, sessions, ipWl, logoutRules, guestPwd, onboardFetchCfg, reminderGasCfg] = await Promise.all([
            global.WebToolAPI.initMainInterface(),
            global.WebToolAPI.getMoreDocuments(),
            global.WebToolAPI.getDocumentTags(),
            global.WebToolAPI.getSharedSMS(),
            global.WebToolAPI.getAnnouncementsDetailed(),
            global.WebToolAPI.getRefreshTimestamp(),
            global.WebToolAPI.getPrivateAppConfig().catch(() => ({})),
            isManagerOrAdmin() ? global.WebToolAPI.getAllDocumentRequestsDetailed() : Promise.resolve([]),
            isManagerOrAdmin() ? global.WebToolAPI.listUsers() : Promise.resolve([]),
            isManagerOrAdmin() ? global.WebToolAPI.listUserSessions().catch(() => []) : Promise.resolve([]),
            isManagerOrAdmin() ? global.WebToolAPI.getIpWhitelistConfig().catch(() => ({ enabled: false, ips: [] })) : Promise.resolve({ enabled: false, ips: [] }),
            global.WebToolAPI.getForceLogoutRules().catch(() => ({ devices: {}, users: {} })),
            isManagerOrAdmin() ? global.WebToolAPI.getGuestPassword().catch(() => '') : Promise.resolve(''),
            global.WebToolAPI.getOnboardFetchConfig().catch(() => ({ intervalSeconds: 60, updatedBy: '', updatedAt: 0 })),
            global.WebToolAPI.getReminderGasConfig ? global.WebToolAPI.getReminderGasConfig().catch(() => ({ gasUrl: '', gasSecret: '', updatedBy: '', updatedAt: 0 })) : Promise.resolve({ gasUrl: '', gasSecret: '', updatedBy: '', updatedAt: 0 })
        ]);

        state.profileLinks = mainRes.profile || [];
        state.otherLinks = mainRes.otherDocuments || [];
        state.miniAnnouncements = mainRes.miniAnnouncements || [];
        state.documents = docs.map(parseDocRow);
        state.tags = tags;
        state.sharedSms = sharedSms;
        state.announcements = anns;
        state.privateConfig = privateConfig || {};
        state.docRequests = reqs;
        state.usersList = users;
        state.userSessions = sessions;
        state.ipWhitelist = ipWl;
        state.forceLogoutRules = logoutRules || { devices: {}, users: {} };
        state.guestPassword = guestPwd || '';
        state.onboardFetchConfig = onboardFetchCfg || { intervalSeconds: 60, updatedBy: '', updatedAt: 0 };
        state.reminderGasConfig = reminderGasCfg || { gasUrl: '', gasSecret: '', updatedBy: '', updatedAt: 0 };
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
        renderCustomDock();
        renderActiveView();

        // Check personal Check-in / Check-out (Central Time) & custom reminders immediately on load
        checkWorkShiftReminders();
        checkCustomReminders();
        // Start personal Onboard notification baseline unless Onboard view is already loading today's appointments
        if (!(state.activeView === 'onboard' && getOnboardApiConfig())) {
            checkMyOnboardNotifications(true);
        }
        // Preload team-wide Onboard API fetch logs (up to 10,000 rows via RPC summary + paged history) for Admin/Manager
        if (isManagerOrAdmin()) loadTeamOnboardFetchLogs(false);
        // Preload current month Lịch trực silently if user has linked their Lịch trực name
        if (getMyLichTrucStaffName()) ensureCurrentMonthLichTrucLoaded();
        // Preload website feedbacks silently (for Admin badge & instant Feedback tab)
        reloadFeedbacks(true);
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
            onForceLogoutRules: (newRules) => {
                state.forceLogoutRules = newRules || { devices: {}, users: {} };
                const check = global.WebToolAPI.isCurrentDeviceForceLoggedOutSync(
                    state.forceLogoutRules,
                    state.realUser?.email
                );
                if (check.forced) {
                    triggerRemoteForceLogout();
                    return;
                }
                if (isManagerOrAdmin() && state.activeView === 'users') {
                    renderActiveView();
                }
            },
            onOnboardFetchConfig: (newCfg) => {
                if (!newCfg) return;
                const prevSec = state.onboardFetchConfig?.intervalSeconds;
                state.onboardFetchConfig = newCfg;
                state.onboardIntervalDraft = null;
                startOnboardAutoFetchTimer();
                updateOnboardFetchMonitorUI();
                if (prevSec !== undefined && prevSec !== newCfg.intervalSeconds) {
                    toast(
                        newCfg.intervalSeconds === 0
                            ? 'Quản trị viên đã tắt tự động fetch Lịch Onboard.'
                            : `Chu kỳ tự động fetch Lịch Onboard đổi thành ${formatOnboardIntervalLabel(newCfg.intervalSeconds)}.`,
                        'info'
                    );
                }
            },
            onOnboardFetchLogInserted: isManagerOrAdmin()
                ? (row) => handleIncomingOnboardFetchLog(row)
                : null,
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
            },
            onMyUserRowChanged: (freshUser) => {
                // Another window / device saved personal notes -> merge them in live
                const remoteNotes = freshUser?.ui_preferences?.personalNotes;
                if (Array.isArray(remoteNotes)) applyRemotePersonalNotes(remoteNotes);
            }
        });

        // When this window becomes visible/focused again, pull the latest notes (covers missed realtime events / large payloads)
        if (state.notesVisibilityHandler) document.removeEventListener('visibilitychange', state.notesVisibilityHandler);
        state.notesVisibilityHandler = () => {
            if (document.visibilityState === 'hidden') {
                flushNotesAutosave();
            } else if (document.visibilityState === 'visible') {
                pullLatestPersonalNotes();
            }
        };
        document.addEventListener('visibilitychange', state.notesVisibilityHandler);

        // Start shared Onboard auto-fetch interval timer (configured globally in wt3_app_settings)
        startOnboardAutoFetchTimer();

        // 60s heartbeat + remote force-logout check + IP whitelist check (for User role) + 30-day session expiry + refresh timestamp
        state.pollTimer = setInterval(async () => {
            if (global.WebToolAPI.isSessionExpired()) {
                if (state.callbacks.onSessionExpired) state.callbacks.onSessionExpired();
                return;
            }
            try {
                const rules = await global.WebToolAPI.getForceLogoutRules();
                state.forceLogoutRules = rules || { devices: {}, users: {} };
                const flCheck = global.WebToolAPI.isCurrentDeviceForceLoggedOutSync(
                    state.forceLogoutRules,
                    state.realUser?.email
                );
                if (flCheck.forced) {
                    triggerRemoteForceLogout();
                    return;
                }
            } catch (_) { }
            try {
                const hb = await global.WebToolAPI.sendHeartbeat();
                if (hb && hb.ip) state.myPublicIp = hb.ip;
            } catch (_) { }
            // Re-verify IP Whitelist for User role periodically
            if (state.realUser && state.realUser.role === 'User') {
                try {
                    const ipCheck = await global.WebToolAPI.checkUserIpAllowed(true);
                    if (!ipCheck.allowed) {
                        if (state.callbacks.onSessionExpired) state.callbacks.onSessionExpired();
                        return;
                    }
                } catch (_) { }
            }
            // Refresh live device sessions when viewing Users tab
            if (isManagerOrAdmin() && state.activeView === 'users') {
                try {
                    state.userSessions = await global.WebToolAPI.listUserSessions();
                    renderActiveView();
                } catch (_) { }
            }
            // Fallback sync of global Onboard fetch interval in case Realtime missed an update
            try {
                const latestObCfg = await global.WebToolAPI.getOnboardFetchConfig();
                if (latestObCfg && latestObCfg.intervalSeconds !== state.onboardFetchConfig?.intervalSeconds) {
                    state.onboardFetchConfig = latestObCfg;
                    startOnboardAutoFetchTimer();
                    updateOnboardFetchMonitorUI();
                }
            } catch (_) { }
            // Check Check-in / Check-out CT & custom reminders & refresh notification badges (for snooze / month-end reminder)
            try {
                checkWorkShiftReminders();
                checkCustomReminders();
                updateBadges();
            } catch (_) { }
            try {
                const r = await global.WebToolAPI.getRefreshTimestamp();
                if (state.lastRefreshTs && r?.refresh && r.refresh !== state.lastRefreshTs) {
                    location.reload();
                }
            } catch (_) { }
        }, 60000);
    }

    // ========================================================================
    // PUBLIC MOUNT / UNMOUNT API
    // ========================================================================

    global.WebToolWorkspace = {
        async mount(mountEl, session, callbacks = {}) {
            if (state.mounted) this.unmount();
            isHandlingForceLogout = false;
            state.mounted = true;
            state.mountEl = mountEl;
            state.session = session;
            state.realUser = session.user;
            state.viewAsUser = null;
            state.user = session.user;
            global.WebToolAPI?.setPreviewMode?.(false);
            state.callbacks = callbacks;
            state.activeView = getViewFromHash();

            renderShell();
            initBrowserPermissionsCheck();
            navigate(state.activeView, { replaceHash: true, skipRender: true });

            state.unsubTheme = global.WebToolTheme.onChange(syncAppThemeButtons);

            state.hashchangeHandler = () => {
                if (!state.mounted) return;
                const nextView = getViewFromHash();
                if (nextView !== state.activeView) {
                    navigate(nextView, { fromHash: true });
                }
            };
            global.addEventListener('hashchange', state.hashchangeHandler);

            state.keydownHandler = (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                    e.preventDefault();
                    openGlobalSearchModal();
                } else if (e.key === 'Escape') {
                    if (document.getElementById('wt-confirm-backdrop')) {
                        closeConfirmDialog(false);
                    } else if (document.getElementById('wt-modal-backdrop')) {
                        closeModal();
                    } else if (document.getElementById('wt-lt-col-popover')) {
                        closeLichTrucColFilterPopover();
                    } else if (state.activeView === 'schedule' && state.lichTrucMovingRowKey) {
                        state.lichTrucMovingRowKey = null;
                        const contentEl = document.getElementById('wt-content');
                        if (contentEl) renderScheduleView(contentEl, { preserveScroll: true });
                    } else if (state.activeDockTab) {
                        state.activeDockTab = null;
                        renderCustomDock();
                    }
                }
            };
            document.addEventListener('keydown', state.keydownHandler);

            state.pagehideHandler = () => {
                flushNotesAutosave();
                global.WebToolAPI?.markDeviceOffline?.();
            };
            global.addEventListener('pagehide', state.pagehideHandler);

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
            if (state.onboardAutoFetchTimer) { clearInterval(state.onboardAutoFetchTimer); state.onboardAutoFetchTimer = null; }
            state.onboardNextFetchAt = 0;
            state.onboardFetchTableReady = false;
            state.onboardFetchTableMissing = false;
            state.onboardFetchServerSummary = null;
            state.onboardFetchHasMore = false;
            state.onboardFetchUserFilter = '';
            state.onboardIntervalDraft = null;
            try { sessionStorage.removeItem(ONBOARD_AUTH_SESSION_KEY); } catch (_) { }
            removeOnboardFetchMonitor();
            if (typeof state.unsubRealtime === 'function') { state.unsubRealtime(); state.unsubRealtime = null; }
            if (typeof state.unsubTheme === 'function') { state.unsubTheme(); state.unsubTheme = null; }
            if (state.keydownHandler) { document.removeEventListener('keydown', state.keydownHandler); state.keydownHandler = null; }
            if (state.hashchangeHandler) { global.removeEventListener('hashchange', state.hashchangeHandler); state.hashchangeHandler = null; }
            if (state.pagehideHandler) { global.removeEventListener('pagehide', state.pagehideHandler); state.pagehideHandler = null; }
            if (state.notesVisibilityHandler) { document.removeEventListener('visibilitychange', state.notesVisibilityHandler); state.notesVisibilityHandler = null; }
            if (state.notesSaveTimer) { clearTimeout(state.notesSaveTimer); state.notesSaveTimer = null; }
            state.notesDirty = false;
            state.notesSavingCount = 0;
            state.notesSyncedIds = new Set();
            state.notesDeletedIds = new Set();
            state.personalNotes = [];
            state.activeNoteId = null;
            state.personalReminders = [];
            state.customRemindedKeys = new Set();
            cleanupActiveGame();
            if (state.clipFocusHandler) { global.removeEventListener('focus', state.clipFocusHandler); state.clipFocusHandler = null; }
            if (state.ltOutsideClickHandler) { document.removeEventListener('mousedown', state.ltOutsideClickHandler); state.ltOutsideClickHandler = null; }
            closeConfirmDialog(false);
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
            state.userSessions = [];
            state.forceLogoutRules = { devices: {}, users: {} };
            state.guestPassword = '';
            isHandlingForceLogout = false;
            state.ipWhitelist = { enabled: false, ips: [] };
            state.docRequests = [];
            state.privateConfig = {};
            state.onboardAuth = null;
            state.onboardResources = [];
            state.onboardAppointments = [];
            state.onboardLoadedDate = '';
            state.onboardError = '';
            state.myOnboardAlerts = [];
            state.myTodayOnboardEvents = [];
            state.myTodayOnboardDate = '';
            state.onboardAlertSnapshot = null;
            state.onboardRemindedKeys = new Set();
            state.passcode = '...';
            state.lichTrucSheets = [];
            state.lichTrucRows = [];
            state.myMonthLichTrucRows = [];
            state.myMonthLichTrucLoadedMonth = '';
            state.myMonthLichTrucLoading = false;
            state.lichTrucMode = 'schedule';
            state.lichTrucChamCongSelected = null;
            state.lichTrucFilterPanelOpen = false;
            state.lichTrucFilterSearch = '';
            cancelPendingLichTrucDiff();
            state.workShiftRemindedKeys = new Set();
            resetLichTrucInteractions();
            state.user = null;
            state.realUser = null;
            state.viewAsUser = null;
            global.WebToolAPI?.setPreviewMode?.(false);
        }
    };
})(window);
