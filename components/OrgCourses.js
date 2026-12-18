'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { send } from '@/lib/client'
import { rupees } from '@/lib/site'
import PayButton from './PayButton'
export function BuySeats({ org, courses, demo }) {
  const [slug, setSlug] = useState(courses[0]?.slug || ''), [n, setN] = useState(5), c = courses.find(x => x.slug === slug), seats = Math.min(1000, Math.max(1, parseInt(n) || 1)), [ok, setOk] = useState('')
  return <div className="stack"><div className="form-grid"><label className="field"><span>Course</span><select value={slug} onChange={e => { setSlug(e.target.value); setOk('') }}>{courses.map(x => <option key={x.slug} value={x.slug}>{x.title}</option>)}</select></label><label className="field"><span>Seats</span><input type="number" min="1" max="1000" value={n} onChange={e => { setN(e.target.value); setOk('') }} /></label></div>
    {c && <><p className="num">{seats} × {rupees(c.price)} = <strong>{rupees(seats * c.price)}</strong></p><PayButton demo={demo} course={slug} org={org} seats={seats} label={`Pay ${rupees(seats * c.price)}`} onPaid={() => setOk(`${seats} ${+seats === 1 ? "seat" : "seats"} added to ${c.title}.`)} />{ok && <p className="note good" role="status">{ok}</p>}</>}</div>
}
export function OrgCourse({ org, c, people }) {
  const router = useRouter(), url = '/api/orgs/' + org, [pick, setPick] = useState([]), [msg, setMsg] = useState(null), [busy, setBusy] = useState(false), free = c.seats - c.used
  const act = async (body, t) => { setBusy(true); setMsg(null); try { const r = await send(url, body); setMsg({ ok: 1, t: t(r) }); setPick([]); router.refresh() } catch (e) { setMsg({ t: e.message }) } finally { setBusy(false) } }
  const set = patch => act({ action: 'settings', course: c.course_id, require_recording: !!c.require_recording, require_camera: !!c.require_camera, ...patch }, () => 'Settings saved.')
  return <div className="panel stack"><div className="row between"><h3 style={{ margin: 0 }}>{c.title}</h3><span className="tag">{c.used} of {c.seats} {c.seats === 1 ? 'seat' : 'seats'} used</span></div>
    <div className="row" style={{ gap: '10px 32px' }}><label className="check"><input type="checkbox" disabled={busy} checked={!!c.require_recording} onChange={e => set({ require_recording: e.target.checked })} /> Ask for a screen recording</label><label className="check"><input type="checkbox" disabled={busy} checked={!!c.require_camera} onChange={e => set({ require_camera: e.target.checked })} /> Require the camera in the test</label></div>
    {people.length ? <details className="acc" style={{ margin: 0 }}><summary>Assign to people ({free} {free === 1 ? 'seat' : 'seats'} free)</summary><div className="stack" style={{ padding: '4px 18px 18px' }}><label className="check"><input type="checkbox" checked={pick.length === people.length} onChange={e => setPick(e.target.checked ? people.map(p => p.id) : [])} /> <strong>Select all</strong></label>{people.map(p => <label key={p.id} className="check"><input type="checkbox" checked={pick.includes(p.id)} onChange={e => setPick(e.target.checked ? [...pick, p.id] : pick.filter(x => x !== p.id))} /> {p.name} <span className="muted">{p.email}</span></label>)}<div><button className="btn small" disabled={busy || !pick.length} onClick={() => act({ action: 'assign', course: c.course_id, users: pick }, r => `Assigned to ${r.assigned} ${r.assigned === 1 ? 'person' : 'people'}.`)}>Assign to {pick.length || 'selected'}</button></div></div></details> : <p className="muted small">Everyone in your organisation already has this course.</p>}
    {msg && <p className={'note ' + (msg.ok ? 'good' : 'bad')} role="status">{msg.t}</p>}</div>
}
