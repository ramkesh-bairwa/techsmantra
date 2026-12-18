// Turns computed graphs into ```diagram blocks. Run it before notes-diagrams.mjs.
//   node scripts/notes-graphs.mjs scripts/content/13-hindi-class11-physics-03.txt
// ```graph Caption     size H | panel | x min max step title | y min max step title (step 0: no numbers)
//                      plot colour [a,b] expression in x   (add "dash" after the colour for a dashed curve)
//                      path colour x,y x,y ...   area colour [a,b] expression   arrow colour x,y x,y
//                      fill colour x,y x,y ...   (closed shape)
//                      point colour x y text     label colour x y text          vline x / hline y
// ```bars Caption      title text | then rows "name | value | colour"
// ```fbd Caption       panel | body name | then rows "angle length colour label" (angle 0 right, 90 up)
// ```incline Caption   angle 30 | then rows "normal|weight|up|down colour label"
// ```mol Caption       size H | panel | title text | chain x,y CH3-CH=CH2 | a x,y TEXT [colour] ("." = bare corner) | ring x,y r n [o]
//                      b 1-2 2=3 3#4 4~5 5>6 6w7 (dash, arrow, wedge; atoms are numbered in the order written) | note x,y colour text
import fs from 'node:fs'
import { createRequire } from 'node:module'
const font = createRequire(import.meta.url)('fontkit').openSync(new URL('../assets/fonts/Mukta-Regular.ttf', import.meta.url).pathname)
const width = t => font.layout(t).advanceWidth / font.unitsPerEm * 15
// Moves each wished label to the nearest place that touches no curve, point or other label.
function place(wish, ink, taken, box) {
  return wish.map(({ x, y, c, t, at }) => {
    const w = width(t), tries = at ? [[8, -8], [-8 - w, -8], [8, 20], [-8 - w, 20], [-w / 2, -12], [-w / 2, 24]] : [[-w / 2, 0]]
    for (const g of [12, 18, 26, 36, 48, 62, 78]) for (const [a, b] of [[0, -1], [0, 1], [1, 0], [-1, 0], [.8, -.8], [-.8, -.8], [.8, .8], [-.8, .8]]) tries.push([a * g * 1.3 - w / 2 + (at ? a * w / 2 : 0), b * g + (at ? 5 : 0)])
    let best, low = 1e9
    tries.forEach(([dx, dy], i) => {
      const X = x + dx, Y = y + dy; let bad = i * 0.6
      if (X < box[0] + 3 || X + w > box[2] + 12 || Y < box[1] + 12 || Y > box[3] - 4) bad += 200
      for (const [a, b] of ink) if (a > X - 3 && a < X + w + 3 && b > Y - 13 && b < Y + 5) bad += 8
      for (const o of taken) if (X < o[2] + 3 && X + w > o[0] - 3 && Y - 12 < o[3] && Y + 4 > o[1]) bad += 300
      if (bad < low) { low = bad; best = [X, Y] }
    })
    taken.push([best[0], best[1] - 12, best[0] + w, best[1] + 4])
    return `text ${r(best[0])} ${r(best[1])} start ${c} ${t}`
  })
}
const r = v => Math.round(v * 10) / 10
const num = v => String(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(6)).replace('-', '−')
const fn = e => new Function('x', `const {sin,cos,tan,sqrt,exp,log,abs,PI,atan,asin,acos,max,min,floor,pow,cbrt,tanh}=Math;return (${e.replace(/\^/g, '**')})`)
const panels = src => { const p = [[]]; let size = 0; for (const l of src.split('\n')) { const m = l.match(/^size (\d+)/); if (m) size = +m[1]; else if (l.trim() === 'panel') p.push([]); else if (l.trim()) p.at(-1).push(l.trim()) } return { p, size } }
function graph(src) {
  const { p, size } = panels(src), H = size || 300, W = 640 / p.length, out = [`size ${H}`]
  p.forEach((ls, k) => {
    const ax = n => { const m = ls.find(l => l.startsWith(n + ' '))?.match(/^\w (\S+) (\S+) (\S+) ?(.*)$/); if (!m) throw Error('axis missing:\n' + src); return { a: +m[1], b: +m[2], s: +m[3], t: m[4] } }
    const X = ax('x'), Y = ax('y'), wide = p.length === 1
    const L = k * W + (wide ? 90 : 56), R = (k + 1) * W - (wide ? 50 : 16), T = 40, B = H - 54
    const px = v => r(L + (v - X.a) / (X.b - X.a) * (R - L)), py = v => r(B - (v - Y.a) / (Y.b - Y.a) * (B - T))
    const back = [], mid = [], top = [], wish = []
    if (X.s) for (let i = 0, v; (v = X.a + i * X.s) <= X.b + 1e-9; i++) { if (i) back.push(`line ${px(v)} ${T} ${px(v)} ${B} sky`); top.push(`text ${px(v)} ${B + 19} ${num(v)}`) }
    if (Y.s) for (let i = 0, v; (v = Y.a + i * Y.s) <= Y.b + 1e-9; i++) { if (i) back.push(`line ${L} ${py(v)} ${R} ${py(v)} sky`); top.push(`text ${L - 7} ${r(py(v) + 5)} end ${num(v)}`) }
    const zy = Y.a < 0 && Y.b > 0 ? py(0) : B, zx = X.a < 0 && X.b > 0 ? px(0) : L
    mid.push(`line ${L} ${zy} ${R + 10} ${zy} arrow`, `line ${zx} ${B} ${zx} ${T - 10} arrow`)
    top.push(`text ${r((L + R) / 2)} ${B + 42} muted ${X.t}`, `text ${k * W + 8} 18 start muted ${Y.t}`)
    const sample = (e, a, b) => { const f = fn(e), n = 240, pts = []; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n, y = f(v); pts.push([v, y]) } const y0 = pts[0][1], y1 = pts[n][1]; return y0 >= Y.a && y0 <= Y.b && y1 >= Y.a && y1 <= Y.b && pts.every(([, y], i) => Math.abs(y - y0 - (y1 - y0) * i / n) < 1e-6 * (Y.b - Y.a)) ? [pts[0], pts[n]] : pts }
    const poly = pts => { let d = '', on = false; for (const [a, b] of pts) { const ok = isFinite(b) && b <= Y.b + 1e-6 && b >= Y.a - 1e-6; if (ok) d += `${on ? ' L' : (d ? ' M' : 'M')}${px(a)},${py(b)}`; on = ok } return d }
    for (const l of ls) {
      let m
      if (/^[xy] /.test(l)) continue
      else if (m = l.match(/^plot (\w+)( dash)? ?(?:\[(\S+),(\S+)\] )?(.*)$/)) { const d = poly(sample(m[5], m[3] === undefined ? X.a : +m[3], m[4] === undefined ? X.b : +m[4])); if (!/L/.test(d)) throw Error('empty plot: ' + l); mid.push(`curve ${m[1]} thick${m[2] || ''} ${d}`) }
      else if (m = l.match(/^area (\w+) \[(\S+),(\S+)\] (.*)$/)) { const z = Math.max(Y.a, 0); back.push(`curve ${m[1]} fill ${poly([[+m[2], z], ...sample(m[4], +m[2], +m[3]), [+m[3], z]])} Z`) }
      else if (m = l.match(/^fill (\w+) (.*)$/)) back.push(`curve ${m[1]} fill ` + m[2].split(' ').map((q, i) => { const [a, b] = q.split(',').map(Number); return `${i ? 'L' : 'M'}${px(a)},${py(b)}` }).join(' ') + ' Z')
      else if (m = l.match(/^path (\w+)( dash)? (.*)$/)) mid.push(`curve ${m[1]} thick${m[2] || ''} ` + m[3].split(' ').map((q, i) => { const [a, b] = q.split(',').map(Number); return `${i ? 'L' : 'M'}${px(a)},${py(b)}` }).join(' '))
      else if (m = l.match(/^arrow (\w+) (\S+),(\S+) (\S+),(\S+)$/)) mid.push(`line ${px(+m[2])} ${py(+m[3])} ${px(+m[4])} ${py(+m[5])} ${m[1]} thick arrow`)
      else if (m = l.match(/^point (\w+) (\S+) (\S+) ?(.*)$/)) { mid.push(`circle ${px(+m[2])} ${py(+m[3])} 4.5 ${m[1]} fill`); if (m[4]) wish.push({ x: px(+m[2]), y: py(+m[3]), c: m[1], t: m[4], at: 1 }) }
      else if (m = l.match(/^label (\w+) (\S+) (\S+) (.*)$/)) wish.push({ x: px(+m[2]), y: py(+m[3]), c: m[1], t: m[4] })
      else if (m = l.match(/^vline (\S+)$/)) mid.push(`line ${px(+m[1])} ${T} ${px(+m[1])} ${B} muted dash`)
      else if (m = l.match(/^hline (\S+)$/)) mid.push(`line ${L} ${py(+m[1])} ${R} ${py(+m[1])} muted dash`)
      else throw Error('bad graph line: ' + l)
    }
    const ink = [], taken = []
    const seg = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 4) || 1; for (let i = 0; i <= n; i++) ink.push([a + (c - a) * i / n, b + (d - b) * i / n]) }
    for (const l of mid) { const q = l.match(/^line (\S+) (\S+) (\S+) (\S+)/), c = l.match(/^circle (\S+) (\S+)/), k2 = l.match(/^curve [^M]*(M.*)/)
      if (q) seg(...q.slice(1).map(Number)); else if (c) taken.push([+c[1] - 4, +c[2] - 4, +c[1] + 4, +c[2] + 4]); else if (k2) { let z; for (const [, o, a, b] of k2[1].matchAll(/([ML])([\d.-]+),([\d.-]+)/g)) { if (o === 'L') seg(z[0], z[1], +a, +b); z = [+a, +b] } } }
    out.push(...back, ...mid, ...top, ...place(wish, ink, taken, [L, T - 12, R, B]))
  })
  return out.join('\n')
}
function bars(src) {
  const ls = src.split('\n').filter(Boolean), title = ls[0].startsWith('title ') ? ls.shift().slice(6) : '', rows = ls.map(l => l.split('|').map(s => s.trim()))
  const hi = Math.max(...rows.map(q => +q[1]), 0), lo = Math.min(...rows.map(q => +q[1]), 0), T = 50, B = 220, y = v => r(B - (v - lo) / (hi - lo) * (B - T)), w = 560 / rows.length, b = Math.min(70, w * 0.6)
  const out = ['size 270', `text 40 20 start muted ${title}`]
  rows.forEach(([n, v, c], i) => { const x = 50 + w * (i + 0.5), a = y(Math.max(v, 0)), z = y(Math.min(v, 0)); out.push(`curve ${c || 'blue'} fill M${r(x - b / 2)},${a} L${r(x + b / 2)},${a} L${r(x + b / 2)},${z} L${r(x - b / 2)},${z} Z`, `text ${r(x)} ${+v < 0 ? z + 17 : a - 7} ${num(+v)}`, `text ${r(x)} 256 ${n}`) })
  out.push(`line 40 ${y(0)} 610 ${y(0)} thick`); return out.join('\n')
}
function fbd(src) {
  const { p, size } = panels(src), H = size || 300, W = 640 / p.length, out = [`size ${H}`]
  p.forEach((ls, k) => {
    const cx = W * (k + 0.5), cy = H / 2, body = ls.find(l => l.startsWith('body '))?.slice(5) || ''
    out.push(`curve cream fill M${cx - 34},${cy - 22} L${cx + 34},${cy - 22} L${cx + 34},${cy + 22} L${cx - 34},${cy + 22} Z`, `curve thick M${cx - 34},${cy - 22} L${cx + 34},${cy - 22} L${cx + 34},${cy + 22} L${cx - 34},${cy + 22} Z`, `text ${cx} ${cy + 5} ${body}`)
    for (const l of ls) { if (l.startsWith('body ')) continue
      const m = l.match(/^(-?\d+) (\d+) (\w+) (.*)$/); if (!m) throw Error('bad fbd line: ' + l)
      const t = m[1] * Math.PI / 180, c = Math.cos(t), s = -Math.sin(t), e = Math.min(Math.abs(c) > 1e-6 ? 34 / Math.abs(c) : 1e9, Math.abs(s) > 1e-6 ? 22 / Math.abs(s) : 1e9), x1 = cx + c * e, y1 = cy + s * e, x2 = x1 + c * m[2], y2 = y1 + s * m[2]
      out.push(`line ${r(x1)} ${r(y1)} ${r(x2)} ${r(y2)} ${m[3]} thick arrow`, Math.abs(c) < 0.2 ? `text ${r(x2)} ${r(y2 + (s < 0 ? -9 : 20))} ${m[3]} ${m[4]}` : `text ${r(x2 + Math.sign(c) * 7)} ${r(y2 + 5)} ${c > 0 ? 'start' : 'end'} ${m[3]} ${m[4]}`) }
  }); return out.join('\n')
}
function incline(src) {
  const ls = src.split('\n').filter(Boolean), a = +ls.find(l => l.startsWith('angle ')).slice(6), t = a * Math.PI / 180, x0 = 130, y0 = 270, len = Math.min(380, 190 / Math.sin(t)), x1 = x0 + len * Math.cos(t), y1 = y0 - len * Math.sin(t)
  const u = [Math.cos(t), -Math.sin(t)], n = [-Math.sin(t), -Math.cos(t)], P = (s, h) => [r(x0 + u[0] * s + n[0] * h), r(y0 + u[1] * s + n[1] * h)].join(','), m = len * 0.45
  const [cx, cy] = P(m, 20).split(',').map(Number), box = `M${P(m - 30, 1)} L${P(m + 30, 1)} L${P(m + 30, 39)} L${P(m - 30, 39)} Z`
  const out = ['size 310', `curve sky fill M${x0},${y0} L${r(x1)},${y0} L${r(x1)},${r(y1)} Z`, `curve thick M${x0},${y0} L${r(x1)},${y0} L${r(x1)},${r(y1)} Z`, `curve cream fill ${box}`, `curve thick ${box}`, `text ${x0 + 62} ${y0 - 8} ${a}°`]
  for (const l of ls) { const q = l.match(/^(normal|weight|up|down) (\w+) (.*)$/); if (!q) continue
    const d = { normal: n, weight: [0, 1], up: u, down: [-u[0], -u[1]] }[q[1]], s0 = { normal: 20, weight: 0, up: 30, down: 30 }[q[1]], s1 = { normal: 85, weight: 75, up: 80, down: 95 }[q[1]], ex = cx + d[0] * s1, ey = cy + d[1] * s1
    out.push(`line ${r(cx + d[0] * s0)} ${r(cy + d[1] * s0)} ${r(ex)} ${r(ey)} ${q[2]} thick arrow`, q[1] === 'up' ? `text ${r(ex + 4)} ${r(ey - 14)} end ${q[2]} ${q[3]}` : q[1] === 'weight' ? `text ${r(ex + 8)} ${r(ey + 2)} start ${q[2]} ${q[3]}` : `text ${r(ex - 8)} ${r(ey - 5)} end ${q[2]} ${q[3]}`) }
  return out.join('\n')
}
function mol(src) {
  const { p, size } = panels(src), H = size || 190, W = 640 / p.length, out = [`size ${H}`], sub = t => t.replace(/([A-Za-z)\]])(\d+)/g, (_, a, d) => a + [...d].map(q => '₀₁₂₃₄₅₆₇₈₉'[q]).join(''))
  const wide = t => t === '.' ? 0 : [...t].reduce((n, c) => n + (/[₀-₉⁰-⁹⁺⁻:·]/.test(c) ? 5.5 : /[A-Z]/.test(c) ? 10 : 8), 0), hue = t => /^:?O|^HO/.test(t) ? 'red' : /^:?N|^H₂N/.test(t) ? 'blue' : /^(Cl|F|Br|I)(?![a-z])/.test(t) ? 'green' : 'ink'
  p.forEach((ls, k) => {
    const x0 = k * W, at = [], bonds = [], txt = []
    for (const l of ls) { let m
      if (m = l.match(/^title (.*)$/)) txt.push(`text ${r(x0 + W / 2)} 22 muted ${m[1]}`)
      else if (m = l.match(/^a (\S+),(\S+) (\S+) ?(\w*)$/)) at.push([x0 + +m[1], +m[2], sub(m[3]), m[4]])
      else if (m = l.match(/^chain (\S+),(\S+) (\S+)$/)) { let x = x0 + +m[1]; m[3].split(/([-=#])/).forEach((q, i) => { if (i % 2) bonds.push([at.length, q, at.length + 1]); else { const t = sub(q), w = wide(t) / 2; if (i) x += 26 + w; at.push([x, +m[2], t, '']); x += w } }) }
      else if (m = l.match(/^ring (\S+),(\S+) (\S+) (\d+) ?(o?)$/)) { const n = +m[4], z = at.length, R = +m[3]; for (let i = 0; i < n; i++) { const t = -Math.PI / 2 + 2 * Math.PI * i / n; at.push([x0 + +m[1] + R * Math.cos(t), +m[2] + R * Math.sin(t), '.', '']); bonds.push([z + i + 1, '-', z + (i + 1) % n + 1]) } if (m[5]) out.push(`circle ${r(x0 + +m[1])} ${m[2]} ${r(R * 0.55)}`) }
      else if (m = l.match(/^note (\S+),(\S+) (\w+) (.*)$/)) txt.push(`text ${r(x0 + +m[1])} ${m[2]} ${m[3]} ${m[4]}`)
      else if (l.startsWith('b ')) for (const q of l.slice(2).split(' ')) { const z = q.match(/^(\d+)([-=#~>w])(\d+)$/); if (!z) throw Error('bad bond: ' + q); bonds.push([+z[1], z[2], +z[3]]) }
      else throw Error('bad mol line: ' + l) }
    for (const [i, t, j] of bonds) { const A = at[i - 1], B = at[j - 1]; if (!A || !B) throw Error('no atom for bond ' + i + t + j + '\n' + src)
      const d = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d], n = [-u[1], u[0]], gap = q => q[2] === '.' ? 0 : Math.min((wide(q[2]) / 2 + 3) / (Math.abs(u[0]) || 1e-6), 12 / (Math.abs(u[1]) || 1e-6))
      const a = [A[0] + u[0] * gap(A), A[1] + u[1] * gap(A)], b = [B[0] - u[0] * gap(B), B[1] - u[1] * gap(B)], ln = (o, e = '') => out.push(`line ${r(a[0] + n[0] * o)} ${r(a[1] + n[1] * o)} ${r(b[0] + n[0] * o)} ${r(b[1] + n[1] * o)}${e}`)
      if (t === 'w') out.push(`curve ink fill M${r(a[0])},${r(a[1])} L${r(b[0] + n[0] * 5)},${r(b[1] + n[1] * 5)} L${r(b[0] - n[0] * 5)},${r(b[1] - n[1] * 5)} Z`)
      else for (const o of t === '=' ? [-2.5, 2.5] : t === '#' ? [-4, 0, 4] : [0]) ln(o, t === '~' ? ' dash muted' : t === '>' ? ' arrow' : '') }
    for (const [x, y, t, c] of at) if (t !== '.') out.push(`text ${r(x)} ${r(y + 5)} ${c || hue(t)} ${t}`)
    out.push(...txt)
  }); return out.join('\n')
}
const make = { graph, bars, fbd, incline, mol }
for (const f of process.argv.slice(2)) { let n = 0; const s = fs.readFileSync(f, 'utf8').replace(/^```(graph|bars|fbd|incline|mol)(.*)\n([\s\S]*?)\n```$/gm, (_, t, c, src) => { n++; return '```diagram' + c + '\n' + make[t](src) + '\n```' }); if (n) fs.writeFileSync(f, s); console.log(`${f}: ${n} graphs written`) }
