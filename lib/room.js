import { cache } from 'react'
import { notFound, redirect } from 'next/navigation'
import { requireUser } from './auth'
import { getCourse, getCurriculum, getAccess, doneLessons } from './courses'
import { settleStale } from './attempts'
// Everything a classroom page needs. Sends people without the course to its sales page.
export const getRoom = cache(async slug => {
  const user = await requireUser('/learn/' + slug), course = await getCourse(slug)
  if (!course) notFound()
  await settleStale()
  const access = await getAccess(user.id, course.id)
  if (!access) redirect('/courses/' + slug)
  const [mods, done] = await Promise.all([getCurriculum(course.id), doneLessons(user.id, course.id)])
  return { user, course, access, mods, lessons: mods.flatMap(m => m.lessons), done: new Set(done) }
})
