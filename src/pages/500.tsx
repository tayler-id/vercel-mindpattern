import type { CSSProperties } from 'react'
import Head from 'next/head'

const page: CSSProperties = {
  maxWidth: 720,
  margin: '0 auto',
  padding: '64px 24px',
  color: '#0a0a0a',
  background: '#fff',
  fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
}

const retry: CSSProperties = {
  display: 'inline-block',
  marginTop: 28,
  padding: '10px 16px',
  border: '1px solid #d4d4d4',
  color: 'inherit',
  textDecoration: 'none',
  fontWeight: 600,
}

/**
 * The site's 500 page. A reader sees it when a cached page has no saved copy
 * and its first render fails, such as the homepage while the backend is down.
 *
 * It lives in pages/ because Next takes a custom 500 only from there:
 * app/global-error.tsx does not replace it. Styles are inline because the
 * site's stylesheet belongs to the app router's layout.
 */
export default function ServerError() {
  return (
    <main style={page}>
      <Head>
        <title>This page didn’t load | MindPattern</title>
        <meta name="robots" content="noindex" />
      </Head>
      <p style={{ margin: 0, fontWeight: 600 }}>MindPattern</p>
      <h1 style={{ margin: '12px 0 0', fontSize: 40, lineHeight: 1.05 }}>This page didn’t load</h1>
      <p style={{ margin: '16px 0 0', maxWidth: '48ch', fontSize: 17, lineHeight: 1.6 }}>
        The server that holds the stories isn’t answering. Wait a minute, then try again.
      </p>
      {/* A link to the current URL, so retrying works without scripts. */}
      <a href="" style={retry}>
        Try again
      </a>
    </main>
  )
}
