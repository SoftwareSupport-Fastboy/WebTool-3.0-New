/**
 * Web-Tools — Theme & Personalization Engine
 * Supports:
 *  - Modes: System / Light / Dark / Custom
 *  - 6 Built-in Accents + Full Custom Color Palette (bg, surface, text, primary/secondary buttons & text, border)
 *  - Saved Personal Theme Presets (synced via Supabase ui_preferences)
 *  - Dual Zoom: Page Zoom (uiZoom) & Font Size Zoom (fontScale)
 * Loaded synchronously in <head> to avoid any flash of wrong theme.
 */
(function (global) {
    'use strict';

    const THEME_KEY = 'wt4_theme_mode';
    const ACCENT_KEY = 'wt4_accent_color';
    const CUSTOM_COLORS_KEY = 'wt4_custom_colors_v1';
    const SAVED_THEMES_KEY = 'wt4_saved_themes_v1';
    const ACTIVE_PRESET_KEY = 'wt4_active_preset_id_v1';
    const UI_ZOOM_KEY = 'wt4_ui_zoom_v1';
    const FONT_SCALE_KEY = 'wt4_font_scale_v1';

    const VALID_MODES = ['system', 'light', 'dark', 'custom'];
    const VALID_ACCENTS = ['indigo', 'blue', 'emerald', 'violet', 'rose', 'amber'];

    const DEFAULT_DARK_COLORS = Object.freeze({
        bg: '#080c14',
        surface: '#111827',
        text: '#f8fafc',
        primaryBg: '#818cf8',
        primaryText: '#ffffff',
        secondaryBg: '#1a2335',
        secondaryText: '#f8fafc',
        border: '#263449'
    });

    const DEFAULT_LIGHT_COLORS = Object.freeze({
        bg: '#f4f6fb',
        surface: '#ffffff',
        text: '#0f172a',
        primaryBg: '#4f46e5',
        primaryText: '#ffffff',
        secondaryBg: '#ffffff',
        secondaryText: '#0f172a',
        border: '#cbd5e1'
    });

    const CUSTOM_CSS_VARS = [
        '--wt-bg',
        '--wt-bg-elevated',
        '--wt-bg-subtle',
        '--wt-bg-hover',
        '--wt-border',
        '--wt-border-strong',
        '--wt-text',
        '--wt-text-secondary',
        '--wt-text-muted',
        '--wt-accent',
        '--wt-accent-hover',
        '--wt-accent-soft',
        '--wt-accent-ring',
        '--wt-btn-primary-bg',
        '--wt-btn-primary-hover',
        '--wt-btn-primary-text',
        '--wt-btn-secondary-bg',
        '--wt-btn-secondary-text'
    ];

    const listeners = new Set();
    const mediaQuery = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
    let forceSystemMode = false;

    function getStored(key, fallback) {
        try {
            const v = global.localStorage.getItem(key);
            return v !== null ? v : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function setStored(key, val) {
        try {
            global.localStorage.setItem(key, String(val));
        } catch (_) {}
    }

    function clampNum(val, min, max, fallback) {
        const n = Number(val);
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, Math.round(n)));
    }

    function normalizeHex(val, fallback) {
        const s = String(val || '').trim();
        if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
        if (/^#[0-9a-fA-F]{3}$/.test(s)) {
            return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
        }
        return fallback;
    }

    function hexToRgb(hex) {
        const h = normalizeHex(hex, '#000000').slice(1);
        return {
            r: parseInt(h.slice(0, 2), 16),
            g: parseInt(h.slice(2, 4), 16),
            b: parseInt(h.slice(4, 6), 16)
        };
    }

    function rgbToHex(r, g, b) {
        const toH = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
        return `#${toH(r)}${toH(g)}${toH(b)}`;
    }

    function mixHex(hexA, hexB, ratioB) {
        const a = hexToRgb(hexA);
        const b = hexToRgb(hexB);
        const t = Math.max(0, Math.min(1, ratioB));
        return rgbToHex(
            a.r + (b.r - a.r) * t,
            a.g + (b.g - a.g) * t,
            a.b + (b.b - a.b) * t
        );
    }

    function isHexDark(hex) {
        const { r, g, b } = hexToRgb(hex);
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luma < 0.52;
    }

    function hexAlpha(hex, alpha) {
        const { r, g, b } = hexToRgb(hex);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function getDefaultColors(base) {
        return Object.assign({}, base === 'light' ? DEFAULT_LIGHT_COLORS : DEFAULT_DARK_COLORS);
    }

    function normalizeCustomColors(raw, fallbackBase) {
        const base = getDefaultColors(fallbackBase || 'dark');
        const src = (raw && typeof raw === 'object') ? raw : {};
        return {
            bg: normalizeHex(src.bg, base.bg),
            surface: normalizeHex(src.surface, base.surface),
            text: normalizeHex(src.text, base.text),
            primaryBg: normalizeHex(src.primaryBg, base.primaryBg),
            primaryText: normalizeHex(src.primaryText, base.primaryText),
            secondaryBg: normalizeHex(src.secondaryBg, base.secondaryBg),
            secondaryText: normalizeHex(src.secondaryText, base.secondaryText),
            border: normalizeHex(src.border, base.border)
        };
    }

    function computeCssVarMapFromColors(colors) {
        const c = normalizeCustomColors(colors);
        const dark = isHexDark(c.bg);
        const subtle = dark ? mixHex(c.surface, '#ffffff', 0.06) : mixHex(c.surface, c.bg, 0.55);
        const hover = dark ? mixHex(c.surface, '#ffffff', 0.12) : mixHex(c.surface, '#000000', 0.06);
        const borderStrong = dark ? mixHex(c.border, '#ffffff', 0.18) : mixHex(c.border, '#000000', 0.14);
        const textSecondary = mixHex(c.text, c.surface, 0.28);
        const textMuted = mixHex(c.text, c.surface, 0.48);
        const primaryHover = isHexDark(c.primaryBg)
            ? mixHex(c.primaryBg, '#ffffff', 0.14)
            : mixHex(c.primaryBg, '#000000', 0.14);

        return {
            '--wt-bg': c.bg,
            '--wt-bg-elevated': c.surface,
            '--wt-bg-subtle': subtle,
            '--wt-bg-hover': hover,
            '--wt-border': c.border,
            '--wt-border-strong': borderStrong,
            '--wt-text': c.text,
            '--wt-text-secondary': textSecondary,
            '--wt-text-muted': textMuted,
            '--wt-accent': c.primaryBg,
            '--wt-accent-hover': primaryHover,
            '--wt-accent-soft': hexAlpha(c.primaryBg, 0.16),
            '--wt-accent-ring': hexAlpha(c.primaryBg, 0.28),
            '--wt-btn-primary-bg': c.primaryBg,
            '--wt-btn-primary-hover': primaryHover,
            '--wt-btn-primary-text': c.primaryText,
            '--wt-btn-secondary-bg': c.secondaryBg,
            '--wt-btn-secondary-text': c.secondaryText
        };
    }

    function getMode() {
        const stored = getStored(THEME_KEY, 'system');
        return VALID_MODES.includes(stored) ? stored : 'system';
    }

    function getCustomColors() {
        try {
            const raw = getStored(CUSTOM_COLORS_KEY, '');
            if (raw) return normalizeCustomColors(JSON.parse(raw));
        } catch (_) {}
        return getDefaultColors(mediaQuery && mediaQuery.matches ? 'dark' : 'light');
    }

    function getSavedThemes() {
        try {
            const raw = getStored(SAVED_THEMES_KEY, '[]');
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed
                .filter((x) => x && x.id && x.name && x.colors)
                .map((x) => ({
                    id: String(x.id),
                    name: String(x.name).trim().slice(0, 40),
                    colors: normalizeCustomColors(x.colors),
                    uiZoom: clampNum(x.uiZoom, 75, 125, 100),
                    fontScale: clampNum(x.fontScale, 80, 130, 100)
                }));
        } catch (_) {
            return [];
        }
    }

    function getActivePresetId() {
        return getStored(ACTIVE_PRESET_KEY, '');
    }

    function getUiZoom() {
        return clampNum(getStored(UI_ZOOM_KEY, '100'), 75, 125, 100);
    }

    function getFontScale() {
        return clampNum(getStored(FONT_SCALE_KEY, '100'), 80, 130, 100);
    }

    function getResolvedTheme(mode) {
        const m = mode || getMode();
        if (m === 'dark') return 'dark';
        if (m === 'light') return 'light';
        if (m === 'custom') {
            const c = getCustomColors();
            return isHexDark(c.bg) ? 'dark' : 'light';
        }
        return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
    }

    function getAccent() {
        const stored = getStored(ACCENT_KEY, 'indigo');
        return VALID_ACCENTS.includes(stored) ? stored : 'indigo';
    }

    function getCompact() {
        return false;
    }

    function applyAll() {
        const mode = forceSystemMode ? 'system' : getMode();
        const resolved = getResolvedTheme(mode);
        const accent = getAccent();
        const uiZoom = forceSystemMode ? 100 : getUiZoom();
        const fontScale = forceSystemMode ? 100 : getFontScale();
        const customColors = getCustomColors();
        const root = document.documentElement;

        root.setAttribute('data-theme-mode', mode);
        root.setAttribute('data-theme', resolved);
        root.setAttribute('data-accent', accent);
        root.classList.toggle('dark-mode', resolved === 'dark');
        root.classList.remove('wt-compact');

        // Apply or clear custom color CSS variables
        if (!forceSystemMode && mode === 'custom') {
            const map = computeCssVarMapFromColors(customColors);
            Object.keys(map).forEach((prop) => {
                root.style.setProperty(prop, map[prop]);
            });
        } else {
            CUSTOM_CSS_VARS.forEach((prop) => {
                root.style.removeProperty(prop);
            });
        }

        // Apply Page Zoom & Font Size Zoom variables
        root.style.setProperty('--wt-ui-zoom', String(uiZoom / 100));
        root.style.setProperty('--wt-font-scale', String(fontScale / 100));
        root.classList.toggle('wt-font-scaled', fontScale !== 100);

        listeners.forEach((fn) => {
            try { fn({ mode, resolved, accent, uiZoom, fontScale, customColors }); } catch (_) {}
        });
    }

    function setForceSystem(enabled) {
        forceSystemMode = Boolean(enabled);
        applyAll();
    }

    function setMode(mode) {
        if (!VALID_MODES.includes(mode)) return;
        setStored(THEME_KEY, mode);
        if (mode !== 'custom') setStored(ACTIVE_PRESET_KEY, '');
        applyAll();
    }

    function setAccent(accent) {
        if (!VALID_ACCENTS.includes(accent)) return;
        setStored(ACCENT_KEY, accent);
        if (getMode() === 'custom') {
            setStored(THEME_KEY, getResolvedTheme('custom'));
            setStored(ACTIVE_PRESET_KEY, '');
        }
        applyAll();
    }

    function setCustomColors(colors, { activate = true, presetId = '' } = {}) {
        const normalized = normalizeCustomColors(colors);
        setStored(CUSTOM_COLORS_KEY, JSON.stringify(normalized));
        if (activate) setStored(THEME_KEY, 'custom');
        setStored(ACTIVE_PRESET_KEY, presetId || '');
        applyAll();
        return normalized;
    }

    function setSavedThemes(list) {
        const clean = Array.isArray(list)
            ? list
                .filter((x) => x && x.id && x.name && x.colors)
                .slice(0, 12)
                .map((x) => ({
                    id: String(x.id),
                    name: String(x.name).trim().slice(0, 40),
                    colors: normalizeCustomColors(x.colors),
                    uiZoom: clampNum(x.uiZoom, 75, 125, 100),
                    fontScale: clampNum(x.fontScale, 80, 130, 100)
                }))
            : [];
        setStored(SAVED_THEMES_KEY, JSON.stringify(clean));
        applyAll();
        return clean;
    }

    function setUiZoom(pct) {
        const v = clampNum(pct, 75, 125, 100);
        setStored(UI_ZOOM_KEY, String(v));
        applyAll();
        return v;
    }

    function setFontScale(pct) {
        const v = clampNum(pct, 80, 130, 100);
        setStored(FONT_SCALE_KEY, String(v));
        applyAll();
        return v;
    }

    function setCompact() {
        applyAll();
    }

    function applyFromPreferences(prefs) {
        if (!prefs || typeof prefs !== 'object') return;
        if (prefs.theme && VALID_MODES.includes(prefs.theme)) setStored(THEME_KEY, prefs.theme);
        if (prefs.accent && VALID_ACCENTS.includes(prefs.accent)) setStored(ACCENT_KEY, prefs.accent);
        if (prefs.customColors && typeof prefs.customColors === 'object') {
            setStored(CUSTOM_COLORS_KEY, JSON.stringify(normalizeCustomColors(prefs.customColors)));
        }
        if (Array.isArray(prefs.savedThemes)) {
            setSavedThemes(prefs.savedThemes);
        }
        if (typeof prefs.activePresetId === 'string') {
            setStored(ACTIVE_PRESET_KEY, prefs.activePresetId);
        }
        if (prefs.uiZoom !== undefined) {
            setStored(UI_ZOOM_KEY, String(clampNum(prefs.uiZoom, 75, 125, 100)));
        }
        if (prefs.fontScale !== undefined) {
            setStored(FONT_SCALE_KEY, String(clampNum(prefs.fontScale, 80, 130, 100)));
        }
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
        DEFAULT_DARK_COLORS,
        DEFAULT_LIGHT_COLORS,
        getMode,
        getResolvedTheme,
        getAccent,
        getCompact,
        getCustomColors,
        getDefaultColors,
        getSavedThemes,
        getActivePresetId,
        getUiZoom,
        getFontScale,
        computeCssVarMapFromColors,
        normalizeCustomColors,
        setMode,
        setAccent,
        setCompact,
        setCustomColors,
        setSavedThemes,
        setUiZoom,
        setFontScale,
        setForceSystem,
        applyFromPreferences,
        onChange(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        }
    };
})(window);
