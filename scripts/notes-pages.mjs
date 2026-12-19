// Prints the PDF pages of every topic in a notes file and writes the PDF: node scripts/notes-pages.mjs <output folder> scripts/content/<file>
import {registerHooks,createRequire} from 'module'; import fs from 'fs'
registerHooks({resolve(s,c,n){try{return n(s,c)}catch(x){return n(s+'.js',c)}}})
const {notesPdf}=await import(process.cwd()+'/lib/pdf.js')
const count=b=>(b.toString('latin1').match(/\/Type \/Page\b(?!s)/g)||[]).length
for(const f of process.argv.slice(3)){const s=fs.readFileSync(f,'utf8');const sec=[]
for(const m of s.split(/^# /m).slice(1)){const title=m.split('\n')[0].split(' | ')[1];const lessons=m.split(/^## /m).slice(1).map(l=>({title:l.split('\n')[0],body:l.split('\n').slice(1).filter(x=>!(x.startsWith('Q ')&&x.includes(' | '))).join('\n')}));sec.push({title,lessons})}
const mk=x=>notesPdf({title:'T',subtitle:'t',sections:x,user:{name:'Test',email:'t@example.com'}})
const none=count(await mk([{title:'x',lessons:[{title:'x',body:'x'}]}]))
for(const c of sec){console.log(c.title);for(const l of c.lessons)console.log('  ',count(await mk([{title:c.title,lessons:[l]}]))-none+1,l.title)}
const b=await mk(sec);console.log('total',count(b));fs.writeFileSync(process.argv[2]+'/'+f.split('/').pop()+'.pdf',b)}
