import { z } from 'zod'
import { api } from '@/lib/api'
import { q } from '@/lib/db'
const schema = z.union([
  z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), accuracy: z.number().min(0).max(1e7) }),
  z.object({ denied: z.literal(true) }),
])
// The browser's GPS position for the current login. Saved on this login only.
export const POST = api(async ({ user, body }) => {
  if (!user.login_event_id) return
  if (body.denied) await q("UPDATE login_events SET geo_source=IF(geo_source='ip','ip','denied') WHERE id=? AND user_id=? AND (geo_source IS NULL OR geo_source='ip')", [user.login_event_id, user.id])
  else await q("UPDATE login_events SET lat=?,lng=?,accuracy_m=?,geo_source='gps',place=NULL WHERE id=? AND user_id=?", [body.lat, body.lng, Math.round(body.accuracy), user.login_event_id, user.id])
}, { schema, limit: [20, 3600] })
