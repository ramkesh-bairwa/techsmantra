import { one } from './db'
export const getCert = code => one(`SELECT z.code,z.issued_at,z.user_id,u.name user,c.title course,c.slug,a.percent,a.camera_on FROM certificates z
  JOIN users u ON u.id=z.user_id JOIN courses c ON c.id=z.course_id JOIN attempts a ON a.id=z.attempt_id WHERE z.code=?`, [code])
