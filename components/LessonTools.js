'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CircleCheck } from 'lucide-react'
import { send } from '@/lib/client'
export default function LessonTools({ id, done, next, test, remaining, open }) {
  const router = useRouter(), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const go = async mark => {
    setBusy(true); setErr('')
    try { if (mark !== done) await send('/api/progress', { lesson: id, done: mark }); if (mark) { if (next) router.push(next); else if (!remaining) router.push(test) } router.refresh() } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  return <div className="stack" style={{ marginTop: 36 }}><div className="row">{done ? <><span className="isdone"><CircleCheck size={20} aria-hidden="true" /> Lesson done</span>{!remaining && <Link className="btn" href={test}>Go to the final test</Link>}</> : <button className="btn" disabled={busy} onClick={() => go(true)}>{next ? 'Mark done and continue' : remaining ? 'Mark done' : 'Finish and go to the test'}</button>}{done && <button className="linkbtn" disabled={busy} onClick={() => go(false)}>Mark as not done</button>}</div>
    {!next && remaining > 0 && <p className="note">{remaining} earlier {remaining === 1 ? 'lesson is' : 'lessons are'} still open. Finish them to unlock the final test. {open && <Link href={open}>Open the next one</Link>}</p>}{err && <p className="note bad" role="alert">{err}</p>}</div>
}
export function Notes({ id, initial }) {
  const [v, setV] = useState(initial), [s, setS] = useState(''), t = useRef(), latest = useRef(initial), saved = useRef(initial)
  const save = async () => { clearTimeout(t.current); const x = latest.current; if (x === saved.current) return; try { await send('/api/progress', { lesson: id, note: x }); saved.current = x; setS('Saved') } catch { setS('Not saved. Check your internet.') } }
  useEffect(() => () => { save() }, []) // eslint-disable-line
  return <label className="field"><span>My notes</span><textarea rows={9} maxLength={5000} value={v} placeholder="Write in your own words. Only you can see this." onChange={e => { setV(e.target.value); latest.current = e.target.value; setS('Saving…'); clearTimeout(t.current); t.current = setTimeout(save, 900) }} onBlur={save} /><small role="status">{s}</small></label>
}
