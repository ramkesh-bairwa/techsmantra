import crypto from 'node:crypto'
import { tx, q, one } from './db'
import { fail } from './api'

export const payMode = () => (process.env.PAYMENT_MODE === 'demo' ? 'demo' : 'razorpay')
export const razorReady = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)

export async function createRazorOrder(orderId, rupees) {
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64') },
    body: JSON.stringify({ amount: rupees * 100, currency: 'INR', receipt: 'order_' + orderId }),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) { console.error('Razorpay:', j?.error?.description); fail(502, 'The payment service did not respond. You have not been charged. Please try again.') }
  return j.id
}
export function validSignature(payload, signature, secret) {
  if (!secret || !signature) return false
  const a = Buffer.from(crypto.createHmac('sha256', secret).update(payload).digest('hex')), b = Buffer.from(String(signature))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
// Marks an order paid and gives access exactly once, even if the browser and the webhook both report it.
export async function fulfil(orderId, paymentId) {
  return tx(async (q, one) => {
    const o = await one('SELECT * FROM orders WHERE id=? FOR UPDATE', [orderId])
    if (!o || o.status === 'paid') return o
    await q("UPDATE orders SET status='paid', provider_payment_id=?, paid_at=UTC_TIMESTAMP() WHERE id=?", [paymentId, o.id])
    if (o.org_id) await q('INSERT INTO org_courses (org_id,course_id,seats) VALUES (?,?,?) ON DUPLICATE KEY UPDATE seats=seats+VALUES(seats)', [o.org_id, o.course_id, o.seats])
    else await q('INSERT INTO enrolments (user_id,course_id) VALUES (?,?) ON DUPLICATE KEY UPDATE approved=0', [o.user_id, o.course_id])
    return o
  })
}
