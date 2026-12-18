import Link from 'next/link'
import { Classroom } from './Preview'
import { enabledProviders } from '@/lib/oauth'
const ICON = {
  google: <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 32.7 29.2 36 24 36a12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 43.6 20z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 31.9 15l5.7-5.7A20 20 0 0 0 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z" /><path fill="#1976D2" d="M43.6 20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.700-.4-4z" /></svg>,
  facebook: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.900 11.900v-8.400H7.100V12h3V9.400c0-3 1.800-4.700 4.500-4.700 1.300 0 2.700.2 2.700.2v3h-1.500c-1.500 0-2 .9-2 1.900V12h3.400l-.5 3.500h-2.900v8.400A12 12 0 0 0 24 12z" /></svg>,
  linkedin: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0A66C2" d="M22 0H2a2 2 0 0 0-2 2v20c0 1.100.9 2 2 2h20a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zM7 20H3.500V9H7zM5.300 7.500a2 2 0 1 1 0-4.100 2 2 0 0 1 0 4.100zM20.500 20H17v-5.400c0-1.300 0-2.900-1.800-2.900s-2 1.400-2 2.800V20H9.600V9H13v1.500c.5-.9 1.600-1.800 3.300-1.800 3.600 0 4.200 2.300 4.200 5.400z" /></svg>,
}
export const ERRORS = { state: 'That login attempt expired. Please try again.', cancelled: 'Login was cancelled.', provider: 'That login service is not available right now. Use your email instead.', email: 'That account did not share an email. Use your email to sign up.', exists: 'An account with this email already exists. Log in with your password.', blocked: 'This account is blocked. Contact support.' }
export default function AuthPage({ title, error, next, social = true, children }) {
  const ps = social ? enabledProviders() : []
  return <div className="auth"><aside><h2>Pick up exactly where you left off.</h2><Classroom /></aside>
    <div><h1>{title}</h1><div className="stack">{error && ERRORS[error] && <p className="note bad" role="alert">{ERRORS[error]}</p>}
      {ps.length > 0 && <>{ps.map(p => <a key={p.name} className="btn line wide" href={`/api/auth/oauth/${p.name}?next=${encodeURIComponent(next || '/dashboard')}`}>{ICON[p.name]} Continue with {p.label}</a>)}<p className="muted small" style={{ textAlign: 'center' }}>or use your email</p></>}{children}</div></div></div>
}
