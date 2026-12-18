import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { rupees, fmtDateTime } from '@/lib/site'
export default async function Orders() {
  await requireAdmin(); const rows = await q('SELECT o.*,u.name,u.email,c.title,g.name org FROM orders o JOIN users u ON u.id=o.user_id JOIN courses c ON c.id=o.course_id LEFT JOIN organisations g ON g.id=o.org_id ORDER BY o.id DESC LIMIT 300')
  return <><h1>Orders</h1>{rows.length ? <div className="scroll"><table><thead><tr><th>No.</th><th>Buyer</th><th>Course</th><th>Seats</th><th>Amount</th><th>Status</th><th>Payment ID</th><th>Date</th></tr></thead><tbody>{rows.map(o => <tr key={o.id}><td className="num">{o.id}</td><td>{o.name}<br /><span className="small muted">{o.org || o.email}</span></td><td>{o.title}</td><td className="num">{o.seats}</td><td className="num">{rupees(o.amount)}</td><td><span className={'tag ' + (o.status === 'paid' ? 'good' : 'warn')}>{{ paid: 'Paid', created: 'Not paid', failed: 'Failed' }[o.status]}</span>{o.provider === 'demo' && <> <span className="tag warn">Test</span></>}</td><td className="small">{o.provider === 'demo' ? '–' : o.provider_payment_id || '–'}</td><td>{fmtDateTime(o.created_at)}</td></tr>)}</tbody></table></div> : <div className="empty"><h2>No orders yet</h2><p>Every order, paid or not, is listed here.</p></div>}</>
}
