import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import {
  DEFAULT_DARK,
  DEFAULT_LIGHT,
  createHandler,
  normalizePreference,
  normalizeThemeId,
  readPreference,
  writePreference
} from '../lib/index.js'

function workspace() {
  const dir = mkdtempSync(join(tmpdir(), 'vscode-themes-'))
  return join(dir, 'settings.json')
}

function fakeResponse() {
  return {
    headersSent: false,
    status: 0,
    headers: null,
    body: '',
    writeHead(status, headers) {
      this.status = status
      this.headers = headers
      this.headersSent = true
    },
    end(data) {
      if (data) this.body += data.toString()
    }
  }
}

function call(handler, options) {
  options = options || {}
  const body = options.body
  const req = Readable.from(body === undefined ? [] : [Buffer.from(body, 'utf8')])
  req.method = options.method || 'GET'
  req.url = options.url || '/vscode-themes/api/preference'
  req.headers = options.headers || {}
  const res = fakeResponse()
  return handler(req, res).then(function () {
    return { status: res.status, headers: res.headers, body: res.body }
  })
}

function jsonHeaders(extra) {
  return Object.assign({
    host: '127.0.0.1:3000',
    'content-type': 'application/json'
  }, extra || {})
}

function manual(themeId, darkThemeId, lightThemeId) {
  return {
    mode: 'manual',
    themeId: themeId,
    darkThemeId: darkThemeId || DEFAULT_DARK,
    lightThemeId: lightThemeId || DEFAULT_LIGHT
  }
}

test('normalizes and validates theme ids', function () {
  assert.equal(normalizeThemeId('nord'), 'nord')
  assert.equal(normalizeThemeId('  tokyo-night-storm  '), 'tokyo-night-storm')
  assert.equal(normalizeThemeId(null), null)
  assert.equal(normalizeThemeId(''), null)
  assert.equal(normalizeThemeId('Bad Id'), undefined)
  assert.equal(normalizeThemeId('../escape'), undefined)
  assert.equal(normalizeThemeId(42), undefined)
})

