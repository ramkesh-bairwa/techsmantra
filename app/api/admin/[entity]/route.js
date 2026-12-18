import { api, fail } from '@/lib/api'
import { q } from '@/lib/db'
import { ENTITIES, clean } from '@/lib/admin'
export const POST = api(async ({ req, params }) => {
  if (!Object.hasOwn(ENTITIES, params.entity)) fail(404, 'Unknown item.')
  const data = clean(params.entity, await req.json().catch(() => null))
  const r = await q('INSERT INTO ?? SET ?', [params.entity, data])
  return { id: r.insertId }
}, { auth: 'admin' })
