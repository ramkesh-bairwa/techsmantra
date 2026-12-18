import AuthPage from '@/components/AuthPage'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Set a new password', robots: { index: false }, referrer: 'no-referrer' }
export default async ({ searchParams }) => <AuthPage title="Set a new password" social={false}><ApiForm url="/api/auth/reset" extra={{ token: String((await searchParams).token || '') }} submit="Save new password" to="/login"><label className="field"><span>New password</span><input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} /></label></ApiForm></AuthPage>
