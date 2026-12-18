import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { rupees } from '@/lib/site'
import { DeleteButton } from '@/components/Crud'
import AutoForm from '@/components/AutoForm'
export default async function Courses({ searchParams }) {
  await requireAdmin(); const sp = await searchParams, term = String(sp.q || '').slice(0, 80), st = ['draft', 'published'].includes(sp.status) ? sp.status : ''
  const rows = await q(`SELECT c.id,c.title,c.slug,c.price,c.status,s.name sub,t.name type,(SELECT COUNT(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id) lessons,(SELECT COUNT(*) FROM questions x WHERE x.course_id=c.id) questions,(SELECT COUNT(*) FROM enrolments e WHERE e.course_id=c.id) learners FROM courses c JOIN subcategories s ON s.id=c.subcategory_id JOIN course_types t ON t.id=c.type_id WHERE (c.title LIKE ? OR s.name LIKE ?) ${st ? 'AND c.status=?' : ''} ORDER BY c.updated_at DESC, c.id LIMIT 500`, ['%' + term + '%', '%' + term + '%', ...(st ? [st] : [])])
  return <><div className="row between" style={{ marginBottom: 20 }}><h1 style={{ margin: 0 }}>Courses</h1><Link className="btn" href="/admin/courses/new">Add a course</Link></div>
    <AutoForm action="/admin/courses" className="row"><input name="q" type="search" defaultValue={term} placeholder="Search by title or subcategory" aria-label="Search courses" style={{ maxWidth: 340 }} /><select name="status" defaultValue={st} aria-label="Status" style={{ maxWidth: 180 }}><option value="">All</option><option value="published">Published</option><option value="draft">Draft</option></select><button className="btn line">Search</button><span className="muted">{rows.length} shown</span></AutoForm>
    <div className="scroll" style={{ marginTop: 16 }}><table><thead><tr><th>Course</th><th>Type</th><th>Price</th><th>Lessons</th><th>Questions</th><th>Learners</th><th>Status</th><th /></tr></thead><tbody>{rows.map(c => <tr key={c.id}><td><Link href={'/admin/courses/' + c.id}><strong>{c.title}</strong></Link><br /><span className="small muted">{c.sub}</span></td><td>{c.type}</td><td className="num">{rupees(c.price)}</td><td className="num">{c.lessons}</td><td className="num">{c.questions}</td><td className="num">{c.learners}</td><td><span className={'tag ' + (c.status === 'published' ? 'good' : 'warn')}>{c.status === 'published' ? 'Published' : 'Draft'}</span></td><td className="act"><Link href={'/admin/courses/' + c.id}>Edit</Link><DeleteButton entity="courses" id={c.id} name={c.title} /></td></tr>)}</tbody></table></div></>
}
