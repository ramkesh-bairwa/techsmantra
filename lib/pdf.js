import PDFDocument from 'pdfkit'
import path from 'node:path'
import { boxOf, isStep, parse, plain, spans } from './markup'
import { shapes, WIDTH } from './diagram'
import { SITE, siteUrl, fmtDate } from './site'
const BLUE = '#131417', INK = '#131417', MUTED = '#56607F'
const font = n => path.join(process.cwd(), 'assets/fonts', `Mukta-${n}.ttf`)
const finish = doc => new Promise((ok, no) => { const c = []; doc.on('data', x => c.push(x)); doc.on('end', () => ok(Buffer.concat(c))); doc.on('error', no); doc.end() })
// font: null matters: with the file named here too, pdfkit reads it again on every doc.font('R').
const base = (o, title) => {
  const doc = new PDFDocument({ size: 'A4', bufferPages: true, font: null, info: { Title: title, Author: SITE }, ...o })
  doc.registerFont('R', font('Regular')); doc.registerFont('B', font('Bold'))
  return doc.font('R').fillColor(INK)
}
export const pdfResponse = (buf, name) => new Response(buf, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${name}.pdf"`, 'Cache-Control': 'private, no-store' } })

// Text is laid out here and not by pdfkit: bold survives a page break, a full stop never starts a line,
// and a word like x-अक्ष is shaped in two parts (the font would otherwise break its joined letters).
const ACT = '#B8340C', LINE = '#D9DCE1', TOP = 64, BOTTOM = 62, LATIN_HINDI = /(?<=[A-Za-zͰ-Ͽ][^ऀ-ॿ\s]*)(?=[ऀ-ॿ])/
const pieces = t => t.split(LATIN_HINDI)
const widthOf = (doc, t) => pieces(t).reduce((n, p) => n + doc.widthOfString(p), 0)
const put = (doc, t, x, y, o) => { for (const p of pieces(t)) { doc.text(p, x, y, { lineBreak: false, ...o }); x += doc.widthOfString(p) } }
const lineHeight = (doc, size) => { doc.font('R').fontSize(size); return doc.currentLineHeight(true) + 1 }
// -> [[{ t, f, href, x }]]: lines of words placed from x = 0.
function wrap(doc, text, width, size, bold) {
  const words = [[]]
  for (const p of spans(text).flatMap(s => s.i || s)) {
    const f = p.b || bold ? 'B' : 'R'
    ;(p.b ?? p.c ?? p.a ?? p.x).split(/(\s+)/).forEach(t => { if (/^\s+$/.test(t)) words.push([]); else if (t) words.at(-1).push({ t, f, href: p.href }) })
  }
  const lines = [[]]; let x = 0
  doc.fontSize(size)
  const space = doc.font('R').widthOfString(' ')
  for (const word of words.filter(w => w.length)) {
    const parts = word.map(p => ({ ...p, w: widthOf(doc.font(p.f), p.t) })), w = parts.reduce((n, p) => n + p.w, 0)
    if (x && x + w > width) { lines.push([]); x = 0 }
    for (const p of parts) { lines.at(-1).push({ ...p, x }); x += p.w }
    x += space
  }
  return lines
}
const lineWidth = l => l.length ? l.at(-1).x + l.at(-1).w : 0
function drawLine(doc, line, x, y, size, colour = INK) {
  doc.fontSize(size)
  for (const p of line) {
    doc.font(p.f).fillColor(p.href ? '#1F5FBF' : colour); put(doc, p.t, x + p.x, y)
    if (p.href) doc.link(x + p.x, y, p.w, size * 1.5, p.href)
  }
}
// One block of text at doc.y. A short one never splits over two pages; `keep` is room wanted under it.
function block(doc, text, x, width, { size = 11, bold, colour, keep = 0, align, bullet, after = 0 } = {}) {
  const lines = wrap(doc, text, width, size, bold), h = lineHeight(doc, size), end = doc.page.height - BOTTOM
  if (doc.y + h * (lines.length < 4 ? lines.length : 2) + keep > end) doc.addPage()
  for (const [i, l] of lines.entries()) {
    if (doc.y + h > end || (i === lines.length - 2 && i > 1 && doc.y + h * 2 > end)) doc.addPage()
    if (bullet && !i) doc.circle(x - 10, doc.y + h / 2, 1.9).fill(ACT)
    drawLine(doc, l, align === 'center' ? x + (width - lineWidth(l)) / 2 : x, doc.y, size, colour); doc.y += h
  }
  doc.y += after
}
// A tinted box with a coloured edge, for definitions, rules and warnings.
function box(doc, text, x, width, fill, edge) {
  const lines = wrap(doc, text, width - 26, 11), h = lineHeight(doc, 11), H = lines.length * h + 12
  if (doc.y + H > doc.page.height - BOTTOM) doc.addPage()
  const y = doc.y + 2
  doc.rect(x, y, width, H).fill(fill).rect(x, y, 3.5, H).fill(edge)
  lines.forEach((l, i) => drawLine(doc, l, x + 15, y + 6 + i * h, 11))
  doc.y = y + H + 7
}
const BOXES = { def: ['#EAF1FC', '#1F5FBF'], warn: ['#FFF1D9', '#D97706'] }
const KEEP = /^\*\*(प्रश्न|उदाहरण|अभ्यास|विधि|चरण|Question|Example)|:\*\*$|^\*\*[^*]+\*\*$/
// A drawing without a caption is a line of a calculation (a matrix): no frame, level with the text.
function figure(doc, b, M, W) {
  const { height, list } = shapes(b.text), cap = b.caption ? wrap(doc, b.caption, W - 24, 10) : [], ch = lineHeight(doc, 10), bare = !b.caption, extra = bare ? 0 : 16 + cap.length * ch + 8, end = doc.page.height - BOTTOM
  let k = bare ? Math.min(11 / 15, W / WIDTH) : W * .86 / WIDTH
  const room = (end - doc.y - extra - 8) / height
  if (bare) { if (room < k) doc.addPage() } else if (room < k) { if (room > k * .8) k = room; else doc.addPage() } // shrink a little before leaving a gap
  const w = WIDTH * k, h = height * k, x = bare ? M : M + (W - w) / 2, top = bare ? doc.y : doc.y + 4, y = bare ? top : top + 10
  if (!bare) doc.roundedRect(M, top, W, h + extra, 6).lineWidth(.7).stroke(LINE)
  doc.save().translate(x, y).scale(k)
  for (const s of list) {
    if (s.t === 'text') {
      doc.font('R').fontSize(15).fillColor(s.colour)
      const tw = widthOf(doc, s.text)
      put(doc, s.text, s.x - (s.anchor === 'middle' ? tw / 2 : s.anchor === 'end' ? tw : 0), s.y, { baseline: 'alphabetic' })
      continue
    }
    if (s.t === 'circle') doc.circle(s.x, s.y, s.r); else doc.path(s.d)
    doc.lineWidth(s.width || 1); s.dash ? doc.dash(6, { space: 5 }) : doc.undash()
    s.fill ? (s.width ? doc.fillAndStroke(s.colour, s.colour) : doc.fill(s.colour)) : doc.stroke(s.colour)
  }
  doc.restore(); doc.undash()
  cap.forEach((l, i) => drawLine(doc, l, M + (W - lineWidth(l)) / 2, y + h + 4 + i * ch, 10, MUTED))
  doc.x = M; doc.y = top + h + extra + (bare ? 5 : 9)
}
function lesson(doc, body, M, W) {
  const blocks = parse(body), end = doc.page.height - BOTTOM
  for (const [k, b] of blocks.entries()) {
    const next = blocks[k + 1]
    if (b.t === 'h') {
      doc.y += 8
      // Keep a heading with the figure or text under it.
      if (doc.y > end - (next?.t === 'fig' ? 60 + shapes(next.text).height * .62 : 74)) doc.addPage()
      const y = doc.y
      block(doc, b.text, M + 11, W - 11, { size: 12.5, bold: true, colour: ACT, after: 2 })
      doc.rect(M, y + 4, 3.5, 13).fill(ACT)
    } else if (b.t === 'p') {
      const c = BOXES[boxOf(b.text)]
      if (c) box(doc, b.text, M, W, ...c); else {
        const step = isStep(b.text) ? 18 : 0, more = next?.t === 'p' && isStep(next.text)
        block(doc, b.text, M + step, W - step, { keep: next && next.t !== 'fig' && (more || KEEP.test(b.text)) ? (next.text === '**हल:**' ? 52 : 28) : 0, after: more ? 1 : 5 })
      }
    } else if (b.t === 'ul') {
      for (const it of b.items) block(doc, it, M + 20, W - 20, { bullet: true })
      doc.y += 5
    } else if (b.t === 'fig') figure(doc, b, M, W)
    else if (b.t === 'tip') box(doc, plain(b.text), M, W, ...BOXES.warn)
    else {
      doc.font('Courier').fontSize(9.5)
      const h = doc.heightOfString(b.text, { width: W - 24 }) + 14
      if (doc.y + h > end) doc.addPage()
      const y = doc.y
      doc.rect(M, y, W, h).fill('#F4F4F3').fillColor(INK).text(b.text, M + 12, y + 7, { width: W - 24 })
      doc.y = y + h + 8
    }
  }
}
// sections: [{ title, lessons: [{ title, body }] }]. Several sections make a book: cover, contents, chapter openings.
export async function notesPdf({ title, subtitle, sections, user }) {
  const M = 56, doc = base({ margins: { top: TOP, bottom: BOTTOM, left: M, right: M } }, title), W = doc.page.width - M * 2, PH = doc.page.height, book = sections.length > 1
  const hi = /[ऀ-ॿ]/.test(sections.map(s => s.title).join('')), say = (h, e) => hi ? h : e, topics = sections.reduce((n, s) => n + s.lessons.length, 0)
  const head = [] // page index -> running title
  let index = 0, toc = []
  doc.on('pageAdded', () => { doc.x = M; doc.y = TOP })
  if (book) {
    doc.rect(0, 0, 14, PH).fill(ACT)
    doc.font('B').fontSize(14).fillColor(ACT).text(SITE, M, 70)
    doc.y = 190; block(doc, title, M, W, { size: 36, bold: true, after: 8 })
    if (subtitle) block(doc, subtitle, M, W, { size: 16, colour: MUTED, after: 18 })
    doc.rect(M, doc.y, 90, 5).fill(ACT); doc.y += 34
    block(doc, say(`${sections.length} अध्याय, ${topics} विषय`, `${sections.length} chapters, ${topics} topics`), M, W, { size: 14 })
    for (const [i, t] of say(['नाम', 'कक्षा और वर्ग', 'विद्यालय'], ['Name']).entries()) {
      doc.font('R').fontSize(12).fillColor(MUTED); put(doc, t, M, 610 + i * 42)
      doc.moveTo(M + 110, 628 + i * 42).lineTo(M + W, 628 + i * 42).lineWidth(.8).stroke(LINE)
    }
    doc.addPage(); index = 1
    // Contents: rows first, then blank pages for them; the numbers are written once they are known.
    const pages = [[]]; let y = TOP + 46
    for (const [i, s] of sections.entries()) {
      if (y + 23 + 16 * Math.min(2, s.lessons.length) > PH - BOTTOM) { pages.push([]); y = TOP }
      pages.at(-1).push({ y, s: i }); y += 23
      for (const j of s.lessons.keys()) {
        if (y + 16 > PH - BOTTOM) { pages.push([]); y = TOP }
        pages.at(-1).push({ y, s: i, l: j }); y += 16
      }
      y += 6
    }
    toc = pages
    for (let i = 1; i < pages.length; i++) doc.addPage()
  }
  const at = sections.map(() => ({ lessons: [] })), here = () => doc.bufferedPageRange().count - 1
  for (const [i, s] of sections.entries()) {
    if (book) doc.addPage()
    at[i].page = here(); if (book) doc.addNamedDestination(`s${i}`)
    const mark = doc.outline.addItem(s.title), m = s.title.match(/^((?:अध्याय|Chapter|Unit|इकाई)\s*\d+)\s*[:.\-]\s*(.+)$/i)
    // Chapter opening: number, title, and what is inside.
    const name = wrap(doc, m ? m[2] : s.title, W - 48, 24, true), lh = lineHeight(doc, 24), H = 34 + (m ? 24 : 0) + name.length * lh
    const y0 = book ? TOP - 12 : 40
    if (!book) { doc.font('R').fontSize(10).fillColor(MUTED); put(doc, `${SITE}  |  ${title}`, M, 20) }
    doc.roundedRect(M, y0, W, H, 8).fill(INK).rect(M, y0 + 14, 5, H - 28).fill('#FF5A2B')
    if (m) { doc.font('B').fontSize(13).fillColor('#FFC773'); put(doc, m[1], M + 24, y0 + 16) }
    name.forEach((l, k) => drawLine(doc, l, M + 24, y0 + (m ? 38 : 16) + k * lh, 24, '#fff'))
    doc.y = y0 + H + 14
    if (s.lessons.length > 2) {
      block(doc, say('इस अध्याय में', 'In this chapter'), M, W, { size: 12, bold: true, colour: ACT, after: 1 })
      for (const l of s.lessons) block(doc, l.title, M + 12, W - 12, { size: 10.5, colour: MUTED })
      doc.y += 4
    }
    for (const [j, l] of s.lessons.entries()) {
      // A topic starts on a new page when little of this one is left.
      if (doc.y > PH * (j ? .52 : .62)) doc.addPage(); else doc.y += 10
      const lines = wrap(doc, l.title, W - 28, 15, true), h = lineHeight(doc, 15), y = doc.y, TH = lines.length * h + 10
      at[i].lessons[j] = here(); if (book) doc.addNamedDestination(`s${i}l${j}`, 'XYZ', null, y - 10, null)
      mark.addItem(l.title)
      doc.roundedRect(M, y, W, TH, 5).fill('#FBE9E2')
      lines.forEach((t, k) => drawLine(doc, t, M + 14, y + 5 + k * h, 15, '#7A2206'))
      doc.y = y + TH + 5
      lesson(doc, l.body, M, W)
    }
    for (let p = at[i].page; p <= here(); p++) head[p] = s.title
  }
  const { count } = doc.bufferedPageRange()
  toc.forEach((rows, n) => {
    doc.switchToPage(index + n); doc.page.margins.bottom = 0
    if (!n) { doc.font('B').fontSize(24).fillColor(INK); put(doc, say('विषय-सूची', 'Contents'), M, TOP - 14) }
    for (const r of rows) {
      const top = r.l === undefined, s = sections[r.s], size = top ? 12 : 10, x = M + (top ? 0 : 14), page = String((top ? at[r.s].page : at[r.s].lessons[r.l]) + 1)
      let line = wrap(doc, top ? s.title : s.lessons[r.l].title, 1e4, size, top)[0]
      const max = W - (x - M) - 40
      if (lineWidth(line) > max) { line = line.filter(p => p.x + p.w < max - 10); line.push({ t: '…', f: 'R', x: lineWidth(line), w: 8 }) }
      drawLine(doc, line, x, r.y, size, top ? INK : MUTED)
      doc.font(top ? 'B' : 'R').fontSize(size).fillColor(top ? ACT : MUTED)
      const pw = doc.widthOfString(page); put(doc, page, M + W - pw, r.y)
      const a = x + lineWidth(line) + 6, b = M + W - pw - 6, ly = r.y + size * 1.12
      if (b > a) doc.moveTo(a, ly).lineTo(b, ly).lineWidth(.5).dash(1, { space: 3 }).stroke('#A9AEB8').undash()
      doc.goTo(M, r.y, W, size * 1.6, top ? `s${r.s}` : `s${r.s}l${r.l}`)
    }
  })
  for (let p = 0; p < count; p++) {
    doc.switchToPage(p); doc.page.margins.bottom = 0
    const y = PH - 40, n = `${p + 1} / ${count}`
    if (head[p] && p && head[p] === head[p - 1]) {
      doc.font('R').fontSize(9).fillColor(MUTED); put(doc, head[p], M, 30)
      if (book) { const w = widthOf(doc, title); if (w + widthOf(doc, head[p]) < W - 20) put(doc, title, M + W - w, 30) }
      doc.moveTo(M, 49).lineTo(M + W, 49).lineWidth(.6).stroke(LINE)
    }
    doc.font('R').fontSize(8.5).fillColor(MUTED); put(doc, `Licensed to ${user.name} (${user.email}). Please do not share.`, M, y)
    doc.font('B').fontSize(9); put(doc, n, M + W - doc.widthOfString(n), y)
  }
  return finish(doc)
}
export async function certificatePdf(c) {
  const doc = base({ layout: 'landscape', margin: 0 }, 'Certificate ' + c.code), w = doc.page.width, h = doc.page.height, o = { width: w - 160, align: 'center' }
  doc.rect(0, 0, w, h).fill('#fff').rect(0, 0, w, 26).fill(BLUE).rect(0, h - 26, w, 26).fill(BLUE)
  doc.polygon([w / 2, 48], [w / 2 + 24, 62], [w / 2, 76], [w / 2 - 24, 62]).fill('#CF3A0E').polygon([w / 2 - 24, 66], [w / 2 - 2, 79], [w / 2 - 2, 100], [w / 2 - 24, 88]).fill(BLUE).polygon([w / 2 + 24, 66], [w / 2 + 2, 79], [w / 2 + 2, 100], [w / 2 + 24, 88]).fill('#8B9099')
  doc.fillColor(INK).font('B').fontSize(34).text('Certificate of completion', 80, 104, o)
  doc.font('R').fontSize(14).fillColor(MUTED).text('This certifies that', 80, 166, o)
  doc.font('B').fontSize(32).fillColor(BLUE).text(c.user, 80, 190, { ...o, height: 50, ellipsis: true })
  doc.font('R').fontSize(14).fillColor(MUTED).text('completed the course and passed its final test', 80, 250, o)
  doc.font('B').fontSize(22).fillColor(INK).text(c.course, 80, 278, { ...o, height: 66, ellipsis: true })
  doc.font('R').fontSize(13).text(`Score ${Math.round(c.percent)}%${c.camera_on ? '   |   Camera-monitored test' : ''}   |   Issued ${fmtDate(c.issued_at)}`, 80, 356, o)
  doc.font('B').fontSize(15).text(SITE, 80, 418, o)
  doc.font('R').fontSize(11).fillColor(MUTED).text(`Certificate ${c.code}. Check it at ${siteUrl()}/verify/${c.code}`, 80, 444, o)
  return finish(doc)
}
