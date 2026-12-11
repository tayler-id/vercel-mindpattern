import { describe, expect, it } from 'vitest'
import { briefingSummary, briefingTitle, topStories } from './briefing-headlines'

const ISSUE = [
  '# Ramsay Research Agent — December 11, 2026',
  'Intro paragraph.',
  '## Top 5 stories today',
  '### Guards moved into hooks, and so did the worm',
  'Body text with a ### not at line start.',
  '### [Agent identity money](https://example.com) is chasing a **revocation** problem',
  '### Agents now sign up for software',
  '## Security',
  '### A security item, not a top story',
].join('\n')

describe('topStories', () => {
  it('reads the headings under the top stories section, in order, as plain text', () => {
    expect(topStories(ISSUE)).toEqual([
      'Guards moved into hooks, and so did the worm',
      'Agent identity money is chasing a revocation problem',
      'Agents now sign up for software',
    ])
  })

  it('is empty for an issue without that section', () => {
    expect(topStories('# Title\n## Models\n### Sub')).toEqual([])
    expect(topStories(null)).toEqual([])
  })
})

describe('briefingTitle', () => {
  it('names the date and the lead story', () => {
    expect(briefingTitle('2026-12-11', ISSUE, 'fallback')).toBe(
      'AI briefing, Dec 11: Guards moved into hooks, and so did the worm',
    )
  })

  it('keeps the fallback when the issue has no top stories', () => {
    expect(briefingTitle('2026-12-11', '# Title', 'Ramsay Research Agent')).toBe('Ramsay Research Agent')
  })
})

describe('briefingSummary', () => {
  it('lists the stories after the lead', () => {
    expect(briefingSummary(ISSUE)).toBe(
      'Also today: Agent identity money is chasing a revocation problem. Agents now sign up for software.',
    )
  })

  it('cuts at a word near 200 characters', () => {
    const long = ['## Top 5 stories today', '### Lead', ...Array.from({ length: 6 }, (_, i) => `### Story number ${i} with a fairly long headline here`)].join('\n')
    const summary = briefingSummary(long) ?? ''

    expect(summary.length).toBeLessThanOrEqual(201)
    expect(summary.endsWith('…')).toBe(true)
    expect(summary).not.toMatch(/\s…$/)
  })

  it('is null with nothing after the lead', () => {
    expect(briefingSummary('## Top 5 stories today\n### Only one')).toBeNull()
  })
})
