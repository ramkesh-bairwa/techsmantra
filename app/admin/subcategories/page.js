import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { CrudTable } from '@/components/Crud'
import { subFields } from '@/lib/fields'
export default async () => { await requireAdmin(); const cats = await q('SELECT id,name FROM categories ORDER BY sort'); return <><h1>Subcategories</h1><CrudTable entity="subcategories" one="subcategory" fields={subFields(cats)} columns={[['name', 'Name', 'icon'], ['category', 'Category'], ['courses', 'Courses'], ['is_active', 'On site', 'live']]} rows={await q('SELECT s.*,c.name category,c.color,(SELECT COUNT(*) FROM courses x WHERE x.subcategory_id=s.id) courses FROM subcategories s JOIN categories c ON c.id=s.category_id ORDER BY c.sort,s.sort')} /></> }
