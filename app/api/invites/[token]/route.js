import { api, fail } from '@/lib/api'
import { tx } from '@/lib/db'
export const POST = api(({ user, params }) => tx(async (q, one) => {
  const i = await one('SELECT * FROM org_invites WHERE token=? AND accepted_at IS NULL AND expires_at>UTC_TIMESTAMP() FOR UPDATE', [params.token])
  if (!i) fail(404, 'This invite has expired or was already used. Ask your organisation for a new one.')
  await q('INSERT IGNORE INTO org_members (org_id,user_id) VALUES (?,?)', [i.org_id, user.id])
  await q('UPDATE org_invites SET accepted_at=UTC_TIMESTAMP() WHERE id=?', [i.id])
}), { limit: [20, 900] })
