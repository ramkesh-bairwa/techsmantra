import { ImageResponse } from 'next/og'
import { SITE } from '@/lib/site'
export const size = { width: 1200, height: 630 }, contentType = 'image/png', alt = SITE
export default () => new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#131417', color: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90 }}>
  <div style={{ fontSize: 150, fontWeight: 700 }}>{SITE}</div><div style={{ fontSize: 44, marginTop: 16 }}>Study. Take the proctored test. Earn the certificate.</div></div>, size)
