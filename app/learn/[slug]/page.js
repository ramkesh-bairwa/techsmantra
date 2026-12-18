import { redirect } from 'next/navigation'
import { getRoom } from '@/lib/room'
export default async function Go({ params }) {
  const { course, lessons, done } = await getRoom((await params).slug), next = lessons.find(l => !done.has(l.id)) || lessons[0]
  redirect(next ? `/learn/${course.slug}/${next.id}` : '/courses/' + course.slug)
}
