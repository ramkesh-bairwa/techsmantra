import { api, fail } from '@/lib/api'
import { getCert } from '@/lib/certs'
import { certificatePdf, pdfResponse } from '@/lib/pdf'
export const GET = api(async ({ user, params }) => {
  const c = await getCert(params.code)
  if (!c || c.user_id !== user.id) fail(404, 'Certificate not found.')
  return pdfResponse(await certificatePdf(c), 'certificate-' + c.code)
}, { limit: [30, 600] })
