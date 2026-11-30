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

const EXPECTED_NAMES = [
  'Ayu Dark', 'Ayu Mirage', 'Catppuccin Mocha', 'Everforest Dark', 'GitHub Dark',
  'GitHub Dark Dimmed', 'GitHub Dark High Contrast', 'Gruvbox Dark Soft', 'Horizon',
  'Kanagawa Wave', 'Material Palenight', 'Nord', 'Rosé Pine Moon', 'Solarized Dark',
  'Tokyo Night Moon', 'Tokyo Night Night', 'Tokyo Night Storm'
]

test('module id matches the package id', function () {
  assert.equal(definition.id, 'dsh-vscode-themes')
  assert.equal(typeof client.apply, 'function')
  assert.deepEqual(client.inject, ['theme', 'slots'])
})

test('ships the 17 selected VS Code themes in display order', function () {
  const themes = client.__internals.THEMES
  assert.equal(themes.length, 17)
  assert.deepEqual(themes.map(function (theme) { return theme.name }), EXPECTED_NAMES)
  const ids = themes.map(function (theme) { return theme.id })
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]{0,47}$/)
})

test('every theme derives a complete, resolvable token set', function () {
  const internals = client.__internals
  const documented = [
    '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2',
    '--dsw-alias-bg-overlay', '--dsw-alias-border-l1', '--dsw-alias-border-l2',
    '--dsw-alias-brand-primary', '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
    '--dsw-alias-state-error-primary', '--dsw-alias-state-idle-primary',
    '--dsw-alias-state-success-primary', '--dsw-alias-state-warn-primary',
    '--dsw-specific-sidebar-fill'
  ]
  for (const theme of internals.THEMES) {
    const tokens = internals.buildTokens(theme)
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

test('body text stays readable on every theme background', function () {
  const internals = client.__internals
  for (const theme of internals.THEMES) {
    const body = internals.contrast(theme.fg, theme.bg)
    assert.ok(body >= 4.5, theme.id + ' body contrast ' + body.toFixed(2))
    const secondary = internals.contrast(internals.mix(theme.fg, theme.bg, 0.2), theme.bg)
    assert.ok(secondary >= 3.5, theme.id + ' secondary contrast ' + secondary.toFixed(2))
  }
})

test('hex helpers behave', function () {
  const internals = client.__internals
  assert.deepEqual(internals.parseHex('#1E1E2E'), { r: 30, g: 30, b: 46 })
  assert.equal(internals.mix('#000000', '#FFFFFF', 0.5), '#808080')
  assert.equal(internals.luminance('#FFFFFF'), 1)
})

test('settings row renders with the real React hook bindings', function () {
  let component = null
  const theme = {
    register() { return function () {} },
    getTheme() { return { preference: 'dark' } },
    setTheme() {}
  }
  const slots = {
    inject(key, callback) {
      assert.equal(key, 'settings.general.item')
      callback()
      return function () {}
    },
    register(options, value) {
      assert.equal(options.name, 'settings.general.item')
      assert.equal(options.id, 'vscode-themes')
      component = value
      return function () {}
    }
  }
  const ctx = {
    theme: theme,
    slots: slots,
    on() { return function () {} },
    effect() {}
  }
  client.apply(ctx)
  assert.equal(typeof component, 'function')
  const tree = component()
  assert.ok(tree && tree.type === 'div', 'settings row did not render')
})

test('selecting a theme saves it automatically without a permanent save button', async function () {
  const calls = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async function (url, options) {
    calls.push({ url: String(url), options: options || {} })
    return { ok: true, status: 200, json: async function () { return { ok: true, themeId: null } } }
  }
  try {
    let component = null
    const theme = {
      register() { return function () {} },
      getTheme() { return { preference: 'dark' } },
      setTheme() {}
    }
    const slots = {
      inject(key, callback) { callback(); return function () {} },
      register(options, value) { component = value; return function () {} }
    }
    client.apply({
      theme: theme,
      slots: slots,
      on() { return function () {} },
      effect() {}
    })
    const tree = component()
    const controls = tree.children[1]
    const select = controls.children.find(function (child) { return child && child.type === 'select' })
    assert.ok(select, 'no theme select rendered')
    assert.equal(controls.children.some(function (child) { return child && child.type === 'button' }), false, 'save button should not always be visible')
    select.props.onChange({ target: { value: 'nord' } })
    await new Promise(function (resolve) { setTimeout(resolve, 0) })
    const posts = calls.filter(function (call) { return call.options.method === 'POST' })
    assert.equal(posts.length, 1)
    assert.deepEqual(JSON.parse(posts[0].options.body), { themeId: 'nord' })
  } finally {
    globalThis.fetch = originalFetch
  }
})
