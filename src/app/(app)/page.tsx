import type { Metadata } from 'next'
import { renderWire, wireMetadata } from '@/components/wire/wire-page'

// Trending is the bare route and reads no query, so it is cached and rebuilt
// at most every five minutes. Reading searchParams here made every visit a
// fresh server render. The other tabs keep their shared /?view= links, which
// next.config rewrites to /wire/[view], cached the same way.
export const revalidate = 300

export const metadata: Metadata = wireMetadata('trending')

export default function WirePage() {
  return renderWire('trending')
}
