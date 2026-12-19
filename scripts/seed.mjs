// Fills categories, types, courses, lessons and questions, and creates the first admin.
// Safe to run again: a course whose slug already exists is left as it is, so admin edits are kept.
// --replace=slug rebuilds one course from the files. It refuses if anyone has bought or joined that course.
// --update=slug rewrites lessons in place, matched by chapter title and position, and adds new lessons and questions. Students, progress and results are kept.
import fs from 'node:fs'
import bcrypt from 'bcryptjs'
import mysql from 'mysql2/promise'
import { generated, rng, hash } from './generate-questions.mjs'
const e = process.env
const db = await mysql.createConnection({ host: e.DB_HOST, port: +e.DB_PORT, socketPath: e.DB_SOCKET || undefined, user: e.DB_USER, password: e.DB_PASSWORD, database: e.DB_NAME, charset: 'utf8mb4' })
const q = async (s, p) => (await db.query(s, p))[0]
const slugify = s => s.toLowerCase().replace(/&/g, ' and ').replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const dir = new URL('./content/', import.meta.url), LEVEL = { E: 'Easy', M: 'Medium', H: 'Hard' }

// --- library ---
const lib = {}
for (const f of fs.readdirSync(dir).filter(f => /^\d.*\.txt$/.test(f))) {
  let m, l, code = false
  for (const line of fs.readFileSync(new URL(f, dir), 'utf8').split('\n')) {
    if (line.startsWith('```')) code = !code
    if (!code && line.startsWith('# ')) { const [k, t] = line.slice(2).split(' | '); if (lib[k]) throw Error('Duplicate module ' + k); m = lib[k] = { title: t, lessons: [], questions: [] }; l = null }
    else if (!code && line.startsWith('## ')) m.lessons.push(l = { title: line.slice(3), body: '' })
    else if (!code && line.startsWith('@ ')) { m = lib[line.slice(2).trim()]; l = null; if (!m) throw Error('Unknown module: ' + line) } // adds questions to an earlier module
    else if (!code && line.startsWith('Q ') && line.includes(' | ')) { // "Q = CV" is a step of a solution, not a question
      const p = line.slice(2).split(' | ')
      if (p.length !== 7 || !LEVEL[p[6]] || new Set(p.slice(1, 5)).size < 4) throw Error(`Bad question in ${f}: ${line}`)
      m.questions.push({ question: p[0], opts: p.slice(1, 5), explanation: p[5], level: LEVEL[p[6]] })
    } else if (l) l.body += line + '\n'
  }
}
// Study time, without counting the code of the drawings.
const minutes = body => Math.max(3, Math.round(body.replace(/^```diagram[\s\S]*?^```$/gm, '').split(/\s+/).length / 25))
// --- types ---
const TYPES = [['Full course', 'Complete syllabus from basics to final test.'], ['Exam prep', 'Subjects and strategy for one exam.'], ['Crash course', 'Short and focused revision.'], ['Foundation', 'A first step with no experience needed.'], ['Certificate', 'One skill, learned well and tested.'], ['Job ready', 'Several skills joined for a real role.'], ['Story book', 'Read at your own pace, one chapter at a time.']]
for (const [i, [n, d]] of TYPES.entries()) await q('INSERT IGNORE INTO course_types (name,slug,description,sort) VALUES (?,?,?,?)', [n, slugify(n), d, i])
// --- topics ---
// A module belongs to one topic, so a course gets its topics from its modules.
const topicOf = {}, firstRun = !(await q('SELECT id FROM topics LIMIT 1')).length
let goal, nt = 0
for (const raw of fs.readFileSync(new URL('topics.txt', dir), 'utf8').split('\n').filter(Boolean)) {
  if (raw[0] === '=') { goal = raw.slice(2).trim(); continue }
  const [name, icon, keys, description] = raw.split(' | ')
  await q('INSERT IGNORE INTO topics (name,slug,icon,description,goal,sort) VALUES (?,?,?,?,?,?)', [name, slugify(name), icon, description, goal, nt++])
  const id = (await q('SELECT id FROM topics WHERE slug=?', [slugify(name)]))[0].id
  for (const k of keys.split(' ')) { if (!lib[k] || topicOf[k]) throw Error(`topics.txt: ${lib[k] ? 'repeated' : 'unknown'} module ${k}`); topicOf[k] = id }
}
const loose = Object.keys(lib).filter(k => !topicOf[k])
if (loose.length) console.log('Modules without a topic:', loose.join(', '))
// Courses seeded before topics existed. Only once, so a topic an admin clears later stays cleared.
if (firstRun) for (const [k, id] of Object.entries(topicOf)) await q('UPDATE modules SET topic_id=? WHERE topic_id IS NULL AND title=?', [id, lib[k].title])
const typeId = Object.fromEntries((await q('SELECT id,slug FROM course_types')).map(t => [t.slug, t.id]))
const idOf = async (t, slug) => (await q('SELECT id FROM ?? WHERE slug=?', [t, slug]))[0].id

