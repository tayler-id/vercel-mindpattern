import { describe, expect, it } from 'vitest'
import type { PublicEntity } from './types'
import { entityDek, entityDescription, entityMeta } from './entity-summary'

function entity(overrides: Partial<PublicEntity> = {}): PublicEntity {
  return {
    kind: 'entity',
    slug: 'openai',
    name: 'OpenAI',
    user: 'ramsay',
    confidence: 'source-backed',
    counts: { story_units: 2, findings: 40, relationships: 162, sources: 129 },
    story_units: [],
    findings: [
      { id: 1, title: 'Older finding', run_date: '2026-12-01' },
      { id: 2, title: 'OpenAI hires a CMO', run_date: '2026-12-11' },
    ],
    relationships: [],
    kg_entities: [],
    source_trail: [],
    issue_dates: [],
    graph_sources: [],
    total: 242,
    limit: 40,
    ...overrides,
  } as PublicEntity
}

describe('entity summary', () => {
  // "Stories, sources, and graph evidence connected to X" was the same
  // sentence on every entity page, so no preview said anything.
  it('describes the entity with its counts and newest finding', () => {
    expect(entityDescription(entity())).toBe(
      'OpenAI: 242 findings from 129 sources on MindPattern. Latest (Dec 11): OpenAI hires a CMO',
    )
  })

  it('prefers the newest story over the newest finding', () => {
    const withStory = entity({
      story_units: [
        { slug: 'a', title: 'A published story', issue_date: '2026-12-12' },
      ] as PublicEntity['story_units'],
    })

    expect(entityDek(withStory)).toBe('Latest, Dec 12: A published story')
  })

  it('says what it has when there is nothing dated', () => {
    const bare = entity({ findings: [], story_units: [], total: 0, counts: undefined })

    expect(entityDescription(bare)).toBe('OpenAI on MindPattern, the AI research wire.')
    expect(entityDek(bare)).toBeNull()
    expect(entityMeta(bare)).toEqual([null, null])
  })

  it('cuts a long description at a word', () => {
    const long = entity({ findings: [{ id: 3, title: 'word '.repeat(80), run_date: '2026-12-11' }] as PublicEntity['findings'] })

    expect(entityDescription(long).length).toBeLessThanOrEqual(201)
    expect(entityDescription(long).endsWith('…')).toBe(true)
  })

  it('counts findings and sources for the facts line', () => {
    expect(entityMeta(entity())).toEqual(['242 findings', '129 sources'])
  })
})
