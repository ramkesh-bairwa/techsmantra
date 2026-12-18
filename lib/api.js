import { NextResponse } from 'next/server'
import { getUser, clientIp } from './auth'
import { q, one } from './db'
import { siteUrl } from './site'

export class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status } }
export const fail = (status, msg) => { throw new ApiError(status, msg) }

export async function rateLimit(key, max, seconds) {
  const k = key.slice(0, 190)
  await q(`INSERT INTO rate_limits (k,hits,reset_at) VALUES (?,1,UTC_TIMESTAMP() + INTERVAL ? SECOND)
    ON DUPLICATE KEY UPDATE hits=IF(reset_at<UTC_TIMESTAMP(),1,hits+1), reset_at=IF(reset_at<UTC_TIMESTAMP(),VALUES(reset_at),reset_at)`, [k, seconds])
  const r = await one('SELECT hits FROM rate_limits WHERE k=?', [k])
  if (r && r.hits > max) fail(429, 'Too many tries. Please wait a few minutes and try again.')
}

// CSRF: a browser always sends Origin on state-changing requests, and it must be ours.
function checkOrigin(req) {
  const origin = req.headers.get('origin')
  if (origin !== new URL(siteUrl()).origin) fail(403, 'This request did not come from our site.')
}

/**
 * Wraps a route handler: origin check, login and role check, zod validation, rate limit, safe errors.
 * opts: { auth: false|'user'|'admin', schema, limit: [max, seconds], csrf }
 */
export const api = (fn, { auth = 'user', schema, limit, csrf = true } = {}) => async (req, ctx) => {
  try {
    if (csrf && req.method !== 'GET') checkOrigin(req)
    const user = await getUser()
    if (auth && !user) fail(401, 'Please log in first.')
    if (auth === 'admin' && user.role !== 'admin') fail(403, 'Only an admin can do this.')
    const ip = clientIp(req.headers)
    if (limit) await rateLimit(`${new URL(req.url).pathname}|${user?.id ?? ip}`, ...limit)
    let body
    if (schema) {
      const raw = await req.json().catch(() => null)
      const r = schema.safeParse(raw)
      if (!r.success) {
        const i = r.error.issues[0]
        fail(400, (i.path.length ? i.path.join('.') + ': ' : '') + i.message)
      }
      body = r.data
    }
    const out = await fn({ req, user, body, ip, params: (await ctx?.params) ?? {} })
    return out instanceof Response ? out : NextResponse.json(out ?? { ok: true })
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status })
    if (e.code === 'ER_DUP_ENTRY') return NextResponse.json({ error: 'That already exists. Use a different name.' }, { status: 409 })
    if (e.code === 'ER_ROW_IS_REFERENCED_2') return NextResponse.json({ error: 'Other records use this, so it cannot be deleted. Hide it instead.' }, { status: 409 })
    if (e.digest) throw e // Next.js redirect / notFound
    console.error(e)
    return NextResponse.json({ error: 'Something went wrong on our side. Please try again.' }, { status: 500 })
  }
}