let cat, sub, nc = 0, ns = 0, added = 0, kept = 0, used = new Set()
for (const raw of fs.readFileSync(new URL('courses.txt', dir), 'utf8').split('\n').filter(Boolean)) {
  const p = raw.replace(/^[=+*] ?/, '').split(' | ')
  if (raw[0] === '=') {
    await q('INSERT IGNORE INTO categories (name,slug,color,icon,description,goal,sort) VALUES (?,?,?,?,?,?,?)', [p[0], slugify(p[0]), p[1], p[2], p[3], p[4], nc++])
    await q('UPDATE categories SET goal=? WHERE slug=? AND goal IS NULL', [p[4], slugify(p[0])])
    cat = await idOf('categories', slugify(p[0])); continue
  }
  if (raw[0] === '+') {
    await q('INSERT IGNORE INTO subcategories (category_id,name,slug,icon,description,sort) VALUES (?,?,?,?,?,?)', [cat, p[0], slugify(p[0]), p[1], p[2], ns++])
    sub = { id: await idOf('subcategories', slugify(p[0])), name: p[0] }; continue
  }
  const [title, type, level, price, neg, keys, tagline] = p, slug = slugify(title), mods = keys.split(' ').map(k => { if (!lib[k]) throw Error(`${title}: no module ${k}`); used.add(k); return [k, lib[k]] })
  if (!typeId[type]) throw Error(`${title}: no type ${type}`)
  const [old] = await q('SELECT id,(SELECT COUNT(*) FROM orders o WHERE o.course_id=c.id)+(SELECT COUNT(*) FROM enrolments n WHERE n.course_id=c.id)+(SELECT COUNT(*) FROM org_courses g WHERE g.course_id=c.id) used FROM courses c WHERE slug=?', [slug])
  if (old && process.argv.includes('--update=' + slug)) {
    let done = 0, extra = 0, asked = 0; const miss = []
    for (const [at, [k, m]] of mods.entries()) {
      let [mod] = await q('SELECT id FROM modules WHERE course_id=? AND title=?', [old.id, m.title])
      if (!mod && process.argv.includes('--add-chapters')) mod = { id: (await q('INSERT INTO modules (course_id,topic_id,title,sort) VALUES (?,?,?,?)', [old.id, topicOf[k] ?? null, m.title, at])).insertId }
      if (!mod) { miss.push(m.title); continue }
      const rows = await q('SELECT id FROM lessons WHERE module_id=? ORDER BY sort,id', [mod.id])
      for (const [j, l] of m.lessons.entries()) {
        const v = [l.title, l.body.trim(), minutes(l.body), j]
        if (rows[j]) { await q('UPDATE lessons SET title=?,body=?,minutes=?,sort=? WHERE id=?', [...v, rows[j].id]); done++ }
        else { await q('INSERT INTO lessons (title,body,minutes,sort,module_id) VALUES (?,?,?,?,?)', [...v, mod.id]); extra++ }
      }
      for (const x of m.questions) if (!(await q('SELECT id FROM questions WHERE course_id=? AND question=? LIMIT 1', [old.id, x.question])).length) {
        const at = hash(x.question) >>> 0, o = [0, 1, 2, 3].map(n => x.opts[(n + at) % 4])
        await q('INSERT INTO questions (course_id,section,question,opt_a,opt_b,opt_c,opt_d,correct,explanation,level) VALUES (?)', [[old.id, m.title, x.question, ...o, 'abcd'[o.indexOf(x.opts[0])], x.explanation, x.level]]); asked++
      }
    }
    if (process.argv.includes('--add-chapters')) { // keep the tagline and the counts in the description true
      const [c] = await q('SELECT tagline,description FROM courses WHERE id=?', [old.id]), total = mods.reduce((n, [, m]) => n + m.lessons.length, 0)
      await q('UPDATE courses SET tagline=?,description=? WHERE id=?', [tagline, c.description.replace(c.tagline, () => tagline).replace(/\d+ अध्याय और \d+ पाठ/, `${mods.length} अध्याय और ${total} पाठ`), old.id])
    }
    console.log(`${title}: ${done} lessons updated, ${extra} lessons and ${asked} questions added${miss.length ? '. Chapter not found: ' + miss.join(', ') : ''}`)
  }
  if (old && !process.argv.includes('--replace=' + slug)) { kept++; continue }
  if (old?.used) throw Error(`${title} has students or orders, so it was not replaced.`)
  const bank = mods.flatMap(([k, m]) => [...m.questions, ...generated(k, slug)].map(x => ({ ...x, section: m.title })))
  const n = Math.min(bank.length, 40), lessons = mods.reduce((a, [, m]) => a + m.lessons.length, 0)
  const hindi = /\((in )?Hindi( Medium)?\)$/.test(title), story = type === 'story-book'
  const description = story ? `${tagline}\n\nइसमें ${mods.length} भाग और ${lessons} अध्याय हैं। सभी कहानियाँ मौलिक हैं और सरल हिंदी में लिखी गई हैं। पूरी किताब PDF में डाउनलोड कर सकते हैं और हर अध्याय के साथ अपने विचार लिख सकते हैं।\n\nअंत में ${n} आसान प्रश्नों का एक छोटा टेस्ट है, जो दिखाता है कि कहानी आपने कितने ध्यान से पढ़ी।` : hindi ? `${tagline}\n\nइस कोर्स में ${mods.length} अध्याय और ${lessons} पाठ हैं। हर पाठ में अवधारणा, हल सहित उदाहरण और परीक्षा में होने वाली आम गलतियाँ दी गई हैं। नोट्स PDF में डाउनलोड कर सकते हैं और हर पाठ के साथ अपने नोट्स भी लिख सकते हैं।\n\nसभी पाठ पूरे करने पर अंतिम टेस्ट खुलता है। इसमें ${n} प्रश्न हैं और हर उत्तर की व्याख्या मिलती है। पास होने पर प्रमाणपत्र मिलता है।` : `${tagline}\n\nThis course has ${mods.length === 1 ? 'one module' : mods.length + ' modules'} and ${lessons} lessons. ${/English Medium/.test(title) ? 'Each lesson is detailed' : 'Each lesson is short and complete'}: the idea, a worked example, and the points that people usually get wrong. You can download the notes as a PDF and keep your own notes beside each lesson.\n\nWhen you finish the lessons, the final test opens. It has ${n} questions, a timer and an explanation for every answer. Pass it to earn a certificate that anyone can verify.`
  await db.beginTransaction()
  if (old) await q('DELETE FROM courses WHERE id=?', [old.id])
  const c = (await q(`INSERT INTO courses (subcategory_id,type_id,title,slug,tagline,description,outcomes,requirements,language,level,price,status,is_featured,test_minutes,test_questions,negative_mark)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,'published',?,?,?,?)`, [sub.id, typeId[type], title, slug, tagline, description, mods.length > 2 ? mods.map(([, m]) => m.title).join('\n') : mods.flatMap(([, m]) => m.lessons.map(l => l.title)).join('\n'),
    story ? 'बस पढ़ने का शौक काफी है।' : hindi ? level === 'Beginner' ? 'पहले से कुछ जानना ज़रूरी नहीं है।' : 'विषय की बुनियादी जानकारी काफी है।' : level === 'Beginner' ? 'No earlier experience needed.' : level === 'Intermediate' ? 'Basic knowledge of the subject helps.' : 'You should know the fundamentals of the subject.', hindi ? 'Hindi' : 'English', level, +price, raw[0] === '*' ? 1 : 0, Math.max(10, Math.ceil(n * 1.2 / 5) * 5), n, +neg])).insertId
  for (const [i, [k, m]] of mods.entries()) {
    const mid = (await q('INSERT INTO modules (course_id,topic_id,title,sort) VALUES (?,?,?,?)', [c, topicOf[k] ?? null, m.title, i])).insertId
    await q('INSERT INTO lessons (module_id,title,body,is_preview,minutes,sort) VALUES ?', [m.lessons.map((l, j) => [mid, l.title, l.body.trim(), i === 0 && j === 0 ? 1 : 0, minutes(l.body), j])])
  }
  const rand = rng(hash(slug))
  await q('INSERT INTO questions (course_id,section,question,opt_a,opt_b,opt_c,opt_d,correct,explanation,level) VALUES ?', [bank.map(x => {
    const o = x.opts.map((t, i) => [t, i]); for (let i = 3; i > 0; i--) { const j = Math.floor(rand() * (i + 1));[o[i], o[j]] = [o[j], o[i]] }
    return [c, x.section, x.question, ...o.map(a => a[0]), 'abcd'[o.findIndex(a => a[1] === 0)], x.explanation, x.level]
  })])
  await db.commit(); added++
}
const unused = Object.keys(lib).filter(k => !used.has(k))
if (unused.length) console.log('Unused modules:', unused.join(', '))
if (!(await q("SELECT id FROM users WHERE role='admin'")).length) {
  if (!e.ADMIN_PASSWORD || e.ADMIN_PASSWORD.length < 10) throw Error('Set ADMIN_PASSWORD (10+ characters) in .env.local, then run this again.')
  await q("INSERT INTO users (name,email,password_hash,role,email_verified_at) VALUES ('Admin',?,?,'admin',UTC_TIMESTAMP())", [e.ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(e.ADMIN_PASSWORD, 12)])
  console.log('Admin created:', e.ADMIN_EMAIL)
}
const [n] = await q(`SELECT (SELECT COUNT(*) FROM categories) categories,(SELECT COUNT(*) FROM subcategories) subcategories,(SELECT COUNT(*) FROM topics) topics,(SELECT COUNT(*) FROM courses) courses,(SELECT COUNT(*) FROM lessons) lessons,(SELECT COUNT(*) FROM questions) questions`)
console.log({ added, kept, ...n })
await db.end()
