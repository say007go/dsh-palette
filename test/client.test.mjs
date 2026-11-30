import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8')
let definition = null
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value
    }
  }
}
new Function('window', source)(globalThis.window)
const stubReact = {
  createElement(type, props, ...children) { return { type, props, children } },
  useState(initial) { return [initial, function () {}] },
  useEffect() {}
}
const client = definition.factory(function (name) {
  if (name === 'react') return stubReact
  throw new Error('unexpected module: ' + name)
})

const EXPECTED_DARK_NAMES = [
  'Ayu Dark', 'Ayu Mirage', 'Catppuccin Mocha', 'Everforest Dark', 'GitHub Dark',
  'GitHub Dark Dimmed', 'GitHub Dark High Contrast', 'Gruvbox Dark Soft', 'Horizon',
  'Kanagawa Wave', 'Material Palenight', 'Nord', 'Rosé Pine Moon', 'Solarized Dark',
  'Tokyo Night Moon', 'Tokyo Night Night', 'Tokyo Night Storm'
]
const EXPECTED_LIGHT_NAMES = [
  'Ayu Light', 'Catppuccin Latte', 'Everforest Light', 'GitHub Light',
  'GitHub Light High Contrast', 'Gruvbox Light', 'Kanagawa Lotus', 'Material Lighter',
  'Nord Light', 'Rosé Pine Dawn', 'Solarized Light', 'Tokyo Night Day'
]

function textOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  return (node.children || []).map(textOf).join('')
}

function flush() {
  return new Promise(function (resolve) { setTimeout(resolve, 20) })
}

test('module id matches the package id', function () {
  assert.equal(definition.id, 'dsh-vscode-themes')
  assert.equal(typeof client.apply, 'function')
  assert.deepEqual(client.inject, ['theme', 'slots'])
})

test('ships 17 dark and 12 light VS Code themes in display order', function () {
  const internals = client.__internals
  assert.equal(internals.DARK_THEMES.length, 17)
  assert.equal(internals.LIGHT_THEMES.length, 12)
  assert.equal(internals.THEMES.length, 29)
  assert.deepEqual(internals.DARK_THEMES.map(function (theme) { return theme.name }), EXPECTED_DARK_NAMES)
  assert.deepEqual(internals.LIGHT_THEMES.map(function (theme) { return theme.name }), EXPECTED_LIGHT_NAMES)
  for (const theme of internals.DARK_THEMES) assert.equal(theme.scheme, 'dark')
  for (const theme of internals.LIGHT_THEMES) assert.equal(theme.scheme, 'light')
  const ids = internals.THEMES.map(function (theme) { return theme.id })
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]{0,47}$/)
})

test('pairs every theme with an opposite-scheme companion', function () {
  const internals = client.__internals
  const darkIds = new Set(internals.DARK_THEMES.map(function (theme) { return theme.id }))
  const lightIds = new Set(internals.LIGHT_THEMES.map(function (theme) { return theme.id }))
  for (const theme of internals.DARK_THEMES) {
    const light = internals.LIGHT_FOR_DARK[theme.id]
    assert.ok(lightIds.has(light), theme.id + ' has no light pair')
  }
  for (const theme of internals.LIGHT_THEMES) {
    const dark = internals.DARK_FOR_LIGHT[theme.id]
    assert.ok(darkIds.has(dark), theme.id + ' has no dark pair')
  }
  assert.deepEqual(internals.pairForTheme('nord'), { darkThemeId: 'nord', lightThemeId: 'nord-light' })
  assert.deepEqual(internals.pairForTheme('github-light-high-contrast'), {
    darkThemeId: 'github-dark-high-contrast',
    lightThemeId: 'github-light-high-contrast'
  })
  assert.deepEqual(internals.pairForTheme('horizon'), { darkThemeId: 'horizon', lightThemeId: 'github-light' })
  assert.deepEqual(internals.pairForTheme('unknown'), {
    darkThemeId: internals.DEFAULT_DARK,
    lightThemeId: internals.DEFAULT_LIGHT
  })
})

