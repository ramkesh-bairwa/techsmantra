// Lesson text format, shared by the web page and the PDF.
//   ## Heading   - bullet   > key point   ``` code block ```   **bold**   *italic*   `code`   [text](https://link)
//   ```diagram Caption ... ```   a drawing, see diagram.js
export function parse(src) {
  const out = [], lines = String(src || '').replace(/\r/g, '').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (l.startsWith('```')) {
      const code = []
      while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i])
      const cap = l.match(/^```diagram\b\s*(.*)$/)
      out.push(cap ? { t: 'fig', caption: cap[1], text: code.join('\n') } : { t: 'code', text: code.join('\n') })
    } else if (/^#{1,3} /.test(l)) out.push({ t: 'h', text: l.replace(/^#+ /, '') })
    else if (/^[-*] /.test(l)) {
      const last = out.at(-1), item = l.slice(2)
      if (last?.t === 'ul') last.items.push(item); else out.push({ t: 'ul', items: [item] })
    } else if (l.startsWith('> ')) out.push({ t: 'tip', text: l.slice(2) })
    else if (l.trim()) out.push({ t: 'p', text: l })
  }
  return out
}
// Paragraphs that open with one of these words are shown in a box: 'def' or 'warn'.
const DEF = /^\*\*(परिभाषा|नियम|निष्कर्ष|सूत्र|ओम का नियम|Definition|Rule|Formula)[^*]*:/, WARN = /^\*\*(सावधानी|सावधानियाँ|ध्यान दें|याद रखें|सुरक्षा|Note|Remember|Warning)[^*]*:/
export const boxOf = text => DEF.test(text) ? 'def' : WARN.test(text) ? 'warn' : null
// The next step of a calculation, "= 2 × 3", sits close under the line before it.
export const isStep = text => /^[=≈] /.test(text)
export const spans = text => text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*(?![\s*])(?:\*\*[^*]+\*\*|[^*])*[^\s*]\*(?!\*))/).filter(Boolean).map(s => {
  if (s.startsWith('**') && s.length > 4) return { b: s.slice(2, -2) }
  if (s.startsWith('`') && s.length > 2) return { c: s.slice(1, -1) }
  if (/^\*.+\*$/s.test(s) && s.length > 2) return { i: spans(s.slice(1, -1)) } // may hold **bold** inside
  const m = s.match(/^\[([^\]]+)\]\((https?:[^)]+)\)$/)
  return m ? { a: m[1], href: m[2] } : { x: s }
})
export const plain = t => spans(t).map(s => s.b ?? s.c ?? s.a ?? s.x ?? s.i.map(p => p.b ?? p.c ?? p.a ?? p.x).join('')).join('')
