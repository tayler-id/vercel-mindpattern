import { clipAtWord } from './briefing-headlines'
import { shortDate } from './format'
import type { PublicEntity } from './types'

/** The newest dated thing on an entity: a published story first, else a finding. */
function latest(entity: PublicEntity): { date: string; title: string } | null {
  const newest = <T,>(items: T[], date: (item: T) => string | undefined) =>
    [...items].filter((item) => date(item)).sort((a, b) => date(b)!.localeCompare(date(a)!))[0]
  const story = newest(entity.story_units ?? [], (s) => s.issue_date)
  if (story?.title) return { date: story.issue_date, title: story.title }
  const finding = newest(entity.findings ?? [], (f) => f.run_date)
  if (finding?.title && finding.run_date) return { date: finding.run_date, title: finding.title }
  return null
}

/** Findings and sources, for a card's facts line. `total` counts every finding;
 *  `counts.findings` stops at the page limit. */
export function entityMeta(entity: PublicEntity): (string | null)[] {
  const findings = entity.total || 0
  const sources = entity.counts?.sources ?? 0
  return [findings ? `${findings} findings` : null, sources ? `${sources} sources` : null]
}

/** The page description: what MindPattern holds on the entity and its newest item. */
export function entityDescription(entity: PublicEntity): string {
  const [findings, sources] = entityMeta(entity)
  const newest = latest(entity)
  if (!findings && !newest) return `${entity.name} on MindPattern, the AI research wire.`
  const held = [findings, sources ? `from ${sources}` : null].filter(Boolean).join(' ')
  const lead = held ? `${entity.name}: ${held} on MindPattern.` : `${entity.name} on MindPattern.`
  const tail = newest ? ` Latest (${shortDate(newest.date)}): ${newest.title}` : ''
  return clipAtWord(`${lead}${tail}`, 200)
}

/** The card's summary line: the newest story or finding. */
export function entityDek(entity: PublicEntity): string | null {
  const newest = latest(entity)
  return newest ? `Latest, ${shortDate(newest.date)}: ${newest.title}` : null
}
