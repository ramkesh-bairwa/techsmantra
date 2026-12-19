// Creates the database (if missing) and every table. Safe to run again.
import fs from 'node:fs'
import mysql from 'mysql2/promise'
const e = process.env
const c = await mysql.createConnection({ host: e.DB_HOST, port: +e.DB_PORT, socketPath: e.DB_SOCKET || undefined, user: e.DB_USER, password: e.DB_PASSWORD, multipleStatements: true })
const name = e.DB_NAME.replace(/[^\w]/g, '')
await c.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${name}\`;`)
await c.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
// Columns added after the first release. CREATE TABLE IF NOT EXISTS does not change a table that is already there.
for (const [table, column, ddl] of [
  ['categories', 'goal', 'ADD COLUMN goal VARCHAR(20) NULL AFTER icon'],
  ['users', 'full_access', 'ADD COLUMN full_access TINYINT(1) NOT NULL DEFAULT 0 AFTER is_blocked'],
  ['sessions', 'device_name', 'ADD COLUMN device_name VARCHAR(120) NULL AFTER user_agent, ADD COLUMN login_event_id INT UNSIGNED NULL AFTER device_name'],
  ['enrolments', 'approved', 'ADD COLUMN approved TINYINT(1) NOT NULL DEFAULT 0 AFTER org_id'],
  ['modules', 'topic_id', 'ADD COLUMN topic_id INT UNSIGNED NULL AFTER course_id, ADD CONSTRAINT modules_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL'],
]) {
  const [has] = await c.query('SELECT 1 FROM information_schema.columns WHERE table_schema=? AND table_name=? AND column_name=?', [name, table, column])
  if (!has.length) { await c.query(`ALTER TABLE ${table} ${ddl}`); console.log(`Added ${table}.${column}`) }
}
// Accounts that open every course without paying. Admins can approve more people on the People page.
const FREE = (e.FULL_ACCESS_EMAILS || 'bnta@gmail.com,ramkesh@gmail.com').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
if (FREE.length) {
  const [r] = await c.query('UPDATE users SET full_access=1 WHERE email IN (?)', [FREE])
  console.log(`Full access set for ${r.affectedRows} of: ${FREE.join(', ')}`)
}
console.log(`Database "${name}" is ready.`)
await c.end()
