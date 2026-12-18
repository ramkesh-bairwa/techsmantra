import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { q, one } from '@/lib/db'
import { courseFields, moduleFields, lessonFields, questionFields } from '@/lib/fields'
import { Back } from '@/components/ui'
import { EntityForm, EditButton, DeleteButton } from '@/components/Crud'
export default async function Edit({ params }) {
  await requireAdmin(); const { id } = await params, isNew = id === 'new'
  const [subs, types, c] = await Promise.all([q('SELECT s.id,s.name,k.name cat FROM subcategories s JOIN categories k ON k.id=s.category_id ORDER BY k.sort,s.sort'), q('SELECT id,name FROM course_types ORDER BY sort'), isNew ? null : one('SELECT * FROM courses WHERE id=?', [id])])
  if (!isNew && !c) notFound()
  if (isNew) return <><div className="trail"><Back href="/admin/courses">All courses</Back></div><h1>Add a course</h1><p className="narrow">Save the details first. Then add modules, lessons and questions. It stays a draft until you publish it.</p><div style={{ maxWidth: 900 }}><EntityForm entity="courses" fields={courseFields(subs, types)} to="/admin/courses/" /></div></>
  const [mods, lessons, qs, topics] = await Promise.all([q('SELECT * FROM modules WHERE course_id=? ORDER BY sort,id', [c.id]), q('SELECT l.* FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=? ORDER BY l.sort,l.id', [c.id]), q('SELECT * FROM questions WHERE course_id=? ORDER BY section,id', [c.id]), q('SELECT id,name FROM topics ORDER BY sort,id')])
  const modFields = moduleFields(topics), topicName = Object.fromEntries(topics.map(t => [t.id, t.name])), bySec = Object.groupBy(qs, x => x.section)
  return <><div className="trail"><Back href="/admin/courses">All courses</Back></div><div className="row between" style={{ marginBottom: 16 }}><h1 style={{ margin: 0 }}>{c.title}</h1><Link className="btn line" href={'/courses/' + c.slug}>View course page</Link></div>
    {c.status === 'published' && (!lessons.length || !qs.length) && <p className="note bad">This course is live, but it has no {!lessons.length ? 'lessons' : 'questions'}.</p>}
    <section><div className="row between"><h2>Lessons</h2><EditButton className="btn small" title="Add module" entity="modules" fields={modFields} extra={{ course_id: c.id }} row={{ sort: mods.length }}>Add module</EditButton></div>
      {mods.map(m => { const ls = lessons.filter(l => l.module_id === m.id); return <div key={m.id} className="panel" style={{ marginBottom: 14, padding: 18 }}><div className="row between"><h3 style={{ margin: 0 }}>{m.title} {m.topic_id && <span className="tag">{topicName[m.topic_id]}</span>}</h3><div className="row"><EditButton title="Edit module" entity="modules" fields={modFields} row={m}>Edit</EditButton><DeleteButton entity="modules" id={m.id} name={m.title} /><EditButton className="btn line small" title="Add lesson" entity="lessons" fields={lessonFields} extra={{ module_id: m.id }} row={{ sort: ls.length }}>Add lesson</EditButton></div></div>
        {ls.map(l => <div key={l.id} className="row between" style={{ borderTop: '1px solid var(--line)', padding: '8px 0', marginTop: 8 }}><span>{l.title} {!!l.is_preview && <span className="tag good">Free</span>} {l.video_url && <span className="tag">Video</span>} {l.pdf_file && <span className="tag">PDF</span>}</span><span className="row"><EditButton title="Edit lesson" entity="lessons" fields={lessonFields} row={l}>Edit</EditButton><DeleteButton entity="lessons" id={l.id} name={l.title} /></span></div>)}</div> })}{!mods.length && <p className="muted">Add the first module, then its lessons.</p>}</section>
    <section style={{ marginTop: 40 }}><div className="row between"><h2>Question bank ({qs.length})</h2><EditButton className="btn small" title="Add question" entity="questions" fields={questionFields} extra={{ course_id: c.id }} row={{ section: mods[0]?.title || 'General', level: 'Medium' }}>Add question</EditButton></div>
      {qs.length < c.test_questions && <p className="note warn">The test asks for {c.test_questions} questions, but the bank has {qs.length}.</p>}
      {Object.entries(bySec).map(([s, list]) => <details className="acc" key={s}><summary>{s} ({list.length})</summary><ul>{list.map(x => <li key={x.id}><span>{x.question} <span className="tag">{x.level}</span></span><span className="row" style={{ flexWrap: 'nowrap' }}><EditButton title="Edit question" entity="questions" fields={questionFields} row={x}>Edit</EditButton><DeleteButton entity="questions" id={x.id} name={x.question} /></span></li>)}</ul></details>)}</section>
    <section style={{ marginTop: 40, maxWidth: 900 }}><h2>Course details</h2><EntityForm key={String(c.updated_at)} entity="courses" fields={courseFields(subs, types)} row={c} /></section></>
}
