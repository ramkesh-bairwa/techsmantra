// Builds a chapter from a compact source: node scripts/theory/build.mjs <source.txt> <content.txt>
//   ! heading       a level of worked examples          !! heading   a question bank (or plain section)
//   ? question      numbered, "हल:" follows             * text       lesson learnt (a tip box)
//                   A '$' line right after a question is its data and stands before "हल:" ; '$? ' marks an equation still to be solved (not checked)
//   % a ; b        a check for check.py, left out of the notes
//   $ A = [1 2; 3 4] B′ + D[a b; c d] = F[x+1; 2]      a line with matrices, D[ ] determinants, F[ ] stacked fractions ("~" = space inside a cell)
// Everything else is copied. ### headings are numbered here. Afterwards run notes-graphs.mjs and notes-diagrams.mjs on the result.
import fs from 'node:fs'
import { createRequire } from 'node:module'
const font = createRequire(import.meta.url)('fontkit').openSync(new URL('../../assets/fonts/Mukta-Regular.ttf', import.meta.url).pathname)
const width = t => font.layout(t).advanceWidth / font.unitsPerEm * 15, r = v => Math.round(v * 10) / 10
function row(src) {
  const parts = src.split(/(?<![\p{L}])([DF]?\[[^\[\]]*;[^\[\]]*\]|[DF]?\[[^\[\];]*\](?=[′⁻² ]|$))/u).filter(p => p.trim())
  const items = parts.map(p => { const m = p.match(/^([DF]?)\[(.*)\]$/); if (!m) return { t: p.trim().replace(/~/g, ' '), up: /^[′⁻²³ⁿ]/.test(p) }
    const cells = m[2].split(';').map(l => l.trim().split(/\s+/).map(c => c.replace(/~/g, ' '))); if (cells.some(c => c.length !== cells[0].length)) throw Error('rows differ: ' + src); return { k: m[1] || 'M', cells } })
  const n = Math.max(1, ...items.map(i => i.cells?.length || 1)), H = Math.max(40, n * 25 + 12), mid = H / 2, out = [`size ${H}`]; let x = 4
  for (const i of items) {
    if (!i.cells) { const at = i.up ? x - 5 : x; out.push(`text ${r(at)} ${r(i.up ? mid - lastH / 2 + 12 : mid + 5)} start ${i.t}`); x = at + width(i.t) + 9; continue }
    const w = i.cells[0].map((_, c) => Math.max(...i.cells.map(l => width(l[c])))), h = i.cells.length * 25, top = mid - h / 2, gap = 18; var lastH = h
    const total = w.reduce((a, b) => a + b) + gap * (w.length - 1) + (i.k === 'F' ? 8 : 18), y = k => r(top + k * 25 + 18)
    let cx = x + (i.k === 'F' ? 4 : 9); w.forEach((cw, c) => { i.cells.forEach((l, k) => out.push(`text ${r(cx + cw / 2)} ${y(k)} ${l[c]}`)); cx += cw + gap })
    const a = r(x), b = r(x + total), t = r(top + 1), z = r(top + h - 1)
    if (i.k === 'F') out.push(`line ${a} ${r(mid)} ${b} ${r(mid)}`)
    else if (i.k === 'D') out.push(`line ${a} ${t} ${a} ${z}`, `line ${b} ${t} ${b} ${z}`)
    else out.push(`curve M${a + 6},${t} L${a},${t} L${a},${z} L${a + 6},${z}`, `curve M${r(b - 6)},${t} L${b},${t} L${b},${z} L${r(b - 6)},${z}`)
    x += total + 9
  }
  if (x > 640) throw Error(`too wide (${Math.round(x)}): ${src}`)
  return '```diagram\n' + out.join('\n') + '\n```'
}
const [, , from, to] = process.argv, out = []; let code = false, n = 0, h = 0, bank = false, ex = 0, open = 0
const solve = () => { if (open) out.push('**हल:**'); open = 0 }
for (const l of fs.readFileSync(from, 'utf8').split('\n').map(l => l.trim())) {
  if (l.startsWith('```')) { code = !code; out.push(l); continue }
  if (code) { out.push(l); continue }
  if (!l || l.startsWith('% ')) continue
  if (open && !(/^\$\??\s/.test(l) && (open === 1 || /^\$ [A-Z] = \[[^=]*$/.test(l)))) solve()
  if (/^#{1,2} /.test(l)) { h = n = 0; bank = false; out.push(l) }
  else if (l.startsWith('### ')) out.push(`### ${++h}. ${l.slice(4)}`)
  else if (l.startsWith('!! ')) { if (!bank) n = 0; bank = true; out.push(`### ${++h}. ${l.slice(3)}`) }
  else if (l.startsWith('! ')) { const names = ['बेसिक', 'मध्यम', 'बोर्ड परीक्षा', 'एडवांस (JEE और उससे आगे)'], k = l.slice(2).trim(); out.push(`### ${++h}. उदाहरण, ` + (/^[1-4]$/.test(k) ? `स्तर ${k}: ${names[k - 1]}` : k)) }
  else if (l.startsWith('? ')) { n++; ex++; out.push(`**${bank ? 'प्रश्न' : 'उदाहरण'} ${n}:** ${l.slice(2)}`); open = 1 }
  else if (l.startsWith('* ')) out.push('> ' + l.slice(2))
  else if (/^\$\?? /.test(l)) { out.push(row(l.replace(/^\$\?? /, ''))); if (open) open = 2 }
  else { if (l.startsWith('Q ') && l.split(' | ').length !== 7) throw Error('bad MCQ: ' + l); out.push(l) }
}
const text = out.join('\n') + '\n', miss = [...new Set(text)].filter(c => c > ' ' && !font.hasGlyphForCodePoint(c.codePointAt(0)))
if (miss.length) throw Error('not in the font: ' + miss.join(' '))
fs.writeFileSync(to, text); console.log(`${to}: ${ex} examples, ${out.filter(l => l.startsWith('Q ')).length} MCQ`)
