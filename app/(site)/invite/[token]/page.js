import Link from 'next/link'
import { getUser } from '@/lib/auth'
import { one } from '@/lib/db'
import { ActionButton } from '@/components/client'
export const metadata = { title: 'Invite', robots: { index: false }, referrer: 'no-referrer' }
export default async function Invite({ params }) {
  const { token } = await params, u = await getUser(), i = await one('SELECT i.email,o.name FROM org_invites i JOIN organisations o ON o.id=i.org_id WHERE i.token=? AND i.accepted_at IS NULL AND i.expires_at>UTC_TIMESTAMP()', [token]), next = encodeURIComponent('/invite/' + token)
  if (!i) return <div className="wrap section"><h1>This invite does not work any more</h1><p>It has expired or was already used. Ask your organisation for a new link.</p></div>
  return <div className="wrap section"><div className="panel narrow stack" style={{ background: 'var(--wash)', border: 0 }}><h1>{i.name} invited you to learn</h1><p>They can assign you courses and see your progress, test results and warnings in those courses. They cannot see courses you buy yourself.</p>{u ? <><p>You are logged in as <strong>{u.email}</strong>.</p><div><ActionButton url={'/api/invites/' + token} to="/dashboard">Join {i.name}</ActionButton></div></> : <div className="row"><Link className="btn" href={'/register?next=' + next}>Create an account</Link><Link className="btn line" href={'/login?next=' + next}>I have an account</Link></div>}</div></div>
}
