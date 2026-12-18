'use client'
import { useState } from 'react'
export default function Tabs({ label, tabs }) {
  const [n, setN] = useState(0)
  const key = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const x = (n + d + tabs.length) % tabs.length; setN(x); e.currentTarget.children[x].focus() }
  return <><div className="tabset" role="tablist" aria-label={label} onKeyDown={key}>{tabs.map((t, i) => <button key={t.name} id={'tab' + i} role="tab" type="button" aria-selected={i === n} aria-controls={'pane' + i} tabIndex={i === n ? 0 : -1} onClick={() => setN(i)}>{t.name}</button>)}</div>
    {tabs.map((t, i) => <div key={t.name} id={'pane' + i} role="tabpanel" aria-labelledby={'tab' + i} hidden={i !== n}>{t.body}</div>)}</>
}
