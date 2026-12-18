import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/auth'
import { safeNext } from '@/lib/site'
import AuthPage from '@/components/AuthPage'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Create your account', alternates: { canonical: '/register' } }
export default async function Register({ searchParams }) {
  const next = safeNext((await searchParams).next)
  if (await getUser()) redirect(next)
  return <AuthPage title="Create your account" next={next}><ApiForm url="/api/auth/register" submit="Create account" to={next}>
    <label className="field"><span>Full name</span><input name="name" autoComplete="name" required minLength={2} maxLength={100} /><small>This name is printed on your certificates.</small></label><label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" required /></label><label className="field"><span>Password</span><input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} /><small>At least 8 characters.</small></label>
    <p className="small muted">By creating an account you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p></ApiForm><p>Already have an account? <Link href={'/login?next=' + encodeURIComponent(next)}>Log in</Link></p></AuthPage>
}
