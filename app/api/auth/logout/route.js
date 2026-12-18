import { api } from '@/lib/api'
import { endSession } from '@/lib/auth'
export const POST = api(() => endSession(), { auth: false })
