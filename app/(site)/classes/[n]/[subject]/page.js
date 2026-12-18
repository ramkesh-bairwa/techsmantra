import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getUser } from '@/lib/auth'
import { getClass, mediums } from '@/lib/syllabus'
import { Crumbs } from '@/components/ui'
import Tabs from '@/components/Tabs'
const find = async params => { const { n, subject } = await params, list = await getClass(n), s = list?.find(x => x.slug === subject); if (!s) notFound(); return { n, s, list } }
export async function generateMetadata({ params }) { const { n, s } = await find(params); return { title: `Class ${n} ${s.en}: chapters and topics`, description: `All ${s.total} chapters of Class ${n} ${s.en} with their topics, in Hindi and English medium.`, alternates: { canonical: `/classes/${n}/${s.slug}` } } }
export default async function Subject({ params }) {
  const { n, s } = await find(params), u = await getUser()
  const pane = m => { let i = 0; const ready = s.ready[m]; return <div lang={m}>
    <div className="row between syl-top"><span>{ready.size ? (m === 'hi' ? `${s.total} में से ${ready.size} अध्याय के नोट्स तैयार हैं` : `Notes are ready for ${ready.size} of ${s.total} chapters`) : (m === 'hi' ? 'नोट्स अभी लिखे जा रहे हैं। पूरा पाठ्यक्रम नीचे है।' : 'The notes are being written. The full syllabus is below.')}</span>{s.course[m] && <Link className="btn small" href={'/courses/' + s.course[m]}>{m === 'hi' ? 'कोर्स खोलें' : 'Open the course'}</Link>}</div>
    {s.parts.map((g, k) => <section key={k} className="syl">{g[m] && <h2>{g[m]}</h2>}<ol start={i + 1}>{g.chapters.map(c => { const r = ready.get(c.en); i++; return <li key={c.en}><b className="num">{i}</b><div><h3>{c[m]}</h3>{c.topics[m].length > 0 && <p>{c.topics[m].join(' · ')}</p>}</div>{r ? <Link href={u ? `/learn/${r.slug}/${r.lesson}` : '/courses/' + r.slug}>{m === 'hi' ? `${r.lessons} पाठ पढ़ें` : `Read ${r.lessons} lessons`}<span className="sr">: {c[m]}</span></Link> : <span className="small muted">{m === 'hi' ? 'जल्द आएगा' : 'Coming soon'}</span>}</li> })}</ol></section>)}</div> }
  const langs = mediums(s), NAME = { hi: 'हिंदी माध्यम', en: 'English medium' }
  return <div className="wrap section"><Crumbs items={[['Courses', '/courses'], ['Class ' + n, '/classes/' + n], [s.en]]} />
    <h1>Class {n} {s.en}</h1><p className="lead">{s.total} chapters. Books: {s.book}.</p>
    {langs.length > 1 ? <Tabs key={s.slug} label="Language" tabs={langs.map(m => ({ name: NAME[m], body: pane(m) }))} /> : pane(langs[0])}</div>
}
