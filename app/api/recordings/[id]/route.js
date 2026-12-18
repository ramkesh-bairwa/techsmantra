import fs from 'node:fs'
import { api, fail } from '@/lib/api'
import { q, one, tx } from '@/lib/db'
import { filePath, streamFile } from '@/lib/storage'
const MAX_CHUNK = 12 * 1024 * 1024

// Appends one chunk. Order is enforced, and a repeated chunk is accepted without writing it twice.
export const PUT = api(async ({ req, user, params }) => {
  const n = +new URL(req.url).searchParams.get('n')
  if (+req.headers.get('content-length') > MAX_CHUNK) fail(413, 'Chunk too large')
  const buf = Buffer.from(await req.arrayBuffer())
  if (buf.length > MAX_CHUNK) fail(413, 'Chunk too large')
  return tx(async (q, one) => {
    const r = await one('SELECT * FROM recordings WHERE id=? AND user_id=? FOR UPDATE', [params.id, user.id])
    if (!r || r.ended_at) fail(409, 'This recording is closed.')
    if (n < r.next_chunk) return { ok: true }
    if (n !== r.next_chunk) fail(409, 'Chunk out of order')
    if (r.bytes + buf.length > (+process.env.RECORDING_MAX_MB || 1024) * 1048576) fail(413, 'Recording limit reached')
    fs.appendFileSync(filePath('recordings', r.file), buf)
    await q('UPDATE recordings SET bytes=bytes+?, next_chunk=next_chunk+1 WHERE id=?', [buf.length, r.id])
  })
})
export const POST = api(async ({ user, params }) => {
  await q('UPDATE recordings SET ended_at=COALESCE(ended_at,UTC_TIMESTAMP()) WHERE id=? AND user_id=?', [params.id, user.id])
})
// Only managers of the organisation can watch, and only after the learner has finished the course.
export const GET = api(async ({ req, user, params }) => {
  const r = await one(`SELECT r.* FROM recordings r JOIN org_members m ON m.org_id=r.org_id AND m.user_id=? AND m.role IN ('owner','manager')
    JOIN enrolments e ON e.user_id=r.user_id AND e.course_id=r.course_id AND e.status='completed' WHERE r.id=?`, [user.id, params.id])
  if (!r) fail(404, 'Recording not found.')
  return streamFile(req, filePath('recordings', r.file), r.mime)
})
export const DELETE = api(async ({ user, params }) => {
  const r = await one("SELECT r.* FROM recordings r JOIN org_members m ON m.org_id=r.org_id AND m.user_id=? AND m.role IN ('owner','manager') WHERE r.id=?", [user.id, params.id])
  if (!r) fail(404, 'Recording not found.')
  await q('DELETE FROM recordings WHERE id=?', [r.id])
  fs.rmSync(filePath('recordings', r.file), { force: true })
})
