#!/usr/bin/env node
/**
 * Fetch REAL GitHub contribution data, so the home-screen widget can show a
 * contribution graph without inventing anything.
 *
 * This script is optional. The site builds and runs without it; the widget
 * simply shows a link instead of a graph until you supply data.
 *
 * Usage:
 *
 *   GITHUB_TOKEN=<your token> GITHUB_USER=<your login> \
 *     node scripts/fetch-github-contributions.mjs
 *
 * It prints a `contributions: [...]` block to stdout. Paste it into the
 * `stats` widget in src/data/profile.ts.
 *
 * The token needs no scopes at all for public contribution counts. Pass it in
 * the environment only: this script never reads it from a file or an argument,
 * and never prints it, so it cannot end up in your shell history via an
 * argument, in the repository, or in this script's output.
 */

const TOKEN_VAR = 'GITHUB_TOKEN'
const USER_VAR = 'GITHUB_USER'

const token = process.env[TOKEN_VAR]
const login = process.env[USER_VAR]

function die(message) {
  // Written to stderr so that redirecting stdout to a file still shows it.
  process.stderr.write(`fetch-github-contributions: ${message}\n`)
  process.exit(1)
}

if (!token) {
  die(
    `${TOKEN_VAR} is not set.\n` +
      `  Create a personal access token at https://github.com/settings/tokens\n` +
      `  (no scopes are needed for public contributions), then run:\n` +
      `    ${TOKEN_VAR}=... ${USER_VAR}=yourlogin node scripts/fetch-github-contributions.mjs\n` +
      `  The token is read from the environment only and is never printed.`,
  )
}

if (!login) {
  die(`${USER_VAR} is not set. Set it to your GitHub login, e.g. ${USER_VAR}=octocat`)
}

const QUERY = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`

let response
try {
  response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      // The token is used here and nowhere else. Do not log these headers.
      authorization: `bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': 'portfolio-contributions-script',
    },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  })
} catch (error) {
  die(`could not reach api.github.com: ${error.message}`)
}

if (!response.ok) {
  die(
    `GitHub replied ${response.status} ${response.statusText}. ` +
      `401 or 403 usually means the token is invalid or expired.`,
  )
}

const payload = await response.json()

if (payload.errors?.length) {
  die(`GitHub returned an error: ${payload.errors.map((e) => e.message).join('; ')}`)
}

const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar
if (!calendar) {
  die(`no contribution calendar came back for "${login}". Is the login spelled correctly?`)
}

const days = calendar.weeks.flatMap((week) =>
  week.contributionDays.map((day) => ({ date: day.date, count: day.contributionCount })),
)

if (days.length === 0) {
  die(`GitHub returned an empty calendar for "${login}"; nothing to write.`)
}

const total = days.reduce((sum, day) => sum + day.count, 0)

process.stderr.write(
  `fetch-github-contributions: ${days.length} days, ${total} contributions ` +
    `(GitHub's own total: ${calendar.totalContributions}).\n` +
    `Paste the block below into the 'stats' widget in src/data/profile.ts.\n`,
)

const lines = days.map((day) => `      { date: '${day.date}', count: ${day.count} },`)
process.stdout.write(`    contributions: [\n${lines.join('\n')}\n    ],\n`)
