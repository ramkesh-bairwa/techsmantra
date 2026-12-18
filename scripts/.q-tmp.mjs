import mysql from 'mysql2/promise'; import fs from 'fs'
const e=Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')&&!l.startsWith('#')).map(l=>[l.slice(0,l.indexOf('=')).trim(),l.slice(l.indexOf('=')+1).trim().replace(/^["']|["']$/g,'')]))
const db=await mysql.createConnection({host:e.DB_HOST||'localhost',port:e.DB_PORT||3306,user:e.DB_USER,password:e.DB_PASSWORD,database:e.DB_NAME||'taiyari'})
for(const s of process.argv.slice(2)){const [r]=await db.query(s);console.log(JSON.stringify(r))}
await db.end()
