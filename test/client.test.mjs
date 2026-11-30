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
const menuCalls = []
const stubPrimitives = {
  Menu(props) {
    menuCalls.push(props)
    return props.anchor
  },
  IconChevronDownOutlineRegular(props) {
    return { type: 'IconChevron', props, children: [] }
  }
}
const client = definition.factory(function (name) {
  if (name === 'react') return stubReact
  if (name === '@deepseek-ai/dsh-client-ui-primitives') return stubPrimitives
  throw new Error('unexpected module: ' + name)
})

const EXPECTED_DARK_NAMES = [
  'Ayu Dark', 'Ayu Mirage', 'Catppuccin Mocha', 'Dracula', 'Everforest Dark', 'GitHub Dark',
  'GitHub Dark Dimmed', 'GitHub Dark High Contrast', 'Gruvbox Dark Soft', 'Horizon',
  'Kanagawa Dragon', 'Kanagawa Wave', 'Material Palenight', 'Night Owl', 'Nord',
  'One Dark Pro', 'Rosé Pine', 'Rosé Pine Moon', 'Solarized Dark', 'Tokyo Night Moon',
  'Tokyo Night Night', 'Tokyo Night Storm', 'Vitesse Dark',
  'Andromeda', 'Aura', 'Cobalt2', 'Darcula', 'Monokai', 'Poimandres',
  'Shades of Purple', "SynthWave '84"
].concat([
  'Tomorrow Night', 'Oceanic Next', 'Seoul256', 'Iceberg Dark', 'Base16 Default Dark',
  'Atelier Dune Dark', 'Atelier Lakeside Dark', 'Atelier Seaside Dark', 'Grayscale Dark',
  'Nightfox', 'Duskfox', 'Zenburn', 'Base16 Ocean Dark', 'Base16 Eighties Dark',
  'Catppuccin Macchiato', 'Catppuccin Frappe',
  'Cyberpunk', 'Neon Noir', 'Vaporwave', 'Ultraviolet', 'Acid Pop', 'Synth City', 'Laser Lime', 'Cherry Bomb'
])
const EXPECTED_LIGHT_NAMES = [
  'Alucard', 'Ayu Light', 'Catppuccin Latte', 'Everforest Light', 'GitHub Light',
  'GitHub Light High Contrast', 'Gruvbox Light', 'Kanagawa Lotus', 'Material Lighter',
  'Night Owl Light', 'Nord Light', 'One Light', 'Rosé Pine Dawn', 'Solarized Light',
  'Tokyo Night Day', 'Vitesse Light',
  'Bluloco Light', 'Fleet Light', 'Min Light', 'PaperColor Light',
  'Quiet Light', 'Snazzy Light', 'Visual Studio Light', 'Xcode Light'
].concat([
  'Tomorrow', 'Oceanic Next Light', 'Seoul256 Light', 'Iceberg Light', 'Base16 Default Light',
  'Atelier Dune Light', 'Atelier Lakeside Light', 'Atelier Seaside Light', 'Grayscale Light',
  'Dayfox', 'Dawnfox', 'Zenburn Light', 'Base16 Ocean Light', 'Base16 Eighties Light',
  'Cyberpunk Light', 'Neon Pop Light', 'Vaporwave Light', 'Ultraviolet Light', 'Acid Pop Light', 'Synth City Light', 'Cherry Bomb Light'
])

function textOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  return (node.children || []).map(textOf).join('')
}

function renderTree(node) {
  if (!node || typeof node !== 'object') return node
  if (typeof node.type === 'function') return renderTree(node.type(node.props))
  return Object.assign({}, node, { children: (node.children || []).map(renderTree) })
}

function flush() {
  return new Promise(function (resolve) { setTimeout(resolve, 20) })
}

test('module id matches the package id', function () {
  assert.equal(definition.id, 'dsh-palette')
  assert.equal(typeof client.apply, 'function')
  assert.deepEqual(client.inject, ['theme', 'slots'])
})

