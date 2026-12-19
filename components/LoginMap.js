'use client'
import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
// Free OpenStreetMap map. Green: GPS from the device. Orange: rough position from the IP address.
export default function LoginMap({ points }) {
  const box = useRef(null)
  useEffect(() => {
    let map, gone = false
    import('leaflet').then(({ default: L }) => {
      if (gone || !box.current) return
      map = L.map(box.current, { scrollWheelZoom: false }).setView([22.5, 79], 5)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map)
      const marks = points.map(p => {
        const gps = p.geo_source === 'gps', at = [p.lat, p.lng]
        if (gps && p.accuracy_m) L.circle(at, { radius: p.accuracy_m, color: '#14804a', weight: 1, fillOpacity: .08 }).addTo(map)
        const tip = document.createElement('div')
        tip.innerHTML = '<b></b><br><span></span><br><small></small>'
        tip.querySelector('b').textContent = `${p.name} (${p.email})`
        tip.querySelector('span').textContent = `${p.device_name || 'Unknown device'} · ${p.ip || ''}`
        tip.querySelector('small').textContent = `${gps ? `GPS ±${p.accuracy_m ?? '?'} m` : 'Approx. from IP' + (p.place ? ': ' + p.place : '')} · ${p.lat}, ${p.lng} · ${p.when}`
        return L.circleMarker(at, { radius: 8, color: '#fff', weight: 2, fillColor: gps ? '#14804a' : '#d97706', fillOpacity: 1 }).bindPopup(tip).addTo(map)
      })
      if (marks.length) map.fitBounds(L.featureGroup(marks).getBounds().pad(0.3), { maxZoom: 15 })
    })
    return () => { gone = true; map?.remove() }
  }, [points])
  return <div ref={box} role="region" aria-label="Map of login locations" style={{ height: 460, borderRadius: 12, border: '1px solid var(--line)', zIndex: 0 }} />
}
