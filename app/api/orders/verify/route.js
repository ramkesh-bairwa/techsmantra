import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { one } from '@/lib/db'
import { validSignature, fulfil } from '@/lib/pay'
const s = z.string().max(200)
export const POST = api(async ({ user, body: b }) => {
  const o = await one('SELECT * FROM orders WHERE provider_order_id=? AND user_id=?', [b.razorpay_order_id, user.id])
  if (!o) fail(404, 'We could not find this order.')
  if (!validSignature(`${b.razorpay_order_id}|${b.razorpay_payment_id}`, b.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) fail(400, 'We could not confirm this payment. If money was taken, contact support with your payment ID.')
  await fulfil(o.id, b.razorpay_payment_id)
}, { schema: z.object({ razorpay_order_id: s, razorpay_payment_id: s, razorpay_signature: s }) })
