import { siteUrl } from '@/lib/site'
export default () => ({ rules: { userAgent: '*', allow: ['/', '/api/thumb/'], disallow: ['/api/', '/admin', '/dashboard', '/learn/', '/checkout/', '/org/', '/result/', '/invite/', '/account', '/reset'] }, sitemap: siteUrl() + '/sitemap.xml' })
