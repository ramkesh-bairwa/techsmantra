import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/auth'
import { safeNext } from '@/lib/site'
import AuthPage from '@/components/AuthPage'
import { ApiForm } from '@/components/client'
export const metadata = { title: 'Log in', alternates: { canonical: '/login' } }
export default async function Login({ searchParams }) {
  const sp = await searchParams, next = safeNext(sp.next)
  if (await getUser()) redirect(next)
  return <AuthPage title="Log in" error={sp.error} next={next}><ApiForm url="/api/auth/login" submit="Log in" to={next}>
    <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" required /></label><label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label></ApiForm>
    <div className="row between"><Link href={'/register?next=' + encodeURIComponent(next)}>Create an account</Link><Link href="/forgot">Forgot password?</Link></div></AuthPage>
}
