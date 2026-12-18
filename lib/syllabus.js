import { q } from './db'
import { cache } from 'react'
import c9 from './syllabus/class9'
import c10 from './syllabus/class10'
import c11 from './syllabus/class11'
import c12 from './syllabus/class12'
const parse = text => {
  const subjects = []; let s, part
  for (const line of text.trim().split('\n')) {
    const p = line.replace(/^[=>] /, '').split(' | ')
    if (line[0] === '=') { subjects.push(s = { slug: p[0], en: p[1], hi: p[2], stream: p[3], icon: p[4], book: p[5], only: p[6], parts: [] }); part = null }
    else if (line[0] === '>') s.parts.push(part = { en: p[0], hi: p[1], chapters: [] })
    else { if (!part) s.parts.push(part = { en: '', hi: '', chapters: [] }); part.chapters.push({ en: p[0], hi: p[1], topics: { en: p[2]?.split('; ') || [], hi: p[3]?.split('; ') || [] } }) }
  }
  for (const x of subjects) x.total = x.parts.reduce((n, g) => n + g.chapters.length, 0)
  return subjects
}
export const CLASSES = { 9: parse(c9), 10: parse(c10), 11: parse(c11), 12: parse(c12) }
// Hindi literature is taught only in Hindi. Every other subject has a Hindi and an English version.
export const mediums = s => s.only ? ['hi'] : ['hi', 'en']
const courseSlug = (n, s, m) => `class-${n}-${s.slug}-${m === 'hi' ? 'hindi' : 'english'}-medium`
const name = t => t.replace(/^.*?(?:अध्याय|Chapter|Grammar|व्याकरण) \d+: /, '').trim()
// Which chapters have notes is read from the published courses, so this list is right as soon as a chapter is added.
export const getClass = cache(async n => {
  if (!Object.hasOwn(CLASSES, n)) return null
  const rows = await q(`SELECT c.slug,c.title course,m.title,(SELECT l.id FROM lessons l WHERE l.module_id=m.id ORDER BY l.sort,l.id LIMIT 1) lesson,(SELECT COUNT(*) FROM lessons l WHERE l.module_id=m.id) lessons
    FROM courses c JOIN modules m ON m.course_id=c.id WHERE c.status='published' AND c.slug LIKE ? ORDER BY m.sort`, [`class-${n}-%-medium`])
  return CLASSES[n].map(s => {
    const course = {}, ready = {}
    for (const m of mediums(s)) {
      const mine = rows.filter(r => r.slug === courseSlug(n, s, m)), all = s.parts.flatMap(g => g.chapters)
      ready[m] = new Map(all.flatMap(c => { const r = mine.find(r => name(r.title) === c[m]); return r ? [[c.en, r]] : [] }))
      course[m] = mine.length ? mine[0].slug : null
    }
    return { ...s, course, ready }
  })
})
