import Link from 'next/link'
import { ArrowRight, Search, Maximize, ScanFace, Award } from 'lucide-react'
import { one } from '@/lib/db'
import { getTree, searchCourses } from '@/lib/courses'
import { byGoal } from '@/lib/goals'
import { SITE, siteUrl } from '@/lib/site'
import { CourseCard, JsonLd } from '@/components/ui'
import { Art } from '@/components/Art'
import { Classroom, Team } from '@/components/Preview'
import Tabs from '@/components/Tabs'
import OmrQuestion from '@/components/OmrQuestion'
export const metadata = { alternates: { canonical: '/' } }
export default async function Home() {
  const [tree, { rows, total }, quiz] = await Promise.all([getTree(), searchCourses({ limit: 24 }),
    one(`SELECT q.question,q.opt_a,q.opt_b,q.opt_c,q.opt_d,q.correct,q.explanation,c.title course FROM questions q JOIN courses c ON c.id=q.course_id WHERE c.status='published' AND c.is_featured=1 AND CHAR_LENGTH(q.question)<90 ORDER BY RAND() LIMIT 1`)])
  // One featured course from each subject first.
  const seen = new Set(), mix = rows.filter(c => !seen.has(c.cat_slug) && seen.add(c.cat_slug)).slice(0, 8)
  const picks = await Promise.all(['programming-and-it', 'design-and-marketing', 'data-and-ai', 'government-jobs', 'school-learning', 'languages-and-career'].map(s => tree.find(c => c.slug === s)).filter(Boolean).map(async c => ({ name: c.name, rows: (await searchCourses({ cat: c.slug, limit: 8 })).rows })))
  return <>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: SITE, url: siteUrl() }} />
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, url: siteUrl(), potentialAction: { '@type': 'SearchAction', target: siteUrl() + '/courses?q={q}', 'query-input': 'required name=q' } }} />
    <section className="hero"><div className="wrap"><div className="words">
      <h1>Learn the skill.<br />Prove you have it.</h1>
      <p>{total} focused courses in technology, design, business and competitive exams. Each ends in a monitored test and a certificate employers can verify.</p>
      <form action="/courses" role="search"><div className="find grow"><Search size={19} strokeWidth={1.6} aria-hidden="true" /><input name="q" type="search" placeholder="Search courses" aria-label="What do you want to learn?" /></div><button className="btn sun">Search</button></form>
      <div className="quick"><Link href="/courses/full-stack-web-development">Full-stack development</Link><Link href="/courses/data-analyst-course">Data analysis</Link><Link href="/courses/jee-main-foundation">JEE Main</Link><Link href="/courses/ssc-cgl-complete-course">SSC CGL</Link></div>
    </div><Classroom /></div></section>
    <section className="section"><div className="wrap"><div className="headrow"><h2>{['', 'One field', 'Two fields', 'Three fields', 'Four fields', 'Five fields', 'Six fields', 'Seven fields', 'Eight fields', 'Nine fields'][tree.length] || tree.length + ' fields'}, {total} courses</h2><Link href="/courses">Browse all courses</Link></div>
      {byGoal(tree).map(g => <div key={g.key} className="goal"><h3>{g.name}</h3><div className="tiles">{g.items.map(c => <Link key={c.id} href={'/category/' + c.slug} className="tile"><Art name={c.icon} size={34} /><b>{c.name}</b><span className="subs">{c.subs.slice(0, 4).map(x => x.name).join(', ')}</span><span className="small">{c.courses} {c.courses === 1 ? 'course' : 'courses'}<ArrowRight size={19} strokeWidth={1.6} aria-hidden="true" /></span></Link>)}</div></div>)}</div></section>
    <section className="section wash"><div className="wrap"><h2>Selected courses</h2><Tabs label="Courses by subject" tabs={[{ name: 'Across all fields', rows: mix }, ...picks].map(t => ({ name: t.name, body: <div className="cards">{t.rows.map(c => <CourseCard key={c.id} c={c} />)}</div> }))} /></div></section>
    {quiz && <section className="section"><div className="wrap split"><div><h2>Judge the standard yourself</h2><p style={{ fontSize: '1.15rem', maxWidth: '30em' }}>This question is taken from a live course test. Every answer comes with its working, so you learn why, not only what.</p></div><OmrQuestion q={quiz} /></div></section>}
    <section className="section night"><div className="wrap split">
      <div className="mock" aria-hidden="true"><header><span>Final test</span><span>18:42</span></header><div><div className="ask"><b className="q">Which command safely undoes a commit on a shared branch?</b>{['git reset --hard', 'git revert', 'git clean', 'git stash'].map((t, i) => <div key={t} className={'bubble' + (i === 1 ? ' on' : '')}><b>{'abcd'[i]}</b><span>{t}</span></div>)}<p className="warned">Keep your eyes on the screen. Warning 1 of 2.</p></div>
        <aside><svg className="face" viewBox="0 0 160 120" fill="none" stroke="#8b9099"><path d="M80 18 104 27l10 24-6 28-28 24-28-24-6-28 10-24zM80 18v28m0 0L56 27m24 19 24-19M46 51l18 2 16-7 16 7 18-2M64 53l4 18 12 4 12-4 4-18M68 71l-16 8m40-8 16 8M68 71l2 16h20l2-16M70 87l10 16 10-16M80 46v29" strokeWidth="1.2" /><g fill="#ff5a2b" stroke="none">{[[80, 18], [56, 27], [104, 27], [46, 51], [114, 51], [64, 53], [96, 53], [80, 75], [52, 79], [108, 79], [80, 103], [70, 87], [90, 87]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2.2" />)}</g><path d="M18 32V14h18m88 0h18v18M18 88v18h18m88 0h18V88" stroke="#fff" strokeWidth="2" /></svg><div className="nums">{[...Array(16)].map((_, i) => <i key={i} className={i === 6 ? 'l' : i < 9 ? 'd' : ''}>{i + 1}</i>)}</div></aside></div></div>
      <div><h2>Tested under exam conditions</h2><ul className="facts">
        <li><Maximize aria-hidden="true" /><div><b>Full screen, one sitting</b>Going back or closing the tab submits the test.</div></li>
        <li><ScanFace aria-hidden="true" /><div><b>Camera on, if you choose</b>Two warnings for looking away, then it ends. The video never leaves your device.</div></li>
        <li><Award aria-hidden="true" /><div><b>A certificate with proof</b>Each one has a public page where anyone can check it.</div></li></ul></div></div></section>
    <section className="section"><div className="wrap split"><Team /><div><h2>Built for teams and institutes</h2><p style={{ fontSize: '1.15rem', maxWidth: '32em' }}>Buy seats, assign courses and follow every learner from one place. Where you need evidence, require the camera in tests or a screen recording of the full course.</p><Link className="btn" href="/organisations">For organisations</Link></div></div></section>
  </>
}
