'use client'
import { useState } from 'react'
// One real question on the home page, so a visitor can try the product before signing up.
export default function OmrQuestion({ q }) {
  const [pick, setPick] = useState(null)
  return <section className="omr" aria-label="Try a question">
    <p className="small muted" style={{ marginBottom: 6 }}>From {q.course}</p>
    <h3>{q.question}</h3>
    {['a', 'b', 'c', 'd'].map(k => <button key={k} type="button" className={'bubble' + (pick ? (k === q.correct ? ' right' : k === pick ? ' wrong' : '') : '')} disabled={!!pick} onClick={() => setPick(k)}><b>{k}</b><span>{q['opt_' + k]}</span></button>)}
    <p role="status" style={{ margin: '12px 0 0', minHeight: '3.2em' }}>{pick ? <><strong>{pick === q.correct ? 'Correct. ' : `The answer is ${q.correct.toUpperCase()}. `}</strong>{q.explanation}</> : <span className="muted">Choose an answer to check yourself.</span>}</p>
  </section>
}
