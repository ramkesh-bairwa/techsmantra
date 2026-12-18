import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { api } from '@/lib/api'
import { startSession } from '@/lib/auth'
import { q, one } from '@/lib/db'
import { provider } from '@/lib/oauth'
import { safeNext, siteUrl } from '@/lib/site'

const back = e => NextResponse.redirect(`${siteUrl()}/login?error=${e}`)
export const GET = api(async ({ req, params }) => {
  const p = provider(params.provider), sp = new URL(req.url).searchParams, jar = await cookies()
  let saved = {}
  try { saved = JSON.parse(jar.get('oauth')?.value || '{}') } catch {}
  jar.delete({ name: 'oauth', path: '/api/auth/oauth' })
  if (!p || !saved.state || saved.state !== sp.get('state') || saved.p !== p.name) return back('state')
  if (!sp.get('code')) return back('cancelled')

  const tr = await fetch(p.token, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: sp.get('code'), redirect_uri: p.callback, client_id: p.id, client_secret: p.secret, ...(p.pkce ? { code_verifier: saved.verifier } : {}) }),
  })
  const tk = await tr.json().catch(() => ({}))
  if (!tk.access_token) return back('provider')
  const mr = await fetch(p.me, { headers: { Authorization: 'Bearer ' + tk.access_token } })
  const me = await mr.json().catch(() => ({}))
  const pid = String(me.sub || me.id || '')
  if (!mr.ok || !pid) return back('provider')

  const linked = await one('SELECT u.id,u.is_blocked FROM oauth_accounts a JOIN users u ON u.id=a.user_id WHERE a.provider=? AND a.provider_id=?', [p.name, pid])
  let userId = linked?.id
  if (linked?.is_blocked) return back('blocked')
  if (!userId) {
    const email = String(me.email || '').toLowerCase()
    if (!email) return back('email')
    const verified = me.email_verified === true || me.email_verified === 'true'
    const u = await one('SELECT * FROM users WHERE email=?', [email])
    if (u) {
      // Join to an existing account only when the provider has confirmed the email. Otherwise anyone could claim it.
      if (!verified) return back('exists')
      if (u.is_blocked) return back('blocked')
      // Nobody had proved ownership of this email before: drop the old password in case someone else set it.
      if (!u.email_verified_at) {
        await q('UPDATE users SET password_hash=NULL, email_verified_at=UTC_TIMESTAMP() WHERE id=?', [u.id])
        await q('DELETE FROM sessions WHERE user_id=?', [u.id])
      }
      userId = u.id
    } else {
      const r = await q('INSERT INTO users (name,email,email_verified_at) VALUES (?,?,?)', [String(me.name || email.split('@')[0]).slice(0, 100), email, verified ? new Date() : null])
      userId = r.insertId
    }
    await q('INSERT INTO oauth_accounts VALUES (?,?,?)', [p.name, pid, userId])
  }
  await startSession(userId)
  return NextResponse.redirect(siteUrl() + safeNext(saved.next))
}, { auth: false, limit: [30, 900] })
