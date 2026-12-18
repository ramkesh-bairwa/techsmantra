import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CLASSES, getClass, mediums } from '@/lib/syllabus'
import { Crumbs } from '@/components/ui'
import { Icon } from '@/components/icons'
const LANG = { hi: 'Hindi', en: 'English' }
export async function generateMetadata({ params }) { const { n } = await params; return { title: `Class ${n} subjects and notes`, description: `Every Class ${n} subject with its chapters and topics, in Hindi and English medium.`, alternates: { canonical: '/classes/' + n } } }
export default async function ClassPage({ params }) {
  const { n } = await params, list = await getClass(n)
  if (!list) notFound()
  const streams = [...Map.groupBy(list, s => s.stream)], chapters = list.reduce((a, s) => a + s.total, 0)
  return <div className="wrap section"><Crumbs items={[['Courses', '/courses'], ['School Learning', '/category/school-learning'], ['Class ' + n]]} />
    <h1>Class {n}: all subjects</h1><p className="lead">{list.length} subjects and {chapters} chapters of the CBSE course, based on the NCERT books. Open a subject to see its chapters and topics.</p>
    <nav className="pills" aria-label="Class">{Object.keys(CLASSES).map(x => <Link key={x} href={'/classes/' + x} aria-current={x === n ? 'page' : undefined}>Class {x}</Link>)}</nav>
    {streams.map(([name, subjects]) => <section className="shelf" key={name}><h2>{name}</h2><ul className="subjects">{subjects.map(s => <li key={s.slug}><Icon name={s.icon} size={28} strokeWidth={1.5} /><div><h3><Link href={`/classes/${n}/${s.slug}`}>{s.en}</Link></h3>{s.hi !== s.en && <p lang="hi">{s.hi}</p>}<p className="small muted">{s.total} chapters</p>
      <dl>{mediums(s).map(m => <div key={m}><dt>{LANG[m]}</dt><dd className={s.ready[m].size ? 'ok' : undefined}>{s.ready[m].size ? `${s.ready[m].size} ready` : 'In preparation'}</dd></div>)}</dl></div></li>)}</ul></section>)}</div>
}
