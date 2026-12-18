import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTree, getFacets } from '@/lib/courses'
import { siteUrl } from '@/lib/site'
import { Crumbs, JsonLd } from '@/components/ui'
import { Art } from '@/components/Art'
import Catalogue from '@/components/Catalogue'
async function find(params) {
  const { slug } = await params, cat = (await getTree()).find(c => c.slug === slug[0]), sub = slug[1] && cat?.subs.find(s => s.slug === slug[1])
  if (!cat || slug.length > 2 || (slug[1] && !sub)) notFound()
  return { cat, sub }
}
export async function generateMetadata({ params }) { const { cat, sub } = await find(params), x = sub || cat; return { title: `${x.name} courses`, description: x.description, alternates: { canonical: '/category/' + cat.slug + (sub ? '/' + sub.slug : '') } } }
export default async function Category({ params, searchParams }) {
  const { cat, sub } = await find(params), sp = await searchParams, root = '/category/' + cat.slug, crumbs = [['Courses', '/courses'], [cat.name, sub && root], ...(sub ? [[sub.name]] : [])]
  const base = root + (sub ? '/' + sub.slug : ''), topics = (await getFacets({ cat: cat.slug, sub: sub?.slug })).topic.sort((a, b) => b.n - a.n).slice(0, 8)
  return <div className="wrap section">
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(h ? { item: siteUrl() + h } : {}) })) }} />
    <Crumbs items={crumbs} /><div className="banner tint" style={{ '--c': cat.color }}><div><h1>{(sub || cat).name}</h1><p>{(sub || cat).description}</p></div><Art name={(sub || cat).icon} size={150} stroke={2} /></div>
    <nav className="pills" aria-label={cat.name}><Link href={root} aria-current={sub ? undefined : 'page'}>All</Link>{cat.subs.map(s => <Link key={s.id} href={`${root}/${s.slug}`} aria-current={s === sub ? 'page' : undefined}>{s.name}</Link>)}</nav>
    {cat.slug === 'school-learning' && <nav className="topics" aria-label="All subjects by class"><b>All subjects</b>{[9, 10, 11, 12].map(n => <Link key={n} href={'/classes/' + n}>Class {n}</Link>)}</nav>}
    {topics.length > 1 && <nav className="topics" aria-label="Topics in this field"><b>Topics</b>{topics.map(t => <Link key={t.value} href={sp.topic === t.value ? base : `${base}?topic=${t.value}`} aria-current={sp.topic === t.value ? 'true' : undefined}>{t.label}<span>{t.n}</span></Link>)}</nav>}
    <Catalogue sp={sp} base={base} cat={cat.slug} sub={sub?.slug} shelves={sub ? undefined : { key: 'sub', href: r => `${root}/${r.sub_slug}`, order: cat.subs.map(s => s.name) }} /></div>
}
