// @vitest-environment-options { "url": "https://mindpattern.ai/" }
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ShareButton } from './share-button'

const analytics = vi.hoisted(() => ({
  trackEvent: vi.fn(),
}))

vi.mock('@/lib/analytics', () => ({
  trackEvent: analytics.trackEvent,
}))

function setNavigatorShare(value: unknown) {
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value,
  })
}

// jsdom has no matchMedia, which the component reads as a desktop browser.
function setPhone(phone: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: phone && query === '(pointer: coarse)' }),
  })
}

function setClipboardWrite(writeText: unknown) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

describe('ShareButton', () => {
  beforeEach(() => {
    analytics.trackEvent.mockReset()
    setNavigatorShare(undefined)
    setClipboardWrite(vi.fn().mockResolvedValue(undefined))
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('offers explicit social and copy actions when native share is unavailable', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<ShareButton title="Story One" />)

    expect(screen.queryByRole('button', { name: 'Share' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Share on X' }))
    fireEvent.click(screen.getByRole('button', { name: 'Share on LinkedIn' }))

    expect(open).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('https://x.com/intent/post?'),
      '_blank',
      'noopener,noreferrer,width=640,height=560',
    )
    expect(open).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('https://www.linkedin.com/feed/?shareActive=true&'),
      '_blank',
      'noopener,noreferrer,width=640,height=560',
    )
    expect(analytics.trackEvent).toHaveBeenCalledWith('share', { id: 'x:Story One' })
    expect(analytics.trackEvent).toHaveBeenCalledWith('share', { id: 'linkedin:Story One' })
  })

  // A shared link used to go out as a bare headline, or on LinkedIn as an empty
  // post. The summary is what gives the post something to say.
  it('puts the summary in the X and Bluesky post text', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<ShareButton title="Story One" text="It matters because of this." url="/s/story-one" />)
    fireEvent.click(screen.getByRole('button', { name: 'Share on X' }))
    fireEvent.click(screen.getByRole('button', { name: 'Share on Bluesky' }))

    const x = new URL(String(open.mock.calls[0][0]))
    expect(x.searchParams.get('text')).toBe('Story One\n\nIt matters because of this.')
    const bsky = new URL(String(open.mock.calls[1][0]))
    expect(bsky.searchParams.get('text')).toBe(
      'Story One\n\nIt matters because of this.\n\nhttps://mindpattern.ai/s/story-one',
    )
  })

  it('keeps the X post inside its length limit', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<ShareButton title="Story One" text={'word '.repeat(100)} url="/s/story-one" />)
    fireEvent.click(screen.getByRole('button', { name: 'Share on X' }))

    // X counts every link as 23 characters, so the text keeps room for it.
    const text = new URL(String(open.mock.calls[0][0])).searchParams.get('text') ?? ''
    expect(text.length + 1 + 23).toBeLessThanOrEqual(280)
    expect(text.endsWith('…')).toBe(true)
  })

  // People shared to LinkedIn without typing anything, so the post went out as
  // a bare image. On desktop the composer opens with the post already typed.
  it('opens the LinkedIn composer with the post typed in on desktop', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboardWrite(writeText)
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const post = 'Story One\n\nIt matters.\n\nhttps://mindpattern.ai/s/story-one'

    render(<ShareButton title="Story One" text="It matters." url="/s/story-one" />)
    fireEvent.click(screen.getByRole('button', { name: 'Share on LinkedIn' }))

    const intent = new URL(String(open.mock.calls[0][0]))
    expect(intent.origin + intent.pathname).toBe('https://www.linkedin.com/feed/')
    expect(intent.searchParams.get('shareActive')).toBe('true')
    expect(intent.searchParams.get('text')).toBe(post)
    // The prefill link is undocumented, so the post is also on the clipboard.
    expect(writeText).toHaveBeenCalledWith(post)
    expect(await screen.findByText('Text copied too, paste it if the post is empty')).toBeInTheDocument()
  })

  // Phone browsers land on the plain feed from the prefill link, and the share
  // sheet drops the text, so on a phone pasting is the only way text gets in.
  it('copies the post and opens the share link on a phone', async () => {
    setPhone(true)
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboardWrite(writeText)
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<ShareButton title="Story One" text="It matters." url="/s/story-one" />)
    fireEvent.click(screen.getByRole('button', { name: 'Share on LinkedIn' }))

    const intent = new URL(String(open.mock.calls[0][0]))
    expect(intent.origin + intent.pathname).toBe('https://www.linkedin.com/sharing/share-offsite/')
    expect(intent.searchParams.get('url')).toBe('https://mindpattern.ai/s/story-one')
    expect(writeText).toHaveBeenCalledWith('Story One\n\nIt matters.\n\nhttps://mindpattern.ai/s/story-one')
    expect(await screen.findByText('Post text copied, paste it in LinkedIn')).toBeInTheDocument()
  })

  it('hands the summary to the native share sheet', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    setNavigatorShare(share)

    render(<ShareButton title="Native Story" text="Why it matters." />)
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))

    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({ title: 'Native Story', text: 'Why it matters.', url: window.location.href }),
    )
  })

  it('uses native share when available and ignores dismissed sheets', async () => {
    const share = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('dismissed'))
    setNavigatorShare(share)

    render(<ShareButton title="Native Story" />)

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    await waitFor(() => expect(share).toHaveBeenCalledWith({
      title: 'Native Story',
      url: window.location.href,
    }))
    expect(analytics.trackEvent).toHaveBeenCalledWith('share', { id: 'Native Story' })

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    await waitFor(() => expect(share).toHaveBeenCalledTimes(2))
  })

  it('copies the current URL, shows the copied state, and resets it', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboardWrite(writeText)

    render(<ShareButton title="Copy Story" className="custom-share" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy link/ }))
      await Promise.resolve()
    })
    expect(writeText).toHaveBeenCalledWith(window.location.href)
    expect(screen.getByRole('button', { name: /Copied/ })).toBeInTheDocument()
    expect(analytics.trackEvent).toHaveBeenCalledWith('share', { id: 'copy:Copy Story' })

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('button', { name: /Copy link/ })).toBeInTheDocument()
  })

  it('ignores clipboard failures', async () => {
    setClipboardWrite(vi.fn().mockRejectedValue(new Error('denied')))

    render(<ShareButton title="No Clipboard" />)

    fireEvent.click(screen.getByRole('button', { name: /Copy link/ }))
    await waitFor(() => expect(analytics.trackEvent).not.toHaveBeenCalled())
    expect(screen.getByRole('button', { name: /Copy link/ })).toBeInTheDocument()
  })
})
