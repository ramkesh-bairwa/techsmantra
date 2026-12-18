import { NextResponse } from 'next/server'

// Sends a per-request Content-Security-Policy. Next.js adds the nonce to its own scripts.
export function proxy(request) {
  const nonce = btoa(crypto.randomUUID())
  const dev = process.env.NODE_ENV === 'development'
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data: https:`,
    `media-src 'self' blob: https:`,
    `font-src 'self'`,
    `connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com${dev ? ' ws:' : ''}`,
    `frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://api.razorpay.com https://checkout.razorpay.com`,
    `worker-src 'self' blob:`,
    `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`,
  ].join('; ')
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', csp)
  const res = NextResponse.next({ request: { headers } })
  res.headers.set('Content-Security-Policy', csp)
  return res
}
export const config = { matcher: ['/((?!_next/static|_next/image|mediapipe|api|favicon).*)'] }
