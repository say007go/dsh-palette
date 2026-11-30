import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const name = 'vscode-themes'
export const PREFIX = '/vscode-themes'
const MAX_BODY = 8192
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,47}$/

export function preferenceFile() {
  return join(homedir(), '.dsh', 'storages', 'vscode-themes', 'settings.json')
}

export function normalizeThemeId(value) {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') return undefined
  const id = value.trim()
  if (id === '') return null
  return ID_PATTERN.test(id) ? id : undefined
}

export function readPreference(file) {
  const target = file || preferenceFile()
  try {
    const parsed = JSON.parse(readFileSync(target, 'utf8'))
    if (parsed && typeof parsed === 'object') {
      const id = normalizeThemeId(parsed.themeId)
      return { themeId: typeof id === 'string' ? id : null }
    }
  } catch (error) {
    // 首次运行或文件损坏时按“未保存”处理
  }
  return { themeId: null }
}

export function writePreference(themeId, file) {
  const target = file || preferenceFile()
  const id = normalizeThemeId(themeId)
  const payload = JSON.stringify({
    version: 1,
    themeId: typeof id === 'string' ? id : null,
    updatedAt: new Date().toISOString()
  }, null, 2) + String.fromCharCode(10)
  mkdirSync(dirname(target), { recursive: true })
  const temp = target + '.tmp'
  writeFileSync(temp, payload, 'utf8')
  renameSync(temp, target)
  return typeof id === 'string' ? id : null
}

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function sendJson(res, status, payload, headOnly) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body)
  })
  res.end(headOnly ? undefined : body)
}

function sameOrigin(req) {
  const origin = req.headers && req.headers.origin
  if (!origin) return true
  const host = req.headers && req.headers.host
  try {
    return new URL(origin).host === host
  } catch (error) {
    return false
  }
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    let size = 0
    let tooLarge = false
    const chunks = []
    req.on('data', function (chunk) {
      size += chunk.length
      if (size > MAX_BODY) {
        tooLarge = true
        return
      }
      chunks.push(chunk)
    })
    req.on('end', function () {
      if (tooLarge) {
        reject(new HttpError(413, '请求体过大'))
        return
      }
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', function (error) {
      reject(error)
    })
  })
}

export function createHandler(options) {
  const file = (options && options.file) || preferenceFile()
  return async function handle(req, res) {
    try {
      const url = new URL(req.url || '/', 'http://vscode-themes.local')
      if (url.pathname !== PREFIX && !url.pathname.startsWith(PREFIX + '/')) {
        throw new HttpError(404, 'Not found')
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { allow: 'GET, HEAD, POST, OPTIONS' })
        res.end()
        return
      }
      if (req.method !== 'GET' && req.method !== 'HEAD' && !sameOrigin(req)) {
        throw new HttpError(403, '跨站请求被拒绝')
      }
      const sub = url.pathname.slice(PREFIX.length) || '/'

      if (sub === '/api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
        sendJson(res, 200, { ok: true, name: 'vscode-themes' }, req.method === 'HEAD')
        return
      }

      if (sub === '/api/preference' && (req.method === 'GET' || req.method === 'HEAD')) {
        const stored = readPreference(file)
        sendJson(res, 200, { ok: true, themeId: stored.themeId }, req.method === 'HEAD')
        return
      }

      if (sub === '/api/preference' && req.method === 'POST') {
        const raw = await readBody(req)
        let parsed = null
        try {
          parsed = JSON.parse(raw || '{}')
        } catch (error) {
          throw new HttpError(400, '请求体不是合法 JSON')
        }
        if (!parsed || typeof parsed !== 'object' || !('themeId' in parsed)) {
          throw new HttpError(400, '缺少 themeId')
        }
        const id = normalizeThemeId(parsed.themeId)
        if (id === undefined) throw new HttpError(400, '主题 ID 不合法')
        const saved = writePreference(id, file)
        sendJson(res, 200, { ok: true, themeId: saved })
        return
      }

      throw new HttpError(404, 'Not found')
    } catch (error) {
      const status = error && error.status ? error.status : 500
      const message = error && error.message ? error.message : '主题偏好保存失败'
      if (res.headersSent) {
        try { res.end() } catch (closeError) {}
        return
      }
      sendJson(res, status, { ok: false, error: message })
    }
  }
}

export function apply(ctx) {
  ctx.inject(['webServer'], function (host) {
    const dispose = host.webServer.register({
      kind: 'prefix',
      path: PREFIX,
      handler: createHandler()
    })
    ctx.effect(function () {
      return function () {
        try { dispose() } catch (error) {}
      }
    }, 'vscode-themes: preference routes')
  })
}
