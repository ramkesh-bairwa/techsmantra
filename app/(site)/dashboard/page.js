import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { q } from '@/lib/db'
import { myCourses } from '@/lib/courses'
import { settleStale } from '@/lib/attempts'
import { fmtDateTime } from '@/lib/site'
import { Cover } from '@/components/ui'
export const metadata = { title: 'My learning', robots: { index: false } }
export default async function Dashboard() {
  const u = await requireUser('/dashboard'); await settleStale()
  const [cs, tests] = await Promise.all([myCourses(u.id), q("SELECT a.id,a.percent,a.passed,a.submitted_at,c.title FROM attempts a JOIN courses c ON c.id=a.course_id WHERE a.user_id=? AND a.status='submitted' ORDER BY a.id DESC LIMIT 10", [u.id])])
  return <div className="wrap section"><h1>My learning</h1>
    {cs.length ? cs.map(c => { const p = c.lessons ? Math.round(c.done / c.lessons * 100) : 0; return <article key={c.id} className="learncard"><Cover c={c} /><div><h3><Link href={'/learn/' + c.slug} style={{ color: 'inherit' }}>{c.title}</Link></h3>{c.org_name && <p className="small muted" style={{ margin: 0 }}>Assigned by {c.org_name}</p>}<div className="row" style={{ maxWidth: 460 }}><div className="bar grow"><i style={{ width: p + '%' }} /></div><span className="small num">{c.done} of {c.lessons} lessons</span></div>{c.status === 'completed' && <span className="tag good" style={{ marginTop: 8 }}>Completed</span>}</div>
      <div className="row">{c.cert && <a className="btn line small" href={'/api/certificates/' + c.cert} download>Certificate</a>}<Link className="btn small" href={'/learn/' + c.slug}>{c.status === 'completed' ? 'Open' : c.done ? 'Continue' : 'Start'}</Link></div></article> })
      : <div className="empty"><h2>Your courses will appear here</h2><p>Pick one and read its first lesson free.</p><Link className="btn" href="/courses">Browse courses</Link></div>}
    {tests.length > 0 && <section style={{ marginTop: 48 }}><h2>Recent tests</h2><div className="scroll"><table><thead><tr><th>Course</th><th>Score</th><th>Result</th><th>Date</th><th /></tr></thead><tbody>{tests.map(t => <tr key={t.id}><td>{t.title}</td><td className="num">{Math.round(t.percent)}%</td><td><span className={'tag ' + (t.passed ? 'good' : 'bad')}>{t.passed ? 'Passed' : 'Not passed'}</span></td><td>{fmtDateTime(t.submitted_at)}</td><td className="act"><Link href={'/result/' + t.id}>See result</Link></td></tr>)}</tbody></table></div></section>}
  </div>
}
