import { z } from 'zod'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { api, fail } from '@/lib/api'
import { q } from '@/lib/db'
import { getAccess } from '@/lib/courses'
import { filePath } from '@/lib/storage'
const schema = z.object({ course: z.number().int(), mime: z.enum(['video/webm', 'video/mp4']), consent: z.literal(true, 'Please agree to the recording first') })
export const POST = api(async ({ user, body }) => {
  const a = await getAccess(user.id, body.course)
  if (!a?.org_id || !a.require_recording) fail(403, 'This course does not need a recording.')
  await q('UPDATE recordings SET ended_at=UTC_TIMESTAMP() WHERE user_id=? AND course_id=? AND ended_at IS NULL', [user.id, body.course])
  const file = crypto.randomUUID() + (body.mime === 'video/mp4' ? '.mp4' : '.webm')
  fs.writeFileSync(filePath('recordings', file), '')
  const r = await q('INSERT INTO recordings (org_id,user_id,course_id,file,mime,consent_at) VALUES (?,?,?,?,?,UTC_TIMESTAMP())', [a.org_id, user.id, body.course, file, body.mime])
  return { id: r.insertId }
}, { schema, limit: [60, 3600] })
