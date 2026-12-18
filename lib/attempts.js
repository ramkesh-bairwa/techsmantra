import crypto from 'node:crypto'
import { q, tx } from './db'

// Marks the attempt, completes the course and issues a certificate on a pass.
// Every way a test can end goes through here. Runs once per attempt: the row lock stops double scoring.
export async function finalise(attemptId, reason) {
  return tx(async (q, one) => {
    const a = await one('SELECT * FROM attempts WHERE id=? FOR UPDATE', [attemptId])
    if (!a || a.status === 'submitted') return a
    const c = await one('SELECT pass_percent, negative_mark FROM courses WHERE id=?', [a.course_id])
    const ids = JSON.parse(a.question_ids)
    const key = new Map((await q('SELECT id, correct FROM questions WHERE id IN (?)', [ids])).map(r => [r.id, r.correct]))
    const ans = new Map((await q('SELECT question_id, chosen FROM attempt_answers WHERE attempt_id=?', [a.id])).map(r => [r.question_id, r.chosen]))
    let correct = 0, wrong = 0
    for (const id of key.keys()) if (ans.has(id)) ans.get(id) === key.get(id) ? correct++ : wrong++
    const max = key.size, score = correct - wrong * c.negative_mark
    const percent = max ? Math.max(0, Math.round((score / max) * 10000) / 100) : 0
    const passed = max > 0 && percent >= c.pass_percent
    await q(`UPDATE attempts SET status='submitted', end_reason=?, submitted_at=UTC_TIMESTAMP(), score=?, max_score=?, percent=?, correct=?, wrong=?, skipped=?, passed=? WHERE id=?`,
      [reason, score, max, percent, correct, wrong, max - correct - wrong, passed ? 1 : 0, a.id])
    await q("UPDATE enrolments SET status='completed', completed_at=COALESCE(completed_at,UTC_TIMESTAMP()) WHERE user_id=? AND course_id=?", [a.user_id, a.course_id])
    if (passed) await q('INSERT IGNORE INTO certificates (code,user_id,course_id,attempt_id) VALUES (?,?,?,?)',
      ['TY-' + crypto.randomBytes(5).toString('hex').toUpperCase(), a.user_id, a.course_id, a.id])
    return { ...a, status: 'submitted' }
  })
}
// Closes tests whose time is over, or whose browser stopped reporting for 90 seconds (crash, power cut).
export async function settleStale() {
  const rows = await q(`SELECT id, UTC_TIMESTAMP() > deadline_at AS late FROM attempts WHERE status='in_progress'
    AND (UTC_TIMESTAMP() > deadline_at + INTERVAL 10 SECOND OR last_seen_at < UTC_TIMESTAMP() - INTERVAL 90 SECOND)`)
  for (const r of rows) await finalise(r.id, r.late ? 'time_up' : 'connection_lost')
}
