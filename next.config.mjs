const config = {
  poweredByHeader: false,
  serverExternalPackages: ['pdfkit', 'mysql2'],
  agentRules: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(self), display-capture=(self), fullscreen=(self "https://www.youtube-nocookie.com" "https://player.vimeo.com"), microphone=(), geolocation=(self)' },
        ...(process.env.SITE_URL?.startsWith('https') ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
      ],
    }]
  },
}
export default config
