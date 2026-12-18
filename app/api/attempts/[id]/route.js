import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { q, one } from '@/lib/db'
import { finalise } from '@/lib/attempts'
import { EVENT_LABELS, END_REASONS } from '@/lib/site'
const schema = z.object({
  action: z.enum(['answer', 'ping', 'event', 'end']),
  question: z.number().int().optional(),
  chosen: z.enum(['a', 'b', 'c', 'd']).nullable().optional(),
  type: z.string().max(30).optional(),
})
export const POST = api(async ({ user, params, body }) => {
  const a = await one('SELECT *, GREATEST(0, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), deadline_at)) secs, UTC_TIMESTAMP() > deadline_at + INTERVAL 5 SECOND late FROM attempts WHERE id=? AND user_id=?', [params.id, user.id])
  if (!a) fail(404, 'Test not found.')
  if (a.status === 'submitted') return { ended: true }
  if (a.late) { await finalise(a.id, 'time_up'); return { ended: true } }
  await q('UPDATE attempts SET last_seen_at=UTC_TIMESTAMP() WHERE id=?', [a.id])
  if (body.action === 'answer') {
    if (!JSON.parse(a.question_ids).includes(body.question)) fail(400, 'This question is not in your test.')
    if (body.chosen) await q('INSERT INTO attempt_answers VALUES (?,?,?) ON DUPLICATE KEY UPDATE chosen=VALUES(chosen)', [a.id, body.question, body.chosen])
    else await q('DELETE FROM attempt_answers WHERE attempt_id=? AND question_id=?', [a.id, body.question])
  }
  if (body.action === 'event') {
    if (!Object.hasOwn(EVENT_LABELS, body.type)) fail(400, 'Unknown event.')
    await q('INSERT INTO attempt_events (attempt_id,type) VALUES (?,?)', [a.id, body.type])
    await q('UPDATE attempts SET strikes=strikes+1 WHERE id=?', [a.id])
    const { strikes } = await one('SELECT strikes FROM attempts WHERE id=?', [a.id])
    if (strikes >= 3) await finalise(a.id, 'three_warnings')
    return { strikes, ended: strikes >= 3 }
  }
  if (body.action === 'end') {
    const r = Object.hasOwn(END_REASONS, body.type) ? body.type : 'submitted'
    await finalise(a.id, r)
    return { ended: true }
  }
  return { secs: a.secs, strikes: a.strikes }
}, { schema })
