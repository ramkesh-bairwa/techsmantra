import { q } from '@/lib/db'
import { orgPage } from '@/lib/orgpage'
import { payMode } from '@/lib/pay'
import { BuySeats, OrgCourse } from '@/components/OrgCourses'
export default async function Courses({ params }) {
  const { org } = await orgPage(params)
  const [mine, all, people, enrolled] = await Promise.all([q('SELECT oc.*,c.title,(SELECT COUNT(*) FROM enrolments e WHERE e.org_id=oc.org_id AND e.course_id=oc.course_id) used FROM org_courses oc JOIN courses c ON c.id=oc.course_id WHERE oc.org_id=? ORDER BY c.title', [org.id]), q("SELECT slug,title,price FROM courses WHERE status='published' ORDER BY title"), q('SELECT u.id,u.name,u.email FROM org_members m JOIN users u ON u.id=m.user_id WHERE m.org_id=? ORDER BY u.name', [org.id]), q('SELECT user_id,course_id FROM enrolments WHERE user_id IN (SELECT user_id FROM org_members WHERE org_id=?)', [org.id])])
  return <><section className="narrow"><h2>Buy seats</h2><BuySeats org={org.slug} courses={all} demo={payMode() === 'demo'} /></section>
    <section style={{ marginTop: 44 }}><h2>Your courses</h2>{mine.length ? <div className="stack">{mine.map(c => <OrgCourse key={c.course_id} org={org.slug} c={c} people={people.filter(p => !enrolled.some(e => e.user_id === p.id && e.course_id === c.course_id))} />)}</div> : <p className="muted">Courses you buy seats in will appear here.</p>}</section></>
}
