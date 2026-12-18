'use client'
import { useRef, useState } from 'react'
export default function WatchButton({ src, title }) {
  const d = useRef(), [on, setOn] = useState(false)
  return <><button className="linkbtn" onClick={() => { setOn(true); d.current.showModal() }}>Watch</button><dialog ref={d} onClose={() => setOn(false)} aria-label={title} style={{ width: 'min(1200px, calc(100vw - 24px))' }}><div className="stack" style={{ textAlign: 'left', whiteSpace: 'normal' }}><div className="row between"><h2 style={{ fontSize: '1.3rem', margin: 0 }}>{title}</h2><button className="btn line small" onClick={() => d.current.close()}>Close</button></div>{on && <video src={src} controls autoPlay style={{ width: '100%', maxHeight: '75dvh', background: '#000' }} />}</div></dialog></>
}
