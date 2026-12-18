import { requireUser } from '@/lib/auth'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Account', robots: { index: false } }
export default async function Account() {
  const u = await requireUser('/account')
  return <div className="wrap section"><h1>Account</h1><div className="split" style={{ alignItems: 'start', maxWidth: 1000 }}><section><h2 style={{ fontSize: '1.4rem' }}>Your details</h2><ApiForm url="/api/account" method="PATCH" submit="Save name"><label className="field"><span>Full name</span><input name="name" defaultValue={u.name} required minLength={2} maxLength={100} /><small>Printed on your certificates.</small></label><label className="field"><span>Email</span><input value={u.email} disabled readOnly /></label></ApiForm></section>
    <section><h2 style={{ fontSize: '1.4rem' }}>{u.has_password ? 'Change password' : 'Set a password'}</h2><ApiForm url="/api/account" method="PATCH" submit="Save password" done="Password saved. Other devices are logged out." reset>{!!u.has_password && <label className="field"><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /></label>}<label className="field"><span>New password</span><input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} /></label></ApiForm></section></div></div>
}
