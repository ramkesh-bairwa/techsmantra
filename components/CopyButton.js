'use client'
import { useState } from 'react'
export default function CopyButton({ text, children }) { const [ok, setOk] = useState(false); return <button type="button" className="linkbtn" onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000) }}>{ok ? 'Copied' : children}</button> }
