// Counts theory words per topic: text under headings that are not examples, questions, exercises or revision.
//   node scripts/notes-theory.mjs scripts/content/12-hindi-class11-maths.txt
import fs from 'node:fs'
const skip = /उदाहरण|प्रश्न|उत्तर|अभ्यास|गलति|पुनरावृत्ति|सीखेंगे|बहुविकल्पी|अभिकथन|केस स्टडी|कुंजी|अपने आप|अंक समझिए|भाग [कखगघङ]|example|question|exercise|mistake|revision|you will learn|multiple choice/i
for (const f of process.argv.slice(2)) {
  let topic = '', on = false, box = false, all = 0; const n = new Map()
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (l.startsWith('```')) { box = !box && l.length > 3; continue }
    if (box || l.startsWith('Q ')) continue
    if (/^# /.test(l)) { console.log(l.slice(2)); continue }
    if (l.startsWith('## ')) { topic = l.slice(3); n.set(topic, 0); on = false; continue }
    if (l.startsWith('### ')) { on = !skip.test(l); continue }
    if (on && topic && !/^\*\*(हल सहित )?(उदाहरण|प्रश्न|उत्तर)/.test(l)) { const w = l.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length; n.set(topic, n.get(topic) + w); all += w }
  }
  for (const [t, w] of n) console.log(String(w).padStart(6), t)
  console.log(String(all).padStart(6), 'theory words in', f)
}
