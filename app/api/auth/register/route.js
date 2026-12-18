import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { startSession } from '@/lib/auth'
import { q, one } from '@/lib/db'
const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100),
  email: z.string().trim().toLowerCase().max(190).pipe(z.email('Enter a valid email')),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
})
export const POST = api(async ({ body }) => {
  if (await one('SELECT id FROM users WHERE email=?', [body.email])) fail(409, 'An account with this email already exists. Log in instead.')
  const r = await q('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [body.name, body.email, await bcrypt.hash(body.password, 12)])
  await startSession(r.insertId)
}, { auth: false, schema, limit: [10, 3600] })
