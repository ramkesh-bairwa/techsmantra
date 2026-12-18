import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { api } from '@/lib/api'
import { token, sha } from '@/lib/auth'
import { provider } from '@/lib/oauth'
import { safeNext, siteUrl } from '@/lib/site'
import crypto from 'node:crypto'
export const GET = api(async ({ req, params }) => {
  const p = provider(params.provider)
  if (!p) return NextResponse.redirect(siteUrl() + '/login?error=provider')
  const state = token(), verifier = token()
  ;(await cookies()).set('oauth', JSON.stringify({ state, verifier, p: p.name, next: safeNext(new URL(req.url).searchParams.get('next')) }),
    { httpOnly: true, sameSite: 'lax', secure: siteUrl().startsWith('https'), path: '/api/auth/oauth', maxAge: 600 })
  const u = new URL(p.auth)
  u.search = new URLSearchParams({
    client_id: p.id, redirect_uri: p.callback, response_type: 'code', scope: p.scope, state,
    ...(p.pkce ? { code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' } : {}),
  })
  return NextResponse.redirect(u)
}, { auth: false, limit: [30, 900] })
