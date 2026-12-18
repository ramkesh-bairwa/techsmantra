'use client'
import { useRouter } from 'next/navigation'
// Filters apply as soon as a list changes. Without JavaScript it is a normal GET form.
export default function AutoForm({ action, className, children }) {
  const router = useRouter()
  const go = f => { const p = new URLSearchParams([...new FormData(f)].filter(([, v]) => v)); router.push(action + (p.size ? '?' + p : '')) }
  return <form action={action} className={className} onSubmit={e => { e.preventDefault(); go(e.currentTarget) }} onChange={e => e.target.tagName === 'SELECT' && go(e.currentTarget)}>{children}</form>
}
