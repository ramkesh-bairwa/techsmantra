import { notFound } from 'next/navigation'
import { requireUser, managedOrg } from '@/lib/auth'
import { settleStale } from '@/lib/attempts'
import { NavLinks } from '@/components/client'
export const metadata = { title: 'Organisation', robots: { index: false } }
export default async function OrgLayout({ children, params }) {
  const { slug } = await params, u = await requireUser('/org/' + slug), o = await managedOrg(u.id, slug)
  if (!o) notFound()
  await settleStale(); const b = '/org/' + slug
  return <div className="wrap section"><h1>{o.name}</h1><NavLinks className="tabs" label="Organisation" items={[['Progress', b, null, true], ['People', b + '/people'], ['Courses and seats', b + '/courses'], ['Recordings', b + '/recordings']]} />{children}</div>
}
