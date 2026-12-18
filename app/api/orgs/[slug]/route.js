import { z } from 'zod'
import { api, fail } from '@/lib/api'
import { managedOrg, token } from '@/lib/auth'
import { q, one, tx } from '@/lib/db'
import { sendMail, mailReady } from '@/lib/mail'
import { SITE, siteUrl } from '@/lib/site'
const id = z.number().int()
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('invite'), emails: z.string().max(10000) }),
  z.object({ action: z.literal('cancel_invite'), id }),
  z.object({ action: z.literal('role'), user: id, role: z.enum(['manager', 'member']) }),
  z.object({ action: z.literal('remove'), user: id }),
  z.object({ action: z.literal('settings'), course: id, require_recording: z.boolean(), require_camera: z.boolean() }),
  z.object({ action: z.literal('assign'), course: id, users: z.array(id).min(1, 'Choose at least one member').max(500) }),
])
export const POST = api(async ({ user, params, body: b }) => {
  const org = await managedOrg(user.id, params.slug)
  if (!org) fail(403, 'You do not manage this organisation.')
  const ownerOnly = () => { if (org.my_role !== 'owner') fail(403, 'Only the owner can do this.') }
  switch (b.action) {
    case 'invite': {
      const emails = [...new Set(b.emails.toLowerCase().split(/[\s,;]+/).filter(Boolean))]
      const bad = emails.find(e => !z.email().safeParse(e).success)
      if (bad) fail(400, `"${bad}" is not a valid email.`)
      if (!emails.length || emails.length > 200) fail(400, 'Enter between 1 and 200 emails.')
      for (const e of emails) {
        const t = token()
        await q(`INSERT INTO org_invites (org_id,email,token,expires_at) VALUES (?,?,?,UTC_TIMESTAMP() + INTERVAL 14 DAY)
          ON DUPLICATE KEY UPDATE token=VALUES(token), expires_at=VALUES(expires_at), accepted_at=NULL`, [org.id, e, t])
        sendMail(e, `${org.name} invited you to ${SITE}`, `${org.name} has invited you to learn on ${SITE}.\nJoin here within 14 days: ${siteUrl()}/invite/${t}`)
      }
      return { sent: emails.length, mailed: mailReady }
    }
    case 'cancel_invite': return void await q('DELETE FROM org_invites WHERE id=? AND org_id=?', [b.id, org.id])
    case 'role': ownerOnly(); return void await q("UPDATE org_members SET role=? WHERE org_id=? AND user_id=? AND role<>'owner'", [b.role, org.id, b.user])
    case 'remove': {
      const m = await one('SELECT role FROM org_members WHERE org_id=? AND user_id=?', [org.id, b.user])
      if (m?.role === 'owner') fail(400, 'The owner cannot be removed.')
      if (m?.role === 'manager') ownerOnly()
      return void await q('DELETE FROM org_members WHERE org_id=? AND user_id=?', [org.id, b.user])
    }
    case 'settings': return void await q('UPDATE org_courses SET require_recording=?, require_camera=? WHERE org_id=? AND course_id=?', [b.require_recording, b.require_camera, org.id, b.course])
    case 'assign': return tx(async (q, one) => {
      const oc = await one('SELECT seats FROM org_courses WHERE org_id=? AND course_id=? FOR UPDATE', [org.id, b.course])
      if (!oc) fail(404, 'Buy seats for this course first.')
      const used = (await one('SELECT COUNT(*) n FROM enrolments WHERE org_id=? AND course_id=?', [org.id, b.course])).n
      const ok = (await q('SELECT m.user_id id FROM org_members m LEFT JOIN enrolments e ON e.user_id=m.user_id AND e.course_id=? WHERE m.org_id=? AND m.user_id IN (?) AND e.id IS NULL', [b.course, org.id, b.users])).map(r => r.id)
      if (used + ok.length > oc.seats) fail(400, `Only ${oc.seats - used} seat(s) left. Buy more seats to add ${ok.length} people.`)
      for (const u of ok) await q('INSERT INTO enrolments (user_id,course_id,org_id) VALUES (?,?,?)', [u, b.course, org.id])
      return { assigned: ok.length }
    })
  }
}, { schema })
