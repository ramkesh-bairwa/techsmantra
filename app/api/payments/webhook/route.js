// Razorpay webhook: gives access even if the buyer closes the page right after paying. Subscribe to "order.paid".
import { api, fail } from '@/lib/api'
import { one } from '@/lib/db'
import { validSignature, fulfil } from '@/lib/pay'
export const POST = api(async ({ req }) => {
  const raw = await req.text()
  if (!validSignature(raw, req.headers.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET)) fail(400, 'Bad signature')
  const e = JSON.parse(raw)
  if (e.event === 'order.paid') {
    const o = await one('SELECT id FROM orders WHERE provider_order_id=?', [e.payload.order.entity.id])
    if (o) await fulfil(o.id, e.payload.payment.entity.id)
  }
}, { auth: false, csrf: false })
