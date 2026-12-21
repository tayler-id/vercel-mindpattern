import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => ({
  Archivo: () => ({ variable: 'font-archivo' }),
  IBM_Plex_Mono: () => ({ variable: 'font-plex-mono' }),
  Source_Serif_4: () => ({ variable: 'font-source-serif' }),
}))

import GlobalError from './global-error'

describe('global error page', () => {
  it('says the page failed and offers a retry that needs no scripts', () => {
    const html = renderToStaticMarkup(<GlobalError />)

    expect(html).toContain('This page didn’t load')
    expect(html).toMatch(/<a href=""[^>]*>Try again<\/a>/)
    expect(html).toContain('font-archivo font-plex-mono font-source-serif')
  })
})
