import { filePath, streamFile } from '@/lib/storage'
export async function GET(req, { params }) {
  const { name } = await params
  if (!/^[\w-]+\.(png|jpg|webp)$/.test(name)) return new Response('Not found', { status: 404 })
  const ext = name.split('.')[1]
  return streamFile(req, filePath('thumbs', name), ext === 'jpg' ? 'image/jpeg' : 'image/' + ext, { 'Cache-Control': 'public, max-age=31536000, immutable' })
}
