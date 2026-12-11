import { NextResponse } from 'next/server'
import type { NextFetchEvent, NextRequest } from 'next/server'

const BACKEND_URL = process.env.BACKEND_API_URL || 'https://mindpattern.fly.dev'

/** Known AI agents / crawlers, matched against the UA. Only the family
 *  name is ever recorded — the raw user agent is never stored. */
export const AGENT_PATTERNS: [RegExp, string][] = [
  [/GPTBot/i, 'gptbot'],
  [/OAI-SearchBot/i, 'openai-search'],
  [/ChatGPT-User/i, 'chatgpt-user'],
  [/ClaudeBot|Claude-Web|anthropic-ai/i, 'claudebot'],
  [/Claude-User/i, 'claude-user'],
  [/Claude-SearchBot/i, 'claude-search'],
  [/PerplexityBot/i, 'perplexitybot'],
  [/Perplexity-User/i, 'perplexity-user'],
  [/Google-Extended/i, 'google-extended'],
  [/GoogleOther/i, 'google-other'],
  [/Googlebot/i, 'googlebot'],
  [/Bingbot/i, 'bingbot'],
  [/DuckAssistBot/i, 'duckassist'],
  [/Amazonbot/i, 'amazonbot'],
  [/Applebot-Extended/i, 'applebot-extended'],
  [/Applebot/i, 'applebot'],
  [/meta-externalagent|FacebookBot/i, 'meta'],
  [/Bytespider/i, 'bytespider'],
  [/CCBot/i, 'ccbot'],
  [/cohere/i, 'cohere'],
  [/MistralAI-User/i, 'mistral-user'],
  [/YouBot/i, 'youbot'],
  [/LinerBot/i, 'linerbot'],
]

/** Families that crawl for model training rather than to answer a person or
 *  build a search index. robots.txt disallows them too; this refuses the ones
 *  that ignore it. They may still read /robots.txt. */
const TRAINING_CRAWLERS = new Set(['gptbot', 'claudebot', 'ccbot', 'meta', 'bytespider', 'amazonbot', 'cohere'])

export function middleware(request: NextRequest, event: NextFetchEvent) {
  const ua = request.headers.get('user-agent') ?? ''
  for (const [pattern, family] of AGENT_PATTERNS) {
    if (pattern.test(ua)) {
      event.waitUntil(
        fetch(`${BACKEND_URL}/api/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'agent_hit',
            target: family,
            path: request.nextUrl.pathname,
          }),
        }).catch(() => {}),
      )
      if (TRAINING_CRAWLERS.has(family) && request.nextUrl.pathname !== '/robots.txt') {
        return new NextResponse(null, { status: 403 })
      }
      break
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    {
      // Pages only. Static assets and our own API routes never reach here.
      source: '/((?!_next/|api/|favicon|.*\\.(?:png|jpg|svg|ico|css|js)$).*)',
      // And only for the crawler families above. Without this every page hit
      // paid for an invocation: 2.8M a week by December 2026, nearly all from
      // scrapers posing as browsers, which this code cannot recognize anyway.
      // Next anchors the value and matches it case-sensitively, so it lists
      // each token as crawlers send it. src/middleware.test.ts fails if a
      // family in AGENT_PATTERNS is missing here.
      has: [
        {
          type: 'header',
          key: 'user-agent',
          value:
            '.*(?:GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-Web|anthropic-ai|Claude-User|Claude-SearchBot|PerplexityBot|Perplexity-User|Google-Extended|GoogleOther|Googlebot|[Bb]ingbot|DuckAssistBot|Amazonbot|Applebot|meta-externalagent|FacebookBot|Bytespider|CCBot|cohere|MistralAI-User|YouBot|LinerBot).*',
        },
      ],
    },
  ],
}
