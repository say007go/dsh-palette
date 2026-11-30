import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const name = 'dsh-palette'
export const PREFIX = '/dsh-palette'
const MAX_BODY = 8192
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,47}$/

export function preferenceFile() {
  return join(homedir(), '.dsh', 'storages', 'dsh-palette', 'settings.json')
}

function legacyPreferenceFile() {
  return join(homedir(), '.dsh', 'storages', 'vscode-themes', 'settings.json')
}

export function normalizeThemeId(value) {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') return undefined
  const id = value.trim()
  if (id === '') return null
  return ID_PATTERN.test(id) ? id : undefined
}

export const DEFAULT_DARK = 'tokyo-night-storm'
export const DEFAULT_LIGHT = 'tokyo-night-day'

export function normalizePreference(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const darkThemeId = normalizeThemeId(value.darkThemeId)
  const lightThemeId = normalizeThemeId(value.lightThemeId)
  if (darkThemeId === undefined || lightThemeId === undefined) return null
  if (typeof darkThemeId !== 'string' && typeof lightThemeId !== 'string') return null
  return {
    darkThemeId: typeof darkThemeId === 'string' ? darkThemeId : DEFAULT_DARK,
    lightThemeId: typeof lightThemeId === 'string' ? lightThemeId : DEFAULT_LIGHT
  }
}

export function readPreference(file) {
  if (file) return readStoredPreference(file)
  const target = preferenceFile()
  if (existsSync(target)) return readStoredPreference(target)
  return readStoredPreference(legacyPreferenceFile())
}

function readStoredPreference(target) {
  try {
    const parsed = JSON.parse(readFileSync(target, 'utf8'))
    if (parsed && typeof parsed === 'object') {
      const stored = parsed.preference !== undefined ? parsed.preference : parsed
      return normalizePreference(stored)
    }
  } catch (error) {
    // 首次运行或文件损坏时按“未保存”处理
  }
  return null
}

export function writePreference(preference, file) {
  const target = file || preferenceFile()
  const normalized = normalizePreference(preference)
  const payload = JSON.stringify(normalized ? {
    version: 3,
    darkThemeId: normalized.darkThemeId,
    lightThemeId: normalized.lightThemeId,
    updatedAt: new Date().toISOString()
  } : {
    version: 3,
    darkThemeId: null,
    lightThemeId: null,
    cleared: true,
    updatedAt: new Date().toISOString()
  }, null, 2) + String.fromCharCode(10)
  mkdirSync(dirname(target), { recursive: true })
  const temp = target + '.' + process.pid + '.' + Date.now() + '.tmp'
  try {
    writeFileSync(temp, payload, 'utf8')
    renameSync(temp, target)
  } finally {
    try { rmSync(temp, { force: true }) } catch (error) {}
  }
  return normalized
}

function validatePreference(value) {
  if (value === null) return null
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, '主题偏好格式不合法')
  }
  if ('mode' in value && value.mode !== 'manual' && value.mode !== 'system') {
    throw new HttpError(400, 'mode 不合法')
  }
  if (value.themeId === null) return null
  const hasDark = 'darkThemeId' in value
  const hasLight = 'lightThemeId' in value
  if (hasDark && hasLight && value.darkThemeId === null && value.lightThemeId === null) return null
  if (!hasDark && !hasLight) {
    throw new HttpError(400, '缺少深色或浅色主题')
  }
  for (const key of ['themeId', 'darkThemeId', 'lightThemeId']) {
    if (!(key in value)) continue
    const raw = value[key]
    if (raw !== null && typeof raw !== 'string') throw new HttpError(400, '主题 ID 不合法')
    if (normalizeThemeId(raw) === undefined) throw new HttpError(400, '主题 ID 不合法')
  }
  const normalized = normalizePreference(value)
  if (!normalized) throw new HttpError(400, '主题偏好不完整')
  return normalized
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
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body)
  })
  res.end(headOnly ? undefined : body)
}

function sameOrigin(req) {
  const origin = req.headers && req.headers.origin
  if (!origin) return true
  const host = req.headers && req.headers.host
  try {
    const originHost = new URL(origin).host.toLowerCase()
    return typeof host === 'string' && originHost === host.toLowerCase()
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
      const url = new URL(req.url || '/', 'http://dsh-palette.local')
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
        sendJson(res, 200, { ok: true, name: 'dsh-palette' }, req.method === 'HEAD')
        return
      }

      if (sub === '/api/preference' && (req.method === 'GET' || req.method === 'HEAD')) {
        const stored = readPreference(file)
        sendJson(res, 200, { ok: true, preference: stored }, req.method === 'HEAD')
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
        const candidate = parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Object.prototype.hasOwnProperty.call(parsed, 'preference')
          ? parsed.preference
          : parsed
        const preference = validatePreference(candidate)
        const saved = writePreference(preference, file)
        sendJson(res, 200, { ok: true, preference: saved })
        return
      }

      throw new HttpError(404, 'Not found')
    } catch (error) {
      const known = error instanceof HttpError
      const status = known ? error.status : 500
      const message = known ? error.message : '主题偏好保存失败'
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
    }, 'dsh-palette: preference routes')
  })
}
