import { notFound } from 'next/navigation'
import { getTopics } from '@/lib/courses'
import { siteUrl } from '@/lib/site'
import { Crumbs, JsonLd } from '@/components/ui'
import { Art } from '@/components/Art'
import Catalogue from '@/components/Catalogue'
import { TopicLinks } from '@/components/Directory'
async function find(params) {
  const { slug } = await params, all = await getTopics(), topic = all.find(t => t.slug === slug)
  if (!topic) notFound()
  return { topic, near: all.filter(t => t.goal === topic.goal && t !== topic) }
}
export async function generateMetadata({ params }) { const { topic } = await find(params); return { title: `${topic.name} courses`, description: topic.description, alternates: { canonical: '/topic/' + topic.slug } } }
export default async function Topic({ params, searchParams }) {
  const { topic, near } = await find(params), base = '/topic/' + topic.slug
  return <div className="wrap section">
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Courses', '/courses'], [topic.name, base]].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: siteUrl() + h })) }} />
    <Crumbs items={[['Courses', '/courses'], [topic.name]]} /><div className="banner tint" style={{ '--c': '#8fa3c4' }}><div><h1>{topic.name}</h1><p>{topic.description}</p></div><Art name={topic.icon} size={150} stroke={2} /></div>
    <Catalogue sp={await searchParams} base={base} topic={topic.slug} shelves={{ key: 'cat', href: r => `${base}?cat=${r.cat_slug}` }} />
    {near.length > 0 && <section style={{ marginTop: 64 }}><h2>Related topics</h2><TopicLinks list={near} label="Related topics" /></section>}</div>
}
