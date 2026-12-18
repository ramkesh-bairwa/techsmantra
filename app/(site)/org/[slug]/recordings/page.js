import { q } from '@/lib/db'
import { orgPage } from '@/lib/orgpage'
import { fmtDateTime } from '@/lib/site'
import { ActionButton } from '@/components/client'
import WatchButton from '@/components/WatchButton'
export default async function Recordings({ params }) {
  const { org } = await orgPage(params), rows = await q('SELECT r.*,u.name,c.title,e.status FROM recordings r JOIN users u ON u.id=r.user_id JOIN courses c ON c.id=r.course_id LEFT JOIN enrolments e ON e.user_id=r.user_id AND e.course_id=r.course_id WHERE r.org_id=? AND r.bytes>0 ORDER BY r.id DESC LIMIT 500', [org.id])
  const ready = rows.filter(r => r.status === 'completed'), wait = rows.length - ready.length
  return <>{wait > 0 && <p className="note">{wait} {wait === 1 ? 'recording is' : 'recordings are'} held until the learner finishes the course.</p>}
    {ready.length ? <div className="scroll"><table><thead><tr><th>Learner</th><th>Course</th><th>Started</th><th>Length</th><th>Size</th><th /></tr></thead><tbody>{ready.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.title}</td><td>{fmtDateTime(r.started_at)}</td><td className="num">about {Math.max(1, Math.round(r.next_chunk * 8 / 60))} min</td><td className="num">{(r.bytes / 1048576).toFixed(1)} MB</td><td className="act"><WatchButton src={'/api/recordings/' + r.id} title={`${r.name}: ${r.title}`} /><ActionButton className="linkbtn danger" method="DELETE" url={'/api/recordings/' + r.id} confirm="Delete this recording? It cannot be brought back.">Delete</ActionButton></td></tr>)}</tbody></table></div>
      : <div className="empty"><h2>No recordings to watch yet</h2><p>Turn on “Ask for a screen recording” for a course. Each recording arrives here when the learner finishes.</p></div>}</>
}
