import { notFound } from 'next/navigation'
import { SITE } from '@/lib/site'
import { Prose } from '@/components/ui'
const P = {
  about: ['About ' + SITE, 'What we teach and how.', `${SITE} teaches with short written lessons, worked examples and tests under exam conditions.
We keep each lesson to one idea. Every course ends with a timed test, and a certificate is given only when the test is passed.
## What we are not
We are not linked to any exam board, university or government body. Exam patterns, tax rules and laws change. Always check the official notice before you act on them.`],
  privacy: ['Privacy policy', 'What we collect and why.', `## What we collect
- Your name, email and a protected form of your password
- Courses, lesson progress, notes, test answers and results
- Order details. Card and UPI details go to the payment company and never reach us
- Login details such as IP address, browser and device name, to keep accounts safe
- Where you log in from. After you log in, your browser asks whether to share your location; if you allow it we save that position with the login. If not, we save a rough, city-level place worked out from your IP address. Only our admins see it
- An account can be logged in on one device at a time. Logging in on a new device logs out the old one
## Camera in tests
If you turn on the camera, your browser checks for your face and where you are looking. **The video is not recorded and does not leave your device.** We store only the type and time of each warning.
## Screen recording for organisations
An organisation that gives you a course can ask for a screen recording. Your browser asks for permission every time, and you can stop it at any time. The organisation can watch it after you finish the course, and can delete it.
## Cookies
We use one login cookie and one short-lived cookie for social login. We do not use advertising cookies.
## Your choices
You can ask for a copy of your data, a correction or deletion by contacting support.`],
  terms: ['Terms of use', 'Rules for using the site.', `## Your account
One account is for one person. Keep your password private.
## Course content
You may read courses and download notes for your own study. You may not share, sell or republish them. Downloads carry your name and email.
## Tests
A test runs in full screen. Going back, reloading or closing the page **submits it**. Two warnings are given for leaving the screen or looking away, and the third ends the test.
## Results
We do not promise exam selection, marks or a job. Courses on money, health, law and electrical work are for education only.`],
  refunds: ['Refund policy', 'When we return your money.', `## Within 7 days
Ask for a refund within 7 days of buying if you have finished less than 20% of the lessons and have not downloaded the notes or taken the test.
## Paid twice, or not opened
If you were charged twice, or paid and the course did not open, we return the money in full.
## How long it takes
Approved refunds go back to the same payment method, usually in 5 to 7 working days.`],
}
const get = async p => { const { page } = await p; return Object.hasOwn(P, page) ? [page, ...P[page]] : notFound() }
export async function generateMetadata({ params }) { const [k, title, description] = await get(params); return { title, description, alternates: { canonical: '/' + k } } }
export default async function Legal({ params }) { const [, t, , b] = await get(params); return <div className="wrap section"><h1>{t}</h1><Prose text={b} /></div> }
