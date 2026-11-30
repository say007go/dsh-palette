import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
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

function pair(darkThemeId, lightThemeId) {
  return {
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

test('normalizes paired and partial preferences', function () {
  const defaults = pair()
  assert.deepEqual(normalizePreference({ darkThemeId: 'nord' }), pair('nord'))
  assert.deepEqual(normalizePreference({ lightThemeId: 'nord-light' }), pair(DEFAULT_DARK, 'nord-light'))
  assert.deepEqual(normalizePreference({
    mode: 'system', themeId: 'nord', darkThemeId: 'nord', lightThemeId: 'nord-light'
  }), pair('nord', 'nord-light'))
  assert.deepEqual(normalizePreference({
    mode: 'manual', themeId: 'nord', darkThemeId: 'nord', lightThemeId: 'nord-light'
  }), pair('nord', 'nord-light'))
  assert.equal(normalizePreference({ themeId: 'nord' }), null)
  assert.equal(normalizePreference({ mode: 'system' }), null)
  assert.equal(normalizePreference({ darkThemeId: 'Bad Id', lightThemeId: '../escape' }), null)
  assert.equal(normalizePreference({ darkThemeId: 'nord', lightThemeId: 'Bad Id' }), null)
  assert.equal(normalizePreference(null), null)
  assert.equal(normalizePreference([]), null)
  assert.deepEqual(normalizePreference({}), null)
})

test('persists paired preferences and clears explicitly', function () {
  const file = workspace()
  assert.equal(readPreference(file), null)

  const first = pair('rose-pine-moon', 'rose-pine-dawn')
  assert.deepEqual(writePreference(first, file), first)
  assert.deepEqual(readPreference(file), first)
  let stored = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(stored.version, 3)
  assert.equal(stored.darkThemeId, 'rose-pine-moon')
  assert.equal(stored.lightThemeId, 'rose-pine-dawn')
  assert.equal('mode' in stored, false)
  assert.equal('themeId' in stored, false)
  assert.equal(typeof stored.updatedAt, 'string')
  assert.equal(Number.isNaN(Date.parse(stored.updatedAt)), false)
  assert.equal(existsSync(file + '.tmp'), false)

  const second = pair('nord', 'nord-light')
  assert.deepEqual(writePreference(second, file), second)
  assert.deepEqual(readPreference(file), second)

  writeFileSync(file, JSON.stringify({
    version: 2, mode: 'system', themeId: null, darkThemeId: 'kanagawa-wave', lightThemeId: 'kanagawa-lotus'
  }))
  assert.deepEqual(readPreference(file), pair('kanagawa-wave', 'kanagawa-lotus'))

  writeFileSync(file, JSON.stringify({ version: 1, themeId: 'kanagawa-wave' }))
  assert.equal(readPreference(file), null)

  assert.equal(writePreference(null, file), null)
  assert.equal(readPreference(file), null)
  stored = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(stored.version, 3)
  assert.equal(stored.darkThemeId, null)
  assert.equal(stored.lightThemeId, null)
  assert.equal(stored.cleared, true)
})

test('serves health and paired preference over the prefix route', async function () {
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

  const savedPreference = pair('kanagawa-wave', 'kanagawa-lotus')
  const saved = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ preference: savedPreference })
  })
  assert.equal(saved.status, 200)
  assert.deepEqual(JSON.parse(saved.body), { ok: true, preference: savedPreference })
  assert.deepEqual(readPreference(file), savedPreference)

  const flat = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(pair('nord', 'nord-light'))
  })
  assert.equal(flat.status, 200)
  assert.deepEqual(JSON.parse(flat.body).preference, pair('nord', 'nord-light'))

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
    body: JSON.stringify(pair('nord', 'nord-light'))
  })
  assert.equal(crossSite.status, 403)

  const invalid = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ darkThemeId: '../escape', lightThemeId: 'nord-light' })
  })
  assert.equal(invalid.status, 400)

  const missing = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({})
  })
  assert.equal(missing.status, 400)

  const legacySingle = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ themeId: 'nord' })
  })
  assert.equal(legacySingle.status, 400)

  const badMode = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ mode: 'weird', darkThemeId: 'nord', lightThemeId: 'nord-light' })
  })
  assert.equal(badMode.status, 400)

  const badPair = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ darkThemeId: 'Bad Id', lightThemeId: 'nord-light' })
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
    body: JSON.stringify({ darkThemeId: 'nord', lightThemeId: 'nord-light', padding: 'x'.repeat(9000) })
  })
  assert.equal(tooLarge.status, 413)

  const missingRoute = await call(handler, { url: '/vscode-themes/api/nope' })
  assert.equal(missingRoute.status, 404)
  assert.equal(readPreference(file), null)
})

test('clears explicit null pairs, compares origins case-insensitively, and sends nosniff', async function () {
  const file = workspace()
  const handler = createHandler({ file })

  const clearedPair = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ preference: { darkThemeId: null, lightThemeId: null } })
  })
  assert.equal(clearedPair.status, 200)
  assert.deepEqual(JSON.parse(clearedPair.body), { ok: true, preference: null })
  assert.equal(readPreference(file), null)

  const saved = await call(handler, {
    method: 'POST',
    headers: jsonHeaders({ host: 'LOCALHOST:3000', origin: 'http://localhost:3000' }),
    body: JSON.stringify(pair('nord', 'nord-light'))
  })
  assert.equal(saved.status, 200)

  const health = await call(handler, { url: '/vscode-themes/api/health' })
  assert.equal(health.headers['x-content-type-options'], 'nosniff')
  assert.equal(health.headers['cache-control'], 'no-store')
})

test('returns a generic 500 without leaking filesystem paths', async function () {
  const directory = mkdtempSync(join(tmpdir(), 'vscode-themes-blocked-'))
  const target = join(directory, 'settings.json')
  mkdirSync(target)
  const handler = createHandler({ file: target })
  const response = await call(handler, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(pair('nord', 'nord-light'))
  })
  assert.equal(response.status, 500)
  const payload = JSON.parse(response.body)
  assert.equal(payload.ok, false)
  assert.equal(payload.error, '主题偏好保存失败')
  assert.equal(payload.error.indexOf(directory), -1)
})