test('ships 55 dark and 45 light editor themes in display order and four style groups', function () {
  const internals = client.__internals
  assert.equal(internals.DARK_THEMES.length, 55)
  assert.equal(internals.LIGHT_THEMES.length, 45)
  assert.equal(internals.THEMES.length, 100)
  assert.deepEqual(internals.DARK_THEMES.map(function (theme) { return theme.name }), EXPECTED_DARK_NAMES)
  assert.deepEqual(internals.LIGHT_THEMES.map(function (theme) { return theme.name }), EXPECTED_LIGHT_NAMES)
  for (const theme of internals.DARK_THEMES) assert.equal(theme.scheme, 'dark')
  for (const theme of internals.LIGHT_THEMES) assert.equal(theme.scheme, 'light')
  const ids = internals.THEMES.map(function (theme) { return theme.id })
  assert.equal(new Set(ids).size, ids.length)
  const names = internals.THEMES.map(function (theme) { return theme.name.toLowerCase() })
  assert.equal(new Set(names).size, names.length, 'theme names must be unique')
  const palettes = internals.THEMES.map(function (theme) {
    return [theme.bg, theme.bg1, theme.bg2, theme.fg, theme.muted, theme.accent, theme.red, theme.green, theme.yellow, theme.purple].join('|')
  })
  assert.equal(new Set(palettes).size, palettes.length, 'base palettes must be unique')
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]{0,47}$/)

  const groupedDark = internals.groupThemes(internals.DARK_THEMES, internals.DARK_GROUPS)
  const groupedLight = internals.groupThemes(internals.LIGHT_THEMES, internals.LIGHT_GROUPS)
  assert.deepEqual(groupedDark.map(function (group) { return group.label }), ['经典', '高饱和', '柔和', '复古'])
  assert.deepEqual(groupedLight.map(function (group) { return group.label }), ['经典', '高饱和', '柔和', '复古'])
  assert.deepEqual(groupedDark.map(function (group) { return group.themes.length }), [14, 15, 16, 10])
  assert.deepEqual(groupedLight.map(function (group) { return group.themes.length }), [13, 8, 12, 12])
  const darkGroupedIds = groupedDark.reduce(function (all, group) {
    return all.concat(group.themes.map(function (theme) { return theme.id }))
  }, [])
  const lightGroupedIds = groupedLight.reduce(function (all, group) {
    return all.concat(group.themes.map(function (theme) { return theme.id }))
  }, [])
  assert.deepEqual(darkGroupedIds.slice().sort(), internals.DARK_THEMES.map(function (theme) { return theme.id }).sort())
  assert.deepEqual(lightGroupedIds.slice().sort(), internals.LIGHT_THEMES.map(function (theme) { return theme.id }).sort())

  const darkMenuItems = internals.menuItemsFor(groupedDark)
  const lightMenuItems = internals.menuItemsFor(groupedLight)
  for (const entry of [darkMenuItems, lightMenuItems]) {
    assert.deepEqual(entry.filter(function (item) { return item.type === 'label' }).map(function (item) { return item.text }), ['经典', '高饱和', '柔和', '复古'])
    assert.equal(entry.filter(function (item) { return item.type === 'separator' }).length, 3)
  }
  assert.equal(darkMenuItems.filter(function (item) { return !item.type }).length, 55)
  assert.equal(lightMenuItems.filter(function (item) { return !item.type }).length, 45)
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
  assert.deepEqual(internals.pairForTheme('dracula'), { darkThemeId: 'dracula', lightThemeId: 'alucard' })
  assert.deepEqual(internals.pairForTheme('night-owl-light'), { darkThemeId: 'night-owl', lightThemeId: 'night-owl-light' })
  assert.deepEqual(internals.pairForTheme('one-dark-pro'), { darkThemeId: 'one-dark-pro', lightThemeId: 'one-light' })
  assert.deepEqual(internals.pairForTheme('rose-pine'), { darkThemeId: 'rose-pine', lightThemeId: 'rose-pine-dawn' })
  assert.deepEqual(internals.pairForTheme('kanagawa-dragon'), { darkThemeId: 'kanagawa-dragon', lightThemeId: 'kanagawa-lotus' })
  assert.deepEqual(internals.pairForTheme('vitesse-light'), { darkThemeId: 'vitesse-dark', lightThemeId: 'vitesse-light' })
  assert.deepEqual(internals.pairForTheme('cobalt2'), { darkThemeId: 'cobalt2', lightThemeId: 'quiet-light' })
  assert.deepEqual(internals.pairForTheme('synthwave-84'), { darkThemeId: 'synthwave-84', lightThemeId: 'snazzy-light' })
  assert.deepEqual(internals.pairForTheme('fleet-light'), { darkThemeId: 'darcula', lightThemeId: 'fleet-light' })
  assert.deepEqual(internals.pairForTheme('tomorrow-night'), { darkThemeId: 'tomorrow-night', lightThemeId: 'tomorrow' })
  assert.deepEqual(internals.pairForTheme('grayscale-light'), { darkThemeId: 'grayscale-dark', lightThemeId: 'grayscale-light' })
  assert.deepEqual(internals.pairForTheme('nightfox'), { darkThemeId: 'nightfox', lightThemeId: 'dayfox' })
  assert.deepEqual(internals.pairForTheme('dayfox'), { darkThemeId: 'nightfox', lightThemeId: 'dayfox' })
  assert.deepEqual(internals.pairForTheme('zenburn'), { darkThemeId: 'zenburn', lightThemeId: 'zenburn-light' })
  assert.deepEqual(internals.pairForTheme('catppuccin-macchiato'), {
    darkThemeId: 'catppuccin-macchiato',
    lightThemeId: 'catppuccin-latte'
  })
  assert.deepEqual(internals.pairForTheme('unknown'), {
    darkThemeId: internals.DEFAULT_DARK,
    lightThemeId: internals.DEFAULT_LIGHT
  })
})

