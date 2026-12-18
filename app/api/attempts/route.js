import { z } from 'zod'
import crypto from 'node:crypto'
import { api, fail } from '@/lib/api'
import { q, one, tx } from '@/lib/db'
import { getAccess, doneLessons } from '@/lib/courses'
import { settleStale } from '@/lib/attempts'
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a }
export const POST = api(async ({ user, body }) => {
  const c = await one('SELECT * FROM courses WHERE id=?', [body.course]), acc = c && await getAccess(user.id, c.id)
  if (!acc) fail(403, 'You do not have this course.')
  if (acc.require_camera && !body.camera) fail(400, 'Your organisation requires the camera for this test.')
  if (acc.require_recording && !(await one('SELECT id FROM recordings WHERE user_id=? AND course_id=? AND ended_at IS NULL AND started_at > UTC_TIMESTAMP() - INTERVAL 12 HOUR', [user.id, c.id]))) fail(400, 'Start the screen recording before the test.')
  await settleStale()
  const total = await one('SELECT COUNT(*) n FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=?', [c.id])
  if ((await doneLessons(user.id, c.id)).length < total.n) fail(400, 'Finish every lesson to unlock the final test.')
  const all = await q('SELECT id,section,question,opt_a,opt_b,opt_c,opt_d,level FROM questions WHERE course_id=?', [c.id])
  if (!all.length) fail(400, 'This course has no test yet.')
  // Pick evenly from each section, then keep sections together on the paper.
  const groups = Object.values(Object.groupBy(shuffle(all), x => x.section)), want = Math.min(c.test_questions, all.length), pick = new Set()
  for (let i = 0; pick.size < want; i++) for (const g of groups) if (g[i] && pick.size < want) pick.add(g[i])
  const paper = groups.flatMap(g => g.filter(x => pick.has(x)))
  const id = await tx(async (q, one) => {
    // Lock the enrolment so two tabs cannot open two attempts.
    await one('SELECT id FROM enrolments WHERE id=? FOR UPDATE', [acc.id])
    const s = await one("SELECT COUNT(*) n, SUM(status='in_progress') open FROM attempts WHERE user_id=? AND course_id=?", [user.id, c.id])
    if (+s.open) fail(409, 'This test is already open somewhere else. It closes by itself 90 seconds after that page stops.')
    if (s.n >= c.max_attempts) fail(403, `You have used all ${c.max_attempts} attempts.`)
    const r = await q(`INSERT INTO attempts (user_id,course_id,camera_on,question_ids,started_at,deadline_at,last_seen_at)
      VALUES (?,?,?,?,UTC_TIMESTAMP(),UTC_TIMESTAMP() + INTERVAL ? MINUTE,UTC_TIMESTAMP())`, [user.id, c.id, body.camera ? 1 : 0, JSON.stringify(paper.map(x => x.id)), c.test_minutes])
    return r.insertId
  })
  return { id, seconds: c.test_minutes * 60, questions: paper }
}, { schema: z.object({ course: z.number().int(), camera: z.boolean() }), limit: [20, 900] })
