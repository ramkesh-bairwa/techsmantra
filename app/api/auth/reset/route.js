import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { sha } from '@/lib/auth'
import { q, one } from '@/lib/db'
export const POST = api(async ({ body }) => {
  const r = await one('SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at>UTC_TIMESTAMP()', [sha(body.token)])
  if (!r) fail(400, 'This link has expired or was already used. Ask for a new one.')
  await q('UPDATE users SET password_hash=?, email_verified_at=COALESCE(email_verified_at,UTC_TIMESTAMP()) WHERE id=?', [await bcrypt.hash(body.password, 12), r.user_id])
  await q('DELETE FROM password_resets WHERE user_id=?', [r.user_id])
  await q('DELETE FROM sessions WHERE user_id=?', [r.user_id])
}, { auth: false, schema: z.object({ token: z.string().max(100), password: z.string().min(8, 'Use at least 8 characters').max(72) }), limit: [10, 900] })
