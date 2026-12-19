import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { cache } from 'react'
import crypto from 'node:crypto'
import { q, one } from './db'
import { deviceName, ipLocation } from './device'

export const token = () => crypto.randomBytes(32).toString('base64url')
export const sha = s => crypto.createHash('sha256').update(s).digest('hex')
const COOKIE = 'sid', DAYS = 30

export const clientIp = h => (h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local').slice(0, 64)

// Only the hash is stored, so a leaked database cannot be used to log in.
// One device at a time: a new login ends every other session of the account.
export async function startSession(userId) {
  const t = token(), h = await headers(), ip = clientIp(h), ua = (h.get('user-agent') || '').slice(0, 255)
  const device = deviceName(ua, (h.get('sec-ch-ua-model') || '').replace(/"/g, '').trim())
  const ev = await q('INSERT INTO login_events (user_id,ip,user_agent,device_name) VALUES (?,?,?,?)', [userId, ip, ua, device])
  await q('DELETE FROM sessions WHERE user_id=? OR expires_at < UTC_TIMESTAMP()', [userId])
  await q('INSERT INTO sessions (token_hash,user_id,expires_at,ip,user_agent,device_name,login_event_id) VALUES (?,?,UTC_TIMESTAMP() + INTERVAL ? DAY,?,?,?,?)',
    [sha(t), userId, DAYS, ip, ua, device, ev.insertId])
  await q('UPDATE users SET last_login_at=UTC_TIMESTAMP() WHERE id=?', [userId])
  ;(await cookies()).set(COOKIE, t, {
    httpOnly: true, sameSite: 'lax', secure: !!process.env.SITE_URL?.startsWith('https'), path: '/', maxAge: DAYS * 86400,
  })
  // After the response: a rough location from the IP. GPS from the browser replaces it when the person allows it.
  after(async () => {
    const g = await ipLocation(ip)
    if (g) await q("UPDATE login_events SET lat=?,lng=?,place=?,geo_source='ip' WHERE id=? AND geo_source IS NULL", [g.lat, g.lng, g.place, ev.insertId])
  })
}
export async function endSession() {
  const jar = await cookies(), t = jar.get(COOKIE)?.value
  if (t) await q('DELETE FROM sessions WHERE token_hash=?', [sha(t)])
  jar.delete(COOKIE)
}
export const getUser = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value
  if (!t) return null
  return one(`SELECT u.id,u.name,u.email,u.role,u.full_access,u.password_hash IS NOT NULL AS has_password,s.login_event_id,
    (SELECT geo_source FROM login_events g WHERE g.id=s.login_event_id) geo FROM sessions s JOIN users u ON u.id=s.user_id
    WHERE s.token_hash=? AND s.expires_at > UTC_TIMESTAMP() AND u.is_blocked=0`, [sha(t)])
})
export async function requireUser(next) {
  const u = await getUser()
  if (!u) redirect('/login?next=' + encodeURIComponent(next))
  return u
}
export async function requireAdmin() {
  const u = await requireUser('/admin')
  if (u.role !== 'admin') redirect('/dashboard')
  return u
}
// Returns { org, role } when the user manages this organisation, otherwise null.
export async function managedOrg(userId, slug) {
  return one(`SELECT o.*, m.role my_role FROM organisations o JOIN org_members m ON m.org_id=o.id
    WHERE o.slug=? AND m.user_id=? AND m.role IN ('owner','manager')`, [slug, userId])
}
