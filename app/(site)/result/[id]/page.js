import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { q, one } from '@/lib/db'
import { settleStale } from '@/lib/attempts'
import { END_REASONS, EVENT_LABELS, fmtDateTime } from '@/lib/site'
import { Back } from '@/components/ui'
import ReviewForm from '@/components/ReviewForm'
export const metadata = { title: 'Test result', robots: { index: false } }
export default async function Result({ params }) {
  const { id } = await params, u = await requireUser('/result/' + id); await settleStale()
  const a = await one('SELECT a.*,TIMESTAMPDIFF(SECOND,a.started_at,a.submitted_at) took,c.title,c.slug,c.max_attempts,c.pass_percent FROM attempts a JOIN courses c ON c.id=a.course_id WHERE a.id=? AND a.user_id=?', [id, u.id])
  if (!a) notFound()
  if (a.status !== 'submitted') return <div className="wrap section"><h1>This test is still open</h1><p>It is running in another window. If that window is closed, it submits by itself within 90 seconds.</p><Link className="btn" href={'/result/' + id}>Check again</Link></div>
  const ids = JSON.parse(a.question_ids)
  const [qs, events, used, cert, review, best] = await Promise.all([q('SELECT q.*,x.chosen FROM questions q LEFT JOIN attempt_answers x ON x.question_id=q.id AND x.attempt_id=? WHERE q.id IN (?) ORDER BY FIELD(q.id,?)', [a.id, ids, ids]), q('SELECT type,created_at FROM attempt_events WHERE attempt_id=? ORDER BY id', [a.id]), one('SELECT COUNT(*) n FROM attempts WHERE user_id=? AND course_id=?', [u.id, a.course_id]), one('SELECT code FROM certificates WHERE user_id=? AND course_id=?', [u.id, a.course_id]), one('SELECT * FROM reviews WHERE user_id=? AND course_id=?', [u.id, a.course_id]), one('SELECT MAX(passed) p FROM attempts WHERE user_id=? AND course_id=?', [u.id, a.course_id])])
  // Correct answers stay hidden while the learner can still retake the same test to pass.
  const open = !!best.p || used.n >= a.max_attempts, left = Math.max(0, a.max_attempts - used.n), secs = {}
  for (const x of qs) { const s = secs[x.section] ??= { n: 0, ok: 0, bad: 0 }; s.n++; if (x.chosen) x.chosen === x.correct ? s.ok++ : s.bad++ }
  return <div className="wrap section"><div className="trail"><Back href="/dashboard">My learning</Back></div><div className="split" style={{ alignItems: 'start' }}><div><p className="muted">{a.title}, {fmtDateTime(a.submitted_at)}</p><p className="score num" style={{ margin: '0 0 12px', color: a.passed ? 'var(--green)' : 'var(--ink)' }}>{Math.round(a.percent)}%</p><h1>{a.passed ? 'You passed' : 'Not passed yet'}</h1>
    <p>{a.passed ? 'Your certificate is ready.' : `You need ${a.pass_percent}% to pass. ${left ? `You have ${left} ${left === 1 ? 'attempt' : 'attempts'} left. Start with the weakest section below.` : 'You have used all attempts. Read the answers below to learn from this test.'}`}</p>
    <div className="row">{cert && <><a className="btn" href={'/api/certificates/' + cert.code} download>Download certificate</a><Link className="btn line" href={'/verify/' + cert.code}>Public page</Link></>}{!best.p && left > 0 && <Link className="btn" href={`/learn/${a.slug}/test`}>Try again</Link>}<Link className="btn line" href={'/learn/' + a.slug}>Back to lessons</Link></div></div>
    <div><dl className="stats"><div><dt>Right</dt><dd>{a.correct}</dd></div><div><dt>Wrong</dt><dd>{a.wrong}</dd></div><div><dt>Skipped</dt><dd>{a.skipped}</dd></div><div><dt>Marks</dt><dd>{+a.score} / {a.max_score}</dd></div><div><dt>Time</dt><dd>{Math.floor(a.took / 60)}:{String(a.took % 60).padStart(2, '0')}</dd></div></dl>
      <p className={'note ' + (a.end_reason === 'submitted' ? '' : 'warn')}><strong>How it ended:</strong> {END_REASONS[a.end_reason] || a.end_reason}.{events.length > 0 && <> Warnings: {events.map(e => EVENT_LABELS[e.type]).join('; ')}.</>}</p></div></div>
    <section style={{ marginTop: 48 }}><h2>Marks by section</h2><div className="stack narrow">{Object.entries(secs).map(([n, s]) => <div key={n}><div className="row between"><span>{n}</span><span className="num">{s.ok} of {s.n} right{s.bad ? `, ${s.bad} wrong` : ''}</span></div><div className="bar"><i style={{ width: s.ok / s.n * 100 + '%' }} /></div></div>)}</div></section>
    <section style={{ marginTop: 48 }}><h2>Your answers</h2>{!open && <p className="note narrow">Correct answers and explanations open once you pass or use all your attempts.</p>}
      {qs.map((x, i) => { const st = !x.chosen ? 'Skipped' : x.chosen === x.correct ? 'Right' : 'Wrong'; return <details className="qr" key={x.id}><summary style={{ cursor: 'pointer' }}><span className={'tag ' + ({ Right: 'good', Wrong: 'bad' }[st] || '')}>{st}</span> <strong>{i + 1}. {x.question}</strong></summary><div style={{ marginTop: 10, maxWidth: 760 }}>{['a', 'b', 'c', 'd'].map(k => <div key={k} style={{ cursor: 'default' }} className={'bubble' + (open && k === x.correct ? ' right' : k === x.chosen ? (st === 'Right' ? ' right' : ' wrong') : '')}><b>{k}</b><span>{x['opt_' + k]}</span></div>)}{open && x.explanation && <p style={{ marginTop: 10 }}>{x.explanation}</p>}</div></details> })}</section>
    <section className="narrow" style={{ marginTop: 48 }}><h2>{review ? 'Your review' : 'Review this course'}</h2><ReviewForm course={a.course_id} initial={review} /></section></div>
}
