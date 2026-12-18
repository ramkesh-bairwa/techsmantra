import Link from 'next/link'
import { byGoal } from '@/lib/goals'
import { Art } from './Art'
// The whole catalogue at a glance: each goal with its fields, then the topics that run across them.
export default function Directory({ tree, topics }) {
  const tagged = byGoal(topics)
  return <div className="directory">{byGoal(tree).map(g => { const mine = tagged.find(t => t.key === g.key)?.items || []; return <section key={g.key}><h2>{g.name}</h2><p className="muted">{g.text}</p>
    <ul>{g.items.map(c => <li key={c.id}><Art name={c.icon} size={24} /><div><Link href={'/category/' + c.slug}><b>{c.name}</b></Link> <span className="small muted">{c.courses}</span><p className="small">{c.subs.filter(s => s.courses).map(s => <Link key={s.id} href={`/category/${c.slug}/${s.slug}`}>{s.name}</Link>)}</p></div></li>)}</ul>
    {mine.length > 0 && <details><summary>Browse {mine.length} topics</summary><TopicLinks list={mine} /></details>}</section> })}</div>
}
export const TopicLinks = ({ list, label = 'Topics' }) => <nav className="topics" aria-label={label}>{list.map(t => <Link key={t.slug} href={'/topic/' + t.slug}>{t.name}{t.courses > 0 && <span>{t.courses}</span>}</Link>)}</nav>
