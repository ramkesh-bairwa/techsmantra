'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Flag } from 'lucide-react'
import { send } from '@/lib/client'
import { FaceWatch } from '@/lib/faceWatch'
import { useRecorder } from './Recorder'
const WARN = { looked_away: 'Keep your eyes on the screen', no_face: 'We cannot see your face', many_faces: 'Only you should be in view', camera_off: 'Your camera was turned off', fullscreen_exit: 'You left full screen', tab_hidden: 'You switched to another tab or app', recording_off: 'Your screen recording stopped' }
const CAM = { null: 'Ready. Your face is clear.', no_face: 'Move into view of the camera.', many_faces: 'More than one face is in view.', looked_away: 'Look straight at the screen.' }
const full = () => document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}) ?? Promise.resolve()

export default function TestRoom({ course, left, max, camera: mustCam, org }) {
  const router = useRouter(), recorder = useRecorder()
  const [cam, setCam] = useState(mustCam), [camState, setCamState] = useState('off'), [agree, setAgree] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const [test, setTest] = useState(null), [i, setI] = useState(0), [ans, setAns] = useState({}), [later, setLater] = useState({}), [secs, setSecs] = useState(0), [strikes, setStrikes] = useState(0), [warn, setWarn] = useState(null), [grace, setGrace] = useState(15), [ending, setEnding] = useState(false), [offline, setOffline] = useState(false)
  const video = useRef(), stream = useRef(), watch = useRef(), live = useRef({}), unsaved = useRef(new Map()), deadline = useRef(0)
  live.current.test = test; live.current.warn = warn

  const finish = useCallback(async reason => {
    const L = live.current; if (!L.test || L.over) return
    L.over = true; setEnding(true)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    watch.current?.stop(); stream.current?.getTracks().forEach(t => t.stop())
    if (!reason.server) {
      for (const [question, chosen] of unsaved.current) await send('/api/attempts/' + L.test.id, { action: 'answer', question, chosen }).catch(() => {})
      for (let t = 0; t < 4; t++) { try { await send('/api/attempts/' + L.test.id, { action: 'end', type: reason }); break } catch { await new Promise(ok => setTimeout(ok, 1500)) } }
    }
    await recorder.stop()
    router.replace('/result/' + L.test.id)
  }, [router, recorder])

  const strike = useCallback(async type => {
    const L = live.current; if (!L.test || L.over || L.warn || L.striking) return
    L.striking = true; setWarn(type); setGrace(15)
    try {
      const r = await send('/api/attempts/' + L.test.id, { action: 'event', type })
      if (r.ended) { setStrikes(3); await new Promise(ok => setTimeout(ok, 2200)); return finish({ server: true }) }
      setStrikes(r.strikes)
    } catch { setStrikes(s => s + 1) } finally { L.striking = false }
  }, [finish])
  live.current.strike = strike; live.current.finish = finish

  // Camera: on only after the learner asks for it.
  useEffect(() => {
    if (!cam) return
    let dead = false; setCamState('loading')
    ;(async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false })
        if (dead) return s.getTracks().forEach(t => t.stop())
        stream.current = s; s.getVideoTracks()[0].onended = () => live.current.strike('camera_off')
        video.current.srcObject = s; await video.current.play().catch(() => {})
        const w = watch.current = new FaceWatch((kind, lasting) => { if (live.current.test) { if (lasting) live.current.strike(kind) } else setCamState(String(kind)) })
        await w.start(video.current)
      } catch (e) { if (!dead) { console.warn(e); setCamState(e.name === 'NotAllowedError' ? 'denied' : e.name === 'NotFoundError' ? 'missing' : 'failed') } }
    })()
    return () => { dead = true; watch.current?.stop(); stream.current?.getTracks().forEach(t => t.stop()); setCamState('off') }
  }, [cam])
  // The video element moves from the rules page to the test, so attach the stream again.
  useEffect(() => { if (test && cam && video.current) { video.current.srcObject = stream.current; video.current.play().catch(() => {}); clearInterval(watch.current.timer); const v = video.current; watch.current.timer = setInterval(() => watch.current.tick(v), 250) } }, [test, cam])

  useEffect(() => {
    if (!test) return
    const id = test.id, L = live.current, canFull = !!document.documentElement.requestFullscreen
    history.pushState(history.state, '', location.href)
    const back = () => L.finish('back_pressed')
    const bye = () => { if (!L.over) { L.over = true; navigator.sendBeacon('/api/attempts/' + id, new Blob([JSON.stringify({ action: 'end', type: 'tab_closed' })], { type: 'application/json' })) } }
    const hide = () => { if (document.hidden) L.strike('tab_hidden') }
    const fs = () => { if (canFull && !document.fullscreenElement) L.strike('fullscreen_exit') }
    const no = e => e.preventDefault()
    const shown = e => { if (e.persisted) location.replace('/result/' + id) }
    addEventListener('popstate', back); addEventListener('pagehide', bye); addEventListener('pageshow', shown); document.addEventListener('visibilitychange', hide); document.addEventListener('fullscreenchange', fs)
    for (const t of ['copy', 'cut', 'contextmenu']) document.addEventListener(t, no)
    const clock = setInterval(() => { const s = Math.max(0, Math.round((deadline.current - Date.now()) / 1000)); setSecs(s); if (!s) L.finish('time_up') }, 500)
    const beat = setInterval(async () => {
      try {
        for (const [question, chosen] of unsaved.current) { await send('/api/attempts/' + id, { action: 'answer', question, chosen }); if (unsaved.current.get(question) === chosen) unsaved.current.delete(question) }
        const r = await send('/api/attempts/' + id, { action: 'ping' }); setOffline(false); if (r.ended) L.finish({ server: true }); else deadline.current = Date.now() + r.secs * 1000
      } catch { setOffline(true) }
    }, 15000)
    return () => { removeEventListener('popstate', back); removeEventListener('pagehide', bye); removeEventListener('pageshow', shown); document.removeEventListener('visibilitychange', hide); document.removeEventListener('fullscreenchange', fs); for (const t of ['copy', 'cut', 'contextmenu']) document.removeEventListener(t, no); clearInterval(clock); clearInterval(beat) }
  }, [test])

  useEffect(() => { if (test && recorder.required && !recorder.on) live.current.strike('recording_off') }, [test, recorder.required, recorder.on])
  // The warning screen hides the question and cannot be used as a pause.
  useEffect(() => {
    if (!warn || strikes >= 3) return
    if (grace <= 0) { const t = warn; live.current.warn = null; setWarn(null); strike(t); return }
    const t = setTimeout(() => setGrace(g => g - 1), 1000); return () => clearTimeout(t)
  }, [warn, grace, strikes, strike])

  async function begin() {
    setBusy(true); setErr('')
    await full() // must run inside the click
    try {
      const t = await send('/api/attempts', { course: course.id, camera: cam })
      watch.current?.calibrate(); deadline.current = Date.now() + t.seconds * 1000; setSecs(t.seconds); setTest(t)
    } catch (e) { setErr(e.message); if (document.fullscreenElement) document.exitFullscreen() } finally { setBusy(false) }
  }
  const choose = async (question, chosen) => {
    setAns(a => ({ ...a, [question]: chosen })); unsaved.current.set(question, chosen)
    try { const r = await send('/api/attempts/' + test.id, { action: 'answer', question, chosen }); if (unsaved.current.get(question) === chosen) unsaved.current.delete(question); if (r.ended) finish({ server: true }) } catch { setOffline(true) }
  }
  const resume = async () => { if (recorder.required && !recorder.on) { await recorder.start(); return } await full(); if (stream.current && stream.current.getVideoTracks()[0].readyState === 'ended') { setCamLost(); return } watch.current?.rest(); setWarn(null) }
  const setCamLost = () => { live.current.warn = null; setWarn(null); strike('camera_off') }

  if (!test) {
    const camOk = !cam || camState === 'null'
    return <div className="split" style={{ alignItems: 'start' }}><section className="stack"><h1>{course.title}: final test</h1>
      <div className="stats" style={{ margin: 0 }}><div><dt>Questions</dt><dd>{course.questions}</dd></div><div><dt>Minutes</dt><dd>{course.minutes}</dd></div><div><dt>To pass</dt><dd>{course.pass}%</dd></div><div><dt>Attempts left</dt><dd>{left} of {max}</dd></div></div>
      <h2 style={{ fontSize: '1.5rem' }}>Before you start</h2><ul className="prose" style={{ fontSize: '1.0625rem' }}>
        <li>{+course.negative ? `A right answer gives 1 mark. A wrong answer takes away ${course.negative}.` : 'A right answer gives 1 mark. There is no negative marking.'}</li>
        <li>The test opens in full screen. <strong>Going back, reloading or closing the tab submits it</strong> and completes the course.</li>
        <li>You get <strong>two warnings</strong> for leaving full screen, switching tabs or, with the camera on, looking away. The <strong>third ends the test</strong>.</li><li>Answers are saved as you choose them.</li></ul></section>
      <section className="panel stack"><h2 style={{ fontSize: '1.5rem' }}>Camera monitoring</h2>
        <label className="check"><input type="checkbox" checked={cam} disabled={mustCam} onChange={e => setCam(e.target.checked)} /><span><strong>{mustCam ? `${org} requires the camera for this test` : 'Turn on my camera'}</strong><br /><span className="muted small">Your browser checks that you are facing the screen. The video is not recorded or uploaded. Your certificate will say the test was camera-monitored.</span></span></label>
        {cam && <><video ref={video} className="cam" muted playsInline aria-label="Your camera" /><p className={'note ' + (camState === 'null' ? 'good' : ['denied', 'missing', 'failed'].includes(camState) ? 'bad' : 'warn')} role="status">{{ loading: 'Starting the camera…', off: 'Starting the camera…', denied: 'Camera access is blocked. Allow it from the lock icon in the address bar, then reload this page.', missing: 'No camera was found on this device.', failed: 'The face check could not start. Try Chrome or Edge, or reload this page.' }[camState] || CAM[camState]}</p></>}
        <label className="check"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> I have read the rules and I am ready.</label>
        {err && <p className="note bad" role="alert">{err}</p>}
        <button className="btn" disabled={!agree || !camOk || busy || !left || (recorder.required && !recorder.on)} onClick={begin}>{left ? (busy ? 'Opening…' : 'Start test in full screen') : 'No attempts left'}</button></section></div>
  }
  const q = test.questions[i], done = Object.values(ans).filter(Boolean).length, sections = []
  test.questions.forEach((x, n) => { if (sections.at(-1)?.name !== x.section) sections.push({ name: x.section, items: [] }); sections.at(-1).items.push([x, n]) })
  return <div className="exam">
    <header><strong className="grow">{course.title}</strong>{offline && <span className="tag warn" role="status">Offline. Answers will be saved when you reconnect.</span>}<span className="strikes" aria-label={`${strikes} of 3 warnings`}><span className="small">Warnings</span>{[0, 1, 2].map(n => <i key={n} className={n < strikes ? 'on' : ''} />)}</span><span className={'clock' + (secs < 120 ? ' low' : '')} role="timer">{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</span></header>
    <main><section className="question" key={q.id}><p className="muted">Question {i + 1} of {test.questions.length}, {q.section} <span className="tag">{q.level}</span></p><h2 id="qt">{q.question}</h2><div role="radiogroup" aria-labelledby="qt">{['a', 'b', 'c', 'd'].map(k => <label key={k} className={'bubble' + (ans[q.id] === k ? ' on' : '')}><input type="radio" name="answer" checked={ans[q.id] === k} onChange={() => choose(q.id, k)} /><b aria-hidden="true">{k}</b><span>{q['opt_' + k]}</span></label>)}</div></section>
      <aside className="sheet">{cam && <video ref={video} className="cam" muted playsInline aria-label="Your camera" />}<p className="small" style={{ margin: '10px 0 0' }}><strong>{done}</strong> answered, <strong>{test.questions.length - done}</strong> left</p>{sections.map((s, n) => <div key={n}><h3>{s.name}</h3><div className="grid">{s.items.map(([x, n]) => <button key={x.id} className={(ans[x.id] ? 'done' : '') + (later[x.id] ? ' later' : '')} aria-current={n === i ? 'true' : undefined} aria-label={`Question ${n + 1}${ans[x.id] ? ', answered' : ''}${later[x.id] ? ', marked for later' : ''}`} onClick={() => setI(n)}>{n + 1}</button>)}</div></div>)}</aside></main>
    <footer><button className="btn line" disabled={!i} onClick={() => setI(i - 1)}>Previous</button><button className="btn" disabled={i === test.questions.length - 1} onClick={() => setI(i + 1)}>Next</button><button className="btn line" aria-pressed={!!later[q.id]} onClick={() => setLater(l => ({ ...l, [q.id]: !l[q.id] }))}><Flag size={17} aria-hidden="true" /> {later[q.id] ? 'Remove mark' : 'Mark for later'}</button>{ans[q.id] && <button className="linkbtn" onClick={() => choose(q.id, null)}>Clear answer</button>}<span className="grow hide-small" /><SubmitButton left={test.questions.length - done} onYes={() => finish('submitted')} /></footer>
    {warn && !ending && <div className={'cover-all' + (strikes >= 3 ? ' red' : '')} role="alertdialog" aria-modal="true" aria-labelledby="wt"><div><h2 id="wt">{strikes >= 3 ? 'Test ended' : WARN[warn]}</h2>{strikes >= 3 ? <p>This was the third warning. Your answers have been submitted.</p> : <><p style={{ fontSize: '1.3rem' }}>Warning {Math.max(1, strikes)} of 2. {strikes >= 2 ? 'The next one ends the test.' : 'The third one ends the test.'}</p><button className="btn" autoFocus onClick={resume}>{recorder.required && !recorder.on ? 'Start recording again' : 'Return to the test'}</button><p style={{ marginTop: 14 }}>Return within {grace} seconds, or it counts as another warning.</p></>}</div></div>}
    {ending && <div className="cover-all"><div role="status"><h2>Submitting your test</h2><p>Please keep this page open for a moment.</p></div></div>}
  </div>
}
function SubmitButton({ left, onYes }) {
  const [ask, setAsk] = useState(false)
  return ask ? <div className="row" role="group" aria-label="Confirm"><span>{left ? `${left} not answered. Submit anyway?` : 'Submit the test?'}</span><button className="btn red" onClick={onYes}>Submit</button><button className="btn line" onClick={() => setAsk(false)}>Keep working</button></div> : <button className="btn sun" onClick={() => setAsk(true)}>Submit test</button>
}
