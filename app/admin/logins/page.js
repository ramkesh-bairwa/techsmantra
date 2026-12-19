import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { q, one } from '@/lib/db'
import { fmtDateTime } from '@/lib/site'
import AutoForm from '@/components/AutoForm'
import LoginMap from '@/components/LoginMap'
export const metadata = { title: 'Logins and map' }
const SRC = { gps: ['good', 'GPS'], ip: ['warn', 'IP, approx.'], denied: ['bad', 'GPS refused'] }
export default async function Logins({ searchParams }) {
  await requireAdmin()
  const sp = await searchParams, uid = +sp.user || 0, term = String(sp.q || '').slice(0, 80)
  const where = uid ? 'g.user_id=?' : '(u.name LIKE ? OR u.email LIKE ? OR g.device_name LIKE ? OR g.ip LIKE ?)', p = uid ? [uid] : Array(4).fill('%' + term + '%')
  const [rows, who] = await Promise.all([
    q(`SELECT g.*,u.name,u.email,(SELECT 1 FROM sessions s WHERE s.login_event_id=g.id AND s.expires_at>UTC_TIMESTAMP()) live
      FROM login_events g JOIN users u ON u.id=g.user_id WHERE ${where} ORDER BY g.id DESC LIMIT 300`, p),
    uid ? one('SELECT name,email FROM users WHERE id=?', [uid]) : null,
  ])
  // On the map: the latest located login of each person (or every located login of one person).
  const seen = new Set(), points = rows.filter(r => r.lat != null && (uid || !seen.has(r.user_id) && seen.add(r.user_id)))
    .map(r => ({ id: r.id, name: r.name, email: r.email, device_name: r.device_name, ip: r.ip, lat: +r.lat, lng: +r.lng, accuracy_m: r.accuracy_m, geo_source: r.geo_source, place: r.place, when: fmtDateTime(r.created_at) }))
  return <>
    <h1>Logins and map</h1>
    <p className="muted">Every login with its device and place. Green dots are GPS from the device, shared with the browser&apos;s permission. Orange dots are a rough, city-level position from the IP address. One device at a time: a new login logs the account out everywhere else.</p>
    {who ? <p className="row"><strong>{who.name}</strong> <span className="muted">{who.email}</span> <Link href="/admin/logins">Show everyone</Link></p>
      : <AutoForm action="/admin/logins" className="row"><input name="q" type="search" defaultValue={term} placeholder="Name, email, device or IP" aria-label="Search logins" style={{ maxWidth: 340 }} /><button className="btn line">Search</button></AutoForm>}
    <div style={{ margin: '18px 0 28px' }}>{points.length ? <LoginMap points={points} /> : <p className="note">No location yet. It appears after the next login, once the browser shares GPS or the IP can be placed.</p>}</div>
    <div className="scroll"><table><thead><tr><th>When</th><th>Person</th><th>Device</th><th>IP</th><th>Location</th><th /></tr></thead><tbody>
      {rows.map(r => { const [cls, label] = SRC[r.geo_source] || ['', 'Waiting'], has = r.lat != null; return <tr key={r.id}>
        <td>{fmtDateTime(r.created_at)}{r.live ? <><br /><span className="tag good">Logged in now</span></> : null}</td>
        <td><Link href={'/admin/logins?user=' + r.user_id}><strong>{r.name}</strong></Link><br /><span className="small muted">{r.email}</span></td>
        <td>{r.device_name || '–'}<br /><span className="small muted" title={r.user_agent}>{(r.user_agent || '').slice(0, 60)}</span></td>
        <td className="num">{r.ip}</td>
        <td><span className={'tag ' + cls}>{label}</span>{has && <><br /><span className="num small">{(+r.lat).toFixed(6)}, {(+r.lng).toFixed(6)}</span>{r.accuracy_m != null && <span className="small muted"> ±{r.accuracy_m} m</span>}</>}{r.place && <><br /><span className="small muted">{r.place}</span></>}</td>
        <td className="act">{has && <a className="small" href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=17/${r.lat}/${r.lng}`} target="_blank" rel="noreferrer">Open map</a>}</td>
      </tr> })}
      {!rows.length && <tr><td colSpan={6} className="muted">No logins recorded yet. Logins are recorded from now on.</td></tr>}
    </tbody></table></div>
  </>
}
