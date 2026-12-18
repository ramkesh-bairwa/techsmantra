import { siteUrl } from './site'
const P = {
  google: { label: 'Google', auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', scope: 'openid email profile', me: 'https://openidconnect.googleapis.com/v1/userinfo', pkce: true },
  linkedin: { label: 'LinkedIn', auth: 'https://www.linkedin.com/oauth/v2/authorization', token: 'https://www.linkedin.com/oauth/v2/accessToken', scope: 'openid profile email', me: 'https://api.linkedin.com/v2/userinfo' },
  facebook: { label: 'Facebook', auth: 'https://www.facebook.com/dialog/oauth', token: 'https://graph.facebook.com/oauth/access_token', scope: 'email,public_profile', me: 'https://graph.facebook.com/me?fields=id,name,email' },
}
export function provider(name) {
  if (!Object.hasOwn(P, name)) return null
  const id = process.env[`${name.toUpperCase()}_CLIENT_ID`], secret = process.env[`${name.toUpperCase()}_CLIENT_SECRET`]
  return id && secret ? { ...P[name], name, id, secret, callback: `${siteUrl()}/api/auth/oauth/${name}/callback` } : null
}
export const enabledProviders = () => Object.keys(P).filter(provider).map(n => ({ name: n, label: P[n].label }))
