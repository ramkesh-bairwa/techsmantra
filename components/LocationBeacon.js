'use client'
import { useEffect } from 'react'
// Asks the browser for this device's position once per login and sends it with the login record.
export default function LocationBeacon({ id }) {
  useEffect(() => {
    const key = 'loc-sent-' + id
    if (!navigator.geolocation || sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
    const send = body => fetch('/api/session/location', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {})
    navigator.geolocation.getCurrentPosition(
      p => send({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      e => { if (e.code === e.PERMISSION_DENIED) send({ denied: true }) },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 })
  }, [id])
  return null
}
