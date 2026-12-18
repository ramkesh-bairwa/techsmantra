import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BadgeCheck } from 'lucide-react'
import { getCert } from '@/lib/certs'
import { fmtDate } from '@/lib/site'
export const metadata = { title: 'Check a certificate', robots: { index: false } }
export default async function Verify({ params }) {
  const c = await getCert((await params).code)
  if (!c) notFound()
  return <div className="wrap section"><div className="panel narrow" style={{ background: 'var(--wash)', border: 0 }}><BadgeCheck size={52} color="#0f7b5f" aria-hidden="true" /><h1 style={{ marginTop: 10 }}>This certificate is genuine</h1><dl className="stack"><div><dt className="muted">Awarded to</dt><dd style={{ margin: 0 }}><strong>{c.user}</strong></dd></div><div><dt className="muted">Course</dt><dd style={{ margin: 0 }}><Link href={'/courses/' + c.slug}>{c.course}</Link></dd></div><div><dt className="muted">Score</dt><dd style={{ margin: 0 }}>{Math.round(c.percent)}%{c.camera_on ? ', with camera monitoring' : ''}</dd></div><div><dt className="muted">Issued</dt><dd style={{ margin: 0 }}>{fmtDate(c.issued_at)}, code {c.code}</dd></div></dl></div></div>
}
