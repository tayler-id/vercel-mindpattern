import { backendOutcome, getEntity } from '@/lib/api'
import { entityDek, entityMeta } from '@/lib/entity-summary'
import {
  NOT_FOUND_STATUS,
  UNAVAILABLE_STATUS,
  socialImageResponse,
} from '@/lib/social-image'

export const revalidate = 3600

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,95}$/

/**
 * Social card for an entity page. These shared the generic site card, so
 * every entity unfurled as "The Wire". Same three outcomes as the story card:
 * a real entity draws its own card under the day-long header, an unknown slug
 * gets the generic card with a 404, and a backend that did not answer gets it
 * with a 503 and a one-minute TTL. The slug is never drawn, so a made-up URL
 * cannot put its words on a MindPattern card.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await ctx.params
  const slug = rawSlug.replace(/\.png$/i, '').toLowerCase()
  const outcome = SLUG_RE.test(slug)
    ? await backendOutcome(() => getEntity(slug))
    : ({ status: 'missing' } as const)

  if (outcome.status !== 'ok') {
    if (outcome.status === 'unavailable') {
      console.warn('og/entity card unavailable', {
        slug,
        kind: outcome.error.kind,
        path: outcome.error.path,
      })
    }
    return socialImageResponse({
      resolved: false,
      status: outcome.status === 'missing' ? NOT_FOUND_STATUS : UNAVAILABLE_STATUS,
    })
  }

  const entity = outcome.data
  return socialImageResponse({
    title: entity.name,
    kicker: 'Dossier',
    dek: entityDek(entity),
    meta: entityMeta(entity),
    resolved: Boolean(entity.name),
  })
}
