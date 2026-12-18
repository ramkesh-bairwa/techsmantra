import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { CrudTable } from '@/components/Crud'
import { topicFields } from '@/lib/fields'
import { GOALS } from '@/lib/goals'
const goalName = Object.fromEntries(GOALS.map(g => [g.key, g.name]))
export default async () => { await requireAdmin(); const rows = await q('SELECT t.*,(SELECT COUNT(DISTINCT m.course_id) FROM modules m WHERE m.topic_id=t.id) courses FROM topics t ORDER BY sort,id'); return <><h1>Topics</h1><p className="narrow">A topic joins courses from different fields. Set it on each module of a course.</p><CrudTable entity="topics" one="topic" fields={topicFields} columns={[['name', 'Name', 'icon'], ['goal_name', 'Goal'], ['courses', 'Courses'], ['is_active', 'On site', 'live']]} rows={rows.map(r => ({ ...r, goal_name: goalName[r.goal] || 'More' }))} /></> }
