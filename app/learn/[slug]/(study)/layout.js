import Link from 'next/link'
import { Download } from 'lucide-react'
import { getRoom } from '@/lib/room'
import Syllabus, { LessonMenu } from '@/components/Syllabus'
import { Back } from '@/components/ui'
import { RecBadge } from '@/components/Recorder'
export default async function Study({ children, params }) {
  const { course, mods, lessons, done } = await getRoom((await params).slug), p = lessons.length ? Math.round(done.size / lessons.length * 100) : 0
  return <div className="room"><header className="room-top"><Back href="/dashboard">My learning</Back><Link className="grow title" href={'/courses/' + course.slug} title="Open the course page">{course.title}</Link><RecBadge /><div className="bar" role="progressbar" aria-valuenow={p} aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><i style={{ width: p + '%' }} /></div><span className="num small">{p}%</span><a className="btn line small" href={`/api/courses/${course.slug}/pdf`} download aria-label="Download full notes as PDF"><Download size={17} aria-hidden="true" /> <span className="hide-small">Full notes PDF</span></a></header>
    <div className="room-body"><LessonMenu ids={lessons.map(l => l.id)}><Syllabus slug={course.slug} mods={mods} done={[...done]} ready={lessons.length > 0 && done.size >= lessons.length} /></LessonMenu><main id="main" className="lesson">{children}</main></div></div>
}
