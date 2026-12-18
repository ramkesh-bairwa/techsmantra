import path from 'node:path'
import fs from 'node:fs'
import { Readable } from 'node:stream'

export const dir = sub => {
  const d = path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR || './storage', sub)
  fs.mkdirSync(d, { recursive: true })
  return d
}
// basename() stops any stored name from escaping its folder.
export const filePath = (sub, name) => path.join(dir(sub), path.basename(name))

export function streamFile(req, file, type, extra = {}) {
  if (!fs.existsSync(file)) return new Response('File not found', { status: 404 })
  const size = fs.statSync(file).size
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '')
  let start = 0, end = size - 1, status = 200
  if (m && (m[1] || m[2])) {
    start = m[1] ? +m[1] : Math.max(0, size - +m[2])
    end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    status = 206
  }
  return new Response(size ? Readable.toWeb(fs.createReadStream(file, { start, end })) : null, {
    status,
    headers: {
      'Content-Type': type, 'Content-Length': String(size ? end - start + 1 : 0), 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store',
      ...(status === 206 ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}), ...extra,
    },
  })
}
