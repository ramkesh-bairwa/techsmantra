// Drawings inside lesson text, shared by the web page and the PDF. One shape per line, canvas 640 wide:
//   size 280                              canvas height
//   line x1 y1 x2 y2 [colour] [dash] [thick] [arrow|ray]    arrow = head at the end, ray = head in the middle
//   curve [colour] [dash] [thick] [fill] M10,10 Q...        SVG path data
//   circle x y r [colour] [fill]
//   text x y [start|middle|end] [colour] words
export const COLOURS = { ink: '#131417', red: '#c8321e', blue: '#1f5fbf', green: '#1c7a45', muted: '#6b7280', orange: '#d97706', pale: '#dbe8fb', sky: '#a9d3f5', mint: '#cdebd6', cream: '#fdeecb', grey: '#b9bfc9', brown: '#9a5b2e', white: '#ffffff', pink: '#f3a3c4', violet: '#7c4dab' }
export const WIDTH = 640
const head = (x1, y1, x2, y2, at) => {
  const a = Math.atan2(y2 - y1, x2 - x1), x = x1 + (x2 - x1) * at, y = y1 + (y2 - y1) * at, p = d => `${(x - 11 * Math.cos(a + d)).toFixed(1)},${(y - 11 * Math.sin(a + d)).toFixed(1)}`
  return `M${p(.42)} L${x.toFixed(1)},${y.toFixed(1)} L${p(-.42)} Z`
}
export function shapes(src) {
  const out = []; let height = 280
  for (const raw of src.split('\n')) {
    const [cmd, ...w] = raw.trim().split(/\s+/), colour = COLOURS[w.find(x => Object.hasOwn(COLOURS, x))] || COLOURS.ink
    const n = w.map(Number), ok = k => n.slice(0, k).every(Number.isFinite), style = { colour, dash: w.includes('dash'), width: w.includes('thick') ? 3 : 1.7 }
    if (cmd === 'size' && ok(1) && n[0] >= 40 && n[0] <= 900) height = n[0]
    else if (cmd === 'line' && w.length >= 4 && ok(4)) {
      const [a, b, c, d] = n
      out.push({ t: 'path', d: `M${a},${b} L${c},${d}`, ...style })
      if (w.includes('arrow') || w.includes('ray')) out.push({ t: 'path', d: head(a, b, c, d, w.includes('arrow') ? 1 : .55), colour, fill: true })
    } else if (cmd === 'curve') {
      const d = raw.match(/\bM\s*[-\d][-\d., MLQCAZ]*$/)?.[0]
      if (d) out.push({ t: 'path', d, ...style, fill: w.includes('fill') })
    } else if (cmd === 'circle' && w.length >= 3 && ok(3)) out.push({ t: 'circle', x: n[0], y: n[1], r: Math.abs(n[2]), ...style, fill: w.includes('fill') })
    else if (cmd === 'text' && w.length >= 3 && ok(2)) {
      const rest = w.slice(2), anchor = ['start', 'middle', 'end'].includes(rest[0]) ? rest.shift() : 'middle', c = Object.hasOwn(COLOURS, rest[0]) ? COLOURS[rest.shift()] : COLOURS.ink
      out.push({ t: 'text', x: n[0], y: n[1], anchor, colour: c, text: rest.join(' ') })
    }
  }
  return { height, list: out }
}
