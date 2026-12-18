import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { settleStale } from '@/lib/attempts'
import { END_REASONS, EVENT_LABELS, fmtDateTime } from '@/lib/site'
export default async function Tests() {
  await requireAdmin(); await settleStale(); const rows = await q("SELECT a.*,u.name,u.email,c.title,(SELECT GROUP_CONCAT(type ORDER BY id) FROM attempt_events e WHERE e.attempt_id=a.id) ev FROM attempts a JOIN users u ON u.id=a.user_id JOIN courses c ON c.id=a.course_id ORDER BY a.id DESC LIMIT 300")
  return <><h1>Tests</h1>{rows.length ? <div className="scroll"><table><thead><tr><th>Learner</th><th>Course</th><th>Score</th><th>Camera</th><th>Warnings</th><th>How it ended</th><th>Started</th></tr></thead><tbody>{rows.map(a => <tr key={a.id}><td>{a.name}<br /><span className="small muted">{a.email}</span></td><td>{a.title}</td><td>{a.percent == null ? 'In progress' : <span className={'tag ' + (a.passed ? 'good' : 'bad')}>{Math.round(a.percent)}%</span>}</td><td>{a.camera_on ? 'On' : 'Off'}</td><td>{a.ev ? a.ev.split(',').map(e => EVENT_LABELS[e]).join(', ') : 'None'}</td><td>{END_REASONS[a.end_reason] || '–'}</td><td>{fmtDateTime(a.started_at)}</td></tr>)}</tbody></table></div> : <div className="empty"><h2>No tests taken yet</h2><p>Scores and warnings will appear here.</p></div>}</>
}
