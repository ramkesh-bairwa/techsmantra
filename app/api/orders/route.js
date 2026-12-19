import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { q, one } from '@/lib/db'
import { managedOrg } from '@/lib/auth'
import { getAccess } from '@/lib/courses'
import { payMode, razorReady, createRazorOrder, fulfil } from '@/lib/pay'
const schema = z.object({ course: z.string().max(180), org: z.string().max(160).optional(), seats: z.coerce.number().int().min(1).max(1000).default(1) })
// The price always comes from the database, never from the browser.
export const POST = api(async ({ user, body }) => {
  const c = await one("SELECT id,title,price FROM courses WHERE slug=? AND status='published'", [body.course])
  if (!c) fail(404, 'This course is not available.')
  let org = null
  if (body.org) {
    org = await managedOrg(user.id, body.org)
    if (!org) fail(403, 'You do not manage this organisation.')
  } else if (await getAccess(user.id, c.id)) fail(409, 'You already have this course. Open it from My learning.')
  const mode = payMode(), seats = org ? body.seats : 1, amount = c.price * seats
  if (amount < 1) fail(400, 'This course has no price set.')
  // Demo mode gives courses away, so it never runs on the live site.
  if (mode === 'demo' && process.env.NODE_ENV === 'production') fail(503, 'Payments are not set up yet. Please contact support.')
  if (mode === 'razorpay' && !razorReady()) fail(503, 'Payments are not set up yet. Please contact support.')
  const o = await q('INSERT INTO orders (user_id,course_id,org_id,seats,amount,provider) VALUES (?,?,?,?,?,?)', [user.id, c.id, org?.id ?? null, seats, amount, mode])
  if (mode === 'demo') {
    await fulfil(o.insertId, 'demo')
    return { paid: true }
  }
  const rid = await createRazorOrder(o.insertId, amount)
  await q('UPDATE orders SET provider_order_id=? WHERE id=?', [rid, o.insertId])
  return { key: process.env.RAZORPAY_KEY_ID, order_id: rid, amount: amount * 100, name: c.title, prefill: { name: user.name, email: user.email } }
}, { schema, limit: [20, 900] })
