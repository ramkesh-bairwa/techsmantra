import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { startSession } from '@/lib/auth'
import { q, one } from '@/lib/db'
const schema = z.object({ name: z.string().trim().min(2, 'Enter your name').max(100).optional(), current: z.string().max(200).optional(), password: z.string().min(8, 'Use at least 8 characters').max(72).optional() })
export const PATCH = api(async ({ user, body }) => {
  if (body.name) await q('UPDATE users SET name=? WHERE id=?', [body.name, user.id])
  if (body.password) {
    const u = await one('SELECT password_hash FROM users WHERE id=?', [user.id])
    if (u.password_hash && !(await bcrypt.compare(body.current || '', u.password_hash))) fail(400, 'Your current password is incorrect.')
    await q('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(body.password, 12), user.id])
    // Log out every other device.
    await q('DELETE FROM sessions WHERE user_id=?', [user.id])
    await startSession(user.id)
  }
}, { schema, limit: [10, 900] })
