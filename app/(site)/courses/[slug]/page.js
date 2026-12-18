import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check, BookOpen, Clock, Languages, Award, BarChart3, ChevronDown, CircleCheck, Circle, Lock, ScanFace } from 'lucide-react'
import { getUser } from '@/lib/auth'
import { q } from '@/lib/db'
import { getCourse, getCurriculum, getAccess, searchCourses, courseTopics, doneLessons } from '@/lib/courses'
import { SITE, siteUrl, rupees, fmtDate } from '@/lib/site'
import { Art } from '@/components/Art'
import { TopicLinks } from '@/components/Directory'
import { Crumbs, JsonLd, CourseCard, Stars } from '@/components/ui'
export async function generateMetadata({ params }) {
  const c = await getCourse((await params).slug)
  if (!c || c.status !== 'published') return {}
  return { title: c.title, description: c.tagline, alternates: { canonical: '/courses/' + c.slug }, openGraph: { title: c.title, description: c.tagline } }
}
export default async function Course({ params }) {
  const u = await getUser(), c = await getCourse((await params).slug)
  if (!c || (c.status !== 'published' && u?.role !== 'admin')) notFound()
  const [mods, access, reviews, more, topics] = await Promise.all([getCurriculum(c.id), getAccess(u?.id, c.id), q('SELECT r.*,u.name FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.course_id=? ORDER BY r.created_at DESC LIMIT 20', [c.id]), searchCourses({ sub: c.sub_slug, limit: 5 }), courseTopics(c.id)])
  const lessons = mods.flatMap(m => m.lessons), mins = lessons.reduce((n, l) => n + l.minutes, 0), avg = reviews.length && reviews.reduce((n, r) => n + r.rating, 0) / reviews.length, preview = lessons.some(l => l.is_preview), also = more.rows.filter(x => x.id !== c.id).slice(0, 4)
  const done = new Set(access ? await doneLessons(u.id, c.id) : []), pct = lessons.length ? Math.round(done.size / lessons.length * 100) : 0, free = `/courses/${c.slug}/preview`, openAll = lessons.length <= 12
  const time = mins < 60 ? mins + ' min' : `${Math.floor(mins / 60)} h ${mins % 60} min`
  return <>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Course', name: c.title, description: c.tagline, url: `${siteUrl()}/courses/${c.slug}`, inLanguage: c.language === 'Hindi' ? 'hi' : 'en', provider: { '@type': 'Organization', name: SITE, sameAs: siteUrl() }, offers: { '@type': 'Offer', price: c.price, priceCurrency: 'INR', category: 'Paid', availability: 'https://schema.org/InStock' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${mins}M` }, ...(avg ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}) }} />
    <div className="chead tint" style={{ '--c': c.color }}><div className="wrap"><div><Crumbs items={[['Courses', '/courses'], [c.cat, '/category/' + c.cat_slug], [c.sub, `/category/${c.cat_slug}/${c.sub_slug}`]]} />
      <h1>{c.title}</h1><p className="lead">{c.tagline}</p><div className="facts-row"><span><BarChart3 size={19} aria-hidden="true" />{c.level}</span><span><BookOpen size={19} aria-hidden="true" />{lessons.length} lessons</span><span><Clock size={19} aria-hidden="true" />{time} of reading</span><span><Languages size={19} aria-hidden="true" />{c.language}</span></div>
      <div className="row cta">{access ? <><Link className="btn light" href={'/learn/' + c.slug}>{access.status === 'completed' ? 'Open course' : done.size ? 'Continue learning' : 'Start learning'}</Link><div className="cprog"><div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><i style={{ width: pct + '%' }} /></div><span>{done.size} of {lessons.length} lessons done</span></div></> : <><Link className="btn light" href={'/checkout/' + c.slug}>Buy for {rupees(c.price)}</Link>{c.mrp > c.price && <s>{rupees(c.mrp)}</s>}{preview && <Link href={free}>Read a free lesson</Link>}</>}</div></div><Art name={c.icon} title={c.title} size={180} stroke={2} className="art" /></div></div>
    <div className="wrap cbody"><div className="side"><h2>Course content</h2><p>{mods.length} {mods.length === 1 ? 'module' : 'modules'}, then a monitored test. {access ? 'Choose any lesson to open it.' : 'Pay once and keep the course, with your notes as PDF.'}</p>
      <h3>What you will learn</h3><ul className="ticks one">{c.outcomes.map(o => <li key={o}><Check size={20} aria-hidden="true" />{o}</li>)}</ul>
      {topics.length > 0 && <><h3>Topics in this course</h3><TopicLinks list={topics} label="Topics in this course" /></>}
      {!access && <Link href="/organisations">Buying for a team?</Link>}</div>
      <ol className="path">{mods.map((m, i) => <li key={m.id}><details open={i === 0 || (openAll && i < 2)}><summary><b>{m.title}</b><span>{m.lessons.length} {m.lessons.length === 1 ? 'lesson' : 'lessons'} <ChevronDown size={18} aria-hidden="true" /></span></summary><ul>{m.lessons.map(l => { const to = access ? `/learn/${c.slug}/${l.id}` : l.is_preview ? free : null, row = <><span>{access && (done.has(l.id) ? <CircleCheck className="ok" size={18} aria-label="Done" /> : <Circle size={18} aria-hidden="true" />)}{l.title}</span><span className="small muted">{!access && (l.is_preview ? <b>Read free</b> : <Lock size={14} aria-label="Locked" />)} {l.minutes} min</span></>; return <li key={l.id}>{to ? <Link href={to}>{row}</Link> : <div>{row}</div>}</li> })}</ul></details></li>)}
        <li className="stop"><ScanFace size={22} strokeWidth={1.6} aria-hidden="true" /><div><b>Final test</b><span>{c.test_questions} questions in {c.test_minutes} minutes, in full screen.</span></div></li>
        <li className="stop"><Award size={22} strokeWidth={1.6} aria-hidden="true" /><div><b>Certificate</b><span>Yours at {c.pass_percent}% or more, with a public page to prove it.</span></div></li></ol></div>
    <div className="wrap cabout"><section><h2>About this course</h2>{c.description.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}{c.requirements && <p><strong>Before you start:</strong> {c.requirements}</p>}</section>
      {reviews.length > 0 && <section><h2>Reviews</h2>{reviews.map(r => <div key={r.user_id} className="qr"><Stars n={r.rating} /> <strong>{r.name}</strong> <span className="muted small">{fmtDate(r.created_at)}</span>{r.body && <p style={{ margin: '6px 0 0' }}>{r.body}</p>}</div>)}</section>}</div>
    {also.length > 0 && <section className="section wash"><div className="wrap"><h2>More in {c.sub}</h2><div className="cards">{also.map(x => <CourseCard key={x.id} c={x} />)}</div></div></section>}
    {!access && <div className="buybar"><b>{rupees(c.price)}{c.mrp > c.price && <s>{rupees(c.mrp)}</s>}</b><Link className="btn sun" href={'/checkout/' + c.slug}>Buy this course</Link></div>}
  </>
}
