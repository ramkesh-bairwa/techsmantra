import Link from 'next/link'
import { getFacets, searchCourses, PER_PAGE } from '@/lib/courses'
import { CourseCard } from './ui'
import AutoForm from './AutoForm'
const FILTERS = [['cat', 'Field', 'All fields'], ['topic', 'Topic', 'All topics'], ['type', 'Course type', 'All types'], ['level', 'Level', 'All levels'], ['language', 'Language', 'Any']]
const SHELF = 4, MOST = 200
// cat, sub and topic are fixed by the page. "shelves" groups an unfiltered list: { key, href(row), order }.
export default async function Catalogue({ sp, base, cat, sub, topic, shelves }) {
  const f = k => (typeof sp[k] === 'string' ? sp[k].slice(0, 100) : ''), page = Math.max(1, parseInt(f('page')) || 1), fixed = { cat, topic }
  const query = { q: f('q'), cat: cat || f('cat'), sub, topic: topic || f('topic'), type: f('type'), level: f('level'), language: f('language') }
  const plain = !['q', 'sort', 'page', ...FILTERS.map(x => x[0])].some(f)
  const [facets, found] = await Promise.all([getFacets(query), searchCourses({ ...query, sort: f('sort'), page, limit: shelves && plain ? MOST : PER_PAGE })])
  const { total } = found, grouped = shelves && plain && total <= MOST, rows = grouped ? found.rows : found.rows.slice(0, PER_PAGE)
  const pages = Math.ceil(total / PER_PAGE), href = n => { const p = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && typeof v === 'string' && k !== 'page')); if (n > 1) p.set('page', n); return base + (p.size ? '?' + p : '') }
  const groups = grouped ? [...Map.groupBy(rows, r => r[shelves.key])] : []
  if (grouped && shelves.order) groups.sort((a, b) => shelves.order.indexOf(a[0]) - shelves.order.indexOf(b[0]))
  return <div className="catalogue">
    <AutoForm key={JSON.stringify(sp)} action={base} className="filters">
      <label className="field"><span>Search</span><input name="q" type="search" defaultValue={f('q')} /></label>
      {FILTERS.map(([k, label, all]) => {
        const list = facets[k], on = f(k)
        if (fixed[k] || (list.length < 2 && !on)) return null
        return <label key={k} className="field"><span>{label}</span><select name={k} defaultValue={on}><option value="">{all}</option>{on && !list.some(x => x.value === on) && <option value={on}>{on} (0)</option>}{list.map(x => <option key={x.value} value={x.value}>{x.label} ({x.n})</option>)}</select></label>
      })}
      <label className="field"><span>Sort by</span><select name="sort" defaultValue={f('sort')}><option value="">Suggested</option><option value="new">Newest</option><option value="price-low">Price, low to high</option><option value="price-high">Price, high to low</option></select></label>
      <div className="row"><button className="btn small">Apply</button><Link href={base}>Clear</Link></div>
    </AutoForm>
    <div><p className="muted" role="status">{total} {total === 1 ? 'course' : 'courses'}</p>
      {grouped && groups.length > 1 ? groups.map(([name, list]) => <section key={name} className="shelf"><div className="headrow"><h2>{name}</h2><Link href={shelves.href(list[0])}>{list.length > SHELF ? `See all ${list.length}` : 'Open'}<span className="sr"> in {name}</span></Link></div><div className="cards">{list.slice(0, SHELF).map(c => <CourseCard key={c.id} c={c} />)}</div></section>)
        : rows.length ? <div className="cards">{rows.map(c => <CourseCard key={c.id} c={c} />)}</div> : <div className="empty"><h2>No course matches this</h2><p>Try a shorter word, or clear the filters.</p><Link className="btn line" href={base}>Clear filters</Link></div>}
      {!grouped && pages > 1 && <nav className="row" style={{ marginTop: 36 }} aria-label="Pages">{page > 1 && <Link className="btn line small" href={href(page - 1)}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link className="btn line small" href={href(page + 1)}>Next</Link>}</nav>}</div>
  </div>
}
