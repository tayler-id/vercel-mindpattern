import { describe, expect, it } from 'vitest'
import nextConfig from '../../next.config'
import { DEFAULT_WIRE_VIEW, WIRE_VIEWS, wireViewPath } from './wire-views'

/** Where Next sends a request for `path`, applying the beforeFiles rewrites the
 *  same way the router does: a query condition is an anchored regex. */
async function servedFrom(path: string): Promise<string> {
  const url = new URL(path, 'https://mindpattern.ai')
  const rewrites = await nextConfig.rewrites!()
  const before = Array.isArray(rewrites) ? [] : (rewrites.beforeFiles ?? [])
  for (const rule of before) {
    if (rule.source !== url.pathname) continue
    let destination = rule.destination
    const matched = (rule.has ?? []).every((condition) => {
      if (condition.type !== 'query') return false
      const found = new RegExp(`^${condition.value}$`).exec(url.searchParams.get(condition.key) ?? '')
      for (const [name, value] of Object.entries(found?.groups ?? {})) {
        destination = destination.replace(`:${name}`, value)
      }
      return found !== null
    })
    if (matched) return destination
  }
  return url.pathname
}

// Reading searchParams on / made every homepage visit a fresh server render.
// The homepage and its shared /?view= links are served from a cached route.
describe('wire view routing', () => {
  it.each(WIRE_VIEWS.filter((view) => view !== DEFAULT_WIRE_VIEW))(
    'serves the shared %s link from its own cached route',
    async (view) => {
      expect(await servedFrom(wireViewPath(view))).toBe(`/wire/${view}`)
    },
  )

  it.each(['/', '/?view=trending', '/?view=bogus', '/?utm_source=chatgpt.com'])(
    'serves %s as the cached trending view',
    async (path) => {
      expect(await servedFrom(path)).toBe(`/wire/${DEFAULT_WIRE_VIEW}`)
    },
  )
})
