window.__ModuleLoader__.load({
  id: 'dsh-vscode-themes',
  factory: (require) => {
    var exports = {}
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect } = React

    const SETTINGS_SLOT = 'settings.general.item'
    const ROW_ID = 'vscode-themes'
    const ROW_ORDER = 12
    const CACHE_KEY = 'dsh.vscode-themes.preference'
    const BUILTIN = new Set(['light', 'dark', 'system'])

    // VS Code 市场精选的低饱和深色主题，顺序与设置页下拉一致。
    const THEMES = [
      { id: 'ayu-dark', name: 'Ayu Dark', bg: '#0B0E14', bg1: '#0D1017', bg2: '#1B1F29', fg: '#BFBDB6', muted: '#565B66', accent: '#E6B450', red: '#F07178', green: '#AAD94C', yellow: '#E6B450', purple: '#D2A6FF' },
      { id: 'ayu-mirage', name: 'Ayu Mirage', bg: '#1F2430', bg1: '#171B24', bg2: '#2D3441', fg: '#CCCAC2', muted: '#707A8C', accent: '#FFCC66', red: '#F28779', green: '#BAE67E', yellow: '#FFCC66', purple: '#D2A6FF' },
      { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', bg: '#1E1E2E', bg1: '#181825', bg2: '#313244', fg: '#CDD6F4', muted: '#7F849C', accent: '#89B4FA', red: '#F38BA8', green: '#A6E3A1', yellow: '#F9E2AF', purple: '#CBA6F7' },
      { id: 'everforest-dark', name: 'Everforest Dark', bg: '#2D353B', bg1: '#343F44', bg2: '#3D484D', fg: '#D3C6AA', muted: '#859289', accent: '#A7C080', red: '#E67E80', green: '#A7C080', yellow: '#DBBC7F', purple: '#D699B6' },
      { id: 'github-dark', name: 'GitHub Dark', bg: '#0D1117', bg1: '#010409', bg2: '#21262D', fg: '#E6EDF3', muted: '#8D96A0', accent: '#58A6FF', red: '#F85149', green: '#3FB950', yellow: '#D29922', purple: '#BC8CFF' },
      { id: 'github-dark-dimmed', name: 'GitHub Dark Dimmed', bg: '#22272E', bg1: '#1C2128', bg2: '#373E47', fg: '#ADBAC7', muted: '#768390', accent: '#539BF5', red: '#E5534B', green: '#57AB5A', yellow: '#C69026', purple: '#B083F0' },
      { id: 'github-dark-high-contrast', name: 'GitHub Dark High Contrast', bg: '#0A0C10', bg1: '#010409', bg2: '#21262D', fg: '#F0F3F6', muted: '#9EA7B3', accent: '#71B7FF', red: '#FF9492', green: '#26CD4D', yellow: '#E09B3D', purple: '#CBA6F7' },
      { id: 'gruvbox-dark-soft', name: 'Gruvbox Dark Soft', bg: '#32302F', bg1: '#3C3836', bg2: '#504945', fg: '#EBDBB2', muted: '#928374', accent: '#FABD2F', red: '#FB4934', green: '#B8BB26', yellow: '#FABD2F', purple: '#D3869B' },
      { id: 'horizon', name: 'Horizon', bg: '#1C1E26', bg1: '#232530', bg2: '#2E303E', fg: '#D5D8DA', muted: '#6C6F93', accent: '#E95678', red: '#E95678', green: '#29D398', yellow: '#FAB795', purple: '#B877DB' },
      { id: 'kanagawa-wave', name: 'Kanagawa Wave', bg: '#1F1F28', bg1: '#16161D', bg2: '#2A2A37', fg: '#DCD7BA', muted: '#727169', accent: '#7FB4CA', red: '#E46876', green: '#98BB6C', yellow: '#E6C384', purple: '#957FB8' },
      { id: 'material-palenight', name: 'Material Palenight', bg: '#292D3E', bg1: '#1E2132', bg2: '#34324A', fg: '#A6ACCD', muted: '#676E95', accent: '#82AAFF', red: '#FF5370', green: '#C3E88D', yellow: '#FFCB6B', purple: '#C792EA' },
      { id: 'nord', name: 'Nord', bg: '#2E3440', bg1: '#3B4252', bg2: '#434C5E', fg: '#D8DEE9', muted: '#81A1C1', accent: '#88C0D0', red: '#BF616A', green: '#A3BE8C', yellow: '#EBCB8B', purple: '#B48EAD' },
      { id: 'rose-pine-moon', name: 'Rosé Pine Moon', bg: '#232136', bg1: '#2A273F', bg2: '#393552', fg: '#E0DEF4', muted: '#6E6A86', accent: '#C4A7E7', red: '#EB6F92', green: '#3E8FB0', yellow: '#F6C177', purple: '#C4A7E7' },
      { id: 'solarized-dark', name: 'Solarized Dark', bg: '#002B36', bg1: '#073642', bg2: '#0A4A5A', fg: '#93A1A1', muted: '#586E75', accent: '#268BD2', red: '#DC322F', green: '#859900', yellow: '#B58900', purple: '#6C71C4' },
      { id: 'tokyo-night-moon', name: 'Tokyo Night Moon', bg: '#222436', bg1: '#1E2030', bg2: '#2F334D', fg: '#C8D3F5', muted: '#828BB8', accent: '#82AAFF', red: '#FF757F', green: '#C3E88D', yellow: '#FFC777', purple: '#C099FF' },
      { id: 'tokyo-night-night', name: 'Tokyo Night Night', bg: '#1A1B26', bg1: '#16161E', bg2: '#292E42', fg: '#C0CAF5', muted: '#565F89', accent: '#7AA2F7', red: '#F7768E', green: '#9ECE6A', yellow: '#E0AF68', purple: '#BB9AF7' },
      { id: 'tokyo-night-storm', name: 'Tokyo Night Storm', bg: '#24283B', bg1: '#1F2335', bg2: '#292E42', fg: '#C0CAF5', muted: '#565F89', accent: '#7AA2F7', red: '#F7768E', green: '#9ECE6A', yellow: '#E0AF68', purple: '#BB9AF7' }
    ]

    const THEME_MAP = new Map(THEMES.map(function (theme) { return [theme.id, theme] }))

    function parseHex(value) {
      const text = String(value || '').trim()
      if (text.length === 4) {
        return {
          r: parseInt(text.charAt(1) + text.charAt(1), 16),
          g: parseInt(text.charAt(2) + text.charAt(2), 16),
          b: parseInt(text.charAt(3) + text.charAt(3), 16)
        }
      }
      if (text.length === 7) {
        return {
          r: parseInt(text.slice(1, 3), 16),
          g: parseInt(text.slice(3, 5), 16),
          b: parseInt(text.slice(5, 7), 16)
        }
      }
      return { r: 0, g: 0, b: 0 }
    }

    function rgba(hex, alpha) {
      const color = parseHex(hex)
      return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + alpha + ')'
    }

    function mix(from, to, weight) {
      const a = parseHex(from)
      const b = parseHex(to)
      const ratio = Math.max(0, Math.min(1, Number(weight) || 0))
      const r = Math.round(a.r + (b.r - a.r) * ratio)
      const g = Math.round(a.g + (b.g - a.g) * ratio)
      const bl = Math.round(a.b + (b.b - a.b) * ratio)
      return '#' + [r, g, bl].map(function (part) {
        const text = part.toString(16)
        return text.length === 1 ? '0' + text : text
      }).join('')
    }

    function channel(value) {
      const unit = value / 255
      return unit <= 0.03928 ? unit / 12.92 : Math.pow((unit + 0.055) / 1.055, 2.4)
    }

    function luminance(hex) {
      const color = parseHex(hex)
      return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
    }

    function contrast(a, b) {
      const first = luminance(a)
      const second = luminance(b)
      const light = Math.max(first, second)
      const dark = Math.min(first, second)
      return (light + 0.05) / (dark + 0.05)
    }

    function onColor(hex) {
      return luminance(hex) > 0.5 ? '#14161C' : '#F8FAFC'
    }

    // 只维护每套主题的 11 个基础色，其余 token 由这里按比例派生，保证不同主题观感一致。
    function buildTokens(palette) {
      const bg = palette.bg
      const bg1 = palette.bg1
      const bg2 = palette.bg2
      const fg = palette.fg
      const muted = palette.muted
      const accent = palette.accent
      const red = palette.red
      const green = palette.green
      const yellow = palette.yellow
      const purple = palette.purple
      const secondary = mix(fg, bg, 0.2)
      const tertiary = mix(fg, bg, 0.36)
      const caption = mix(fg, bg, 0.52)
      const dimmed = mix(fg, bg, 0.7)
      return {
        '--dsw-alias-bg-base': bg,
        '--dsw-alias-bg-document-preview': bg,
        '--dsw-alias-bg-layer-1': bg1,
        '--dsw-alias-bg-layer-2': bg2,
        '--dsw-alias-bg-layer-3': mix(bg2, fg, 0.07),
        '--dsw-alias-bg-module-platform': bg2,
        '--dsw-alias-bg-multi-select': bg1,
        '--dsw-alias-bg-skeleton': rgba(fg, 0.08),
        '--dsw-alias-bg-overlay': mix(bg2, muted, 0.45),

        '--dsw-alias-border-inverted': rgba(fg, 0.06),
        '--dsw-alias-border-inverted2': rgba(fg, 0.08),
        '--dsw-alias-border-l1': rgba(fg, 0.06),
        '--dsw-alias-border-l2': rgba(fg, 0.12),
        '--dsw-alias-border-l3': rgba(fg, 0.16),
        '--dsw-alias-border-l4': rgba(fg, 0.2),
        '--dsw-alias-border-selected': accent,

        '--dsw-alias-label-primary': fg,
        '--dsw-alias-label-secondary': secondary,
        '--dsw-alias-label-tertiary': tertiary,
        '--dsw-alias-label-caption': caption,
        '--dsw-alias-label-dimmed': dimmed,
        '--dsw-alias-label-primary-dimmed': mix(fg, bg, 0.1),
        '--dsw-alias-label-primary-bluish': fg,
        '--dsw-alias-label-primary-foreground': onColor(accent),
        '--dsw-alias-label-primary-inverted': bg,
        '--dsw-alias-label-on-color': onColor(accent),
        '--dsw-alias-label-deep-diving': mix(accent, fg, 0.45),
        '--dsw-alias-menu-icon': mix(fg, bg, 0.3),

        '--dsw-alias-brand-primary': accent,
        '--dsw-alias-brand-primary-invert': accent,
        '--dsw-alias-brand-text': accent,
        '--dsw-alias-button-primary-fill': accent,
        '--dsw-alias-button-primary-hover': mix(accent, '#FFFFFF', 0.12),
        '--dsw-alias-button-primary-dimmed': mix(accent, bg2, 0.55),
        '--dsw-alias-button-contrast-fill': accent,
        '--dsw-alias-button-info-fill': accent,
        '--dsw-alias-button-info-hover': mix(accent, '#FFFFFF', 0.12),
        '--dsw-alias-button-elevated-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-button-floating-fill': bg2,
        '--dsw-alias-button-floating-hover': mix(bg2, fg, 0.05),
        '--dsw-alias-button-ghost-active-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-button-ghost-active-hover': mix(bg2, fg, 0.12),
        '--dsw-alias-button-ghost-active-border': rgba(fg, 0.18),
        '--dsw-alias-button-tool-bar-fill': rgba(fg, 0.1),
        '--dsw-alias-button-tool-bar-fill-invisible': rgba(bg, 0.36),
        '--dsw-alias-button-tool-bar-hover': rgba(fg, 0.14),

        '--dsw-alias-state-error-primary': red,
        '--dsw-alias-state-error-secondary': mix(red, fg, 0.2),
        '--dsw-alias-state-success-primary': green,
        '--dsw-alias-state-success-secondary': mix(green, fg, 0.2),
        '--dsw-alias-state-success-tertiary': mix(green, bg, 0.72),
        '--dsw-alias-state-warn-primary': yellow,
        '--dsw-alias-state-warn-secondary': mix(yellow, fg, 0.2),
        '--dsw-alias-state-warn-label': yellow,
        '--dsw-alias-state-warn-tertiary': mix(yellow, bg, 0.78),
        '--dsw-alias-state-idle-primary': muted,
        '--dsw-alias-state-done-primary': purple,
        '--dsw-alias-state-business-primary': accent,
        '--dsw-alias-state-business-tertiary': mix(accent, bg, 0.75),

        '--dsw-alias-card-fill': bg1,
        '--dsw-alias-card-fill-hover': mix(bg1, fg, 0.05),
        '--dsw-alias-card-tile-fill': rgba(fg, 0.05),
        '--dsw-alias-hovercard-bg': bg2,
        '--dsw-alias-hovercard-label-primary': fg,
        '--dsw-alias-hovercard-label-secondary': secondary,
        '--dsw-alias-hovercard-label-tertiary': tertiary,
        '--dsw-alias-input-major': bg1,
        '--dsw-alias-login-input': bg,
        '--dsw-alias-bubble': bg2,
        '--dsw-alias-bubble-highlight': mix(bg2, fg, 0.08),
        '--dsw-alias-tip': bg2,
        '--dsw-alias-toast-bg': bg2,
        '--dsw-alias-toast-label': fg,
        '--dsw-alias-tooltip-bg': mix(bg2, fg, 0.05),
        '--dsw-alias-tooltip-label': fg,
        '--dsw-alias-tooltip-key-bg': rgba(fg, 0.14),
        '--dsw-alias-menu-surface-fill': rgba(bg2, 0.94),
        '--dsw-alias-menu-group-header-fill': rgba(bg2, 0.98),
        '--dsw-alias-specific-menu': rgba(bg2, 0.94),
        '--dsw-specific-menu': rgba(bg2, 0.94),
        '--dsw-alias-specific-selector': bg2,
        '--dsw-specific-selector': bg2,
        '--dsw-specific-sidebar-fill': bg1,
        '--dsw-alias-sidebar-nav-item-active': mix(bg2, fg, 0.06),
        '--dsw-alias-sidebar-nav-item-active-accent': rgba(fg, 0.06),
        '--dsw-alias-guide-hero': mix(bg2, fg, 0.14),
        '--dsw-alias-switch-thumb': bg,

        '--dsw-alias-markdown-code-block': bg1,
        '--dsw-alias-code-block': bg1,
        '--dsw-alias-code-block-banner': bg2,
        '--dsw-alias-inline-code': mix(bg2, fg, 0.05),
        '--dsw-alias-markdown-placeholder': bg2,
        '--dsw-alias-markdown-tag': bg2,
        '--dsw-alias-markdown-citation': bg2,
        '--dsw-alias-code-segment-selected': bg2,
        '--dsw-alias-code-segment-unselected': bg1,
        '--dsw-alias-scrollbar-bg-l1': mix(bg2, fg, 0.14),
        '--dsw-alias-scrollbar-hover-l1': mix(bg2, fg, 0.22),
        '--dsw-alias-scrollbar-bg-l2': mix(bg2, fg, 0.18),
        '--dsw-alias-scrollbar-hover-l2': mix(bg2, fg, 0.26),

        '--dsw-alias-interactive-bg-hover': rgba(fg, 0.08),
        '--dsw-alias-interactive-bg-hover-solid': bg2,
        '--dsw-alias-interactive-bg-active': rgba(fg, 0.14),
        '--dsw-alias-interactive-bg-hover-accent': rgba(accent, 0.22),
        '--dsw-alias-interactive-bg-hover-danger': rgba(red, 0.16),
        '--dsw-alias-link': accent,
        '--dsw-alias-trajectory-accent': accent,
        '--dsw-alias-chart-messages': accent,
        '--dsw-alias-chart-system': muted,
        '--dsw-alias-chart-tools': purple,

        // 设置页卡片、遮罩、代码与 diff 等次级表面
        '--dsw-alias-settings-card-fill': bg1,
        '--dsw-alias-settings-card-stroke': rgba(fg, 0.12),
        '--dsw-alias-bg-document-selection': rgba(accent, 0.28),
        '--dsw-alias-label-document-preview': fg,
        '--dsw-alias-bg-mask-1': rgba(bg, 0.66),
        '--dsw-alias-bg-mask-2': rgba(bg, 0.78),
        '--dsw-alias-bg-mask-3': rgba(bg, 0.9),
        '--dsw-alias-bg-mask-photo': rgba(bg, 0.72),
        '--dsw-alias-bg-mask-drop': rgba(bg2, 0.9),
        '--dsw-alias-border-l2-darkmode-thin': rgba(fg, 0.12),
        '--dsw-alias-brand-primary-new-colorprimary-new-color': accent,
        '--dsw-alias-hovercard-state-done': green,
        '--dsw-alias-hovercard-state-error': red,

        '--dsw-alias-illustration-background': bg1,
        '--dsw-alias-illustration-backing': bg2,
        '--dsw-alias-illustration-detail': mix(accent, fg, 0.3),
        '--dsw-alias-illustration-inset': bg,
        '--dsw-alias-illustration-surface': bg2,
        '--dsw-alias-illustration-shadow': rgba(bg, 0.6),
        '--dsw-alias-json-tree-hover': rgba(fg, 0.08),
        '--dsw-alias-json-tree-icon': muted,
        '--dsw-alias-json-tree-keyword': purple,
        '--dsw-alias-json-tree-number': yellow,
        '--dsw-alias-json-tree-property': accent,
        '--dsw-alias-json-tree-punctuation': tertiary,
        '--dsw-alias-json-tree-string': green,
        '--dsw-alias-label-deep-diving-shimmer': rgba(fg, 0.55),
        '--dsw-alias-label-shimmer': rgba(fg, 0.4),

        '--dsw-alias-markdown-code-block-banner': bg2,
        '--dsw-alias-markdown-code-segment-selected': bg2,
        '--dsw-alias-markdown-code-segment-unselected': bg1,
        '--dsw-alias-markdown-inline-code': mix(bg2, fg, 0.05),
        '--dsw-alias-code-diff-added': rgba(green, 0.18),
        '--dsw-alias-code-diff-deleted': rgba(red, 0.18),
        '--dsw-alias-file-diff-added-bg': rgba(green, 0.12),
        '--dsw-alias-file-diff-added-gutter': rgba(green, 0.3),
        '--dsw-alias-file-diff-added-marker': green,
        '--dsw-alias-file-diff-deleted-bg': rgba(red, 0.12),
        '--dsw-alias-file-diff-deleted-gutter': rgba(red, 0.3),
        '--dsw-alias-file-diff-deleted-marker': red,
        '--dsw-alias-toast-action': accent,
        '--dsw-alias-turn-trigger-bg': bg1,
        '--dsw-alias-turn-trigger-bg-hover': bg2,
        '--dsw-alias-onboarding-accent': accent,
        '--dsw-alias-onboarding-card-fill': rgba(bg2, 0.8),
        '--dsw-alias-onboarding-secondary-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-onboarding-checkbox-border': rgba(fg, 0.2),

        // 真实 specific 变量：气泡、侧栏玻璃层与输入框
        '--dsw-specific-bubble': mix(bg2, accent, 0.1),
        '--dsw-specific-bubble-highlight': mix(bg2, accent, 0.2),
        '--dsw-specific-file-upload-track': rgba(fg, 0.1),
        '--dsw-specific-guide-hero': mix(bg2, fg, 0.14),
        '--dsw-specific-sidebar-right-flash': rgba(accent, 0.18),
        '--dsw-specific-input-major': bg1,
        '--dsw-specific-login-input': bg,
        '--dsw-specific-sidebar-nav-item-active': rgba(accent, 0.14),
        '--dsw-specific-sidebar-nav-item-active-accent': accent,
        '--dsw-specific-tip': bg2,
        '--dsw-specific-sidebar-glass-collapsed-fill': rgba(bg1, 0.72),
        '--dsw-specific-sidebar-glass-collapsed-hover': rgba(bg1, 0.86),
        '--dsw-specific-sidebar-glass-fill': rgba(bg1, 0.88),
        '--dsw-specific-sidebar-glass-hover': rgba(bg2, 0.9),
        '--dsw-specific-sidebar-tint': rgba(accent, 0.05),
        '--dsw-specific-sidebar-wash-bottom': rgba(accent, 0.1),
        '--dsw-specific-sidebar-wash-bottom-clear': rgba(accent, 0),
        '--dsw-specific-sidebar-wash-top': rgba(accent, 0.1),
        '--dsw-specific-sidebar-wash-top-clear': rgba(accent, 0),

        '--dsw-menu-surface-fill': rgba(bg2, 0.94),
        '--dsw-elevation-stroke-color': rgba(fg, 0.12),
        '--dsw-focus-ring-color': rgba(accent, 0.55)
      }
    }

    const store = { desired: null, saved: null, hydrated: false, interacted: false }
    const listeners = new Set()

    function snapshot() {
      return { desired: store.desired, saved: store.saved, hydrated: store.hydrated }
    }

    function emit() {
      for (const listener of Array.from(listeners)) {
        try { listener() } catch (error) {}
      }
    }

    function subscribe(listener) {
      listeners.add(listener)
      return function () { listeners.delete(listener) }
    }

    function trimLeadingSlashes(value) {
      let text = String(value || '')
      while (text.charAt(0) === '/') text = text.slice(1)
      return text
    }

    function endpoint(path) {
      const relative = 'vscode-themes/' + trimLeadingSlashes(path)
      if (typeof document === 'undefined') return '/' + relative
      const url = new URL(relative, document.baseURI)
      return url.pathname + url.search
    }

    function readCache() {
      try {
        if (typeof localStorage === 'undefined') return undefined
        const raw = localStorage.getItem(CACHE_KEY)
        if (!raw) return undefined
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || !('themeId' in parsed)) return undefined
        if (parsed.themeId === null) return null
        return typeof parsed.themeId === 'string' && THEME_MAP.has(parsed.themeId) ? parsed.themeId : undefined
      } catch (error) {
        return undefined
      }
    }

    function writeCache(themeId) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(CACHE_KEY, JSON.stringify({ themeId: themeId, savedAt: Date.now() }))
      } catch (error) {}
    }

    async function requestPreference(themeId) {
      const response = await fetch(endpoint('api/preference'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ themeId: themeId })
      })
      if (!response.ok) {
        let message = 'HTTP ' + response.status
        try {
          const payload = await response.json()
          if (payload && payload.error) message = payload.error
        } catch (error) {}
        throw new Error(message)
      }
      return response.json()
    }

    function registerThemes(theme) {
      const disposers = []
      for (const definition of THEMES) {
        try {
          disposers.push(theme.register({
            id: definition.id,
            colorScheme: 'dark',
            tokens: buildTokens(definition)
          }))
        } catch (error) {
          console.warn('[vscode-themes] 主题注册失败：' + definition.id, error)
        }
      }
      return function () {
        for (const dispose of disposers) {
          try { dispose() } catch (error) {}
        }
      }
    }

    const styles = {
      row: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '16px 0',
        borderBottom: '0.5px solid var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12))'
      },
      text: {
        flex: '1 1 240px',
        minWidth: '220px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        paddingRight: '24px'
      },
      title: {
        fontSize: '14px',
        fontWeight: 400,
        lineHeight: '22px',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)'
      },
      desc: {
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-caption, #81858C)'
      },
      controls: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flex: '0 1 auto',
        flexWrap: 'wrap'
      },
      select: {
        appearance: 'none',
        WebkitAppearance: 'none',
        height: '36px',
        minWidth: '196px',
        maxWidth: '260px',
        padding: '0 32px 0 12px',
        border: 'none',
        borderRadius: 'var(--dsw-radius-md, 8px)',
        background: 'var(--dsw-alias-bg-module-platform, #353638)',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)',
        font: 'inherit',
        fontSize: '14px',
        lineHeight: '22px',
        cursor: 'pointer',
        outline: 'none',
        backgroundImage: 'url(data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2212%22%20height=%2212%22%20viewBox=%220%200%2012%2012%22%3E%3Cpath%20d=%22M3%204.5%206%207.5%209%204.5%22%20fill=%22none%22%20stroke=%22%238B919C%22%20stroke-width=%221.4%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22/%3E%3C/svg%3E)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 10px center',
        backgroundSize: '12px 12px'
      },
      save: {
        height: '36px',
        padding: '0 18px',
        border: 'none',
        borderRadius: 'var(--dsw-radius-md, 8px)',
        background: 'var(--dsw-alias-button-primary-fill, #F9FAFB)',
        color: 'var(--dsw-alias-label-primary-foreground, #151517)',
        font: 'inherit',
        fontSize: '14px',
        fontWeight: 500,
        lineHeight: '22px',
        cursor: 'pointer'
      },
      saveDisabled: {
        opacity: 0.45,
        cursor: 'default'
      },
      status: {
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-caption, #81858C)',
        minWidth: '36px'
      },
      statusError: {
        color: 'var(--dsw-alias-state-error-primary, #F25A5A)'
      }
    }

    function apply(ctx) {
      const theme = ctx.theme || ctx.get('theme')
      if (!theme || typeof theme.register !== 'function') return
      const slots = ctx.slots || ctx.get('slots')

      const disposeThemes = registerThemes(theme)
      const current = theme.getTheme()
      const baseline = current && BUILTIN.has(current.preference) ? current.preference : 'system'

      const originalSetTheme = theme.setTheme
      let canWrap = false
      let lastIntent = null
      try {
        theme.setTheme = function (id) {
          lastIntent = id
          return originalSetTheme.call(theme, id)
        }
        canWrap = true
      } catch (error) {
        canWrap = false
      }

      function applyTheme(id) {
        lastIntent = id
        try {
          originalSetTheme.call(theme, id)
        } catch (error) {
          console.warn('[vscode-themes] 主题切换失败：' + id, error)
        }
      }

      // 用户主动选回浅色 / 深色 / 跟随系统时，撤掉第三方主题并清空持久化偏好。
      function settleBuiltin() {
        if (!store.desired) return
        store.desired = null
        store.saved = null
        writeCache(null)
        emit()
        requestPreference(null).catch(function (error) {
          console.warn('[vscode-themes] 清除主题偏好失败', error)
        })
      }

      function onThemeChange() {
        if (!store.desired) return
        let preference = null
        try {
          const state = theme.getTheme()
          preference = state && state.preference
        } catch (error) {
          return
        }
        if (!preference || preference === store.desired) return
        if (!BUILTIN.has(preference)) return
        if (lastIntent === preference) {
          settleBuiltin()
          return
        }
        // 设置作用域同步（如改字号）会把偏好重置成持久化的浅色 / 深色 / 跟随系统，这里重施用户选中的主题。
        if (!canWrap) return
        applyTheme(store.desired)
      }

      let offChange = null
      try {
        offChange = ctx.on('theme/change', onThemeChange)
      } catch (error) {
        offChange = null
      }

      const cached = readCache()
      if (typeof cached === 'string') {
        store.desired = cached
        store.saved = cached
        applyTheme(cached)
      }

      void (async function hydrate() {
        try {
          const response = await fetch(endpoint('api/preference'), {
            headers: { accept: 'application/json' },
            cache: 'no-store'
          })
          if (!response.ok) return
          const payload = await response.json()
          const hostId = payload && typeof payload.themeId === 'string' && THEME_MAP.has(payload.themeId) ? payload.themeId : null
          store.hydrated = true
          if (store.interacted) {
            emit()
            return
          }
          if (hostId) {
            store.saved = hostId
            if (store.desired !== hostId) {
              store.desired = hostId
              applyTheme(hostId)
            }
            writeCache(hostId)
            emit()
            return
          }
          store.saved = null
          if (typeof cached === 'string') {
            // 宿主没有已保存主题时，以宿主为准退回启动时的内置偏好。
            store.desired = null
            writeCache(null)
            applyTheme(baseline)
            emit()
          } else {
            emit()
          }
        } catch (error) {
          // 宿主路由不可用时保留本地预览，设置页仍可操作。
        }
      })()

      function ThemeRow() {
        const [state, setState] = useState(snapshot())
        const [status, setStatus] = useState(null)

        useEffect(function () {
          return subscribe(function () { setState(snapshot()) })
        }, [])

        const desired = state.desired
        const saved = state.saved
        const saving = status === 'saving'
        let statusText = ''
        if (saving) statusText = '保存中…'
        else if (status === 'error') statusText = '保存失败，请重试'
        else if (!desired) statusText = ''
        else if (saved === desired) statusText = '已保存'
        else statusText = '未保存'

        function onChange(event) {
          const id = event && event.target ? event.target.value : ''
          if (!id || !THEME_MAP.has(id)) return
          store.interacted = true
          store.desired = id
          applyTheme(id)
          setStatus(null)
          emit()
        }

        function onSave() {
          if (!desired || saving) return
          const target = desired
          applyTheme(target)
          setStatus('saving')
          requestPreference(target).then(function () {
            store.saved = target
            writeCache(target)
            setStatus(null)
            emit()
          }).catch(function (error) {
            console.warn('[vscode-themes] 保存主题偏好失败', error)
            setStatus('error')
          })
        }

        const disabled = !desired || saving
        return h('div', { style: styles.row },
          h('div', { style: styles.text },
            h('div', { style: styles.title }, '配色')
          ),
          h('div', { style: styles.controls },
            h('select', {
              value: desired || '',
              onChange: onChange,
              style: styles.select,
              title: '选择主题',
              'aria-label': '配色'
            },
              h('option', { value: '', disabled: true }, '选择主题…'),
              THEMES.map(function (item) {
                return h('option', { key: item.id, value: item.id }, item.name)
              })
            ),
            h('button', {
              type: 'button',
              onClick: onSave,
              disabled: disabled,
              style: Object.assign({}, styles.save, disabled ? styles.saveDisabled : null)
            }, '保存'),
            statusText ? h('span', { style: status === 'error' ? Object.assign({}, styles.status, styles.statusError) : styles.status }, statusText) : null
          )
        )
      }

      if (slots && typeof slots.register === 'function') {
        const registerRow = function () {
          return slots.register({ name: SETTINGS_SLOT, id: ROW_ID, order: ROW_ORDER }, ThemeRow)
        }
        let offRow = null
        try {
          offRow = typeof slots.inject === 'function' ? slots.inject(SETTINGS_SLOT, registerRow) : registerRow()
        } catch (error) {
          console.warn('[vscode-themes] 设置行注册失败', error)
        }
        if (typeof ctx.effect === 'function') {
          ctx.effect(function () {
            return function () {
              if (typeof offRow === 'function') {
                try { offRow() } catch (error) {}
              }
            }
          }, 'vscode-themes: settings row')
        }
      }

      if (typeof ctx.effect === 'function') {
        ctx.effect(function () {
          return function () {
            if (canWrap) {
              try { theme.setTheme = originalSetTheme } catch (error) {}
            }
            if (typeof offChange === 'function') {
              try { offChange() } catch (error) {}
            } else if (offChange && typeof offChange.dispose === 'function') {
              try { offChange.dispose() } catch (error) {}
            }
            disposeThemes()
          }
        }, 'vscode-themes: theme guard')
      }
    }

    exports.apply = apply
    exports.inject = ['theme', 'slots']
    exports.__internals = {
      THEMES: THEMES,
      buildTokens: buildTokens,
      parseHex: parseHex,
      mix: mix,
      luminance: luminance,
      contrast: contrast,
      endpoint: endpoint
    }
    return exports
  }
})
