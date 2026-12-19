import { q, one } from './db'
import { cache } from 'react'

const CARD = `c.id,c.title,c.slug,c.tagline,c.level,c.price,c.mrp,c.thumbnail,c.updated_at,c.is_featured,
  s.name sub, s.slug sub_slug, s.icon, k.name cat, k.slug cat_slug, k.color, t.name type,
  (SELECT COUNT(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id) lessons,
  (SELECT ROUND(AVG(rating),1) FROM reviews r WHERE r.course_id=c.id) rating`
const FROM = `FROM courses c JOIN subcategories s ON s.id=c.subcategory_id JOIN categories k ON k.id=s.category_id JOIN course_types t ON t.id=c.type_id`
const LIVE = `c.status='published' AND s.is_active=1 AND k.is_active=1`
export const PER_PAGE = 24

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const like = t => '%' + t.replace(/[%_\\]/g, '\\$&') + '%'
const HAS_TOPIC = 'EXISTS(SELECT 1 FROM modules m JOIN topics x ON x.id=m.topic_id WHERE m.course_id=c.id AND x.is_active=1 AND '
// "skip" leaves one filter out, so a list can show what its other options would give.
function build({ q: term, cat, sub, topic, type, level, language }, skip) {
  const w = [LIVE], p = [], add = (key, value, sql) => { if (value && key !== skip) { w.push(sql); p.push(value) } }
  for (const word of String(term || '').trim().split(/\s+/).filter(Boolean).slice(0, 6)) {
    w.push(`(c.title LIKE ? OR c.tagline LIKE ? OR s.name LIKE ? OR k.name LIKE ? OR ${HAS_TOPIC}x.name LIKE ?))`); p.push(...Array(5).fill(like(word)))
  }
  add('cat', cat, 'k.slug=?'); add('sub', sub, 's.slug=?'); add('topic', topic, HAS_TOPIC + 'x.slug=?)')
  add('type', type, 't.slug=?'); add('level', LEVELS.includes(level) && level, 'c.level=?'); add('language', language, 'c.language=?')
  return [w.join(' AND '), p]
}
export async function searchCourses({ sort, page = 1, limit = PER_PAGE, ...f } = {}) {
  const [where, p] = build(f), by = [], bp = [], fixed = { 'price-low': 'c.price', 'price-high': 'c.price DESC', new: 'c.created_at DESC, c.id DESC' }[sort]
  if (fixed) by.push(fixed)
  else {
    if (f.q) { by.push('c.title LIKE ? DESC'); bp.push(like(String(f.q).trim())) }
    // Courses that are mostly about the topic come before courses that only touch it.
    if (f.topic) { by.push('(SELECT AVG(COALESCE(x.slug=?,0)) FROM modules m LEFT JOIN topics x ON x.id=m.topic_id WHERE m.course_id=c.id) DESC'); bp.push(f.topic) }
    by.push('c.is_featured DESC, k.sort, s.sort, c.id')
  }
  const [rows, n] = await Promise.all([
    q(`SELECT ${CARD} ${FROM} WHERE ${where} ORDER BY ${by.join(', ')} LIMIT ? OFFSET ?`, [...p, ...bp, limit, (Math.max(1, page) - 1) * limit]),
    one(`SELECT COUNT(*) n ${FROM} WHERE ${where}`, p),
  ])
  return { rows, total: n.n }
}
// Choices for every filter with the number of courses each one leads to. Empty choices are not returned.
export async function getFacets(f) {
  const count = (key, value, label, order, join = '') => { const [where, p] = build(f, key); return q(`SELECT ${value} value, ${label} label, COUNT(DISTINCT c.id) n ${FROM} ${join} WHERE ${where} GROUP BY ${value}, ${label}, ${order} ORDER BY ${order}`, p) }
  const [cat, topic, type, level, language] = await Promise.all([
    count('cat', 'k.slug', 'k.name', 'k.sort'), count('topic', 'tp.slug', 'tp.name', 'tp.sort', 'JOIN modules tm ON tm.course_id=c.id JOIN topics tp ON tp.id=tm.topic_id AND tp.is_active=1'),
    count('type', 't.slug', 't.name', 't.sort'), count('level', 'c.level', 'c.level', 'c.level'), count('language', 'c.language', 'c.language', 'c.language'),
  ])
  return { cat, topic, type, level, language }
}
export const getTopics = cache(() => q(`SELECT tp.*, COUNT(DISTINCT c.id) courses FROM topics tp JOIN modules m ON m.topic_id=tp.id JOIN courses c ON c.id=m.course_id JOIN subcategories s ON s.id=c.subcategory_id JOIN categories k ON k.id=s.category_id
  WHERE tp.is_active=1 AND ${LIVE} GROUP BY tp.id ORDER BY tp.sort,tp.id`))
