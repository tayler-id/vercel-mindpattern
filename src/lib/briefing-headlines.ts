import { shortDate } from './format'

/** Cut at the last word that fits and mark the cut, so a preview never ends
 *  mid-word. Shared by the briefing description and the social cards. */
export function clipAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  const head = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:·-]+$/, '')
  return `${head}…`
}

function plain(heading: string): string {
  return heading
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim()
}

/**
 * The issue's lead stories: the `###` headings under its "Top N stories today"
 * section, in order, as plain text. The report title is the pipeline's agent
 * name and a date, so these are the only words that say what an issue holds.
 */
export function topStories(content: string | null | undefined): string[] {
  const stories: string[] = []
  let inTop = false
  for (const line of (content ?? '').split('\n')) {
    if (/^##\s/.test(line)) {
      inTop = /^##\s+top\s+\d+\s+stor/i.test(line)
      continue
    }
    const heading = inTop ? /^###\s+(.+?)\s*$/.exec(line) : null
    if (heading) stories.push(plain(heading[1]))
  }
  return stories.filter(Boolean)
}

/** "AI briefing, Dec 11: <lead story>", or the fallback when there is none. */
export function briefingTitle(date: string, content: string | null | undefined, fallback: string): string {
  const [lead] = topStories(content)
  return lead ? `AI briefing, ${shortDate(date)}: ${lead}` : fallback
}

/** The stories after the lead, for a description or a card's summary line. */
export function briefingSummary(content: string | null | undefined): string | null {
  const rest = topStories(content).slice(1)
  if (rest.length === 0) return null
  const sentences = rest.map((story) => (/[.!?]$/.test(story) ? story : `${story}.`))
  return clipAtWord(`Also today: ${sentences.join(' ')}`, 200)
}
