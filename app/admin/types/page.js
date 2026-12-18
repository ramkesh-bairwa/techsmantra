import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { CrudTable } from '@/components/Crud'
import { typeFields } from '@/lib/fields'
export default async () => { await requireAdmin(); return <><h1>Course types</h1><CrudTable entity="course_types" one="type" fields={typeFields} columns={[['name', 'Name'], ['description', 'Description'], ['courses', 'Courses'], ['is_active', 'On site', 'live']]} rows={await q('SELECT t.*,(SELECT COUNT(*) FROM courses x WHERE x.type_id=t.id) courses FROM course_types t ORDER BY sort,id')} /></> }
