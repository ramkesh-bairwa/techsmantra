import Link from 'next/link'
import { UsersRound, MonitorUp, ScanFace, ChartColumn } from 'lucide-react'
import { Team } from '@/components/Preview'
export const metadata = { title: 'For organisations', description: 'Buy course seats for a team or batch, follow progress, and ask for screen recordings and camera-monitored tests.', alternates: { canonical: '/organisations' } }
export default () => <><section className="hero"><div className="wrap"><div className="words"><h1>Know who studied, and how.</h1><p>For coaching centres, colleges and companies. Buy seats in any course, assign them to your people, and see progress, test results and recordings in one place.</p><Link className="btn sun" href="/org">Set up your organisation</Link></div><Team /></div></section>
  <section className="section"><div className="wrap split"><div><h2>What you can do</h2><p>An organisation is free to create. You pay only for the seats you buy.</p></div><ul className="facts">
    <li><UsersRound aria-hidden="true" /><div><b>Invite and assign</b>Paste a list of emails. Assign a course when people join.</div></li>
    <li><MonitorUp aria-hidden="true" /><div><b>Ask for screen recordings</b>Learners agree first, then their screen is recorded during the course. You can watch it once they finish.</div></li>
    <li><ScanFace aria-hidden="true" /><div><b>Require the camera in tests</b>Two warnings for looking away, then the test ends. Every warning is listed for you.</div></li>
    <li><ChartColumn aria-hidden="true" /><div><b>Follow progress</b>Lessons done, test score, warnings and certificates for each person.</div></li></ul></div></section></>
