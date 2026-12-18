import Link from 'next/link'
export const metadata = { title: 'Page not found' }
export default () => <main id="main" className="wrap section"><h1>This page does not exist</h1><p>The link may be old, or the course may have been taken down.</p><Link className="btn" href="/courses">Browse all courses</Link></main>
