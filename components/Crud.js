'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { send } from '@/lib/client'
import { ICONS, Icon } from './icons'

function Field({ f, v }) {
  const [file, setFile] = useState(v ?? ''), [busy, setBusy] = useState(''), [icon, setIcon] = useState(v || 'book-open')
  const p = { name: f.name, required: f.required, defaultValue: v ?? f.value ?? '' }
  if (f.type === 'checkbox') return <label className={'check ' + (f.full ? 'full' : '')}><input type="checkbox" name={f.name} defaultChecked={v === undefined ? !!f.value : !!v} /> {f.label}</label>
  return <label className={'field ' + (f.full || f.type === 'textarea' ? 'full' : '')}><span>{f.label}</span>
    {f.type === 'textarea' ? <textarea {...p} rows={f.rows || 4} style={f.mono ? { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '.95rem' } : undefined} />
      : f.type === 'select' ? <select {...p}>{f.options.map(([val, t]) => <option key={val} value={val}>{t}</option>)}</select>
        : f.type === 'icon' ? <span className="row" style={{ flexWrap: 'nowrap' }}><Icon name={icon} size={26} /><select name={f.name} value={icon} onChange={e => setIcon(e.target.value)}>{Object.keys(ICONS).map(k => <option key={k}>{k}</option>)}</select></span>
          : f.type === 'color' ? <input type="color" {...p} defaultValue={v || '#131417'} style={{ width: 80, height: 46 }} />
            : f.type === 'file' ? <><input type="hidden" name={f.name} value={file} /><input type="file" accept={f.accept} onChange={async e => { const x = e.target.files[0]; if (!x) return; setBusy('Uploading…'); const d = new FormData(); d.append('file', x); try { setFile((await send('/api/admin/upload', d)).name); setBusy('Uploaded. Save to keep it.') } catch (y) { setBusy(y.message) } }} /><small role="status">{busy || (file ? 'A file is attached.' : 'No file.')} {file && <button type="button" className="linkbtn danger" onClick={() => { setFile(''); setBusy('Removed. Save to confirm.') }}>Remove</button>}</small></>
              : <input type={f.type || 'text'} step={f.step} min={f.min} max={f.max} {...p} />}
    {f.help && <small>{f.help}</small>}</label>
}
export function EntityForm({ entity, fields, row, extra, onDone, onCancel, to }) {
  const [err, setErr] = useState(''), [ok, setOk] = useState(''), [busy, setBusy] = useState(false), router = useRouter()
  return <form onSubmit={async e => {
    e.preventDefault(); setBusy(true); setErr(''); setOk('')
    const d = new FormData(e.currentTarget), body = { ...extra }
    for (const f of fields) if (f.type !== 'heading') body[f.name] = f.type === 'checkbox' ? d.has(f.name) : d.get(f.name)
    try { const r = await send(`/api/admin/${entity}${row?.id ? '/' + row.id : ''}`, body, row?.id ? 'PATCH' : 'POST'); setOk('Saved.'); onDone?.(); if (to && r.id) router.push(to + r.id); router.refresh() } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }}><div className="form-grid">{fields.map(f => f.type === 'heading' ? <h2 key={f.label} className="full" style={{ fontSize: '1.3rem', margin: '14px 0 0' }}>{f.label}</h2> : <Field key={f.name} f={f} v={row?.[f.name]} />)}</div>
    {err && <p className="note bad" role="alert" style={{ marginTop: 16 }}>{err}</p>}{ok && <p className="note good" role="status" style={{ marginTop: 16 }}>{ok}</p>}
    <div className="row" style={{ marginTop: 20 }}><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>{onCancel && <button type="button" className="btn line" onClick={onCancel}>Cancel</button>}</div></form>
}
// Opens EntityForm in a dialog.
export function EditButton({ title, children, className = 'linkbtn', ...form }) {
  const d = useRef(), [on, setOn] = useState(false), close = () => d.current.close()
  return <><button type="button" className={className} onClick={() => { setOn(true); d.current.showModal() }}>{children}</button><dialog ref={d} onClose={() => setOn(false)} aria-label={title}><div style={{ textAlign: 'left', whiteSpace: 'normal' }}><h2 style={{ fontSize: '1.5rem' }}>{title}</h2>{on && <EntityForm {...form} onDone={close} onCancel={close} />}</div></dialog></>
}
export function DeleteButton({ entity, id, name }) {
  const router = useRouter()
  return <button type="button" className="linkbtn danger" onClick={async () => { if (!confirm(`Delete “${name}”? This cannot be undone.`)) return; try { await send(`/api/admin/${entity}/${id}`, {}, 'DELETE'); router.refresh() } catch (e) { alert(e.message) } }}>Delete</button>
}
export function CrudTable({ entity, one, fields, rows, columns, blank }) {
  const [term, setTerm] = useState(''), list = rows.filter(r => JSON.stringify(Object.values(r)).toLowerCase().includes(term.toLowerCase()))
  return <><div className="row between" style={{ marginBottom: 16 }}><input type="search" style={{ maxWidth: 320 }} placeholder="Filter this list" aria-label="Filter this list" value={term} onChange={e => setTerm(e.target.value)} /><EditButton className="btn" title={'Add ' + one} entity={entity} fields={fields} row={blank}>Add {one}</EditButton></div>
    <div className="scroll"><table><thead><tr>{columns.map(([k, t]) => <th key={k}>{t}</th>)}<th /></tr></thead><tbody>{list.map(r => <tr key={r.id}>{columns.map(([k, , kind]) => <td key={k}>{kind === 'icon' ? <span className="row" style={{ flexWrap: 'nowrap' }}><span style={{ background: r.color || 'var(--ink)', color: '#fff', padding: 7, borderRadius: 6, display: 'grid' }}><Icon name={r.icon} size={18} /></span><strong>{r[k]}</strong></span> : kind === 'live' ? <span className={'tag ' + (r[k] ? 'good' : '')}>{r[k] ? 'Shown' : 'Hidden'}</span> : r[k]}</td>)}<td className="act"><EditButton title={'Edit ' + one} entity={entity} fields={fields} row={r}>Edit</EditButton><DeleteButton entity={entity} id={r.id} name={r.name} /></td></tr>)}</tbody></table></div>{!list.length && <p className="muted" style={{ marginTop: 16 }}>Nothing matches “{term}”.</p>}</>
}
