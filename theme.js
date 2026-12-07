/**
 * Web-Tools — Theme & Personalization Engine (System / Light / Dark + Accent + Density)
 * Loaded synchronously in <head> to avoid any flash of wrong theme.
 */
(function (global) {
    'use strict';

    const THEME_KEY = 'wt4_theme_mode';
    const ACCENT_KEY = 'wt4_accent_color';
    const COMPACT_KEY = 'wt4_compact_mode';

    const VALID_MODES = ['system', 'light', 'dark'];
    const VALID_ACCENTS = ['indigo', 'blue', 'emerald', 'violet', 'rose', 'amber'];

    const listeners = new Set();
    const mediaQuery = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
    let forceSystemMode = false;

    function getStored(key, fallback) {
        try {
            return global.localStorage.getItem(key) || fallback;
        } catch (_) {
            return fallback;
        }
    }

    function setStored(key, val) {
        try {
            global.localStorage.setItem(key, String(val));
        } catch (_) {}
    }

    function getMode() {
        const stored = getStored(THEME_KEY, 'system');
        return VALID_MODES.includes(stored) ? stored : 'system';
    }

    function getResolvedTheme(mode) {
        const m = mode || getMode();
        if (m === 'dark') return 'dark';
        if (m === 'light') return 'light';
        return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
    }

    function getAccent() {
        const stored = getStored(ACCENT_KEY, 'indigo');
        return VALID_ACCENTS.includes(stored) ? stored : 'indigo';
    }

    function getCompact() {
        return getStored(COMPACT_KEY, 'false') === 'true';
    }

    function applyAll() {
        const mode = forceSystemMode ? 'system' : getMode();
        const resolved = getResolvedTheme(mode);
        const accent = getAccent();
        const compact = getCompact();
        const root = document.documentElement;

        root.setAttribute('data-theme-mode', mode);
        root.setAttribute('data-theme', resolved);
        root.setAttribute('data-accent', accent);
        root.classList.toggle('dark-mode', resolved === 'dark');
        root.classList.toggle('wt-compact', compact);

        listeners.forEach((fn) => {
            try { fn({ mode, resolved, accent, compact }); } catch (_) {}
        });
    }

    function setForceSystem(enabled) {
        forceSystemMode = Boolean(enabled);
        applyAll();
    }

    function setMode(mode) {
        if (!VALID_MODES.includes(mode)) return;
        setStored(THEME_KEY, mode);
        applyAll();
    }

    function setAccent(accent) {
        if (!VALID_ACCENTS.includes(accent)) return;
        setStored(ACCENT_KEY, accent);
        applyAll();
    }

    function setCompact(enabled) {
        setStored(COMPACT_KEY, enabled ? 'true' : 'false');
        applyAll();
    }

    function applyFromPreferences(prefs) {
        if (!prefs || typeof prefs !== 'object') return;
        if (prefs.theme && VALID_MODES.includes(prefs.theme)) setStored(THEME_KEY, prefs.theme);
        if (prefs.accent && VALID_ACCENTS.includes(prefs.accent)) setStored(ACCENT_KEY, prefs.accent);
        if (typeof prefs.compact === 'boolean') setStored(COMPACT_KEY, prefs.compact ? 'true' : 'false');
        applyAll();
    }

    if (mediaQuery) {
        const onMediaChange = () => {
            if (forceSystemMode || getMode() === 'system') applyAll();
        };
        if (typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', onMediaChange);
        } else if (typeof mediaQuery.addListener === 'function') {
            mediaQuery.addListener(onMediaChange);
        }
    }

    applyAll();

    // Prevent browser zoom in/out (Ctrl+Scroll, Ctrl+ +/-/0, pinch gestures)
    (function preventZoom() {
        document.addEventListener('wheel', (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
            }
        }, { passive: false });

        document.addEventListener('keydown', (e) => {
            if (!(e.ctrlKey || e.metaKey)) return;
            const zoomKeys = ['+', '-', '=', '_', '0'];
            const zoomCodes = ['Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract', 'Digit0', 'Numpad0'];
            if (zoomKeys.includes(e.key) || zoomCodes.includes(e.code)) {
                e.preventDefault();
            }
        });

        ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
            document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
        });
    })();

    global.WebToolTheme = {
        VALID_MODES,
        VALID_ACCENTS,
        getMode,
        getResolvedTheme,
        getAccent,
        getCompact,
        setMode,
        setAccent,
        setCompact,
        setForceSystem,
        applyFromPreferences,
        onChange(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        }
    };
})(window);
