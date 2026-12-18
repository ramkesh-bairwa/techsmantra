'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { send } from '@/lib/client'

// A button that calls the API once, shows errors next to itself and refreshes the page.
export function ActionButton({ url, body, method, className = 'btn', confirm: ask, to, children, onDone }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), router = useRouter()
  return <><button type="button" className={className} disabled={busy} onClick={async () => {
    if (ask && !window.confirm(ask)) return
    setBusy(true); setErr('')
    try { const r = await send(url, body, method); onDone?.(r); to ? router.push(to) : 0; router.refresh() } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }}>{children}</button>{err && <span className="note bad small" role="alert">{err}</span>}</>
}
// A form that posts its fields as JSON.
export function ApiForm({ url, method, extra, submit, done, to, children, className = 'stack', reset }) {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(null), router = useRouter()
  return <form className={className} onSubmit={async e => {
    e.preventDefault(); const f = e.currentTarget; setBusy(true); setMsg(null)
    try {
      const r = await send(url, { ...Object.fromEntries(new FormData(f)), ...extra }, method)
      if (to) { router.push(typeof to === 'string' ? to : to[0] + r[to[1]]); router.refresh(); return }
      setMsg({ ok: done || 'Saved.' }); if (reset) f.reset(); router.refresh()
    } catch (x) { setMsg({ bad: x.message }) } finally { setBusy(false) }
  }}>{children}
    {msg && <p className={'note ' + (msg.ok ? 'good' : 'bad')} role="status">{msg.ok || msg.bad}</p>}
    <button className="btn" disabled={busy}>{busy ? 'Please wait…' : submit}</button></form>
}
export const NavLinks = ({ items, className, label }) => {
  const path = usePathname()
  return <nav className={className} aria-label={label}>{items.map(([t, h, icon, exact]) => <Link key={h} href={h} aria-current={(exact ? path === h : path.startsWith(h)) ? 'page' : undefined}>{icon}{t}</Link>)}</nav>
}
export function LogoutButton() {
  const router = useRouter()
  return <button type="button" onClick={async () => { await send('/api/auth/logout').catch(() => {}); router.push('/'); router.refresh() }}>Log out</button>
}
// Closes open header menus on an outside click, Escape or a page change.
export function MenuCloser() {
  const path = usePathname()
  useEffect(() => {
    const close = e => document.querySelectorAll('details.menu[open]').forEach(d => { if (!e || e.key === 'Escape' || (e.type === 'click' && !d.contains(e.target))) d.open = false })
    close(); addEventListener('click', close); addEventListener('keydown', close)
    return () => { removeEventListener('click', close); removeEventListener('keydown', close) }
  }, [path])
  return null
}
