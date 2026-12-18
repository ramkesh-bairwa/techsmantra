import nodemailer from 'nodemailer'
const t = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : null
export const mailReady = !!t
export async function sendMail(to, subject, text) {
  if (t) return t.sendMail({ from: process.env.MAIL_FROM, to, subject, text }).catch(e => console.error('Mail failed:', e.message))
  if (process.env.NODE_ENV !== 'production') console.log(`\n[mail not configured] To: ${to}\n${subject}\n${text}\n`)
  else console.error('SMTP_URL is not set, so an email was not sent.')
}
