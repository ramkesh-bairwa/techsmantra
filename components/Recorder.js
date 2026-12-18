'use client'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { MonitorUp } from 'lucide-react'
import { send } from '@/lib/client'
const Ctx = createContext(null)
export const useRecorder = () => useContext(Ctx)

// Records the screen in 8-second pieces and uploads them in order. If the browser closes, earlier pieces are already safe.
export default function RecorderProvider({ course, org, required, children }) {
  const [on, setOn] = useState(false), [err, setErr] = useState(''), job = useRef(null)
  const stop = useCallback(async () => {
    const j = job.current; if (!j) return
    job.current = null; setOn(false)
    if (j.rec.state !== 'inactive') await new Promise(ok => { j.rec.addEventListener('stop', ok, { once: true }); j.rec.stop() })
    j.stream.getTracks().forEach(t => t.stop())
    await j.queue.catch(() => {})
    await send('/api/recordings/' + j.id).catch(() => {})
  }, [])
  const start = useCallback(async () => {
    setErr('')
    if (!navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder) return setErr('This browser cannot record the screen. Open the course in Chrome, Edge or Firefox on a computer.')
    let stream
    try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor', frameRate: { ideal: 8, max: 12 }, width: { max: 1600 } }, audio: false, monitorTypeSurfaces: 'include' }) }
    catch { return setErr('Recording did not start because screen sharing was not allowed.') }
    try {
      const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)), mime = type.split(';')[0]
      const { id } = await send('/api/recordings', { course, mime, consent: true })
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 700_000 }), j = { id, rec, stream, queue: Promise.resolve() }
      let n = 0
      const upload = async (blob, i) => {
        for (let t = 0; t < 5; t++) {
          const r = await fetch(`/api/recordings/${id}?n=${i}`, { method: 'PUT', body: blob }).catch(() => null)
          if (r?.ok) return
          if (r && r.status < 500 && r.status !== 429) break
          await new Promise(ok => setTimeout(ok, 1500 * (t + 1)))
        }
        throw new Error('upload')
      }
      rec.ondataavailable = e => { if (!e.data.size) return; const i = n++; j.queue = j.queue.then(() => upload(e.data, i)); j.queue.catch(() => { if (job.current === j) { setErr('The recording could not be uploaded. Check your internet and start it again.'); stop() } }) }
      stream.getVideoTracks()[0].onended = () => { if (job.current === j) { setErr('Screen sharing was stopped. Start it again to continue.'); stop() } }
      rec.start(8000); job.current = j; setOn(true)
    } catch (e) { stream.getTracks().forEach(t => t.stop()); setErr(e.message) }
  }, [course, stop])
  useEffect(() => () => { stop() }, [stop])
  return <Ctx.Provider value={{ on, start, stop, required, err }}>{children}</Ctx.Provider>
}
// Covers the lesson until recording starts. The learner agrees here, then the browser asks again.
// With "keep", children stay mounted once shown: a running test must not disappear if recording stops.
export function RecordGate({ org, keep, children }) {
  const { on, start, required, err } = useRecorder(), [ok, setOk] = useState(false), shown = useRef(false)
  if (!required || on || (keep && shown.current)) { shown.current = true; return children }
  return <section className="panel narrow stack" style={{ background: 'var(--wash)', border: 0 }}><MonitorUp size={44} aria-hidden="true" /><h1 style={{ fontSize: '2rem' }}>{org} asks for a screen recording</h1>
    <p>Your screen is recorded while you take this course. The recording goes to {org} when you finish. Choose “Entire screen” in the next window, and close private chats, email and banking pages first.</p>
    <p>There is no sound or camera in it. You can stop at any time, and the lessons will pause until you start again.</p>
    {err && <p className="note bad" role="alert">{err}</p>}
    <label className="check"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /> I agree to record my screen and share it with {org}.</label>
    <button className="btn" disabled={!ok} onClick={start}>Start recording</button></section>
}
export const RecBadge = () => { const { on } = useRecorder(); return on ? <span className="rec">Recording</span> : null }
