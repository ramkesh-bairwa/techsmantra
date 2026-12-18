import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { CrudTable } from '@/components/Crud'
import { categoryFields } from '@/lib/fields'
export default async () => { await requireAdmin(); return <><h1>Categories</h1><CrudTable entity="categories" one="category" fields={categoryFields} columns={[['name', 'Name', 'icon'], ['subs', 'Subcategories'], ['sort', 'Order'], ['is_active', 'On site', 'live']]} rows={await q('SELECT c.*,(SELECT COUNT(*) FROM subcategories s WHERE s.category_id=c.id) subs FROM categories c ORDER BY sort,id')} /></> }
