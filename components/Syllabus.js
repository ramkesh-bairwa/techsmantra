'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { Check, ChevronDown, List } from 'lucide-react'
// Brings the open lesson into view inside the list, without moving the page itself.
const reveal = box => { const nav = box?.querySelector('.syllabus'), a = nav?.querySelector('[aria-current]'); if (a) nav.scrollTop = a.offsetTop - nav.clientHeight / 3 }
// On small screens the list is a drop-down under the header. It closes when a lesson is chosen.
export function LessonMenu({ ids, children }) {
  const path = usePathname(), box = useRef(), n = ids.findIndex(id => path.endsWith('/' + id)) + 1
  useEffect(() => { box.current.open = false; reveal(box.current) }, [path])
  return <details ref={box} onToggle={e => { if (e.target === box.current && box.current.open) reveal(box.current) }} onKeyDown={e => { if (e.key === 'Escape') box.current.open = false }}><summary><List size={20} aria-hidden="true" /><span className="grow">All lessons</span>{n > 0 && <span className="num small">{n} of {ids.length}</span>}<ChevronDown size={18} aria-hidden="true" /></summary>{children}</details>
}
// One chapter is open at a time: the one being read.
export default function Syllabus({ slug, mods, done, ready }) {
  const path = usePathname(), here = l => path.endsWith('/' + l.id), read = new Set(done)
  return <nav className="syllabus" aria-label="Course content">{mods.map(m => {
    const n = m.lessons.filter(l => read.has(l.id)).length
    return <details key={m.id} open={mods.length < 3 || m.lessons.some(here)}><summary><span>{m.title}</span><small className={n === m.lessons.length ? 'all' : undefined}>{n}/{m.lessons.length}<span className="sr"> done</span></small><ChevronDown size={18} aria-hidden="true" /></summary>
      {m.lessons.map(l => <Link key={l.id} href={`/learn/${slug}/${l.id}`} aria-current={here(l) ? 'page' : undefined}><i className={'dot' + (read.has(l.id) ? ' on' : '')}>{read.has(l.id) && <Check size={12} strokeWidth={3.5} aria-hidden="true" />}</i><span>{l.title}{read.has(l.id) && <span className="sr"> (done)</span>}</span></Link>)}</details>
  })}
    {ready ? <Link className="final" href={`/learn/${slug}/test`}>Take the final test</Link> : <a className="final" aria-disabled="true">Final test opens after all lessons</a>}</nav>
}
