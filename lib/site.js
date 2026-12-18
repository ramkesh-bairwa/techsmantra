export const SITE = process.env.NEXT_PUBLIC_SITE_NAME || 'Taiyari'
export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
export const rupees = n => '₹' + Number(n).toLocaleString('en-IN')
export const slugify = s => String(s).toLowerCase().replace(/&/g, ' and ').replace(/\+/g, ' plus ').replace(/#/g, ' sharp ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 110)
export const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '–'
export const fmtDateTime = d => d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '–'
// Only same-site paths are allowed as a "next" target after login.
export const safeNext = n => (typeof n === 'string' && /^\/(?![\/\\])[^\s\\]*$/.test(n) ? n : '/dashboard')
export const END_REASONS = {
  submitted: 'Submitted by learner',
  time_up: 'Time ran out',
  back_pressed: 'Left with the back button',
  tab_closed: 'Page closed or reloaded',
  three_warnings: 'Ended on the third warning',
  connection_lost: 'Connection lost',
}
export const EVENT_LABELS = {
  looked_away: 'Looked away from the screen',
  no_face: 'Face not visible',
  many_faces: 'More than one face in view',
  camera_off: 'Camera was turned off',
  fullscreen_exit: 'Left full screen',
  recording_off: 'Screen recording was stopped',
  tab_hidden: 'Switched to another tab or app',
}
