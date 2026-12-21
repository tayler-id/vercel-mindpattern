'use client'

import { fontVariables } from '@/lib/fonts'
import './globals.css'

/**
 * Next builds the site's 500 page from this file. A reader sees it when a
 * cached page has no saved copy and its first render fails. It replaces the
 * root layout, so it brings its own html, body and fonts.
 */
export default function GlobalError() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="font-sans antialiased">
        <title>This page didn’t load | MindPattern</title>
        <main className="mx-auto max-w-[720px] px-8 pb-16 pt-16 max-sm:px-5">
          <p className="type-kicker text-primary">MindPattern</p>
          <h1
            className="type-display mt-3 text-[clamp(32px,4.4vw,52px)] uppercase leading-[0.95] tracking-[-0.02em] text-ink"
            style={{ fontVariationSettings: '"wdth" 118', fontWeight: 850 }}
          >
            This page didn’t load
          </h1>
          <p className="mt-4 max-w-[48ch] font-serif text-[15px] leading-relaxed text-ink-soft">
            The server that holds the stories isn’t answering. Wait a minute, then try again.
          </p>
          {/* A link to the current URL, so retrying works before scripts load. */}
          <a
            href=""
            className="mt-7 inline-block border border-line px-4 py-2 font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Try again
          </a>
        </main>
      </body>
    </html>
  )
}
