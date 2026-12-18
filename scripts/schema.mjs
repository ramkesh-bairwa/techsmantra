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
  ['modules', 'topic_id', 'ADD COLUMN topic_id INT UNSIGNED NULL AFTER course_id, ADD CONSTRAINT modules_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL'],
]) {
  const [has] = await c.query('SELECT 1 FROM information_schema.columns WHERE table_schema=? AND table_name=? AND column_name=?', [name, table, column])
  if (!has.length) { await c.query(`ALTER TABLE ${table} ${ddl}`); console.log(`Added ${table}.${column}`) }
}
console.log(`Database "${name}" is ready.`)
await c.end()
