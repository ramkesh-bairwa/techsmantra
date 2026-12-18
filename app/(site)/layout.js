import Link from 'next/link'
import { Search, Menu, ChevronDown } from 'lucide-react'
import { getUser } from '@/lib/auth'
import { one } from '@/lib/db'
import { getTree } from '@/lib/courses'
import { byGoal } from '@/lib/goals'
import { SITE } from '@/lib/site'
import { Logo } from '@/components/ui'
import { Art } from '@/components/Art'
import { LogoutButton, MenuCloser } from '@/components/client'
export default async function SiteLayout({ children }) {
  const [u, tree] = await Promise.all([getUser(), getTree()])
  const org = u && await one("SELECT org_id FROM org_members WHERE user_id=? AND role IN ('owner','manager') LIMIT 1", [u.id])
  return <>
    <header className="top"><div className="wrap">
      <Logo />
      <details className="menu left hide-small"><summary>Subjects <ChevronDown size={18} aria-hidden="true" /></summary><div>{byGoal(tree).map(g => <div key={g.key}><b>{g.name}</b>{g.items.map(c => <Link key={c.id} href={'/category/' + c.slug}><Art name={c.icon} size={22} />{c.name}</Link>)}</div>)}</div></details>
      <nav className="hide-small" style={{ marginLeft: 'auto' }} aria-label="Main"><Link href="/courses"><Search size={18} aria-hidden="true" />Find a course</Link><Link href="/classes/9">Class 9 to 12</Link><Link href="/organisations">For organisations</Link>{u && <Link href="/dashboard">My learning</Link>}</nav>
      {u ? <details className="menu hide-small"><summary aria-label="Your account"><span className="avatar">{u.name[0].toUpperCase()}</span></summary><div>
        <span className="small muted" style={{ padding: '6px 12px' }}>{u.email}</span><Link href="/account">Account</Link>{org && <Link href="/org">Organisation</Link>}{u.role === 'admin' && <Link href="/admin">Admin panel</Link>}<LogoutButton /></div></details>
        : <div className="row hide-small" style={{ flexWrap: 'nowrap' }}><Link className="btn line small" href="/login">Log in</Link><Link className="btn sun small" href="/register">Sign up</Link></div>}
      <details className="menu only-small" style={{ marginLeft: 'auto' }}><summary><Menu aria-hidden="true" /> Menu</summary><div>
        <Link href="/courses">All courses</Link><Link href="/classes/9">Class 9 to 12</Link><Link href="/organisations">For organisations</Link>
        {u ? <><Link href="/dashboard">My learning</Link><Link href="/account">Account</Link>{org && <Link href="/org">Organisation</Link>}{u.role === 'admin' && <Link href="/admin">Admin panel</Link>}<LogoutButton /></> : <><Link href="/login">Log in</Link><Link href="/register">Sign up</Link></>}</div></details>
    </div></header><MenuCloser />
    <main id="main">{children}</main>
    <footer className="foot"><div className="wrap">
      <div className="cols"><div><Logo /><p style={{ marginTop: 14, maxWidth: '30em' }}>Short lessons, exam-style tests and certificates anyone can check.</p></div>
        <div><h2>Subjects</h2>{tree.slice(0, 5).map(c => <Link key={c.id} href={'/category/' + c.slug}>{c.name}</Link>)}</div>
        <div><h2>More subjects</h2>{tree.slice(5).map(c => <Link key={c.id} href={'/category/' + c.slug}>{c.name}</Link>)}</div>
        <div><h2>{SITE}</h2><Link href="/about">About</Link><Link href="/organisations">For organisations</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refunds">Refunds</Link></div></div>
      <p className="small" style={{ margin: '36px 0 0' }}>{SITE} is an independent learning site. It is not linked to any exam board or government body. Always check the official notice for exam rules.</p>
    </div></footer></>
}
