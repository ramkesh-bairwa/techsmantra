import { api, fail } from '@/lib/api'
import { q } from '@/lib/db'
import { getCourse, getCurriculum, getAccess } from '@/lib/courses'
import { notesPdf, pdfResponse } from '@/lib/pdf'
// Full course notes, one chapter with ?chapter=ID, or one lesson with ?lesson=ID.
export const GET = api(async ({ req, user, params }) => {
  const c = await getCourse(params.slug)
  if (!c || !(await getAccess(user.id, c.id))) fail(403, 'Buy this course to download its notes.')
  const ask = new URL(req.url).searchParams, want = +ask.get('lesson') || 0, chapter = +ask.get('chapter') || 0
  const bodies = new Map((await q('SELECT l.id,l.body FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=?', [c.id])).map(r => [r.id, r.body]))
  const sections = (await getCurriculum(c.id)).filter(m => !chapter || m.id === chapter).map(m => ({ title: m.title, lessons: m.lessons.filter(l => !want || l.id === want).map(l => ({ title: l.title, body: bodies.get(l.id) })) })).filter(s => s.lessons.length)
  if (!sections.length) fail(404, 'No notes found.')
  return pdfResponse(await notesPdf({ title: c.title, subtitle: `${c.level} | ${c.type} | ${c.sub}`, sections, user }), c.slug + (want ? '-lesson-' + want : chapter ? '-chapter-' + chapter : '-notes'))
}, { limit: [30, 600] })
