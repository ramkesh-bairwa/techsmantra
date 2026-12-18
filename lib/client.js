'use client'
// Sends JSON and returns the reply. Throws an Error with a message that is safe to show.
export async function send(url, body, method = 'POST') {
  let r
  try { r = await fetch(url, { method, headers: body instanceof FormData ? {} : { 'Content-Type': 'application/json' }, body: body instanceof FormData ? body : JSON.stringify(body ?? {}) }) }
  catch { throw new Error('No connection. Check your internet and try again.') }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), { status: r.status })
  return j
}
