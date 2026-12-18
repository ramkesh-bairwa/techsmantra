import { getTree, getTopics } from '@/lib/courses'
import Catalogue from '@/components/Catalogue'
import Directory from '@/components/Directory'
export async function generateMetadata({ searchParams }) { const sp = await searchParams; return { title: 'All courses', description: 'Browse every course by goal, field, topic and level.', alternates: { canonical: '/courses' }, robots: Object.keys(sp).length ? { index: false, follow: true } : undefined } }
export default async function Courses({ searchParams }) {
  const sp = await searchParams, plain = !Object.values(sp).some(Boolean), [tree, topics] = plain ? await Promise.all([getTree(), getTopics()]) : []
  return <div className="wrap section"><h1>{sp.q ? `Results for “${String(sp.q).slice(0, 60)}”` : 'All courses'}</h1>{plain && <Directory tree={tree} topics={topics} />}<Catalogue sp={sp} base="/courses" /></div>
}
