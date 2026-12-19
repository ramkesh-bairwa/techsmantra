// A readable device name from the browser's user agent, such as "Samsung SM-S918B · Chrome" or "Mac · Safari".
export function deviceName(ua = '', model = '') {
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser'
  let device
  if (/iPhone/.test(ua)) device = 'iPhone'
  else if (/iPad/.test(ua)) device = 'iPad'
  else if (/Android/.test(ua)) {
    // Android puts the model after the version: "Android 14; SM-S918B Build/..." or "Android 14; Pixel 8)".
    const m = ua.match(/Android [\d.]+;(?:\s*[a-z]{2}[-_][a-z]{2};)?\s*([^;)]+?)(?:\s+Build\/|\))/i)?.[1]?.trim()
    const name = model || (m && m !== 'K' ? m : '')
    device = /^SM-/i.test(name) ? 'Samsung ' + name : name ? name : 'Android phone'
  } else if (/Windows/.test(ua)) device = 'Windows PC'
  else if (/Macintosh|Mac OS X/.test(ua)) device = 'Mac'
  else if (/CrOS/.test(ua)) device = 'Chromebook'
  else if (/Linux/.test(ua)) device = 'Linux PC'
  else device = 'Unknown device'
  return `${device} · ${browser}`.slice(0, 120)
}

const PRIVATE = /^(local|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80)/i
// Rough location from the IP, used until the browser shares GPS. Free service, no key; city level only.
export async function ipLocation(ip) {
  if (!ip || PRIVATE.test(ip)) return null
  try {
    const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,latitude,longitude,city,region,country`, { signal: AbortSignal.timeout(3000) })
    const j = await r.json()
    if (!j.success || typeof j.latitude !== 'number') return null
    return { lat: j.latitude, lng: j.longitude, place: [j.city, j.region, j.country].filter(Boolean).join(', ').slice(0, 160) }
  } catch { return null }
}
