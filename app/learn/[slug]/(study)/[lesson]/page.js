import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Download } from 'lucide-react'
import { getRoom } from '@/lib/room'
import { one } from '@/lib/db'
import { InThisLesson, Prose, Video } from '@/components/ui'
import { RecordGate } from '@/components/Recorder'
import LessonTools, { Notes } from '@/components/LessonTools'
export default async function Lesson({ params }) {
  const { slug, lesson } = await params, { course, mods, lessons, done, user, access } = await getRoom(slug), i = lessons.findIndex(l => l.id === +lesson)
  if (i < 0) notFound()
  const l = await one('SELECT l.*,n.body note FROM lessons l LEFT JOIN lesson_notes n ON n.lesson_id=l.id AND n.user_id=? WHERE l.id=?', [user.id, lesson]), next = lessons[i + 1], prev = lessons[i - 1], chapter = mods.find(m => m.id === l.module_id), hi = course.language === 'Hindi', at = x => `/learn/${slug}/${x.id}`, open = lessons.find(x => !done.has(x.id) && x.id !== l.id)
  return <RecordGate org={access.org_name}><div className="inner"><article lang={hi ? 'hi' : undefined}><header className="lesson-head"><p>{chapter.title}</p><h1>{l.title}</h1><div className="row between"><span>Lesson {i + 1} of {lessons.length}, {l.minutes} min</span><nav className="step" aria-label="Previous and next lesson">{prev && <Link href={at(prev)} aria-label={'Previous lesson: ' + prev.title}><ArrowLeft size={20} /></Link>}{next && <Link href={at(next)} aria-label={'Next lesson: ' + next.title}><ArrowRight size={20} /></Link>}</nav></div></header><Video url={l.video_url} title={l.title} /><Prose text={l.body} />
    <LessonTools key={l.id} id={l.id} done={done.has(l.id)} next={next ? at(next) : null} test={`/learn/${slug}/test`} remaining={lessons.filter(x => !done.has(x.id) && x.id !== l.id).length} open={open ? at(open) : null} />
    <nav className="pager" aria-label="Lessons">{prev ? <Link href={at(prev)}><small><ArrowLeft size={16} aria-hidden="true" /> Previous lesson</small><b>{prev.title}</b></Link> : <Link href={'/courses/' + slug}><small><ArrowLeft size={16} aria-hidden="true" /> Back to</small><b>Course page</b></Link>}{next && <Link className="fwd" href={at(next)}><small>Next lesson <ArrowRight size={16} aria-hidden="true" /></small><b>{next.title}</b></Link>}</nav>
    <p className="owner">Licensed to {user.name} ({user.email})</p></article>
    <aside className="side-notes stack"><InThisLesson text={l.body} hi={hi} /><Notes key={l.id} id={l.id} initial={l.note || ''} /><div className="stack" style={{ gap: 6 }}><a className="row" href={`/api/courses/${slug}/pdf?lesson=${l.id}`} download><Download size={18} aria-hidden="true" /> This lesson as PDF</a><a className="row" href={`/api/courses/${slug}/pdf?chapter=${chapter.id}`} download><Download size={18} aria-hidden="true" /> This chapter as PDF</a>{l.pdf_file && <a className="row" href={`/api/lessons/${l.id}/file`} download><Download size={18} aria-hidden="true" /> Extra material</a>}</div></aside></div></RecordGate>
}