test('normalizes manual, system and partial preferences', function () {
  const defaults = { darkThemeId: DEFAULT_DARK, lightThemeId: DEFAULT_LIGHT }
  assert.deepEqual(normalizePreference({ themeId: 'nord' }), Object.assign(manual('nord'), defaults))
  assert.deepEqual(normalizePreference({
    mode: 'system', themeId: 'nord', darkThemeId: 'nord', lightThemeId: 'nord-light'
  }), { mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' })
  assert.deepEqual(normalizePreference({ mode: 'system' }), Object.assign({ mode: 'system', themeId: null }, defaults))
  assert.equal(normalizePreference({
    mode: 'manual', themeId: 'nord', darkThemeId: 'Bad Id', lightThemeId: '../escape'
  }), null)
  assert.equal(normalizePreference({ mode: 'manual' }), null)
  assert.equal(normalizePreference({ themeId: 'Bad Id' }), null)
  assert.equal(normalizePreference(null), null)
  assert.equal(normalizePreference([]), null)
})

test('persists manual, system and legacy preferences atomically', function () {
  const file = workspace()
  assert.equal(readPreference(file), null)

  const manualPreference = manual('rose-pine-moon', 'rose-pine-moon', 'rose-pine-dawn')
  assert.deepEqual(writePreference(manualPreference, file), manualPreference)
  assert.deepEqual(readPreference(file), manualPreference)
  let stored = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(stored.version, 2)
  assert.equal(stored.mode, 'manual')
  assert.equal(stored.themeId, 'rose-pine-moon')
  assert.equal(stored.darkThemeId, 'rose-pine-moon')
  assert.equal(stored.lightThemeId, 'rose-pine-dawn')
  assert.equal(typeof stored.updatedAt, 'string')
  assert.equal(Number.isNaN(Date.parse(stored.updatedAt)), false)
  assert.equal(existsSync(file + '.tmp'), false)

  const systemPreference = { mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' }
  assert.deepEqual(writePreference(systemPreference, file), systemPreference)
  assert.deepEqual(readPreference(file), systemPreference)

  const legacyPreference = manual('nord')
  assert.deepEqual(writePreference('nord', file), legacyPreference)
  assert.deepEqual(readPreference(file), legacyPreference)

  writeFileSync(file, JSON.stringify({ version: 1, themeId: 'kanagawa-wave' }))
  assert.deepEqual(readPreference(file), manual('kanagawa-wave'))

  assert.equal(writePreference(null, file), null)
  assert.equal(readPreference(file), null)
  stored = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(stored.version, 2)
  assert.equal(stored.mode, 'manual')
  assert.equal(stored.themeId, null)
})

test('serves health and preference v2 over the prefix route', async function () {
  const file = workspace()
  const handler = createHandler({ file })

  const health = await call(handler, { url: '/vscode-themes/api/health' })
  assert.equal(health.status, 200)
  assert.equal(JSON.parse(health.body).name, 'vscode-themes')

  const head = await call(handler, { method: 'HEAD', url: '/vscode-themes/api/health' })
  assert.equal(head.status, 200)
  assert.equal(head.body, '')

  const empty = await call(handler, {})
  assert.equal(empty.status, 200)
  assert.deepEqual(JSON.parse(empty.body), { ok: true, preference: null })

  const savedPreference = manual('kanagawa-wave', 'kanagawa-wave', 'kanagawa-lotus')
  const saved = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ preference: savedPreference })
  })
  assert.equal(saved.status, 200)
  assert.deepEqual(JSON.parse(saved.body), { ok: true, preference: savedPreference })
  assert.deepEqual(readPreference(file), savedPreference)

  const legacy = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ themeId: 'nord' })
  })
  assert.equal(legacy.status, 200)
  assert.deepEqual(JSON.parse(legacy.body).preference, manual('nord'))

  const systemPreference = { mode: 'system', themeId: null, darkThemeId: 'nord', lightThemeId: 'nord-light' }
  const system = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(systemPreference)
  })
  assert.equal(system.status, 200)
  assert.deepEqual(JSON.parse(system.body).preference, systemPreference)

  const cleared = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ preference: null })
  })
  assert.equal(cleared.status, 200)
  assert.deepEqual(JSON.parse(cleared.body), { ok: true, preference: null })
  assert.equal(readPreference(file), null)

  const clearedLegacy = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ themeId: null })
  })
  assert.equal(clearedLegacy.status, 200)
  assert.equal(readPreference(file), null)
})

test('rejects cross-site writes and invalid preferences', async function () {
  const file = workspace()
  const handler = createHandler({ file })

  const crossSite = await call(handler, {
    method: 'POST',
    headers: jsonHeaders({ origin: 'https://evil.example' }),
    body: JSON.stringify({ themeId: 'nord' })
  })
  assert.equal(crossSite.status, 403)

  const invalid = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ themeId: '../escape' })
  })
  assert.equal(invalid.status, 400)

  const missing = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({})
  })
  assert.equal(missing.status, 400)

  const badMode = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ mode: 'weird', themeId: 'nord' })
  })
  assert.equal(badMode.status, 400)

  const badPair = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ mode: 'manual', themeId: 'nord', darkThemeId: 'Bad Id', lightThemeId: 'nord-light' })
  })
  assert.equal(badPair.status, 400)

  const incomplete = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ mode: 'manual' })
  })
  assert.equal(incomplete.status, 400)

  const badType = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ preference: 'nord' })
  })
  assert.equal(badType.status, 400)

  const badJson = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: '{'
  })
  assert.equal(badJson.status, 400)

  const tooLarge = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ themeId: 'nord', padding: 'x'.repeat(9000) })
  })
  assert.equal(tooLarge.status, 413)

  const missingRoute = await call(handler, { url: '/vscode-themes/api/nope' })
  assert.equal(missingRoute.status, 404)
  assert.equal(readPreference(file), null)
})
