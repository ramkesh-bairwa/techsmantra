import { api, fail } from '@/lib/api'
import { one } from '@/lib/db'
import { getAccess } from '@/lib/courses'
import { filePath, streamFile } from '@/lib/storage'
export const GET = api(async ({ req, user, params }) => {
  const l = await one('SELECT l.pdf_file, m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=?', [params.id])
  if (!l?.pdf_file) fail(404, 'No file on this lesson.')
  if (user.role !== 'admin' && !(await getAccess(user.id, l.course_id))) fail(403, 'Buy this course to download its files.')
  return streamFile(req, filePath('pdfs', l.pdf_file), 'application/pdf', { 'Content-Disposition': `attachment; filename="lesson-${+params.id}.pdf"` })
})
