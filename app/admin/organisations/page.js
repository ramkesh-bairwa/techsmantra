import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { fmtDate } from '@/lib/site'
export default async function Orgs() {
  await requireAdmin(); const rows = await q('SELECT o.*,u.name owner,u.email,(SELECT COUNT(*) FROM org_members m WHERE m.org_id=o.id) people,(SELECT COALESCE(SUM(seats),0) FROM org_courses c WHERE c.org_id=o.id) seats,(SELECT COALESCE(SUM(bytes),0) FROM recordings r WHERE r.org_id=o.id) bytes FROM organisations o JOIN users u ON u.id=o.owner_id ORDER BY o.id DESC')
  return <><h1>Organisations</h1>{rows.length ? <div className="scroll"><table><thead><tr><th>Name</th><th>Owner</th><th>People</th><th>Seats</th><th>Recordings</th><th>Created</th></tr></thead><tbody>{rows.map(o => <tr key={o.id}><td><strong>{o.name}</strong></td><td>{o.owner}<br /><span className="small muted">{o.email}</span></td><td className="num">{o.people}</td><td className="num">{o.seats}</td><td className="num">{(o.bytes / 1048576).toFixed(1)} MB</td><td>{fmtDate(o.created_at)}</td></tr>)}</tbody></table></div> : <div className="empty"><h2>No organisations yet</h2><p>Any user can create one from the “For organisations” page.</p></div>}</>
}
