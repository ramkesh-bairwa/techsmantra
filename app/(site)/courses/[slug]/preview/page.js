import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Lock } from 'lucide-react'
import { getUser } from '@/lib/auth'
import { q } from '@/lib/db'
import { getAccess, getCourse, getCurriculum } from '@/lib/courses'
import { Crumbs, InThisLesson, Prose, Video } from '@/components/ui'
import { rupees } from '@/lib/site'
const load = async p => { const c = await getCourse((await p).slug); if (!c || c.status !== 'published') notFound(); return c }
export async function generateMetadata({ params }) { const c = await load(params); return { title: `Free lesson: ${c.title}`, description: `Read a free lesson from ${c.title}.`, alternates: { canonical: `/courses/${c.slug}/preview` } } }
export default async function Preview({ params }) {
  const c = await load(params), u = await getUser(), [ls, mods, access] = await Promise.all([q('SELECT l.* FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=? AND l.is_preview=1 ORDER BY m.sort,l.sort', [c.id]), getCurriculum(c.id), getAccess(u?.id, c.id)])
  if (!ls.length) notFound()
  const hi = c.language === 'Hindi', all = mods.flatMap(m => m.lessons), after = all.slice(all.findIndex(l => l.id === ls.at(-1).id) + 1).filter(l => !l.is_preview).slice(0, 4), rest = all.length - ls.length
  const act = access ? <Link className="btn" href={'/learn/' + c.slug}>Continue learning</Link> : <Link className="btn sun" href={'/checkout/' + c.slug}>Buy for {rupees(c.price)}</Link>
  return <div className="wrap section"><Crumbs items={[['Courses', '/courses'], [c.title, '/courses/' + c.slug], ['Free lesson']]} />
    <div className="free"><div>{ls.map(l => <article key={l.id} lang={hi ? 'hi' : undefined}><header className="lesson-head"><p>Free lesson</p><h1>{l.title}</h1><span>{l.minutes} min</span></header><Video url={l.video_url} title={l.title} /><Prose text={l.body} /></article>)}
      {after.length > 0 && <section className="upnext"><h2>Next in this course</h2><ul>{after.map(l => <li key={l.id}><span>{l.title}</span><span className="small muted">{!access && <Lock size={14} aria-label="Locked" />} {l.minutes} min</span></li>)}</ul><div className="row">{act}<Link className="btn line" href={'/courses/' + c.slug}>See all {all.length} lessons</Link></div></section>}</div>
      <aside className="side-notes stack">{ls.length === 1 && <InThisLesson text={ls[0].body} hi={hi} />}<div className="panel stack"><strong>{c.title}</strong><span className="small muted">{rest} more {rest === 1 ? 'lesson' : 'lessons'}, PDF notes and the final test.</span>{act}</div></aside></div></div>
}
