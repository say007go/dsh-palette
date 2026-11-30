import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import {
  createHandler,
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

test('normalizes and validates theme ids', function () {
  assert.equal(normalizeThemeId('nord'), 'nord')
  assert.equal(normalizeThemeId('  tokyo-night-storm  '), 'tokyo-night-storm')
  assert.equal(normalizeThemeId(null), null)
  assert.equal(normalizeThemeId(''), null)
  assert.equal(normalizeThemeId('Bad Id'), undefined)
  assert.equal(normalizeThemeId(null), null)
  assert.equal(normalizeThemeId(42), undefined)
})

test('persists the preference atomically and clears it', function () {
  const file = workspace()
  assert.deepEqual(readPreference(file), { themeId: null })
  assert.equal(writePreference('rose-pine-moon', file), 'rose-pine-moon')
  assert.deepEqual(readPreference(file), { themeId: 'rose-pine-moon' })
  const stored = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(stored.version, 1)
  assert.equal(stored.themeId, 'rose-pine-moon')
  assert.equal(writePreference(null, file), null)
  assert.deepEqual(readPreference(file), { themeId: null })
})

test('serves health and preference over the prefix route', async function () {
  const file = workspace()
  const handler = createHandler({ file })
  const health = await call(handler, { url: '/vscode-themes/api/health' })
  assert.equal(health.status, 200)
  assert.equal(JSON.parse(health.body).name, 'vscode-themes')

  const empty = await call(handler, {})
  assert.equal(empty.status, 200)
  assert.equal(JSON.parse(empty.body).themeId, null)

  const saved = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000', 'content-type': 'application/json' },
    body: JSON.stringify({ themeId: 'kanagawa-wave' })
  })
  assert.equal(saved.status, 200)
  assert.equal(JSON.parse(saved.body).themeId, 'kanagawa-wave')
  assert.equal(readPreference(file).themeId, 'kanagawa-wave')

  const cleared = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000', 'content-type': 'application/json' },
    body: JSON.stringify({ themeId: null })
  })
  assert.equal(cleared.status, 200)
  assert.equal(readPreference(file).themeId, null)
})

test('rejects cross-site writes and invalid ids', async function () {
  const file = workspace()
  const handler = createHandler({ file })
  const crossSite = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', origin: 'https://evil.example', 'content-type': 'application/json' },
    body: JSON.stringify({ themeId: 'nord' })
  })
  assert.equal(crossSite.status, 403)

  const invalid = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', 'content-type': 'application/json' },
    body: JSON.stringify({ themeId: '../escape' })
  })
  assert.equal(invalid.status, 400)

  const missing = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', 'content-type': 'application/json' },
    body: JSON.stringify({})
  })
  assert.equal(missing.status, 400)

  const badJson = await call(handler, {
    method: 'POST',
    headers: { host: '127.0.0.1:3000', 'content-type': 'application/json' },
    body: '{'
  })
  assert.equal(badJson.status, 400)
  assert.equal(readPreference(file).themeId, null)
})
