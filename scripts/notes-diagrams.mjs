// Writes the drawings for tables and flow charts in a notes file, then checks every drawing.
//   node scripts/notes-diagrams.mjs scripts/content/9-hindi-class11-physics.txt
// ```table Caption      rows of "cell | cell"; the first row is the heading
// ```flow Caption       one line: "step > step > step"
// Both become ```diagram blocks in the same file. Run it before npm run db:seed.
import fs from 'node:fs'
import { createRequire } from 'node:module'
const font = createRequire(import.meta.url)('fontkit').openSync(new URL('../assets/fonts/Mukta-Regular.ttf', import.meta.url).pathname)
const width = t => font.layout(t).advanceWidth / font.unitsPerEm * 15
const wrap = (t, w) => t.split(' ').reduce((a, x) => { const l = a.at(-1); if (l && width(`${l} ${x}`) > w) a.push(x); else a[a.length - 1] = l ? `${l} ${x}` : x; return a }, [''])
const rect = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`
const lines = (ls, x, y, h) => ls.filter(Boolean).map((l, i) => `text ${Math.round(x)} ${Math.round(y + h / 2 + 5 + (i - (ls.length - 1) / 2) * 21)} ${l}`)
function table(src) {
  const rows = src.split('\n').map(r => r.split(' | ').map(c => c.trim())), n = rows[0].length
  if (rows.some(r => r.length !== n)) throw Error('Table rows differ in length:\n' + src)
  const want = rows[0].map((_, i) => Math.max(...rows.map(r => width(r[i]))) + 24), least = rows[0].map((_, i) => Math.max(...rows.flatMap(r => r[i].split(' ').map(width))) + 20)
  const sum = want.reduce((a, b) => a + b), room = 620
  let w = sum <= room ? want.map(x => x + (room - sum) / n) : want.map((x, i) => Math.max(least[i], x * room / sum))
  const over = w.reduce((a, b) => a + b) - room
  if (over > 1) { const slack = w.map((x, i) => x - least[i]), s = slack.reduce((a, b) => a + b); if (s < over) throw Error('Table too wide:\n' + src); w = w.map((x, i) => x - over * slack[i] / s) }
  w = w.map(Math.floor)
  const out = [], total = w.reduce((a, b) => a + b); let y = 10
  for (const [k, r] of rows.entries()) {
    const cells = r.map((c, i) => wrap(c, w[i] - 14)), h = Math.max(...cells.map(c => c.length)) * 21 + 13
    if (!k || k % 2 === 0) out.push(`curve ${k ? 'cream' : 'sky'} fill ${rect(10, y, total, h)}`)
    let x = 10
    cells.forEach((c, i) => { out.push(...lines(c, x + w[i] / 2, y, h)); x += w[i] })
    out.push(`line 10 ${y} ${10 + total} ${y}`); y += h
  }
  out.push(`line 10 ${y} ${10 + total} ${y}`)
  let x = 10; for (const c of [0, ...w]) { x += c; out.push(`line ${x} 10 ${x} ${y}`) }
  return [`size ${y + 10}`, ...out].join('\n')
}
function flow(src) {
  const steps = src.split(' > ').map(s => s.trim()), out = [], fills = ['pale', 'cream', 'mint', 'pink', 'sky']
  const gap = 34, across = steps.length <= 5 ? Math.floor((620 - gap * (steps.length - 1)) / steps.length) : 0
  if (across && steps.every(s => s.split(' ').every(t => width(t) < across - 12))) {
    const ls = steps.map(s => wrap(s, across - 14)), h = Math.max(...ls.map(l => l.length)) * 21 + 24
    ls.forEach((l, i) => { const x = 10 + i * (across + gap); out.push(`curve ${fills[i % 5]} fill ${rect(x, 10, across, h)}`, `curve ${rect(x, 10, across, h)}`, ...lines(l, x + across / 2, 10, h)); if (i) out.push(`line ${x - gap + 3} ${10 + h / 2} ${x - 3} ${10 + h / 2} thick arrow`) })
    return [`size ${h + 20}`, ...out].join('\n')
  }
  let y = 10
  steps.forEach((s, i) => { const l = wrap(s, 400), h = l.length * 21 + 16; out.push(`curve ${fills[i % 5]} fill ${rect(105, y, 430, h)}`, `curve ${rect(105, y, 430, h)}`, ...lines(l, 320, y, h)); y += h; if (i < steps.length - 1) { out.push(`line 320 ${y + 1} 320 ${y + 23} thick arrow`); y += 24 } })
  return [`size ${y + 10}`, ...out].join('\n')
}
for (const file of process.argv.slice(2)) {
  let made = 0
  const text = fs.readFileSync(file, 'utf8').replace(/^```(table|flow)(.*)\n([\s\S]*?)\n```$/gm, (_, t, cap, src) => { made++; return '```diagram' + cap + '\n' + (t === 'table' ? table(src) : flow(src)) + '\n```' })
  fs.writeFileSync(file, text)
  const odd = new Set([...text].filter(c => c.trim() && c !== '‍' && !font.hasGlyphForCodePoint(c.codePointAt(0))))
  if (odd.size) console.log(`${file}: not in the PDF font: ${[...odd].join(' ')}`)
  for (const [, cap, src] of text.matchAll(/^```diagram(.*)\n([\s\S]*?)\n```$/gm)) {
    const high = +src.match(/^size (\d+)/m)?.[1] || 280, seen = []
    for (const l of src.split('\n')) {
      if (!/^(size \d+|line( -?[\d.]+){4}.*|curve .*M.*|circle( -?[\d.]+){3}.*|text( -?[\d.]+){2} .+)$/.test(l)) console.log(`${cap}: bad line: ${l}`)
      const m = l.match(/^text ([\d.]+) ([\d.]+) (?:(start|middle|end) )?(.*)$/); if (!m) continue
      const t = m[4].replace(/^(ink|red|blue|green|muted|orange|white|brown|violet|grey|pink) /, ''), w = width(t), x = +m[1] - (m[3] === 'start' ? 0 : m[3] === 'end' ? w : w / 2), y = +m[2]
      if (x < 2 || x + w > 638 || y > high - 3 || y < 12) console.log(`${cap}: text outside: ${t}`)
      for (const o of seen) if (Math.abs(o.y - y) < 14 && x < o.x + o.w - 1 && o.x < x + w - 1) console.log(`${cap}: text overlaps: ${t} / ${o.t}`)
      seen.push({ x, y, w, t })
    }
  }
  console.log(`${file}: ${made} drawings written`)
}
