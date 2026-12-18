import Link from 'next/link'
import { q } from '@/lib/db'
import { orgPage } from '@/lib/orgpage'
import { END_REASONS } from '@/lib/site'
export default async function Progress({ params }) {
  const { org } = await orgPage(params), rows = await q(`SELECT e.id,u.name,u.email,c.title,e.status,z.code,a.percent,a.passed,a.strikes,a.end_reason,a.camera_on,
    (SELECT COUNT(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id) total,(SELECT COUNT(*) FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id AND p.user_id=u.id) done
    FROM enrolments e JOIN users u ON u.id=e.user_id JOIN courses c ON c.id=e.course_id LEFT JOIN certificates z ON z.user_id=u.id AND z.course_id=c.id
    LEFT JOIN attempts a ON a.id=(SELECT id FROM attempts x WHERE x.user_id=u.id AND x.course_id=c.id AND x.status='submitted' ORDER BY x.percent DESC, x.id DESC LIMIT 1) WHERE e.org_id=? ORDER BY c.title,u.name`, [org.id])
  if (!rows.length) return <div className="empty"><h2>No one is learning yet</h2><p>Invite people, buy seats in a course, then assign them. Their progress shows here.</p><div className="row" style={{ justifyContent: 'center' }}><Link className="btn" href={`/org/${org.slug}/people`}>Invite people</Link><Link className="btn line" href={`/org/${org.slug}/courses`}>Buy seats</Link></div></div>
  return <><dl className="stats"><div><dt>Learners</dt><dd>{new Set(rows.map(r => r.email)).size}</dd></div><div><dt>Courses assigned</dt><dd>{rows.length}</dd></div><div><dt>Finished</dt><dd>{rows.filter(r => r.status === 'completed').length}</dd></div><div><dt>Certificates</dt><dd>{rows.filter(r => r.code).length}</dd></div></dl>
    <div className="scroll"><table><thead><tr><th>Learner</th><th>Course</th><th>Lessons</th><th>Best test</th><th>Warnings</th><th>How it ended</th><th>Certificate</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td><strong>{r.name}</strong><br /><span className="small muted">{r.email}</span></td><td>{r.title}</td><td className="num">{r.done} of {r.total}</td><td>{r.percent == null ? 'Not taken' : <span className={'tag ' + (r.passed ? 'good' : 'bad')}>{Math.round(r.percent)}%</span>}</td><td>{r.percent == null ? '–' : r.strikes}{!!r.camera_on && <span className="small muted"> with camera</span>}</td><td>{END_REASONS[r.end_reason] || '–'}</td><td>{r.code ? <Link href={'/verify/' + r.code}>{r.code}</Link> : '–'}</td></tr>)}</tbody></table></div></>
}
