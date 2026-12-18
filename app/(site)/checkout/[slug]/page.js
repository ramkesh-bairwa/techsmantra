import { notFound, redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { getCourse, getAccess } from '@/lib/courses'
import { payMode } from '@/lib/pay'
import { rupees } from '@/lib/site'
import { Back, Cover } from '@/components/ui'
import PayButton from '@/components/PayButton'
export const metadata = { title: 'Checkout', robots: { index: false } }
export default async function Checkout({ params }) {
  const { slug } = await params, u = await requireUser('/checkout/' + slug), c = await getCourse(slug)
  if (!c || c.status !== 'published') notFound()
  if (await getAccess(u.id, c.id)) redirect('/learn/' + c.slug)
  return <div className="wrap section"><div className="trail"><Back href={'/courses/' + c.slug}>{c.title}</Back></div><h1>Checkout</h1><div className="split" style={{ alignItems: 'start', maxWidth: 980 }}><div><Cover c={c} /><h2 style={{ fontSize: '1.5rem', marginTop: 18 }}>{c.title}</h2><p className="muted">{c.tagline}</p></div>
    <div className="panel stack"><div className="row between"><span>Course price</span><span className="num">{rupees(c.price)}</span></div><div className="row between" style={{ borderTop: '1.5px solid var(--line)', paddingTop: 14 }}><strong>You pay</strong><strong className="num" style={{ fontSize: '1.6rem' }}>{rupees(c.price)}</strong></div>
      <PayButton demo={payMode() === 'demo'} course={c.slug} label={`Pay ${rupees(c.price)}`} to={'/learn/' + c.slug} /><p className="small muted">The course opens as soon as payment is confirmed, in the account {u.email}.</p></div></div></div>
}
