import Link from 'next/link'
import { LayoutDashboard, BookOpen, Shapes, Tag, Tags, Layers, UsersRound, IndianRupee, Building2, ClipboardCheck, ExternalLink, MapPin } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { Logo } from '@/components/ui'
import { NavLinks } from '@/components/client'
export const metadata = { title: 'Admin', robots: { index: false } }
export default async function Admin({ children }) {
  await requireAdmin(); const i = { size: 19, 'aria-hidden': true }
  return <div className="desk"><aside><Logo href="/admin" /><NavLinks className="side-links" label="Admin" items={[['Overview', '/admin', <LayoutDashboard key="a" {...i} />, true], ['Courses', '/admin/courses', <BookOpen key="b" {...i} />], ['Categories', '/admin/categories', <Shapes key="c" {...i} />], ['Subcategories', '/admin/subcategories', <Layers key="d" {...i} />], ['Topics', '/admin/topics', <Tags key="j" {...i} />], ['Course types', '/admin/types', <Tag key="e" {...i} />], ['People', '/admin/users', <UsersRound key="f" {...i} />], ['Logins & map', '/admin/logins', <MapPin key="k" {...i} />], ['Orders', '/admin/orders', <IndianRupee key="g" {...i} />], ['Tests', '/admin/tests', <ClipboardCheck key="h" {...i} />], ['Organisations', '/admin/organisations', <Building2 key="i" {...i} />]]} /><div className="side-links" style={{ marginTop: 16 }}><Link href="/"><ExternalLink {...i} />View site</Link></div></aside><main id="main">{children}</main></div>
}
