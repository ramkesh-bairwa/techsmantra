import { z } from 'zod'
import { api, rateLimit } from '@/lib/api'
import { token, sha } from '@/lib/auth'
import { q, one } from '@/lib/db'
import { sendMail } from '@/lib/mail'
import { SITE, siteUrl } from '@/lib/site'
export const POST = api(async ({ body }) => {
  await rateLimit('forgot|' + body.email, 3, 3600)
  const u = await one('SELECT id FROM users WHERE email=? AND is_blocked=0', [body.email])
  if (u) {
    const t = token()
    await q('DELETE FROM password_resets WHERE user_id=? OR expires_at<UTC_TIMESTAMP()', [u.id])
    await q('INSERT INTO password_resets VALUES (?,?,UTC_TIMESTAMP() + INTERVAL 1 HOUR)', [sha(t), u.id])
    // Not awaited: the reply must take the same time whether or not the account exists.
    sendMail(body.email, `Reset your ${SITE} password`, `Open this link within 1 hour to set a new password:\n${siteUrl()}/reset?token=${t}\n\nIf you did not ask for this, ignore this email.`)
  }
}, { auth: false, schema: z.object({ email: z.string().trim().toLowerCase().max(190) }), limit: [10, 3600] })
