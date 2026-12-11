'use client'

import { useState, useSyncExternalStore } from 'react'
import { Share, Copy, Check } from 'lucide-react'
import { trackEvent } from '@/lib/analytics'
import { clipAtWord } from '@/lib/briefing-headlines'

const noopSubscribe = () => () => {}
const clientHasShare = () => typeof navigator.share === 'function'
const serverHasShare = () => false

// X counts any link as 23 characters, and the intent joins text and link with
// a space. Bluesky counts the link as written, so it gets a budget instead.
const X_TEXT_LIMIT = 280 - 23 - 1
const BLUESKY_LIMIT = 300

/** Headline, then the summary cut to whatever room the network leaves. */
function postText(title: string, text: string | undefined, room: number): string {
  if (!text?.trim()) return title
  const left = room - title.length - 2
  return left > 20 ? `${title}\n\n${clipAtWord(text, left)}` : title
}

const PILL =
  'inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.14em] transition-all duration-(--dur-fast) ease-(--ease-swift) hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2 active:scale-95'

/**
 * Share row (system §2.4 pills): native share sheet where the platform has
 * one, plus explicit X / LinkedIn intents and copy-link everywhere — social
 * sharing never depends on navigator.share support.
 *
 * `text` is the one-line summary. Without it a share went out as a bare
 * headline, and on LinkedIn as an empty post.
 */
export function ShareButton({
  title,
  text,
  url: sharePath,
  className = '',
}: {
  title: string
  text?: string
  url?: string
  className?: string
}) {
  const native = useSyncExternalStore(noopSubscribe, clientHasShare, serverHasShare)
  const [copied, setCopied] = useState(false)
  const [linkedInNote, setLinkedInNote] = useState<string | null>(null)

  const url = () =>
    sharePath ? new URL(sharePath, window.location.origin).toString() : window.location.href
  const shareNative = async () => {
    try {
      await navigator.share(text ? { title, text, url: url() } : { title, url: url() })
      trackEvent('share', { id: title.slice(0, 60) })
    } catch {
      /* sheet dismissed */
    }
  }
  const open = (intent: string, network: string) => {
    window.open(intent, '_blank', 'noopener,noreferrer,width=640,height=560')
    trackEvent('share', { id: `${network}:${title.slice(0, 50)}` })
  }
  // LinkedIn's documented share link takes a URL and nothing else, so people
  // posted a bare image. Its feed link opens the composer with the post typed
  // in, but only in desktop browsers. Phones land on the plain feed from it,
  // so they get the share link and paste. The feed link is undocumented, so
  // both paths put the post on the clipboard while this page has focus.
  const shareLinkedIn = () => {
    const link = url()
    const post = `${postText(title, text, 1200)}\n\n${link}`
    const phone = window.matchMedia?.('(pointer: coarse)').matches ?? false
    navigator.clipboard
      ?.writeText(post)
      .then(() =>
        setLinkedInNote(
          phone ? 'Post text copied, paste it in LinkedIn' : 'Text copied too, paste it if the post is empty',
        ),
      )
      .catch(() => {})
    open(
      phone
        ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`
        : `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post)}`,
      'linkedin',
    )
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url())
      setCopied(true)
      trackEvent('share', { id: `copy:${title.slice(0, 50)}` })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <span className={`flex flex-wrap items-center gap-2 ${className}`}>
      {native && (
        <button type="button" onClick={shareNative} className={`${PILL} bg-ink text-white hover:bg-primary`}>
          <Share aria-hidden className="h-3.5 w-3.5" />
          Share
        </button>
      )}
      <button
        type="button"
        aria-label="Share on X"
        onClick={() =>
          open(
            `https://x.com/intent/post?text=${encodeURIComponent(postText(title, text, X_TEXT_LIMIT))}&url=${encodeURIComponent(url())}`,
            'x',
          )
        }
        className={`${PILL} bg-panel text-ink hover:bg-ink hover:text-white`}
      >
        X
      </button>
      <button
        type="button"
        aria-label="Share on Bluesky"
        onClick={() =>
          // Bluesky's compose intent has no separate url param — the link
          // rides in the text and the client unfurls it into a card.
          open(
            `https://bsky.app/intent/compose?text=${encodeURIComponent(
              `${postText(title, text, BLUESKY_LIMIT - url().length - 2)}\n\n${url()}`,
            )}`,
            'bluesky',
          )
        }
        className={`${PILL} bg-panel text-ink hover:bg-ink hover:text-white`}
      >
        Bluesky
      </button>
      <button
        type="button"
        aria-label="Share on LinkedIn"
        onClick={shareLinkedIn}
        className={`${PILL} bg-panel text-ink hover:bg-ink hover:text-white`}
      >
        LinkedIn
      </button>
      <button type="button" onClick={copy} className={`${PILL} bg-panel text-ink hover:bg-ink hover:text-white`}>
        {copied ? <Check aria-hidden className="h-3.5 w-3.5 text-ok" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
        {copied ? 'Copied' : 'Copy link'}
      </button>
      {linkedInNote && (
        <span role="status" className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ink-soft">
          {linkedInNote}
        </span>
      )}
    </span>
  )
}
