import Link from 'next/link'
import { ArrowLeft, Star } from 'lucide-react'
import { Art } from './Art'
import { SITE, rupees } from '@/lib/site'
import { boxOf, isStep, parse, plain, spans } from '@/lib/markup'
import { shapes, WIDTH } from '@/lib/diagram'

export const Mark = p => <svg viewBox="0 0 28 28" aria-hidden="true" {...p}><path d="M14 2 25 8.2 14 14.4 3 8.2z" fill="#ff5a2b" /><path d="M3 10.6 13 16.200V27L3 21.4z" fill="currentColor" /><path d="M25 10.6 15 16.200V27l10-5.6z" fill="#8b9099" /></svg>
export const Logo = ({ href = '/' }) => <Link href={href} className="logo"><Mark />{SITE}</Link>

// Flat cover in the subject's deep tone with a simple icon. An uploaded image replaces it.
export function Cover({ c, tag }) {
  if (c.thumbnail) return <div className="cover"><img src={'/api/thumb/' + c.thumbnail} alt="" loading="lazy" width="640" height="400" />{tag && <span className="tag">{tag}</span>}</div>
  return <div className="cover tint" style={{ '--c': c.color }}><Art name={c.icon} title={c.title} />{tag && <span className="tag">{tag}</span>}</div>
}
// The whole card is the poster: title, facts and price sit on the subject's colour.
export const CourseCard = ({ c }) => (
  <article className="poster tint" style={{ '--c': c.color }}>
    {c.thumbnail ? <img src={'/api/thumb/' + c.thumbnail} alt="" loading="lazy" width="640" height="400" /> : <Art name={c.icon} title={c.title} size={46} />}
    <h3><Link href={'/courses/' + c.slug}>{c.title}</Link></h3>
    <p>{c.tagline}</p>
    <footer><b>{rupees(c.price)}{c.mrp > c.price && <s>{rupees(c.mrp)}</s>}</b><span>{c.rating ? `★ ${Number(c.rating).toFixed(1)}, ` : ''}{c.lessons} lessons</span></footer>
  </article>
)
const Inline = ({ t, parts = spans(t) }) => parts.map((s, i) => s.i ? <em key={i}><Inline parts={s.i} /></em> : s.b ? <strong key={i}>{s.b}</strong> : s.c ? <code key={i}>{s.c}</code> : s.a ? <a key={i} href={s.href} target="_blank" rel="noopener noreferrer nofollow">{s.a}</a> : s.x)
const Figure = ({ b }) => { const { height, list } = shapes(b.text); return <figure className={b.caption ? undefined : 'bare'}><svg viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={b.caption || 'Diagram'}>{list.map((s, i) =>
  s.t === 'text' ? <text key={i} x={s.x} y={s.y} textAnchor={s.anchor} fill={s.colour}>{s.text}</text>
    : s.t === 'circle' ? <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.fill ? s.colour : 'none'} stroke={s.colour} strokeWidth={s.width} />
      : <path key={i} d={s.d} fill={s.fill ? s.colour : 'none'} stroke={s.width ? s.colour : 'none'} strokeWidth={s.width} strokeDasharray={s.dash ? '6 5' : undefined} />)}</svg>{b.caption && <figcaption>{b.caption}</figcaption>}</figure> }
export const Prose = ({ text }) => <div className="prose">{parse(text).map((b, i) =>
  b.t === 'h' ? <h3 key={i} id={'s' + i}><Inline t={b.text} /></h3> : b.t === 'ul' ? <ul key={i}>{b.items.map((x, j) => <li key={j}><Inline t={x} /></li>)}</ul>
    : b.t === 'fig' ? <Figure key={i} b={b} /> : b.t === 'code' ? <pre key={i} tabIndex={0}>{b.text}</pre> : b.t === 'tip' ? <p key={i} className="tip"><Inline t={b.text} /></p> : <p key={i} className={boxOf(b.text) || (isStep(b.text) ? 'step' : undefined)}><Inline t={b.text} /></p>)}</div>
// Links to the headings of one lesson, for the side of the page.
export const InThisLesson = ({ text, hi }) => {
  const heads = parse(text).flatMap((b, i) => b.t === 'h' ? [[i, plain(b.text)]] : [])
  return heads.length > 2 && <details className="inpage" open><summary>{hi ? 'इस विषय में' : 'In this lesson'}</summary><ol>{heads.map(([i, t]) => <li key={i}><a href={'#s' + i}>{t}</a></li>)}</ol></details>
}
export const Stars = ({ n }) => <span className="stars" role="img" aria-label={n + ' out of 5 stars'}>{[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} className={i <= Math.round(n) ? 'on' : ''} />)}</span>
export const JsonLd = ({ data }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
export const Back = ({ href, children }) => <Link className="back" href={href}><ArrowLeft size={18} aria-hidden="true" /><span><span className="sr">Back to </span>{children}</span></Link>
// One step up as a button, then the whole trail. Small screens show the button only.
export const Crumbs = ({ items }) => { const up = items.findLast(([, h]) => h); return <div className="trail">{up && <Back href={up[1]}>{up[0]}</Back>}<Trail items={items} /></div> }
const Trail = ({ items }) => <nav className="crumbs" aria-label="Breadcrumb">{items.map(([t, h]) => h ? <Link key={t} href={h}>{t}</Link> : <span key={t} aria-current="page">{t}</span>)}</nav>
export function Video({ url, title }) {
  if (!url) return null
  const y = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/), v = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (y || v) return <iframe className="player" title={title} src={y ? `https://www.youtube-nocookie.com/embed/${y[1]}?rel=0` : `https://player.vimeo.com/video/${v[1]}`} allow="fullscreen; picture-in-picture; encrypted-media" allowFullScreen loading="lazy" />
  return <video className="player" src={url} controls controlsList="nodownload" preload="metadata" />
}
