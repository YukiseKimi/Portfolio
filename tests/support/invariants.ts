/**
 * Shared helpers for the profile-data test suite.
 *
 * These tests exist because `src/data/profile.ts` is a hand-edited file full of
 * cross-references that nothing else checks. Vite strips the TypeScript without
 * looking at it, and even `vue-tsc` cannot tell that the string 'troph' is not
 * a key of the `icons` map, or that `tint: 'teal'` has no `--t-teal` in the CSS.
 * A typo builds cleanly and fails silently at runtime: a grey fallback glyph,
 * a missing app icon, a section nothing links to.
 */

import { expect } from 'vitest'
import { dock, pages, profile, sections, widgets } from '../../src/data/profile'
import type { Section, Tint } from '../../src/data/types'

/* ── Tints ──────────────────────────────────────────────────────────────── */

/**
 * The `Tint` union, mirrored as runtime values so tests can iterate it.
 * `satisfies` stops a typo creeping in here; the guard below stops the list
 * falling behind the union.
 */
export const TINTS = [
  'blue',
  'indigo',
  'violet',
  'green',
  'orange',
  'amber',
  'yellow',
  'rose',
  'cyan',
  'slate',
] as const satisfies readonly Tint[]

export type ListedTint = (typeof TINTS)[number]

/**
 * Compile-time guard: if a new member is added to the `Tint` union in
 * `src/data/types.ts` without being added to `TINTS` above, `UnlistedTints`
 * stops being `never` and this assignment fails to type-check.
 *
 * `npm run build` runs `vue-tsc --noEmit` first, so the build catches it. The
 * 'no orphan --t-* variables' test in `tint-styles.spec.ts` catches the same
 * drift at run time, so `npm test` alone does not miss it either.
 */
type UnlistedTints = Exclude<Tint, ListedTint>
export const everyTintIsListed: UnlistedTints extends never ? true : UnlistedTints = true

/* ── Walking the data ───────────────────────────────────────────────────── */

/** One use of a value somewhere in the data, with a human-readable location. */
export interface Usage {
  /** e.g. "section 'awards'" or "dock item 'Email'" — used in failure text. */
  where: string
  value: string
}

/** Every `tint` set anywhere in the data, with where it was set. */
export function tintUsages(): Usage[] {
  const used: Usage[] = []

  for (const item of dock) {
    used.push({ where: `dock item '${item.label}'`, value: item.tint })
  }

  for (const section of sections) {
    used.push({ where: `section '${section.id}'`, value: section.tint })

    if (section.type === 'links') {
      for (const link of section.items) {
        used.push({ where: `link '${link.label}' in section '${section.id}'`, value: link.tint })
      }
    }
  }

  return used
}

/** Every `icon` name referenced anywhere in the data, with where. */
export function iconUsages(): Usage[] {
  const used: Usage[] = []

  for (const item of dock) {
    used.push({ where: `dock item '${item.label}'`, value: item.icon })
  }

  for (const section of sections) {
    used.push({ where: `section '${section.id}'`, value: section.icon })

    if (section.type === 'links') {
      for (const link of section.items) {
        used.push({ where: `link '${link.label}' in section '${section.id}'`, value: link.icon })
      }
    }
  }

  return used
}

/**
 * Every `href` (and the avatar `src`, which is subject to the same rules)
 * anywhere in the data. Optional fields are only included when actually set —
 * an absent `href` is legal and renders a non-clickable card.
 */
export function hrefUsages(): Usage[] {
  const used: Usage[] = []

  if (profile.avatar) {
    used.push({ where: "profile.avatar", value: profile.avatar })
  }

  for (const item of dock) {
    used.push({ where: `dock item '${item.label}'`, value: item.href })
  }

  for (const widget of widgets) {
    if (widget.kind === 'stat' && widget.href !== undefined) {
      used.push({ where: `widget '${widget.id}'`, value: widget.href })
    }
  }

  for (const section of sections) {
    if (section.type === 'text') {
      for (const action of section.actions ?? []) {
        used.push({ where: `action '${action.label}' in section '${section.id}'`, value: action.href })
      }
    }

    if (section.type === 'cards') {
      for (const card of section.items) {
        if (card.href !== undefined) {
          used.push({ where: `card '${card.title}' in section '${section.id}'`, value: card.href })
        }
      }
    }

    if (section.type === 'links') {
      for (const link of section.items) {
        used.push({ where: `link '${link.label}' in section '${section.id}'`, value: link.href })
      }
    }
  }

  return used
}

/**
 * Section ids a visitor can actually reach by tapping. That is every id placed
 * in `pages[].apps`, plus the target of a `profile` widget's `opens` — but only
 * when that widget is itself placed on a page, since an unplaced widget renders
 * nowhere and so opens nothing.
 */
export function reachableSectionIds(): Set<string> {
  const reachable = new Set<string>()

  for (const page of pages) {
    for (const id of page.apps) reachable.add(id)
  }

  const placedWidgetIds = new Set(pages.flatMap((page) => page.widgets))
  for (const widget of widgets) {
    if (widget.kind === 'profile' && placedWidgetIds.has(widget.id)) {
      reachable.add(widget.opens)
    }
  }

  return reachable
}

/** A one-line description of a section, for failure text. */
export function describeSection(section: Section): string {
  return `section '${section.id}' (type '${section.type}')`
}

/* ── Assertions ─────────────────────────────────────────────────────────── */

/**
 * Report a list of problems as one readable failure, rather than stopping at
 * the first. Someone fixing their CV at midnight should see every typo at once.
 */
export function expectNoProblems(problems: readonly string[], subject: string): void {
  const message =
    problems.length > 0
      ? [
          '',
          `${problems.length} problem(s) found in ${subject}:`,
          ...problems.map((problem) => `  ✗ ${problem}`),
          '',
        ].join('\n')
      : undefined

  expect(problems, message).toEqual([])
}

/** The values that appear more than once, in first-seen order. */
export function duplicates<T>(items: readonly T[], keyOf: (item: T) => string): string[] {
  const seen = new Set<string>()
  const repeated = new Set<string>()

  for (const item of items) {
    const key = keyOf(item)
    if (seen.has(key)) repeated.add(key)
    seen.add(key)
  }

  return [...repeated]
}

/** Quote a list for a failure message, shortest-first so the hint is scannable. */
export function suggestions(candidates: readonly string[], target: string): string {
  const near = candidates
    .filter((candidate) => {
      const a = candidate.toLowerCase()
      const b = target.toLowerCase()
      return a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)) || a.includes(b) || b.includes(a)
    })
    .slice(0, 4)

  return near.length > 0 ? ` Did you mean ${near.map((n) => `'${n}'`).join(', ')}?` : ''
}
