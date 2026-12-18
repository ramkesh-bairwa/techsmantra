import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getRoom } from '@/lib/room'
import { one, q } from '@/lib/db'
import TestRoom from '@/components/TestRoom'
import { RecordGate } from '@/components/Recorder'
import { Back, Logo } from '@/components/ui'
export default async function TestPage({ params }) {
  const { course: c, access, lessons, done, user } = await getRoom((await params).slug)
  if (done.size < lessons.length) redirect('/learn/' + c.slug)
  const n = await one('SELECT COUNT(*) used FROM attempts WHERE user_id=? AND course_id=?', [user.id, c.id]), bank = await one('SELECT COUNT(*) n FROM questions WHERE course_id=?', [c.id]), past = await q("SELECT id,percent,passed FROM attempts WHERE user_id=? AND course_id=? AND status='submitted' ORDER BY id DESC", [user.id, c.id])
  return <><header className="top"><div className="wrap between"><Logo href="/dashboard" /><Link href="/dashboard">My learning</Link></div></header><main id="main" className="wrap section"><div className="trail"><Back href={`/learn/${c.slug}/${lessons.at(-1).id}`}>Lessons</Back></div>
    <RecordGate org={access.org_name} keep><TestRoom course={{ id: c.id, title: c.title, minutes: c.test_minutes, questions: Math.min(c.test_questions, bank.n), pass: c.pass_percent, negative: c.negative_mark }} left={Math.max(0, c.max_attempts - n.used)} max={c.max_attempts} camera={!!access.require_camera} org={access.org_name} /></RecordGate>
    {past.length > 0 && <section className="narrow" style={{ marginTop: 40 }}><h2>Earlier attempts</h2>{past.map(a => <p key={a.id} className="row"><strong className="num">{Math.round(a.percent)}%</strong><span className={'tag ' + (a.passed ? 'good' : 'bad')}>{a.passed ? 'Passed' : 'Not passed'}</span><Link href={'/result/' + a.id}>See result</Link></p>)}</section>}</main></>
}
