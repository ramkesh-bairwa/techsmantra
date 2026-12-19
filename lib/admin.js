import { z } from 'zod'
import { fail } from './api'
import { slugify } from './site'
import { GOALS } from './goals'
// Allow-list of what an admin can write. A column that is not here cannot be changed through the API.
const name = z.string().trim().min(2).max(100), text = n => z.string().trim().max(n), bool = z.coerce.boolean().transform(Number), int = (a, b) => z.coerce.number().int().min(a).max(b)
const slug = z.string().max(160).transform(slugify), id = int(1, 4e9)
const link = z.string().trim().max(500).refine(v => !v || /^https:\/\/\S+$/.test(v), 'Use a full https:// link').transform(v => v || null).nullable()
const stored = z.string().regex(/^[\w-]+\.\w+$/).nullable().or(z.literal('').transform(() => null))
const goal = z.enum(GOALS.map(g => g.key))
export const ENTITIES = {
  categories: z.object({ name, slug, description: text(400), color: z.string().regex(/^#[0-9a-fA-F]{6}$/), icon: text(40), goal, sort: int(-999, 9999), is_active: bool }),
  topics: z.object({ name, slug, description: text(400), icon: text(40), goal, sort: int(-999, 9999), is_active: bool }),
  subcategories: z.object({ category_id: id, name, slug, description: text(400), icon: text(40), sort: int(-999, 9999), is_active: bool }),
  course_types: z.object({ name, slug, description: text(400), sort: int(-999, 9999), is_active: bool }),
  courses: z.object({
    subcategory_id: id, type_id: id, title: text(160).min(3), slug, tagline: text(255), description: text(20000), outcomes: text(5000), requirements: text(400),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced']), language: text(40).min(2), price: int(1, 1000000), mrp: z.union([z.literal('').transform(() => null), z.null(), int(1, 1000000)]),
    thumbnail: stored, status: z.enum(['draft', 'published']), is_featured: bool,
    test_minutes: int(1, 300), test_questions: int(1, 300), pass_percent: int(1, 100), negative_mark: z.coerce.number().min(0).max(1), max_attempts: int(1, 50),
  }),
  modules: z.object({ course_id: id, topic_id: z.union([z.literal('').transform(() => null), z.null(), id]).optional(), title: text(160).min(2), sort: int(-999, 9999) }),
  lessons: z.object({ module_id: id, title: text(160).min(2), body: text(200000), video_url: link, pdf_file: stored, is_preview: bool, minutes: int(1, 600), sort: int(-999, 9999) }),
  questions: z.object({
    course_id: id, section: text(160).min(1), question: text(4000).min(3), opt_a: text(400).min(1), opt_b: text(400).min(1), opt_c: text(400).min(1), opt_d: text(400).min(1),
    correct: z.enum(['a', 'b', 'c', 'd']), explanation: text(4000), level: z.enum(['Easy', 'Medium', 'Hard']),
  }),
}
const users = z.object({ role: z.enum(['student', 'admin']), is_blocked: bool, full_access: bool })
export function clean(entity, body, partial) {
  let s = entity === 'users' ? users : ENTITIES[entity]
  if (body && !partial && 'slug' in s.shape && !body.slug) body.slug = body.name || body.title
  if (body && partial && body.slug === '') body.slug = body.name || body.title
  if (partial) s = s.partial()
  const r = s.safeParse(body)
  if (!r.success) { const i = r.error.issues[0]; fail(400, `${i.path.join('.').replace(/_/g, ' ')}: ${i.message}`) }
  return r.data
}
