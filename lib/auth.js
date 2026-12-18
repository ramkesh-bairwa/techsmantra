import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import crypto from 'node:crypto'
import { q, one } from './db'

export const token = () => crypto.randomBytes(32).toString('base64url')
export const sha = s => crypto.createHash('sha256').update(s).digest('hex')
const COOKIE = 'sid', DAYS = 30

export const clientIp = h => (h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local').slice(0, 64)

// Only the hash is stored, so a leaked database cannot be used to log in.
export async function startSession(userId) {
  const t = token(), h = await headers()
  await q('INSERT INTO sessions (token_hash,user_id,expires_at,ip,user_agent) VALUES (?,?,UTC_TIMESTAMP() + INTERVAL ? DAY,?,?)',
    [sha(t), userId, DAYS, clientIp(h), (h.get('user-agent') || '').slice(0, 255)])
  await q('UPDATE users SET last_login_at=UTC_TIMESTAMP() WHERE id=?', [userId])
  await q('DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()')
  ;(await cookies()).set(COOKIE, t, {
    httpOnly: true, sameSite: 'lax', secure: !!process.env.SITE_URL?.startsWith('https'), path: '/', maxAge: DAYS * 86400,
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
  return one(`SELECT u.id,u.name,u.email,u.role,u.password_hash IS NOT NULL AS has_password FROM sessions s JOIN users u ON u.id=s.user_id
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
