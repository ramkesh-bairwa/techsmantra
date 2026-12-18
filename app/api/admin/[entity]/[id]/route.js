import { api, fail } from '@/lib/api'
import { q } from '@/lib/db'
import { ENTITIES, clean } from '@/lib/admin'
export const PATCH = api(async ({ req, user, params }) => {
  if (!Object.hasOwn(ENTITIES, params.entity) && params.entity !== 'users') fail(404, 'Unknown item.')
  const data = clean(params.entity, await req.json().catch(() => null), true)
  if (params.entity === 'users') {
    if (+params.id === user.id) fail(400, 'You cannot change your own role or block yourself.')
    if (data.is_blocked) await q('DELETE FROM sessions WHERE user_id=?', [params.id])
  }
  if (Object.keys(data).length) await q('UPDATE ?? SET ? WHERE id=?', [params.entity, data, params.id])
}, { auth: 'admin' })
export const DELETE = api(async ({ params }) => {
  if (!Object.hasOwn(ENTITIES, params.entity)) fail(404, 'Unknown item.')
  await q('DELETE FROM ?? WHERE id=?', [params.entity, params.id])
}, { auth: 'admin' })