test('normalizes preferences and resolves the active scheme', function () {
  const internals = client.__internals
  const defaults = { darkThemeId: internals.DEFAULT_DARK, lightThemeId: internals.DEFAULT_LIGHT }
  assert.equal(internals.normalizePreference(null), null)
  assert.equal(internals.normalizePreference('nord'), null)
  assert.deepEqual(internals.normalizePreference({ themeId: 'nord' }), Object.assign({ mode: 'manual', themeId: 'nord' }, defaults))
  assert.deepEqual(internals.normalizePreference({ mode: 'system', themeId: 'nord' }), Object.assign({ mode: 'system', themeId: null }, defaults))
  assert.deepEqual(internals.normalizePreference({
    mode: 'system', themeId: 'nord', darkThemeId: 'nord', lightThemeId: 'nord-light'
  }), { mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' })
  assert.deepEqual(internals.normalizePreference({
    mode: 'manual', themeId: 'nord', darkThemeId: 'Bad Id', lightThemeId: '../escape'
  }), Object.assign({ mode: 'manual', themeId: 'nord' }, defaults))
  assert.equal(internals.normalizePreference({ mode: 'manual' }), null)
  const preference = { mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' }
  assert.equal(internals.resolvePreferenceTheme(preference, 'dark'), 'nord')
  assert.equal(internals.resolvePreferenceTheme(preference, 'light'), 'nord-light')
  assert.equal(internals.resolvePreferenceTheme({ mode: 'manual', themeId: 'nord', darkThemeId: 'nord', lightThemeId: 'nord-light' }, 'light'), 'nord')
  assert.equal(internals.resolvePreferenceTheme(null, 'dark'), null)
  assert.equal(internals.samePreference(preference, Object.assign({}, preference)), true)
  assert.equal(internals.samePreference(preference, Object.assign({}, preference, { mode: 'manual' })), false)
})

test('every theme derives the same complete, resolvable token set', function () {
  const internals = client.__internals
  const documented = [
    '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2',
    '--dsw-alias-bg-overlay', '--dsw-alias-border-l1', '--dsw-alias-border-l2',
    '--dsw-alias-brand-primary', '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
    '--dsw-alias-state-error-primary', '--dsw-alias-state-idle-primary',
    '--dsw-alias-state-success-primary', '--dsw-alias-state-warn-primary',
    '--dsw-specific-sidebar-fill'
  ]
  const baseline = Object.keys(internals.buildTokens(internals.THEMES[0])).sort()
  assert.ok(baseline.length >= 170, 'expected at least 170 tokens, got ' + baseline.length)
  for (const theme of internals.THEMES) {
    const tokens = internals.buildTokens(theme)
    assert.deepEqual(Object.keys(tokens).sort(), baseline, theme.id + ' token set differs')
    for (const name of documented) {
      assert.equal(typeof tokens[name], 'string', theme.id + ' missing ' + name)
      assert.ok(tokens[name].length > 0, theme.id + ' empty ' + name)
    }
    for (const [name, value] of Object.entries(tokens)) {
      assert.equal(typeof value, 'string', theme.id + ' token ' + name)
      assert.ok(/^#[0-9A-Fa-f]{6}$/.test(value) || value.indexOf('rgba(') === 0, theme.id + ' bad color for ' + name + ': ' + value)
    }
  }
})

test('body and secondary text stay readable for dark and light themes', function () {
  const internals = client.__internals
  for (const theme of internals.THEMES) {
    const tokens = internals.buildTokens(theme)
    const body = internals.contrast(theme.fg, theme.bg)
    assert.ok(body >= 4.5, theme.id + ' body contrast ' + body.toFixed(2))
    const secondary = internals.contrast(tokens['--dsw-alias-label-secondary'], theme.bg)
    assert.ok(secondary >= 3.5, theme.id + ' secondary contrast ' + secondary.toFixed(2))
  }
})

test('hex helpers and endpoint behave', function () {
  const internals = client.__internals
  assert.deepEqual(internals.parseHex('#1E1E2E'), { r: 30, g: 30, b: 46 })
  assert.deepEqual(internals.parseHex('#ABC'), { r: 170, g: 187, b: 204 })
  assert.equal(internals.mix('#000000', '#FFFFFF', 0.5), '#808080')
  assert.equal(internals.luminance('#FFFFFF'), 1)
  assert.equal(internals.endpoint('api/preference'), '/vscode-themes/api/preference')
})

test('settings rows render and switching saves immediately', async function () {
  const originalFetch = globalThis.fetch
  const originalMatchMedia = globalThis.window.matchMedia
  const calls = []
  let isDark = true
  let mediaListener = null
  const media = {
    get matches() { return isDark },
    addEventListener(name, listener) {
      assert.equal(name, 'change')
      mediaListener = listener
    },
    removeEventListener() {}
  }
  globalThis.window.matchMedia = function () { return media }
  globalThis.fetch = async function (url, options) {
    const method = options && options.method ? options.method : 'GET'
    const body = options && options.body ? options.body : null
    calls.push({ url: String(url), method: method, body: body })
    if (method === 'POST') {
      const preference = JSON.parse(body)
      return { ok: true, status: 200, json: async function () { return { ok: true, preference: preference } } }
    }
    return { ok: true, status: 200, json: async function () { return { ok: true, preference: null } } }
  }
  try {
    const registered = []
    const rows = new Map()
    const theme = {
      last: null,
      register(definitionValue) {
        registered.push(definitionValue)
        return function () {}
      },
      getTheme() { return { preference: 'dark' } },
      setTheme(id) { this.last = id }
    }
    const slots = {
      inject(name, callback) {
        assert.equal(name, 'settings.general.item')
        callback()
        return function () {}
      },
      register(meta, component) {
        rows.set(meta.id, component)
        return function () {}
      }
    }
    client.apply({
      theme: theme,
      slots: slots,
      on() { return function () {} },
      effect() {}
    })

    assert.equal(rows.size, 2)
    assert.equal(typeof rows.get('vscode-themes'), 'function')
    assert.equal(typeof rows.get('vscode-themes-system'), 'function')
    assert.equal(registered.length, 29)
    assert.equal(registered.filter(function (item) { return item.colorScheme === 'dark' }).length, 17)
    assert.equal(registered.filter(function (item) { return item.colorScheme === 'light' }).length, 12)

    let tree = rows.get('vscode-themes')()
    assert.equal(tree.type, 'div')
    assert.ok(textOf(tree).indexOf('配色') >= 0)
    let controls = tree.children[1]
    let toggle = controls.children[0]
    assert.equal(toggle.props.role, 'switch')
    assert.equal(toggle.props['aria-checked'], false)
    let select = controls.children.find(function (child) { return child && child.type === 'select' })
    assert.ok(select, 'no theme select rendered')
    assert.equal(select.props.value, '')
    assert.equal(select.children.length, 3)
    assert.equal(controls.children.some(function (child) { return child && child.type === 'button' && textOf(child) === '保存' }), false, 'save button should not always be visible')

    let systemTree = rows.get('vscode-themes-system')()
    let labels = systemTree.children[1].children.filter(function (child) { return child && child.type === 'label' })
    assert.equal(labels.length, 2)
    assert.equal(labels[0].children[1].props.value, 'tokyo-night-storm')
    assert.equal(labels[1].children[1].props.value, 'tokyo-night-day')
    assert.equal(labels[0].children[1].props.disabled, true)

    select.props.onChange({ target: { value: 'nord' } })
    await flush()
    assert.equal(theme.last, 'nord')
    let posts = calls.filter(function (call) { return call.method === 'POST' })
    assert.equal(posts.length, 1)
    assert.deepEqual(JSON.parse(posts[0].body), {
      mode: 'manual', themeId: 'nord', darkThemeId: 'tokyo-night-storm', lightThemeId: 'tokyo-night-day'
    })

    tree = rows.get('vscode-themes')()
    toggle = tree.children[1].children[0]
    toggle.props.onClick()
    await flush()
    assert.equal(theme.last, 'nord')
    posts = calls.filter(function (call) { return call.method === 'POST' })
    assert.equal(posts.length, 2)
    assert.deepEqual(JSON.parse(posts[1].body), {
      mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light'
    })

    tree = rows.get('vscode-themes')()
    assert.equal(tree.children[1].children[0].props['aria-checked'], true)
    assert.equal(tree.children[1].children.some(function (child) { return child && child.type === 'select' }), false)

    systemTree = rows.get('vscode-themes-system')()
    labels = systemTree.children[1].children.filter(function (child) { return child && child.type === 'label' })
    assert.equal(labels[0].children[1].props.value, 'nord')
    assert.equal(labels[1].children[1].props.value, 'nord-light')
    assert.equal(labels[0].children[1].props.disabled, false)

    labels[1].children[1].props.onChange({ target: { value: 'solarized-light' } })
    await flush()
    posts = calls.filter(function (call) { return call.method === 'POST' })
    assert.equal(posts.length, 3)
    assert.deepEqual(JSON.parse(posts[2].body), {
      mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'solarized-light'
    })

    isDark = false
    assert.equal(typeof mediaListener, 'function')
    mediaListener()
    assert.equal(theme.last, 'solarized-light')
    isDark = true
    mediaListener()
    assert.equal(theme.last, 'nord')
  } finally {
    globalThis.fetch = originalFetch
    if (originalMatchMedia === undefined) delete globalThis.window.matchMedia
    else globalThis.window.matchMedia = originalMatchMedia
  }
})
