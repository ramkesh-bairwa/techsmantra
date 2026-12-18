import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { q } from '@/lib/db'
import { getAccess } from '@/lib/courses'
const schema = z.object({ course: z.number().int(), rating: z.number().int().min(1, 'Choose a rating').max(5), body: z.string().trim().max(1000) })
export const POST = api(async ({ user, body }) => {
  const a = await getAccess(user.id, body.course)
  if (a?.status !== 'completed') fail(403, 'You can review a course after finishing it.')
  await q('INSERT INTO reviews (user_id,course_id,rating,body) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE rating=VALUES(rating), body=VALUES(body)', [user.id, body.course, body.rating, body.body])
}, { schema, limit: [20, 3600] })
