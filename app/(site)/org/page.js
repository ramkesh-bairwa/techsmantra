import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { q } from '@/lib/db'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Your organisations', robots: { index: false } }
export default async function Orgs() {
  const u = await requireUser('/org'), list = await q(`SELECT o.name,o.slug,(SELECT COUNT(*) FROM org_members x WHERE x.org_id=o.id) people FROM organisations o JOIN org_members m ON m.org_id=o.id WHERE m.user_id=? AND m.role IN ('owner','manager')`, [u.id])
  return <div className="wrap section"><h1>{list.length ? 'Your organisations' : 'Set up your organisation'}</h1><div className="split" style={{ alignItems: 'start', maxWidth: 1000 }}>{list.length > 0 && <div className="stack">{list.map(o => <Link key={o.slug} href={'/org/' + o.slug} className="panel row between" style={{ textDecoration: 'none' }}><strong>{o.name}</strong><span className="muted">{o.people} {o.people === 1 ? 'person' : 'people'}</span></Link>)}</div>}
    <div className="panel"><h2 style={{ fontSize: '1.4rem' }}>New organisation</h2><ApiForm url="/api/orgs" submit="Create organisation" to={['/org/', 'slug']}><label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={140} /><small>Learners see this name.</small></label></ApiForm></div></div></div>
}
