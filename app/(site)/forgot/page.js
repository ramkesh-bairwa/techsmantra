import AuthPage from '@/components/AuthPage'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Reset your password', robots: { index: false } }
export default () => <AuthPage title="Reset your password" social={false}><ApiForm url="/api/auth/forgot" submit="Send reset link" done="If this email has an account, a reset link is on its way."><label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" required /></label></ApiForm></AuthPage>
