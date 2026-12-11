import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { renderWire, wireMetadata } from '@/components/wire/wire-page'
import { isWireView } from '@/lib/wire-views'

// Serves the wire's tabs. Readers reach these through /?view=<tab>, which
// next.config rewrites here so the homepage itself stays cached.
export const revalidate = 300

// Empty on purpose. Each tab renders on its first request and is cached from
// then on. Prerendering them made the build wait on the backend, and a slow
// morning pushed each past the 60-second page limit. Without this export,
// Next 16 ignores the revalidate above and renders on every request.
export function generateStaticParams() {
  return []
}

type Params = { params: Promise<{ view: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { view } = await params
  if (!isWireView(view)) notFound()
  return wireMetadata(view)
}

export default async function WireViewPage({ params }: Params) {
  const { view } = await params
  if (!isWireView(view)) notFound()
  return renderWire(view)
}
