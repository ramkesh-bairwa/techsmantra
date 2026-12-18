import mysql from 'mysql2/promise'

const make = () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST, port: +process.env.DB_PORT || 3306, socketPath: process.env.DB_SOCKET || undefined,
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
    charset: 'utf8mb4', timezone: 'Z', connectionLimit: 10, decimalNumbers: true,
  })
  // All DATETIME columns hold UTC.
  pool.pool.on('connection', c => c.query("SET time_zone = '+00:00'"))
  return pool
}
export const pool = (globalThis.__pool ??= make())

export const q = async (sql, params = []) => (await pool.query(sql, params))[0]
export const one = async (sql, params) => (await q(sql, params))[0] ?? null

// Runs fn(q, one) in a transaction.
export async function tx(fn) {
  const c = await pool.getConnection()
  try {
    await c.beginTransaction()
    const cq = async (s, p = []) => (await c.query(s, p))[0]
    const out = await fn(cq, async (s, p) => (await cq(s, p))[0] ?? null)
    await c.commit()
    return out
  } catch (e) { await c.rollback(); throw e } finally { c.release() }
}
