#!/usr/bin/env node
/**
 * Writes `src/data/contributions.generated.ts` from a real GitHub
 * contribution calendar, so the home-screen widget shows measured data
 * rather than a figure typed in by hand.
 *
 * Source, by default and in CI: the public contribution calendar at
 * github.com/users/<login>/contributions. No authentication at all, which is
 * what lets the scheduled workflow run without a repository secret. Exact
 * per-day counts come from the accessibility tooltips, not from the five-step
 * colour buckets.
 *
 * `--authenticated` instead queries the official GraphQL API through `gh`.
 * That is authoritative, and it never reads, stores or prints a token — but it
 * also counts PRIVATE contributions unless your profile already publishes
 * them. Writing that to this file publishes a per-day record of private work
 * to a public site, and the next scheduled deploy overwrites it with public
 * numbers anyway, so the headline figure would visibly change. Opt in only if
 * you know both of those are fine.
 *
 * Usage:  node scripts/sync-github-contributions.mjs [login] [--authenticated]
 * The login defaults to `profile.githubUser` in src/data/profile.ts.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PROFILE = resolve(root, 'src/data/profile.ts')
const OUT = resolve(root, 'src/data/contributions.generated.ts')

const AUTHENTICATED = process.argv.includes('--authenticated')

function resolveLogin() {
  const fromArg = process.argv.slice(2).find((a) => !a.startsWith('--'))
  if (fromArg) return fromArg
  // Accepts either quote style, so reformatting profile.ts cannot break this.
  const match = readFileSync(PROFILE, 'utf8').match(/githubUser:\s*['"]([^'"]+)['"]/)
  if (!match) {
    throw new Error(
      "No login given and `githubUser` not found in src/data/profile.ts.\n" +
        '  Pass one:  node scripts/sync-github-contributions.mjs <login>',
    )
  }
  return match[1]
}

/** Source 1: the official API, via whatever credentials `gh` already holds. */
const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`

function viaGhCli(login) {
  // The login travels as a typed variable, never spliced into the document: a
  // quote in a login would otherwise malform or alter the query.
  const raw = execFileSync('gh', ['api', 'graphql', '-f', `query=${QUERY}`, '-f', `login=${login}`], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const calendar =
    JSON.parse(raw)?.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) {
    // A misspelled login returns data.user = null. Without this the TypeError
    // below is caught by the caller and misreported as "gh CLI unavailable".
    throw new Error(`GitHub returned no contribution calendar for "${login}".`)
  }
  const days = calendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }))
  return { days, reported: calendar.totalContributions, source: 'GraphQL API via gh' }
}

/** Source 2: the public calendar. No credentials, so CI needs no secret. */
async function viaPublicCalendar(login) {
  const url = `https://github.com/users/${encodeURIComponent(login)}/contributions`
  const response = await fetch(url, { headers: { 'User-Agent': 'portfolio-contribution-sync' } })
  if (!response.ok) throw new Error(`${url} returned ${response.status}`)
  const html = await response.text()

  // Each day cell carries its date and an id; the exact count lives in the
  // tooltip that points back at that id. data-level is only a 0-4 bucket, so
  // summing it would invent a total that does not match GitHub's.
  const counts = new Map()
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    const text = m[2]
    counts.set(m[1], /^no contributions/i.test(text) ? 0 : Number.parseInt(text, 10) || 0)
  }

  const days = []
  let matched = 0
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"/g)) {
    const known = counts.has(m[2])
    if (known) matched += 1
    days.push({ date: m[1], count: known ? counts.get(m[2]) : 0 })
  }
  if (!days.length) throw new Error('Parsed no day cells; GitHub markup may have changed.')

  // Without this, a tooltip rename would leave every cell defaulting to zero
  // and the script would "succeed", publishing a 0-contribution graph to a CV.
  // There is no total to check against on this path, so coverage is the check.
  if (matched < days.length * 0.9) {
    throw new Error(
      `Only ${matched} of ${days.length} day cells had a readable count. ` +
        "GitHub's markup has probably changed; refusing to write a calendar " +
        'that would read as mostly zero.',
    )
  }
  return { days, reported: null, source: 'public contribution calendar' }
}

const login = resolveLogin()
let result
if (AUTHENTICATED) {
  console.warn(
    'Using the authenticated API: this can include PRIVATE contributions, and ' +
      'the next scheduled deploy will overwrite the file with public numbers.',
  )
  result = viaGhCli(login)
} else {
  result = await viaPublicCalendar(login)
}

const { days, reported, source } = result
days.sort((a, b) => a.date.localeCompare(b.date))
const total = days.reduce((sum, d) => sum + d.count, 0)

if (!days.length) throw new Error(`No contribution days returned for "${login}".`)

// An all-zero calendar is almost always a parse failure, and even when it is
// genuine the widget's honest empty state (drop the `contributions` import)
// reads better than a blank grid captioned "0 contributions".
if (total === 0) {
  throw new Error(
    `Every day came back as zero for "${login}". Refusing to write an ` +
      'all-zero calendar — remove the `contributions` import to show the ' +
      'plain GitHub link instead.',
  )
}

// The widget sums these days for its headline figure. If that sum disagrees
// with the total GitHub reports, the widget would show a number GitHub does
// not recognise, so refuse to write rather than ship a quiet mismatch.
if (reported !== null && reported !== total) {
  throw new Error(`Sum of days (${total}) does not match GitHub's total (${reported}).`)
}

writeFileSync(
  OUT,
  `// Generated by scripts/sync-github-contributions.mjs — do not edit by hand.\n` +
    `// Source: ${source}. Run \`npm run sync:github\` to refresh.\n` +
    `import type { ContributionDay } from './types'\n\n` +
    `/** @${login}'s contributions, ${days[0].date} to ${days.at(-1).date}. */\n` +
    `export const contributions: ContributionDay[] = [\n` +
    days.map((d) => `  { date: '${d.date}', count: ${d.count} },`).join('\n') +
    `\n]\n`,
)

console.log(
  `Wrote ${days.length} days (${total} contributions) for @${login} from the ${source}.`,
)
