import { getRoom } from '@/lib/room'
import RecorderProvider from '@/components/Recorder'
export async function generateMetadata({ params }) { const { course } = await getRoom((await params).slug); return { title: course.title, robots: { index: false } } }
// The recorder lives here, above every lesson and the test, so moving between them does not stop it.
export default async function LearnLayout({ children, params }) {
  const { course, access } = await getRoom((await params).slug)
  return <RecorderProvider course={course.id} org={access.org_name} required={!!access.require_recording && access.status !== 'completed'}>{children}</RecorderProvider>
}
