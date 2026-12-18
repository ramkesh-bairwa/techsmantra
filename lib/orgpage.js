import { notFound } from 'next/navigation'
import { requireUser, managedOrg } from './auth'
// Layouts do not protect pages by themselves, so every organisation page calls this.
export async function orgPage(params) { const { slug } = await params, user = await requireUser('/org/' + slug), org = await managedOrg(user.id, slug); if (!org) notFound(); return { user, org } }
