'use client'
import { useState } from 'react'
import { Star } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { send } from '@/lib/client'
export default function ReviewForm({ course, initial }) {
  const [rating, setR] = useState(initial?.rating || 0), [body, setB] = useState(initial?.body || ''), [msg, setMsg] = useState(null), router = useRouter()
  return <form className="stack" onSubmit={async e => { e.preventDefault(); try { await send('/api/reviews', { course, rating, body }); setMsg({ ok: 1, t: 'Thank you. Your review is on the course page.' }); router.refresh() } catch (x) { setMsg({ t: x.message }) } }}>
    <div className="stars" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setR(n)} style={{ background: 'none', border: 0, padding: 6, color: 'inherit' }}><Star size={30} className={n <= rating ? 'on' : ''} /></button>)}</div>
    <label className="field"><span>What helped, and what could be better?</span><textarea value={body} maxLength={1000} onChange={e => setB(e.target.value)} /></label>{msg && <p className={'note ' + (msg.ok ? 'good' : 'bad')} role="status">{msg.t}</p>}<div><button className="btn">Post review</button></div></form>
}