test('normalizes paired preferences and legacy single themes', function () {
  const internals = client.__internals
  const defaults = { darkThemeId: internals.DEFAULT_DARK, lightThemeId: internals.DEFAULT_LIGHT }
  assert.equal(internals.normalizePreference(null), null)
  assert.equal(internals.normalizePreference('nord'), null)
  assert.deepEqual(internals.normalizePreference({ themeId: 'nord' }), {
    darkThemeId: 'nord', lightThemeId: 'nord-light'
  })
  assert.deepEqual(internals.normalizePreference({ mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' }), {
    darkThemeId: 'nord', lightThemeId: 'nord-light'
  })
  assert.deepEqual(internals.normalizePreference({ darkThemeId: 'nord' }), {
    darkThemeId: 'nord', lightThemeId: internals.DEFAULT_LIGHT
  })
  assert.deepEqual(internals.normalizePreference({ lightThemeId: 'nord-light' }), {
    darkThemeId: internals.DEFAULT_DARK, lightThemeId: 'nord-light'
  })
  assert.equal(internals.normalizePreference({ darkThemeId: 'Bad Id', lightThemeId: '../escape' }), null)
  assert.deepEqual(internals.normalizePreference({ darkThemeId: 'nord', lightThemeId: 'Bad Id' }), {
    darkThemeId: 'nord', lightThemeId: internals.DEFAULT_LIGHT
  })
  assert.deepEqual(internals.makePreference('nord', 'nord-light'), {
    darkThemeId: 'nord', lightThemeId: 'nord-light'
  })
  assert.deepEqual(internals.makePreference('nope', 'nope'), defaults)
  assert.equal(internals.samePreference(defaults, Object.assign({}, defaults)), true)
  assert.equal(internals.samePreference(defaults, { darkThemeId: 'nord', lightThemeId: internals.DEFAULT_LIGHT }), false)
  assert.deepEqual(internals.preferenceOfState({ darkThemeId: 'nord', lightThemeId: 'nord-light' }), {
    darkThemeId: 'nord', lightThemeId: 'nord-light'
  })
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

test('builds light and dark override pairs for every token', function () {
  const internals = client.__internals
  const overrides = internals.buildOverrides('solarized-dark', 'solarized-light')
  const darkTokens = internals.buildTokens(internals.THEME_MAP.get('solarized-dark'))
  const lightTokens = internals.buildTokens(internals.THEME_MAP.get('solarized-light'))
  assert.deepEqual(Object.keys(overrides).sort(), Object.keys(darkTokens).sort())
  for (const [name, pair] of Object.entries(overrides)) {
    assert.equal(pair.dark, darkTokens[name], name + ' dark value')
    assert.equal(pair.light, lightTokens[name], name + ' light value')
  }
  assert.equal(overrides['--dsw-alias-bg-base'].dark, '#002B36')
  assert.equal(overrides['--dsw-alias-bg-base'].light, '#FDF6E3')
  const fallback = internals.buildOverrides('unknown', 'unknown')
  assert.equal(fallback['--dsw-alias-bg-base'].dark, internals.buildTokens(internals.THEME_MAP.get(internals.DEFAULT_DARK))['--dsw-alias-bg-base'])
  assert.equal(fallback['--dsw-alias-bg-base'].light, internals.buildTokens(internals.THEME_MAP.get(internals.DEFAULT_LIGHT))['--dsw-alias-bg-base'])
})

test('all text and state tokens meet contrast targets on every surface', function () {
  const internals = client.__internals
  const textTokens = [
    '--dsw-alias-label-primary',
    '--dsw-alias-label-primary-dimmed',
    '--dsw-alias-label-primary-bluish',
    '--dsw-alias-label-secondary',
    '--dsw-alias-label-tertiary',
    '--dsw-alias-label-caption',
    '--dsw-alias-label-document-preview',
    '--dsw-alias-brand-text',
    '--dsw-alias-link',
    '--dsw-alias-trajectory-accent',
    '--dsw-alias-state-error-primary',
    '--dsw-alias-state-error-secondary',
    '--dsw-alias-state-success-primary',
    '--dsw-alias-state-success-secondary',
    '--dsw-alias-state-warn-primary',
    '--dsw-alias-state-warn-secondary',
    '--dsw-alias-state-warn-label',
    '--dsw-alias-state-idle-primary',
    '--dsw-alias-state-done-primary',
    '--dsw-alias-state-business-primary',
    '--dsw-alias-hovercard-label-primary',
    '--dsw-alias-hovercard-label-secondary',
    '--dsw-alias-hovercard-label-tertiary',
    '--dsw-alias-hovercard-state-done',
    '--dsw-alias-hovercard-state-error',
    '--dsw-alias-toast-label',
    '--dsw-alias-toast-action',
    '--dsw-alias-tooltip-label',
    '--dsw-alias-label-deep-diving',
    '--dsw-alias-json-tree-icon',
    '--dsw-alias-json-tree-keyword',
    '--dsw-alias-json-tree-number',
    '--dsw-alias-json-tree-property',
    '--dsw-alias-json-tree-string'
  ]
  const baseColors = ['bg', 'bg1', 'bg2', 'fg', 'muted', 'accent', 'red', 'green', 'yellow', 'purple']
  for (const theme of internals.THEMES) {
    for (const key of baseColors) {
      assert.match(theme[key], /^#[0-9A-Fa-f]{6}$/, theme.id + ' has an invalid ' + key)
    }
    const tokens = internals.buildTokens(theme)
    for (const surface of [theme.bg, theme.bg1, theme.bg2]) {
      for (const name of textTokens) {
        const ratio = internals.contrast(tokens[name], surface)
        assert.ok(ratio >= 4.5, theme.id + ' ' + name + ' on ' + surface + ' is ' + ratio.toFixed(2))
      }
      const dimmed = internals.contrast(tokens['--dsw-alias-label-dimmed'], surface)
      assert.ok(dimmed >= 3, theme.id + ' dimmed on ' + surface + ' is ' + dimmed.toFixed(2))
    }
    const on = tokens['--dsw-alias-label-on-color']
    const onAccent = internals.contrast(on, theme.accent)
    const onHover = internals.contrast(on, tokens['--dsw-alias-button-primary-hover'])
    assert.ok(onAccent >= 4.5, theme.id + ' on-color/accent is ' + onAccent.toFixed(2))
    assert.ok(onHover >= 4.5, theme.id + ' on-color/hover is ' + onHover.toFixed(2))
  }
})

test('hex helpers, endpoints, and null preferences behave', function () {
  const internals = client.__internals
  assert.deepEqual(internals.parseHex('#1E1E2E'), { r: 30, g: 30, b: 46 })
  assert.deepEqual(internals.parseHex('#ABC'), { r: 170, g: 187, b: 204 })
  assert.equal(internals.mix('#000000', '#FFFFFF', 0.5), '#808080')
  assert.equal(internals.luminance('#FFFFFF'), 1)
  assert.equal(internals.endpoint('api/preference'), '/dsh-palette/api/preference')
  assert.equal(internals.normalizePreference({ darkThemeId: null, lightThemeId: null }), null)
  const original = globalThis.document
  globalThis.document = { baseURI: 'http://localhost/app/index.html' }
  try {
    assert.equal(internals.endpoint('api/preference'), '/dsh-palette/api/preference')
    assert.equal(internals.endpoint('/api/health'), '/dsh-palette/api/health')
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
})

test('teardown prevents a late hydration response from overriding tokens', async function () {
  const originalFetch = globalThis.fetch
  let resolveFetch = null
  let overrides = 0
  let posts = 0
  globalThis.fetch = function () {
    return new Promise(function (resolve) { resolveFetch = resolve })
  }
  try {
    const effects = []
    const theme = {
      overrideTokens() {
        overrides += 1
        return function () {}
      }
    }
    const slots = {
      inject(name, callback) { callback(); return function () {} },
      register() { return function () {} }
    }
    client.apply({
      theme: theme,
      slots: slots,
      effect(callback) { effects.push(callback) }
    })
    assert.equal(overrides, 1)
    const teardown = effects[0]()
    teardown()
    resolveFetch({
      ok: true,
      status: 200,
      json: async function () {
        return { ok: true, preference: { darkThemeId: 'nord', lightThemeId: 'nord-light' } }
      }
    })
    await flush()
    assert.equal(overrides, 1)
    assert.equal(posts, 0)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('one paired row applies overrides and saves immediately', async function () {
  const originalFetch = globalThis.fetch
  const calls = []
  const hostPair = { darkThemeId: 'solarized-dark', lightThemeId: 'solarized-light' }
  globalThis.fetch = async function (url, options) {
    const method = options && options.method ? options.method : 'GET'
    const body = options && options.body ? options.body : null
    calls.push({ url: String(url), method: method, body: body })
    if (method === 'POST') {
      const preference = JSON.parse(body)
      return { ok: true, status: 200, json: async function () { return { ok: true, preference: preference } } }
    }
    return { ok: true, status: 200, json: async function () { return { ok: true, preference: hostPair } } }
  }
  try {
    const overrides = []
    let disposed = false
    const theme = {
      overrideTokens(sourceName, tokens) {
        overrides.push({ source: sourceName, tokens: tokens })
        return function () { disposed = true }
      }
    }
    const rows = new Map()
    const effects = []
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
      effect(callback) { effects.push(callback) }
    })

    assert.equal(rows.size, 1)
    assert.equal(typeof rows.get('dsh-palette'), 'function')
    await flush()

    assert.equal(overrides.length, 2)
    assert.equal(overrides[0].source, 'dsh-palette')
    const defaultDark = client.__internals.buildTokens(client.__internals.THEME_MAP.get(client.__internals.DEFAULT_DARK))
    assert.equal(overrides[0].tokens['--dsw-alias-bg-base'].dark, defaultDark['--dsw-alias-bg-base'])
    const hostDark = client.__internals.buildTokens(client.__internals.THEME_MAP.get('solarized-dark'))
    const hostLight = client.__internals.buildTokens(client.__internals.THEME_MAP.get('solarized-light'))
    assert.equal(overrides[1].tokens['--dsw-alias-bg-base'].dark, hostDark['--dsw-alias-bg-base'])
    assert.equal(overrides[1].tokens['--dsw-alias-bg-base'].light, hostLight['--dsw-alias-bg-base'])

    menuCalls.length = 0
    let tree = renderTree(rows.get('dsh-palette')())
    assert.equal(tree.type, 'div')
    assert.ok(textOf(tree).indexOf('配色') >= 0)
    let controls = tree.children[1]
    assert.equal(controls.children.length, 2)
    let darkButton = controls.children[0].children[1]
    let lightButton = controls.children[1].children[1]
    assert.equal(darkButton.type, 'button')
    assert.equal(darkButton.props['aria-haspopup'], 'menu')
    assert.equal(darkButton.props.style.padding, '0 14px')
    assert.equal(darkButton.props.style.gap, '12px')
    assert.equal(darkButton.props.style.borderRadius, 'var(--dsw-radius-md, 8px)')
    assert.ok(textOf(darkButton).indexOf('Solarized Dark') >= 0)
    assert.ok(textOf(lightButton).indexOf('Solarized Light') >= 0)
    assert.equal(controls.children.some(function (child) { return child && child.type === 'select' }), false)
    assert.equal(menuCalls.length, 2)
    let darkMenu = menuCalls[0]
    let lightMenu = menuCalls[1]
    assert.equal(darkMenu.selectedId, 'solarized-dark')
    assert.equal(darkMenu.items.filter(function (item) { return !item.type }).length, client.__internals.DARK_THEMES.length)
    assert.equal(darkMenu.items.filter(function (item) { return item.type === 'label' }).length, 4)
    assert.equal(darkMenu.items.filter(function (item) { return item.type === 'separator' }).length, 3)
    assert.equal(lightMenu.selectedId, 'solarized-light')
    assert.equal(lightMenu.items.filter(function (item) { return !item.type }).length, client.__internals.LIGHT_THEMES.length)
    assert.equal(lightMenu.items.filter(function (item) { return item.type === 'label' }).length, 4)
    assert.equal(lightMenu.items.filter(function (item) { return item.type === 'separator' }).length, 3)
    assert.equal(controls.children.some(function (child) { return child && child.props && child.props.role === 'switch' }), false)

    darkMenu.onSelect('nord')
    await flush()
    let posts = calls.filter(function (call) { return call.method === 'POST' })
    assert.equal(posts.length, 1)
    assert.deepEqual(JSON.parse(posts[0].body), { darkThemeId: 'nord', lightThemeId: 'solarized-light' })
    menuCalls.length = 0
    tree = renderTree(rows.get('dsh-palette')())
    controls = tree.children[1]
    assert.ok(textOf(controls.children[0].children[1]).indexOf('Nord') >= 0)
    assert.match(textOf(tree), /已保存/)

    lightMenu = menuCalls[1]
    lightMenu.onSelect('nord-light')
    await flush()
    posts = calls.filter(function (call) { return call.method === 'POST' })
    assert.equal(posts.length, 2)
    assert.deepEqual(JSON.parse(posts[1].body), { darkThemeId: 'nord', lightThemeId: 'nord-light' })
    tree = renderTree(rows.get('dsh-palette')())
    assert.match(textOf(tree), /已保存/)

    for (const effect of effects) {
      const dispose = effect()
      if (typeof dispose === 'function') dispose()
    }
    assert.equal(disposed, true)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('serializes an in-flight save before sending the newer selection', async function () {
  const originalFetch = globalThis.fetch
  const posts = []
  globalThis.fetch = function (url, options) {
    const method = options && options.method ? options.method : 'GET'
    if (method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async function () { return { ok: true, preference: null } }
      })
    }
    const body = JSON.parse(options.body)
    return new Promise(function (resolve) {
      posts.push({
        body: body,
        resolve: function () {
          resolve({
            ok: true,
            status: 200,
            json: async function () { return { ok: true, preference: body } }
          })
        }
      })
    })
  }
  try {
    const effects = []
    const theme = {
      overrideTokens() { return function () {} }
    }
    const rows = new Map()
    const slots = {
      inject(name, callback) { callback(); return function () {} },
      register(meta, component) { rows.set(meta.id, component); return function () {} }
    }
    client.apply({
      theme: theme,
      slots: slots,
      effect(callback) { effects.push(callback) }
    })
    await flush()

    menuCalls.length = 0
    const tree = renderTree(rows.get('dsh-palette')())
    const darkButton = tree.children[1].children[0].children[1]
    assert.equal(darkButton.type, 'button')
    assert.equal(darkButton.props['aria-haspopup'], 'menu')
    const defaultLight = client.__internals.DEFAULT_LIGHT

    menuCalls[0].onSelect('nord')
    await flush()
    assert.equal(posts.length, 1)
    assert.deepEqual(posts[0].body, { darkThemeId: 'nord', lightThemeId: defaultLight })

    menuCalls.length = 0
    renderTree(rows.get('dsh-palette')())
    menuCalls[0].onSelect('ayu-dark')
    await flush()
    assert.equal(posts.length, 1, 'the newer save must wait for the in-flight request')
    assert.match(textOf(rows.get('dsh-palette')()), /保存中/)

    posts[0].resolve()
    await flush()
    assert.equal(posts.length, 2)
    assert.deepEqual(posts[1].body, { darkThemeId: 'ayu-dark', lightThemeId: defaultLight })

    posts[1].resolve()
    await flush()
    assert.match(textOf(rows.get('dsh-palette')()), /已保存/)

    for (const effect of effects) {
      const dispose = effect()
      if (typeof dispose === 'function') dispose()
    }
  } finally {
    globalThis.fetch = originalFetch
  }
})
