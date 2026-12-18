import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { api, fail, rateLimit } from '@/lib/api'
import { startSession } from '@/lib/auth'
import { one } from '@/lib/db'
const schema = z.object({ email: z.string().trim().toLowerCase().max(190), password: z.string().max(200) })
const DUMMY = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO7ZQ3Q4j0uH6e0qkqvF7p0aK6a6y6Z1e'
export const POST = api(async ({ body }) => {
  await rateLimit('login|' + body.email, 10, 900)
  const u = await one('SELECT * FROM users WHERE email=?', [body.email])
  // Always compare, so response time does not reveal which emails exist.
  const ok = await bcrypt.compare(body.password, u?.password_hash || DUMMY)
  if (!u?.password_hash || !ok) fail(401, 'Email or password is incorrect.')
  if (u.is_blocked) fail(403, 'This account is blocked. Contact support.')
  await startSession(u.id)
  return { role: u.role }
}, { auth: false, schema, limit: [30, 900] })
