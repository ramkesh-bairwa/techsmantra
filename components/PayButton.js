'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { send } from '@/lib/client'
const loadScript = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => no(new Error('The payment window could not load. Check your internet or ad blocker.')); document.body.append(s) })
export default function PayButton({ demo, course, org, seats, label, to, onPaid }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), router = useRouter()
  const done = () => { onPaid?.(); if (to) router.push(to); router.refresh(); setBusy(false) }
  async function pay() {
    setBusy(true); setErr('')
    try {
      const o = await send('/api/orders', { course, org, seats })
      if (o.paid) return done()
      await loadScript()
      new window.Razorpay({ key: o.key, order_id: o.order_id, amount: o.amount, currency: 'INR', name: document.querySelector('.logo')?.textContent, description: o.name, prefill: o.prefill, theme: { color: '#131417' }, modal: { ondismiss: () => setBusy(false) },
        handler: async r => { try { await send('/api/orders/verify', { razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature }); done() } catch (e) { setErr(e.message); setBusy(false) } } }).open()
    } catch (e) { setErr(e.message); setBusy(false) }
  }
  return <>{demo && <p className="note warn small"><strong>Test mode.</strong> No money is charged. Add Razorpay keys to take real payments.</p>}<button type="button" className="btn wide" disabled={busy} onClick={pay}>{busy ? 'Please wait…' : label}</button>{err && <p className="note bad" role="alert">{err}</p>}</>
}
