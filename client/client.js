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

    // VS Code 市场精选的低饱和深色主题；浅色主题随后补充。
    const DARK_THEMES = [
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

    for (const theme of DARK_THEMES) theme.scheme = 'dark'

    const LIGHT_THEMES = [
      { id: 'ayu-light', name: 'Ayu Light', bg: '#FAFAFA', bg1: '#F3F4F5', bg2: '#E7E8E9', fg: '#5C6166', muted: '#8A9199', accent: '#FA8D3E', red: '#F07171', green: '#86B300', yellow: '#F2AE49', purple: '#A37ACC' },
      { id: 'catppuccin-latte', name: 'Catppuccin Latte', bg: '#EFF1F5', bg1: '#E6E9EF', bg2: '#DCE0E8', fg: '#4C4F69', muted: '#6C6F85', accent: '#1E66F5', red: '#D20F39', green: '#40A02B', yellow: '#DF8E1D', purple: '#8839EF' },
      { id: 'everforest-light', name: 'Everforest Light', bg: '#FDF6E3', bg1: '#F4F0D9', bg2: '#EFEBD4', fg: '#5C6A72', muted: '#939F91', accent: '#8DA101', red: '#F85552', green: '#8DA101', yellow: '#DFA000', purple: '#DF69BA' },
      { id: 'github-light', name: 'GitHub Light', bg: '#FFFFFF', bg1: '#F6F8FA', bg2: '#EAEEF2', fg: '#1F2328', muted: '#656D76', accent: '#0969DA', red: '#CF222E', green: '#1A7F37', yellow: '#9A6700', purple: '#8250DF' },
      { id: 'github-light-high-contrast', name: 'GitHub Light High Contrast', bg: '#FFFFFF', bg1: '#F6F8FA', bg2: '#EAEEF2', fg: '#0A0C10', muted: '#57606A', accent: '#0349B4', red: '#A40E26', green: '#055D20', yellow: '#7D4E00', purple: '#622CBC' },
      { id: 'gruvbox-light', name: 'Gruvbox Light', bg: '#FBF1C7', bg1: '#F2E5BC', bg2: '#EBDBB2', fg: '#3C3836', muted: '#7C6F64', accent: '#B57614', red: '#9D0006', green: '#79740E', yellow: '#B57614', purple: '#8F3F71' },
      { id: 'kanagawa-lotus', name: 'Kanagawa Lotus', bg: '#F2ECBC', bg1: '#E7DBA0', bg2: '#D8CFA0', fg: '#545464', muted: '#8A8980', accent: '#CC6D00', red: '#C84053', green: '#6F894E', yellow: '#DE9800', purple: '#B35B79' },
      { id: 'material-lighter', name: 'Material Lighter', bg: '#FAFAFA', bg1: '#F5F5F5', bg2: '#EEEEEE', fg: '#455A64', muted: '#90A4AE', accent: '#F76D47', red: '#E53935', green: '#91B859', yellow: '#F6A434', purple: '#7C4DFF' },
      { id: 'nord-light', name: 'Nord Light', bg: '#ECEFF4', bg1: '#E5E9F0', bg2: '#D8DEE9', fg: '#2E3440', muted: '#4C566A', accent: '#5E81AC', red: '#BF616A', green: '#A3BE8C', yellow: '#EBCB8B', purple: '#B48EAD' },
      { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', bg: '#FAF4ED', bg1: '#F2E9E1', bg2: '#E9DDD3', fg: '#575279', muted: '#9893A5', accent: '#D7827E', red: '#B4637A', green: '#56949F', yellow: '#EA9D34', purple: '#907AA9' },
      { id: 'solarized-light', name: 'Solarized Light', bg: '#FDF6E3', bg1: '#EEE8D5', bg2: '#E4DDC8', fg: '#586E75', muted: '#93A1A1', accent: '#268BD2', red: '#DC322F', green: '#859900', yellow: '#B58900', purple: '#6C71C4' },
      { id: 'tokyo-night-day', name: 'Tokyo Night Day', bg: '#E1E2E7', bg1: '#D9DAE0', bg2: '#C4C8DA', fg: '#3760BF', muted: '#8990B3', accent: '#2E7DE9', red: '#F52A65', green: '#587539', yellow: '#8C6C3E', purple: '#9854F1' }
    ]

    for (const theme of LIGHT_THEMES) theme.scheme = 'light'

    const THEMES = DARK_THEMES.concat(LIGHT_THEMES)
    const THEME_MAP = new Map(THEMES.map(function (theme) { return [theme.id, theme] }))
    const DARK_SET = new Set(DARK_THEMES.map(function (theme) { return theme.id }))
    const LIGHT_SET = new Set(LIGHT_THEMES.map(function (theme) { return theme.id }))
    const DEFAULT_DARK = 'tokyo-night-storm'
    const DEFAULT_LIGHT = 'tokyo-night-day'

    // 每套深色主题优先配合同家族的浅色主题；没有官方浅色时回退到观感接近的一款。
    const LIGHT_FOR_DARK = {
      'ayu-dark': 'ayu-light',
      'ayu-mirage': 'ayu-light',
      'catppuccin-mocha': 'catppuccin-latte',
      'everforest-dark': 'everforest-light',
      'github-dark': 'github-light',
      'github-dark-dimmed': 'github-light',
      'github-dark-high-contrast': 'github-light-high-contrast',
      'gruvbox-dark-soft': 'gruvbox-light',
      horizon: 'github-light',
      'kanagawa-wave': 'kanagawa-lotus',
      'material-palenight': 'material-lighter',
      nord: 'nord-light',
      'rose-pine-moon': 'rose-pine-dawn',
      'solarized-dark': 'solarized-light',
      'tokyo-night-moon': 'tokyo-night-day',
      'tokyo-night-night': 'tokyo-night-day',
      'tokyo-night-storm': 'tokyo-night-day'
    }

    const DARK_FOR_LIGHT = {
      'ayu-light': 'ayu-dark',
      'catppuccin-latte': 'catppuccin-mocha',
      'everforest-light': 'everforest-dark',
      'github-light': 'github-dark',
      'github-light-high-contrast': 'github-dark-high-contrast',
      'gruvbox-light': 'gruvbox-dark-soft',
      'kanagawa-lotus': 'kanagawa-wave',
      'material-lighter': 'material-palenight',
      'nord-light': 'nord',
      'rose-pine-dawn': 'rose-pine-moon',
      'solarized-light': 'solarized-dark',
      'tokyo-night-day': 'tokyo-night-storm'
    }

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
      const lightSurface = luminance(bg) > 0.5
      const secondary = mix(fg, bg, lightSurface ? 0.12 : 0.2)
      const tertiary = mix(fg, bg, lightSurface ? 0.3 : 0.36)
      const caption = mix(fg, bg, lightSurface ? 0.46 : 0.52)
      const dimmed = mix(fg, bg, lightSurface ? 0.66 : 0.7)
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

    const store = {
      mode: 'manual',
      themeId: null,
      darkThemeId: DEFAULT_DARK,
      lightThemeId: DEFAULT_LIGHT,
      desired: null,
      saved: null,
      status: null,
      hydrated: false,
      interacted: false
    }
    const listeners = new Set()

    function snapshot() {
      return {
        mode: store.mode,
        themeId: store.themeId,
        darkThemeId: store.darkThemeId,
        lightThemeId: store.lightThemeId,
        desired: store.desired,
        saved: store.saved,
        status: store.status,
        hydrated: store.hydrated
      }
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

    function normalizePreference(value) {
      if (!value || typeof value !== 'object') return null
      const mode = value.mode === 'system' ? 'system' : 'manual'
      const themeId = typeof value.themeId === 'string' && THEME_MAP.has(value.themeId) ? value.themeId : null
      const darkThemeId = typeof value.darkThemeId === 'string' && DARK_SET.has(value.darkThemeId) ? value.darkThemeId : DEFAULT_DARK
      const lightThemeId = typeof value.lightThemeId === 'string' && LIGHT_SET.has(value.lightThemeId) ? value.lightThemeId : DEFAULT_LIGHT
      if (mode === 'system') {
        return { mode: 'system', themeId: null, darkThemeId: darkThemeId, lightThemeId: lightThemeId }
      }
      if (!themeId) return null
      return { mode: 'manual', themeId: themeId, darkThemeId: darkThemeId, lightThemeId: lightThemeId }
    }

    function makePreference(mode, themeId, darkThemeId, lightThemeId) {
      if (mode === 'system') return { mode: 'system', themeId: null, darkThemeId: darkThemeId, lightThemeId: lightThemeId }
      if (!themeId) return null
      return { mode: 'manual', themeId: themeId, darkThemeId: darkThemeId, lightThemeId: lightThemeId }
    }

    function samePreference(first, second) {
      if (!first || !second) return first === second
      return first.mode === second.mode &&
        first.themeId === second.themeId &&
        first.darkThemeId === second.darkThemeId &&
        first.lightThemeId === second.lightThemeId
    }

    function currentPreference() {
      return makePreference(store.mode, store.themeId, store.darkThemeId, store.lightThemeId)
    }

    function preferenceOfState(state) {
      return makePreference(state.mode, state.themeId, state.darkThemeId, state.lightThemeId)
    }

    function currentScheme() {
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        }
      } catch (error) {}
      return 'dark'
    }

    function resolvePreferenceTheme(preference, scheme) {
      if (!preference) return null
      if (preference.mode === 'system') return scheme === 'light' ? preference.lightThemeId : preference.darkThemeId
      return preference.themeId
    }

    function pairForTheme(themeId) {
      if (themeId && LIGHT_SET.has(themeId)) {
        return { darkThemeId: DARK_FOR_LIGHT[themeId] || DEFAULT_DARK, lightThemeId: themeId }
      }
      if (themeId && DARK_SET.has(themeId)) {
        return { darkThemeId: themeId, lightThemeId: LIGHT_FOR_DARK[themeId] || DEFAULT_LIGHT }
      }
      return { darkThemeId: DEFAULT_DARK, lightThemeId: DEFAULT_LIGHT }
    }

    function readCache() {
      try {
        if (typeof localStorage === 'undefined') return undefined
        const raw = localStorage.getItem(CACHE_KEY)
        if (!raw) return undefined
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return undefined
        if (!('themeId' in parsed) && !('mode' in parsed) && !('darkThemeId' in parsed)) return undefined
        return normalizePreference(parsed)
      } catch (error) {
        return undefined
      }
    }

    function writeCache(preference) {
      try {
        if (typeof localStorage === 'undefined') return
        const payload = preference ? {
          mode: preference.mode,
          themeId: preference.themeId,
          darkThemeId: preference.darkThemeId,
          lightThemeId: preference.lightThemeId,
          savedAt: Date.now()
        } : { themeId: null, savedAt: Date.now() }
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
      } catch (error) {}
    }

    async function requestPreference(preference) {
      const response = await fetch(endpoint('api/preference'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(preference || { themeId: null })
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
            colorScheme: definition.scheme === 'light' ? 'light' : 'dark',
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
        flexWrap: 'nowrap',
        gap: '16px',
        padding: '16px 0',
        borderBottom: '0.5px solid var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12))'
      },
      text: {
        flex: '1 1 auto',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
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
        flex: '0 0 auto',
        flexWrap: 'nowrap'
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
      pairSelect: {
        minWidth: '150px',
        maxWidth: '170px'
      },
      selectDisabled: {
        opacity: 0.5,
        cursor: 'default'
      },
      switchTrack: function (on) {
        return {
          position: 'relative',
          width: '36px',
          height: '20px',
          padding: '0',
          border: 'none',
          borderRadius: '999px',
          background: on ? 'var(--dsw-alias-button-primary-fill, #4D6BFE)' : 'var(--dsw-alias-bg-module-platform, #353638)',
          cursor: 'pointer',
          flex: '0 0 auto',
          transition: 'background 0.15s'
        }
      },
      switchThumb: function (on) {
        return {
          position: 'absolute',
          top: '2px',
          left: on ? '18px' : '2px',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: on ? 'var(--dsw-alias-label-primary-foreground, #FFFFFF)' : 'var(--dsw-alias-label-caption, #81858C)',
          transition: 'left 0.15s'
        }
      },
      switchLabel: {
        fontSize: '14px',
        lineHeight: '22px',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)'
      },
      pairLabel: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px'
      },
      pairLabelText: {
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-caption, #81858C)'
      },
      retry: {
        padding: '0',
        border: 'none',
        background: 'none',
        color: 'var(--dsw-alias-label-caption, #81858C)',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: '18px',
        textDecoration: 'underline',
        cursor: 'pointer'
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
      let saveSequence = 0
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

      function adoptPreference(preference) {
        store.mode = preference ? preference.mode : 'manual'
        store.themeId = preference ? preference.themeId : null
        store.darkThemeId = preference ? preference.darkThemeId : DEFAULT_DARK
        store.lightThemeId = preference ? preference.lightThemeId : DEFAULT_LIGHT
        store.saved = preference
        store.status = null
        const target = resolvePreferenceTheme(preference, currentScheme())
        store.desired = target
        if (target) applyTheme(target)
        return target
      }

      // 用户主动选回浅色 / 深色 / 跟随系统时，撤掉第三方主题并清空持久化偏好。
      function settleBuiltin() {
        if (!store.desired) return
        saveSequence += 1
        store.mode = 'manual'
        store.themeId = null
        store.desired = null
        store.saved = null
        store.status = null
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
        // 设置作用域同步（如改字号）会把偏好重置成持久化的浅色 / 深色 / 跟随系统，这里重施当前主题。
        if (!canWrap) return
        if (store.mode === 'system') {
          const target = resolvePreferenceTheme(currentPreference(), currentScheme())
          if (target && target !== store.desired) {
            store.desired = target
            applyTheme(target)
          } else {
            applyTheme(store.desired)
          }
          return
        }
        applyTheme(store.desired)
      }

      let offChange = null
      try {
        offChange = ctx.on('theme/change', onThemeChange)
      } catch (error) {
        offChange = null
      }

      function onSystemSchemeChange() {
        if (store.mode !== 'system') return
        const target = resolvePreferenceTheme(currentPreference(), currentScheme())
        if (!target || target === store.desired) return
        store.desired = target
        applyTheme(target)
        emit()
      }

      let offMedia = null
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          const media = window.matchMedia('(prefers-color-scheme: dark)')
          if (media && typeof media.addEventListener === 'function') {
            media.addEventListener('change', onSystemSchemeChange)
            offMedia = function () {
              try { media.removeEventListener('change', onSystemSchemeChange) } catch (error) {}
            }
          } else if (media && typeof media.addListener === 'function') {
            media.addListener(onSystemSchemeChange)
            offMedia = function () {
              try { media.removeListener(onSystemSchemeChange) } catch (error) {}
            }
          }
        }
      } catch (error) {
        offMedia = null
      }

      const cached = readCache()
      if (cached) adoptPreference(cached)

      void (async function hydrate() {
        try {
          const response = await fetch(endpoint('api/preference'), {
            headers: { accept: 'application/json' },
            cache: 'no-store'
          })
          if (!response.ok) return
          const payload = await response.json()
          const hostPreference = normalizePreference(
            payload && payload.preference !== undefined ? payload.preference : payload
          )
          store.hydrated = true
          if (store.interacted) {
            emit()
            return
          }
          if (hostPreference) {
            adoptPreference(hostPreference)
            writeCache(hostPreference)
            emit()
            return
          }
          store.saved = null
          if (cached) {
            // 宿主没有已保存偏好时，以宿主为准退回启动时的内置偏好。
            store.mode = 'manual'
            store.themeId = null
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

      function persistPreference() {
        const preference = currentPreference()
        const seq = ++saveSequence
        store.status = 'saving'
        emit()
        requestPreference(preference).then(function () {
          if (seq !== saveSequence) return
          store.saved = preference
          writeCache(preference)
          store.status = null
          emit()
        }).catch(function (error) {
          if (seq !== saveSequence) return
          console.warn('[vscode-themes] 保存主题偏好失败', error)
          store.status = 'error'
          emit()
        })
      }

      function setMode(nextMode) {
        store.interacted = true
        if (nextMode === 'system') {
          const pair = pairForTheme(store.themeId || store.desired)
          store.mode = 'system'
          store.themeId = null
          store.darkThemeId = pair.darkThemeId
          store.lightThemeId = pair.lightThemeId
          store.desired = resolvePreferenceTheme(currentPreference(), currentScheme())
        } else {
          const currentId = store.desired || store.darkThemeId
          store.mode = 'manual'
          store.themeId = currentId
          store.desired = currentId
        }
        if (store.desired) applyTheme(store.desired)
        emit()
        persistPreference()
      }

      function selectTheme(id) {
        if (!id || !THEME_MAP.has(id)) return
        store.interacted = true
        store.mode = 'manual'
        store.themeId = id
        store.desired = id
        applyTheme(id)
        emit()
        persistPreference()
      }

      function selectPair(kind, id) {
        if (kind === 'dark') {
          if (!DARK_SET.has(id)) return
          store.darkThemeId = id
        } else {
          if (!LIGHT_SET.has(id)) return
          store.lightThemeId = id
        }
        store.interacted = true
        if (store.mode === 'system') {
          const target = resolvePreferenceTheme(currentPreference(), currentScheme())
          if (target && target !== store.desired) {
            store.desired = target
            applyTheme(target)
          }
        }
        emit()
        persistPreference()
      }

      function ThemeRow() {
        const [state, setState] = useState(snapshot())
        useEffect(function () {
          return subscribe(function () { setState(snapshot()) })
        }, [])

        const system = state.mode === 'system'
        const status = state.status
        let statusText = ''
        if (status === 'saving') statusText = '保存中…'
        else if (status === 'error') statusText = '保存失败'
        else if (state.desired && state.saved && samePreference(state.saved, preferenceOfState(state))) statusText = '已保存'
        else if (state.desired) statusText = '未保存'

        function toggleMode() {
          setMode(system ? 'manual' : 'system')
        }

        function onChange(event) {
          selectTheme(event && event.target ? event.target.value : '')
        }

        return h('div', { style: styles.row },
          h('div', { style: styles.text },
            h('div', { style: styles.title }, '配色')
          ),
          h('div', { style: styles.controls },
            h('button', {
              type: 'button',
              role: 'switch',
              'aria-checked': system,
              'aria-label': '跟随系统主题',
              title: system ? '关闭跟随系统' : '开启跟随系统，按系统深浅色切换',
              onClick: toggleMode,
              style: styles.switchTrack(system)
            }, h('span', { style: styles.switchThumb(system) })),
            h('span', { style: styles.switchLabel }, '跟随系统'),
            system ? null : h('select', {
              value: state.themeId || '',
              onChange: onChange,
              style: styles.select,
              title: '选择主题',
              'aria-label': '配色'
            },
              h('option', { value: '', disabled: true }, '选择主题…'),
              h('optgroup', { label: '深色' }, DARK_THEMES.map(function (item) {
                return h('option', { key: item.id, value: item.id }, item.name)
              })),
              h('optgroup', { label: '浅色' }, LIGHT_THEMES.map(function (item) {
                return h('option', { key: item.id, value: item.id }, item.name)
              }))
            ),
            statusText ? h('span', { style: status === 'error' ? Object.assign({}, styles.status, styles.statusError) : styles.status }, statusText) : null,
            status === 'error' ? h('button', {
              type: 'button',
              onClick: persistPreference,
              style: styles.retry
            }, '重试') : null
          )
        )
      }

      function SystemRow() {
        const [state, setState] = useState(snapshot())
        useEffect(function () {
          return subscribe(function () { setState(snapshot()) })
        }, [])

        const disabled = state.mode !== 'system'
        function pairSelect(kind, value, items) {
          const label = kind === 'dark' ? '深色' : '浅色'
          return h('label', { style: styles.pairLabel },
            h('span', { style: styles.pairLabelText }, label),
            h('select', {
              value: value,
              disabled: disabled,
              onChange: function (event) {
                selectPair(kind, event && event.target ? event.target.value : '')
              },
              style: Object.assign({}, styles.select, styles.pairSelect, disabled ? styles.selectDisabled : null),
              title: kind === 'dark' ? '跟随系统时使用的深色主题' : '跟随系统时使用的浅色主题',
              'aria-label': kind === 'dark' ? '系统深色主题' : '系统浅色主题'
            }, items.map(function (item) {
              return h('option', { key: item.id, value: item.id }, item.name)
            }))
          )
        }

        return h('div', { style: styles.row },
          h('div', { style: styles.text },
            h('div', { style: styles.title }, '跟随系统主题')
          ),
          h('div', { style: styles.controls },
            pairSelect('dark', state.darkThemeId, DARK_THEMES),
            pairSelect('light', state.lightThemeId, LIGHT_THEMES)
          )
        )
      }

      const rowDisposers = []
      const registerRow = function (id, order, component) {
        try {
          const off = slots.register({ name: SETTINGS_SLOT, id: id, order: order }, component)
          if (typeof off === 'function') rowDisposers.push(off)
        } catch (error) {
          console.warn('[vscode-themes] 设置行注册失败：' + id, error)
        }
      }
      const registerRows = function () {
        registerRow(ROW_ID, ROW_ORDER, ThemeRow)
        registerRow(ROW_ID + '-system', ROW_ORDER + 1, SystemRow)
      }
      let offRows = null
      if (slots && typeof slots.register === 'function') {
        try {
          if (typeof slots.inject === 'function') {
            offRows = slots.inject(SETTINGS_SLOT, registerRows)
          } else {
            registerRows()
          }
        } catch (error) {
          console.warn('[vscode-themes] 设置行注册失败', error)
        }
        if (typeof ctx.effect === 'function') {
          ctx.effect(function () {
            return function () {
              if (typeof offRows === 'function') {
                try { offRows() } catch (error) {}
              }
              for (const off of rowDisposers) {
                try { off() } catch (error) {}
              }
            }
          }, 'vscode-themes: settings rows')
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
            if (typeof offMedia === 'function') {
              try { offMedia() } catch (error) {}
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
      DARK_THEMES: DARK_THEMES,
      LIGHT_THEMES: LIGHT_THEMES,
      THEME_MAP: THEME_MAP,
      LIGHT_FOR_DARK: LIGHT_FOR_DARK,
      DARK_FOR_LIGHT: DARK_FOR_LIGHT,
      DEFAULT_DARK: DEFAULT_DARK,
      DEFAULT_LIGHT: DEFAULT_LIGHT,
      buildTokens: buildTokens,
      parseHex: parseHex,
      mix: mix,
      luminance: luminance,
      contrast: contrast,
      endpoint: endpoint,
      normalizePreference: normalizePreference,
      makePreference: makePreference,
      samePreference: samePreference,
      currentPreference: currentPreference,
      preferenceOfState: preferenceOfState,
      resolvePreferenceTheme: resolvePreferenceTheme,
      pairForTheme: pairForTheme
    }
    return exports
  }
})
