import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { q, one } from '@/lib/db'
import { getAccess } from '@/lib/courses'
const schema = z.object({ lesson: z.number().int(), done: z.boolean().optional(), note: z.string().max(5000).optional() })
export const POST = api(async ({ user, body }) => {
  const l = await one('SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=?', [body.lesson])
  if (!l || !(await getAccess(user.id, l.course_id))) fail(403, 'You do not have this course.')
  if (body.done === true) await q('INSERT IGNORE INTO lesson_progress (user_id,lesson_id) VALUES (?,?)', [user.id, body.lesson])
  if (body.done === false) await q('DELETE FROM lesson_progress WHERE user_id=? AND lesson_id=?', [user.id, body.lesson])
  if (body.note !== undefined) await q('INSERT INTO lesson_notes VALUES (?,?,?) ON DUPLICATE KEY UPDATE body=VALUES(body)', [user.id, body.lesson, body.note])
}, { schema })
