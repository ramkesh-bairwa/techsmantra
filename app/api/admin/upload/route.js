import crypto from 'node:crypto'
import fs from 'node:fs'
import { api, fail } from '@/lib/api'
import { filePath } from '@/lib/storage'
// The file's first bytes decide its type, not its name.
const kinds = [
  ['pdf', b => b.subarray(0, 5).toString() === '%PDF-', 'pdfs', 50], ['png', b => b.readUInt32BE(0) === 0x89504e47, 'thumbs', 4],
  ['jpg', b => b[0] === 0xff && b[1] === 0xd8, 'thumbs', 4], ['webp', b => b.subarray(8, 12).toString() === 'WEBP', 'thumbs', 4],
]
export const POST = api(async ({ req }) => {
  if (+req.headers.get('content-length') > 52 * 1048576) fail(413, 'The file is too large. Use one under 50 MB.')
  const f = (await req.formData()).get('file')
  if (!f?.arrayBuffer) fail(400, 'Choose a file.')
  const buf = Buffer.from(await f.arrayBuffer()), k = buf.length > 12 && kinds.find(x => x[1](buf))
  if (!k) fail(400, 'Use a PDF, or a PNG, JPG or WebP image.')
  if (buf.length > k[3] * 1048576) fail(413, `The file is too large. Use one under ${k[3]} MB.`)
  const name = `${crypto.randomUUID()}.${k[0]}`
  fs.writeFileSync(filePath(k[2], name), buf)
  return { name }
}, { auth: 'admin' })