export const courseTopics = courseId => q('SELECT tp.name,tp.slug FROM topics tp JOIN modules m ON m.topic_id=tp.id WHERE m.course_id=? AND tp.is_active=1 GROUP BY tp.id ORDER BY COUNT(*) DESC, tp.sort', [courseId])
export const getCourse = cache(async slug => {
  const c = await one(`SELECT c.*, ${CARD}, t.slug type_slug ${FROM} WHERE c.slug=?`, [slug])
  if (c) c.outcomes = c.outcomes.split('\n').filter(Boolean)
  return c
})
// Titles only. Lesson text is loaded separately, after the access check.
export const getCurriculum = cache(async courseId => {
  const [mods, less] = await Promise.all([
    q('SELECT id,title FROM modules WHERE course_id=? ORDER BY sort,id', [courseId]),
    q(`SELECT l.id,l.module_id,l.title,l.minutes,l.is_preview,l.video_url IS NOT NULL has_video,l.pdf_file IS NOT NULL has_pdf
      FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=? ORDER BY m.sort,m.id,l.sort,l.id`, [courseId]),
  ])
  return mods.map(m => ({ ...m, lessons: less.filter(l => l.module_id === m.id) }))
})
export const getTree = cache(async () => {
  const [cats, subs] = await Promise.all([
    q('SELECT * FROM categories WHERE is_active=1 ORDER BY sort,id'),
    q(`SELECT s.*, COUNT(c.id) courses FROM subcategories s LEFT JOIN courses c ON c.subcategory_id=s.id AND c.status='published' WHERE s.is_active=1 GROUP BY s.id ORDER BY s.sort,s.id`),
  ])
  return cats.map(c => {
    const list = subs.filter(s => s.category_id === c.id)
    return { ...c, subs: list, courses: list.reduce((n, s) => n + s.courses, 0) }
  })
})

// The one place that decides who may open a paid course: a paid order, an organisation seat,
// or an account the admin approved for every course (users.full_access).
// Enrolments made by approval are marked "approved" and stop working when the approval is taken away.
const ACCESS = `SELECT e.*, o.name org_name, COALESCE(oc.require_recording,0) require_recording, COALESCE(oc.require_camera,0) require_camera
    FROM enrolments e LEFT JOIN organisations o ON o.id=e.org_id LEFT JOIN org_courses oc ON oc.org_id=e.org_id AND oc.course_id=e.course_id
    WHERE e.user_id=? AND e.course_id=?`
export const getAccess = cache(async (userId, courseId) => {
  if (!userId) return null
  const [a, u] = await Promise.all([one(ACCESS, [userId, courseId]), one('SELECT full_access FROM users WHERE id=? AND is_blocked=0', [userId])])
  if (!u) return null
  if (a) return a.approved && !u.full_access ? null : a
  if (!u.full_access) return null
  await q('INSERT IGNORE INTO enrolments (user_id,course_id,approved) VALUES (?,?,1)', [userId, courseId])
  return one(ACCESS, [userId, courseId])
})
export const doneLessons = async (userId, courseId) => (await q(`SELECT p.lesson_id id FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id
  WHERE p.user_id=? AND m.course_id=?`, [userId, courseId])).map(r => r.id)

export const myCourses = userId => q(`SELECT ${CARD}, e.status, e.completed_at, o.name org_name, cert.code cert,
  (SELECT COUNT(*) FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id AND p.user_id=e.user_id) done
  ${FROM} JOIN enrolments e ON e.course_id=c.id LEFT JOIN organisations o ON o.id=e.org_id LEFT JOIN certificates cert ON cert.course_id=c.id AND cert.user_id=e.user_id
  WHERE e.user_id=? ORDER BY e.status, e.created_at DESC`, [userId])
