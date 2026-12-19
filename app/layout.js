import { Instrument_Sans, Mukta } from 'next/font/google'
import { headers } from 'next/headers'
import { SITE, siteUrl } from '@/lib/site'
import { getUser } from '@/lib/auth'
import LocationBeacon from '@/components/LocationBeacon'
import './globals.css'
const text = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'swap' })
// Only used when a lesson contains Hindi text.
const mukta = Mukta({ subsets: ['latin', 'devanagari'], weight: ['400', '700'], preload: false, variable: '--font-mukta', display: 'swap' })
export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE}: online courses and proctored tests for India`, template: `%s | ${SITE}` },
  description: 'Courses for government exams, school, entrance tests, coding and careers. Study clear notes, take a full-screen proctored test and earn a certificate.',
  openGraph: { type: 'website', siteName: SITE, locale: 'en_IN' }, twitter: { card: 'summary_large_image' },
}
export const viewport = { themeColor: '#131417' }
export default async function Root({ children }) {
  await headers() // every page renders per request, so the security nonce reaches each script
  const u = await getUser()
  return <html lang="en-IN" data-scroll-behavior="smooth" className={`${text.variable} ${mukta.variable}`}><body><a className="skip" href="#main">Skip to content</a>{children}{u?.login_event_id && u.geo !== 'gps' && u.geo !== 'denied' && <LocationBeacon id={u.login_event_id} />}</body></html>
}
