import { q } from '@/lib/db'
import { siteUrl } from '@/lib/site'
import { CLASSES } from '@/lib/syllabus'
import { getTree, getTopics } from '@/lib/courses'
export const dynamic = 'force-dynamic'
export default async function sitemap() {
  const b = siteUrl(), tree = await getTree(), topics = await getTopics(), cs = await q("SELECT slug,updated_at FROM courses WHERE status='published'")
  return [...['', '/courses', '/organisations', '/about', '/privacy', '/terms', '/refunds'].map(p => ({ url: b + p })), ...tree.flatMap(c => [{ url: `${b}/category/${c.slug}` }, ...c.subs.map(s => ({ url: `${b}/category/${c.slug}/${s.slug}` }))]), ...Object.entries(CLASSES).flatMap(([n, list]) => [{ url: `${b}/classes/${n}` }, ...list.map(s => ({ url: `${b}/classes/${n}/${s.slug}` }))]), ...topics.map(t => ({ url: `${b}/topic/${t.slug}` })), ...cs.map(c => ({ url: `${b}/courses/${c.slug}`, lastModified: c.updated_at }))]
}
