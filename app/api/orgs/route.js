import { z } from 'zod'
import { api } from '@/lib/api'
import { tx } from '@/lib/db'
import { slugify } from '@/lib/site'
import crypto from 'node:crypto'
export const POST = api(async ({ user, body }) => {
  const slug = `${slugify(body.name) || 'org'}-${crypto.randomBytes(3).toString('hex')}`
  await tx(async q => {
    const r = await q('INSERT INTO organisations (name,slug,owner_id) VALUES (?,?,?)', [body.name, slug, user.id])
    await q("INSERT INTO org_members (org_id,user_id,role) VALUES (?,?,'owner')", [r.insertId, user.id])
  })
  return { slug }
}, { schema: z.object({ name: z.string().trim().min(2, 'Enter the organisation name').max(140) }), limit: [5, 3600] })
