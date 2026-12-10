/**
 * Web-Tools — Pre-Login Auth Gate & Dynamic Post-Login Loader
 * Security guarantee:
 *  - Before verified Google OAuth + Active Whitelist check, #app-mount is empty
 *    and post-login assets (app-workspace.css / app-workspace.js) are NOT loaded.
 *  - On Logout or 30-day session expiry, post-login DOM & subscriptions are destroyed.
 */
(function (global) {
    'use strict';

    let workspaceAssetsLoaded = false;
    let workspaceAssetPromise = null;
    let authSyncPromise = null;
    let mountedUserEmail = null;
    let secretClickCount = 0;
    let secretClickLastAt = 0;
    const GUEST_EMAIL = 'guest@softwaresupport.net';

    const $ = (id) => document.getElementById(id);

    function syncThemeButtons() {
        const mode = global.WebToolTheme ? global.WebToolTheme.getMode() : 'system';
        document.querySelectorAll('[data-set-theme]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-set-theme') === mode);
        });
    }

    function bindThemeButtons() {
        document.querySelectorAll('[data-set-theme]').forEach((btn) => {
            if (btn.dataset.boundTheme === '1') return;
            btn.dataset.boundTheme = '1';
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-set-theme');
                if (global.WebToolTheme) {
                    global.WebToolTheme.setMode(mode);
                    const user = global.WebToolAPI && global.WebToolAPI.getCurrentUser();
                    if (user) {
                        global.WebToolAPI.updateUiPreferences({ theme: mode });
                    }
                }
            });
        });
        syncThemeButtons();
    }

    function showFeedback(boxId, type, message) {
        const el = $(boxId);
        if (!el) return;
        if (!message) {
            el.className = 'auth-alert hidden-el';
            el.textContent = '';
            return;
        }
        el.className = `auth-alert auth-alert-${type}`;
        el.textContent = message;
    }

    function setLoading(isLoading) {
        const overlay = $('auth-loading-overlay');
        if (overlay) overlay.classList.toggle('hidden-el', !isLoading);
    }

    function showAuthPanel(which) {
        if (global.WebToolTheme && typeof global.WebToolTheme.setForceSystem === 'function') {
            global.WebToolTheme.setForceSystem(true);
        }
        const screen = $('auth-screen');
        if (screen) screen.classList.remove('hidden-el');
        $('auth-login-panel')?.classList.toggle('hidden-el', which !== 'login');
        $('auth-pending-panel')?.classList.toggle('hidden-el', which !== 'pending');
        $('auth-unauth-panel')?.classList.toggle('hidden-el', which !== 'unauth');
        $('auth-ip-blocked-panel')?.classList.toggle('hidden-el', which !== 'ip_blocked');

        const configured = Boolean(global.WebToolAPI && global.WebToolAPI.isConfigured());
        $('auth-config-warning')?.classList.toggle('hidden-el', configured);
        const gBtn = $('btn-google-signin');
        if (gBtn) gBtn.disabled = !configured;
        const rBtn = $('btn-submit-register');
        if (rBtn) rBtn.disabled = !configured;
    }

    function switchAuthTab(tab) {
        const isLogin = tab === 'login';
        $('auth-guest-panel')?.classList.add('hidden-el');
        document.querySelector('#auth-login-panel .auth-tabs')?.classList.remove('hidden-el');
        $('tab-btn-login')?.classList.toggle('active', isLogin);
        $('tab-btn-register')?.classList.toggle('active', !isLogin);
        $('auth-tab-login')?.classList.toggle('hidden-el', !isLogin);
        $('auth-tab-register')?.classList.toggle('hidden-el', isLogin);
        showFeedback('auth-feedback-box', 'error', '');
    }

    function openGuestLoginPanel() {
        document.querySelector('#auth-login-panel .auth-tabs')?.classList.add('hidden-el');
        $('auth-tab-login')?.classList.add('hidden-el');
        $('auth-tab-register')?.classList.add('hidden-el');
        $('auth-guest-panel')?.classList.remove('hidden-el');
        showFeedback('auth-feedback-box', 'error', '');
        const emailEl = $('guest-email');
        if (emailEl) emailEl.focus();
    }

    function handleSecretTriggerClick() {
        const now = Date.now();
        if (now - secretClickLastAt > 2000) {
            secretClickCount = 0;
        }
        secretClickLastAt = now;
        secretClickCount += 1;
        if (secretClickCount >= 5) {
            secretClickCount = 0;
            const panel = $('auth-guest-panel');
            if (panel && panel.classList.contains('hidden-el')) {
                openGuestLoginPanel();
            } else {
                switchAuthTab('login');
            }
        }
    }

    async function handleGuestLoginSubmit(e) {
        e.preventDefault();
        const email = ($('guest-email')?.value || '').trim().toLowerCase();
        const password = $('guest-password')?.value || '';
        const btn = $('btn-guest-signin');

        showFeedback('auth-feedback-box', 'error', '');
        if (email !== GUEST_EMAIL) {
            showFeedback('auth-feedback-box', 'error', `Khu vực này chỉ hỗ trợ duy nhất tài khoản ${GUEST_EMAIL}.`);
            return;
        }
        if (!password) {
            showFeedback('auth-feedback-box', 'error', 'Vui lòng nhập mật khẩu.');
            return;
        }

        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang đăng nhập...';
        }
        try {
            await global.WebToolAPI.signInGuestWithPassword(email, password);
            $('auth-guest-panel')?.reset();
            await syncSession();
        } catch (err) {
            showFeedback('auth-feedback-box', 'error', err.message || 'Không thể đăng nhập.');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Đăng nhập';
            }
        }
    }

    function destroyPostLoginWorkspace() {
        mountedUserEmail = null;
        if (global.WebToolWorkspace && typeof global.WebToolWorkspace.unmount === 'function') {
            try { global.WebToolWorkspace.unmount(); } catch (_) {}
        }
        const mount = $('app-mount');
        if (mount) mount.innerHTML = '';
    }

    function loadPostLoginAssets() {
        if (workspaceAssetsLoaded && global.WebToolWorkspace) {
            return Promise.resolve();
        }
        if (workspaceAssetPromise) return workspaceAssetPromise;

        workspaceAssetPromise = new Promise((resolve, reject) => {
            // 1. Dynamically inject app-workspace.css
            if (!document.getElementById('wt-workspace-css')) {
                const link = document.createElement('link');
                link.id = 'wt-workspace-css';
                link.rel = 'stylesheet';
                link.href = 'app-workspace.css?v=24';
                document.head.appendChild(link);
            }

            // 2. Dynamically inject app-workspace.js
            const existing = document.getElementById('wt-workspace-js');
            if (existing && global.WebToolWorkspace) {
                workspaceAssetsLoaded = true;
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.id = 'wt-workspace-js';
            script.src = 'app-workspace.js?v=46';
            script.onload = () => {
                workspaceAssetsLoaded = true;
                resolve();
            };
            script.onerror = () => {
                workspaceAssetPromise = null;
                reject(new Error('Không thể tải giao diện làm việc (app-workspace.js).'));
            };
            document.body.appendChild(script);
        });

        return workspaceAssetPromise;
    }

    async function syncSession() {
        if (authSyncPromise) return authSyncPromise;
        authSyncPromise = (async () => {
            setLoading(true);
            try {
                const session = await global.WebToolAPI.getSession();

                if (!session.configured) {
                    destroyPostLoginWorkspace();
                    showAuthPanel('login');
                    return;
                }

                if (!session.authenticated) {
                    destroyPostLoginWorkspace();
                    showAuthPanel('login');
                    if (session.forceLoggedOut) {
                        switchAuthTab('login');
                        showFeedback(
                            'auth-feedback-box',
                            'warning',
                            'Phiên đăng nhập trên thiết bị này đã được đăng xuất từ xa. Vui lòng đăng nhập lại.'
                        );
                    } else if (session.expired) {
                        switchAuthTab('login');
                        showFeedback(
                            'auth-feedback-box',
                            'warning',
                            'Phiên đăng nhập đã hết hạn sau 30 ngày. Vui lòng xác thực lại bằng Google.'
                        );
                    }
                    return;
                }

                if (!session.authorized) {
                    destroyPostLoginWorkspace();
                    const email = (session.googleProfile && session.googleProfile.email) || '';
                    const gName = (session.googleProfile && session.googleProfile.name) || '';

                    if (session.reason === 'pending') {
                        const u = session.user || {};
                        $('pending-fullname').textContent = u.full_name || gName || '—';
                        $('pending-nickname').textContent = u.nickname || '—';
                        $('pending-email').textContent = u.email || email || '—';
                        showAuthPanel('pending');
                        return;
                    }

                    if (session.reason === 'ip_blocked') {
                        const u = session.user || {};
                        $('ipblock-email').textContent = u.email || email || '—';
                        $('ipblock-ip').textContent = session.currentIp || 'Không xác định được IP';
                        showFeedback('ipblock-feedback', 'error', '');
                        showAuthPanel('ip_blocked');
                        return;
                    }

                    if (session.reason === 'inactive') {
                        $('unauth-title').textContent = 'Tài khoản đã bị tạm ngưng';
                        $('unauth-desc').textContent =
                            'Tài khoản của bạn hiện đang ở trạng thái Inactive. Vui lòng liên hệ Admin hoặc Manager để kích hoạt lại.';
                        $('unauth-email').textContent = email;
                        $('unauth-quick-reg-form')?.classList.add('hidden-el');
                        $('unauth-inactive-actions')?.classList.remove('hidden-el');
                        showFeedback('unauth-quick-reg-feedback', 'error', '');
                        showAuthPanel('unauth');
                        return;
                    }

                    // Not found in wt3_users -> allow 1-click quick registration with verified Google email
                    $('unauth-title').textContent = 'Tài khoản chưa được cấp quyền';
                    $('unauth-desc').textContent =
                        'Email Google này chưa có trong hệ thống. Gửi đăng ký bên dưới để Admin hoặc Manager phê duyệt.';
                    $('unauth-email').textContent = email;
                    const quickFull = $('quick-reg-fullname');
                    const quickNick = $('quick-reg-nickname');
                    if (quickFull && !quickFull.value) quickFull.value = gName !== email ? gName : '';
                    if (quickNick && !quickNick.value) quickNick.value = gName !== email ? gName.split(' ')[0] : '';
                    $('unauth-quick-reg-form')?.classList.remove('hidden-el');
                    $('unauth-inactive-actions')?.classList.add('hidden-el');
                    showFeedback('unauth-quick-reg-feedback', 'error', '');
                    showAuthPanel('unauth');
                    return;
                }

                // If workspace is already mounted for this exact user, do NOT remount/reload
                if (mountedUserEmail && session.user && session.user.email === mountedUserEmail) {
                    return;
                }

                // AUTHORIZED! Apply user's saved theme/accent preferences, hide auth screen, and dynamically mount workspace
                if (global.WebToolTheme) {
                    if (typeof global.WebToolTheme.setForceSystem === 'function') {
                        global.WebToolTheme.setForceSystem(false);
                    }
                    if (session.user.ui_preferences) {
                        global.WebToolTheme.applyFromPreferences(session.user.ui_preferences);
                    }
                }

                await loadPostLoginAssets();

                $('auth-screen')?.classList.add('hidden-el');
                const mount = $('app-mount');
                if (global.WebToolWorkspace && typeof global.WebToolWorkspace.mount === 'function') {
                    mountedUserEmail = session.user.email;
                    await global.WebToolWorkspace.mount(mount, session, {
                        onLogout: handleSignOut,
                        onSessionExpired: syncSession,
                        onForceLoggedOut: handleForceLoggedOut
                    });
                }
            } catch (err) {
                console.error('Auth error:', err);
                destroyPostLoginWorkspace();
                showAuthPanel('login');
                showFeedback('auth-feedback-box', 'error', err.message || 'Lỗi kết nối xác thực.');
            } finally {
                setLoading(false);
                authSyncPromise = null;
            }
        })();
        return authSyncPromise;
    }

    async function handleGoogleLogin() {
        const btn = $('btn-google-signin');
        const spinner = $('google-btn-spinner');
        const icon = $('google-btn-icon');
        const label = $('google-btn-label');

        showFeedback('auth-feedback-box', 'error', '');
        if (btn) btn.disabled = true;
        spinner?.classList.remove('hidden-el');
        icon?.classList.add('hidden-el');
        if (label) label.textContent = 'Đang chuyển tới Google...';

        try {
            await global.WebToolAPI.signInWithGoogle();
        } catch (err) {
            showFeedback('auth-feedback-box', 'error', err.message || 'Không thể đăng nhập Google.');
            if (btn) btn.disabled = false;
            spinner?.classList.add('hidden-el');
            icon?.classList.remove('hidden-el');
            if (label) label.textContent = 'Đăng nhập với Google';
        }
    }

    async function handleRegisterSubmit(e) {
        e.preventDefault();
        const btn = $('btn-submit-register');
        const fullName = $('reg-fullname').value.trim();
        const email = $('reg-email').value.trim();
        const nickname = $('reg-nickname').value.trim();

        showFeedback('auth-feedback-box', 'error', '');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang gửi đăng ký...';
        }

        try {
            const res = await global.WebToolAPI.registerAccount({ email, fullName, nickname });
            const type = res.status === 'inactive' ? 'error' : res.status === 'already_active' ? 'warning' : 'success';
            showFeedback('auth-feedback-box', type, res.message);
            if (res.status === 'created') {
                $('auth-tab-register').reset();
            }
        } catch (err) {
            showFeedback('auth-feedback-box', 'error', err.message || 'Không thể gửi đăng ký.');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Gửi yêu cầu đăng ký';
            }
        }
    }

    async function handleQuickRegisterSubmit(e) {
        e.preventDefault();
        const email = ($('unauth-email')?.textContent || '').trim();
        const fullName = $('quick-reg-fullname').value.trim();
        const nickname = $('quick-reg-nickname').value.trim();
        const btn = $('btn-quick-register');

        showFeedback('unauth-quick-reg-feedback', 'error', '');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang gửi...';
        }

        try {
            const res = await global.WebToolAPI.registerAccount({ email, fullName, nickname });
            if (res.status === 'created' || res.status === 'already_pending') {
                await syncSession();
            } else {
                showFeedback('unauth-quick-reg-feedback', 'warning', res.message);
            }
        } catch (err) {
            showFeedback('unauth-quick-reg-feedback', 'error', err.message || 'Không thể gửi đăng ký.');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Gửi đăng ký chờ duyệt';
            }
        }
    }

    async function handleForceLoggedOut() {
        await handleSignOut();
        showFeedback(
            'auth-feedback-box',
            'warning',
            'Phiên đăng nhập trên thiết bị này đã được đăng xuất từ xa. Vui lòng đăng nhập lại.'
        );
    }

    async function handleSignOut() {
        try {
            await global.WebToolAPI.signOut();
        } finally {
            destroyPostLoginWorkspace();
            $('auth-guest-panel')?.reset();
            showFeedback('auth-feedback-box', 'error', '');
            switchAuthTab('login');
            showAuthPanel('login');
            // Reset Google button state in case it was busy
            const btn = $('btn-google-signin');
            if (btn) btn.disabled = !global.WebToolAPI.isConfigured();
            $('google-btn-spinner')?.classList.add('hidden-el');
            $('google-btn-icon')?.classList.remove('hidden-el');
            const label = $('google-btn-label');
            if (label) label.textContent = 'Đăng nhập với Google';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        bindThemeButtons();
        if (global.WebToolTheme) {
            global.WebToolTheme.onChange(syncThemeButtons);
        }

        $('tab-btn-login')?.addEventListener('click', () => switchAuthTab('login'));
        $('tab-btn-register')?.addEventListener('click', () => switchAuthTab('register'));
        $('auth-secret-trigger')?.addEventListener('click', handleSecretTriggerClick);
        $('auth-guest-panel')?.addEventListener('submit', handleGuestLoginSubmit);
        $('btn-guest-cancel')?.addEventListener('click', () => {
            $('auth-guest-panel')?.reset();
            switchAuthTab('login');
        });
        $('btn-google-signin')?.addEventListener('click', handleGoogleLogin);
        $('auth-tab-register')?.addEventListener('submit', handleRegisterSubmit);
        $('unauth-quick-reg-form')?.addEventListener('submit', handleQuickRegisterSubmit);

        $('btn-recheck-pending')?.addEventListener('click', () => syncSession());
        $('btn-logout-pending')?.addEventListener('click', handleSignOut);
        $('btn-logout-unauth')?.addEventListener('click', handleSignOut);
        $('btn-logout-inactive')?.addEventListener('click', handleSignOut);
        $('btn-recheck-ip')?.addEventListener('click', () => syncSession());
        $('btn-logout-ipblock')?.addEventListener('click', handleSignOut);
        $('btn-copy-blocked-ip')?.addEventListener('click', async () => {
            const ipText = ($('ipblock-ip')?.textContent || '').trim();
            if (!ipText || ipText === '—' || ipText.startsWith('Không xác định')) {
                showFeedback('ipblock-feedback', 'warning', 'Không có địa chỉ IP để copy.');
                return;
            }
            try {
                await navigator.clipboard.writeText(ipText);
                showFeedback('ipblock-feedback', 'success', `Đã copy IP: ${ipText}`);
            } catch (_) {
                showFeedback('ipblock-feedback', 'warning', `IP của bạn là: ${ipText} (hãy bôi đen để copy).`);
            }
        });

        if (global.WebToolAPI && typeof global.WebToolAPI.onAuthStateChange === 'function') {
            global.WebToolAPI.onAuthStateChange((event, supaSession) => {
                if (event === 'SIGNED_IN') {
                    // Supabase JS v2 re-emits SIGNED_IN when switching back to a browser tab.
                    // Skip remounting if the workspace is already active for the same user.
                    const incomingEmail = supaSession?.user?.email?.trim().toLowerCase();
                    if (mountedUserEmail && (!incomingEmail || incomingEmail === mountedUserEmail)) {
                        return;
                    }
                    syncSession();
                } else if (event === 'SIGNED_OUT') {
                    global.WebToolAPI.clearCurrentUser();
                    destroyPostLoginWorkspace();
                    showAuthPanel('login');
                }
            });
        }

        syncSession();
    });

    global.WebToolAuthGate = {
        syncSession,
        handleSignOut
    };
})(window);
