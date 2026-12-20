/**
 * The tint contract.
 *
 * A tint name lives in four places at once:
 *
 *   1. the `Tint` union in `src/data/types.ts`
 *   2. a `--t-<name>` custom property in `src/styles/global.css`
 *   3. a `.tint-<name> { background: var(--t-<name>) }` rule in *every* component
 *      that renders a tinted tile — they have scoped styles, so each one carries
 *      its own copy of all ten rules
 *   4. the `tint:` fields in `src/data/profile.ts`
 *
 * TypeScript only sees the first and the last. A tint that is a valid member of
 * the union but has no CSS variable, or has a variable but no rule in one of the
 * five components, renders as a transparent tile — an invisible icon with a
 * white glyph on the wallpaper. This file checks the parts the compiler cannot.
 *
 * The CSS is parsed as text, read through Vite's `?raw` loader, so these tests
 * need no DOM and no component mounting.
 */

import { describe, expect, it } from 'vitest'
import globalCss from '../src/styles/global.css?raw'
import { TINTS, expectNoProblems, tintUsages } from './support/invariants'

const GLOBAL_CSS = 'src/styles/global.css'

/** Every .vue file, as source text, keyed by path. */
const componentSources = import.meta.glob<string>('../src/components/*.vue', {
  query: '?raw',
  eager: true,
  import: 'default',
})

/** `--t-blue: …` → 'blue'. */
function declaredCssVariables(css: string): string[] {
  return [...css.matchAll(/--t-([a-z0-9-]+)\s*:/gi)].map((match) => match[1])
}

/** `.tint-blue { … }` → 'blue'. */
function declaredTintClasses(source: string): string[] {
  return [...source.matchAll(/\.tint-([a-z0-9-]+)\s*\{/gi)].map((match) => match[1])
}

/** True when a component ever renders a `tint-…` class. */
function rendersTints(source: string): boolean {
  return /tint-\$\{/.test(source) || /["'`]tint-/.test(source)
}

/* ── The tints used by the data are real tints ──────────────────────────── */

describe('tints used in profile.ts', () => {
  it('are all members of the Tint union', () => {
    const known: readonly string[] = TINTS

    const problems = tintUsages()
      .filter((usage) => !known.includes(usage.value))
      .map(
        (usage) =>
          `${usage.where} uses tint '${usage.value}', which is not one of the ten tints ` +
            `in the Tint union: ${TINTS.join(', ')}`,
      )

    expectNoProblems(problems, 'src/data/profile.ts (tints)')
  })
})

/* ── Union ↔ global.css ─────────────────────────────────────────────────── */

describe('global.css tint variables', () => {
  const cssVariables = declaredCssVariables(globalCss)

  it('declares a --t-<name> gradient for every tint in the union', () => {
    const problems = TINTS.filter((tint) => !cssVariables.includes(tint)).map(
      (tint) =>
        `tint '${tint}' has no '--t-${tint}' custom property in ${GLOBAL_CSS}, so every ` +
          `tile using it falls back to no background at all — an invisible icon. ` +
          `Add: --t-${tint}: linear-gradient(170deg, #hex, #hex);`,
    )

    expectNoProblems(problems, GLOBAL_CSS)
  })

  it('declares no --t-<name> that is not a tint', () => {
    const problems = cssVariables
      .filter((name) => !(TINTS as readonly string[]).includes(name))
      .map(
        (name) =>
          `${GLOBAL_CSS} declares '--t-${name}', but '${name}' is not a member of the Tint ` +
            `union in src/data/types.ts. Either add it to the union (and to TINTS in ` +
            `tests/support/invariants.ts), or delete the variable — as it stands no tile ` +
            `can ever use it.`,
      )

    expectNoProblems(problems, GLOBAL_CSS)
  })

  it('declares each --t-<name> exactly once', () => {
    const seen = new Map<string, number>()
    for (const name of cssVariables) seen.set(name, (seen.get(name) ?? 0) + 1)

    const problems = [...seen.entries()]
      .filter(([, count]) => count > 1)
      .map(
        ([name, count]) =>
          `${GLOBAL_CSS} declares '--t-${name}' ${count} times; only the last wins, ` +
            `so one of the gradients is dead`,
      )

    expectNoProblems(problems, GLOBAL_CSS)
  })
})

/* ── Union ↔ the components' scoped styles ──────────────────────────────── */

describe('component tint classes', () => {
  const tintedComponents = Object.entries(componentSources).filter(([, source]) =>
    rendersTints(source),
  )

  it('are checked in at least the components known to render tiles', () => {
    // A sanity check on the glob and the detector above: if this drops to zero,
    // the tests below would pass vacuously and prove nothing.
    expect(
      tintedComponents.length,
      `No component under src/components matched the tint detector, so the checks ` +
        `below would pass without testing anything. Did the glob or the class naming change?`,
    ).toBeGreaterThanOrEqual(5)
  })

  /*
   * A `.tint-blue` rule can live in two places and work from either: in the
   * component's own `<style scoped>` block, or once in `global.css`. Scoping
   * only narrows a component's own rules to its own elements; it does not stop
   * a global rule from matching them. So the invariant is "declared somewhere
   * that reaches this component", not "declared in this component" — which also
   * means collapsing today's five duplicated copies into one global block is a
   * refactor these tests allow rather than fight.
   */
  it('cover every tint for every component that renders a tinted tile', () => {
    const globallyDeclared = declaredTintClasses(globalCss)
    const problems: string[] = []

    for (const [path, source] of tintedComponents) {
      const file = path.replace('../', '')
      const declared = [...declaredTintClasses(source), ...globallyDeclared]

      for (const tint of TINTS) {
        if (!declared.includes(tint)) {
          problems.push(
            `${file} renders tint classes but nothing declares '.tint-${tint}', so those ` +
              `tiles get no background — a white glyph on the bare wallpaper. Add ` +
              `'.tint-${tint} { background: var(--t-${tint}); }' to its <style scoped> block, ` +
              `or once to ${GLOBAL_CSS}.`,
          )
        }
      }
    }

    expectNoProblems(problems, 'src/components/*.vue')
  })

  /** Every stylesheet a tint rule may legitimately live in. */
  const styleSources: [string, string][] = [
    ...tintedComponents.map(([path, source]): [string, string] => [path.replace('../', ''), source]),
    [GLOBAL_CSS, globalCss],
  ]

  it('declare no rule for a tint that does not exist', () => {
    const problems: string[] = []

    for (const [file, source] of styleSources) {
      for (const name of declaredTintClasses(source)) {
        if (!(TINTS as readonly string[]).includes(name)) {
          problems.push(
            `${file} declares '.tint-${name}', but '${name}' is not a member of the Tint union. ` +
              `It is dead CSS, or the union is missing a member.`,
          )
        }
      }
    }

    expectNoProblems(problems, 'the tint stylesheets')
  })

  it('point each tint class at its matching --t-<name> variable', () => {
    const problems: string[] = []

    for (const [file, source] of styleSources) {
      for (const match of source.matchAll(/\.tint-([a-z0-9-]+)\s*\{([^}]*)\}/gi)) {
        const [, name, body] = match
        if (!body.includes(`var(--t-${name})`)) {
          problems.push(
            `${file} has '.tint-${name}' but its background is not 'var(--t-${name})' — ` +
              `a copy-paste slip here silently gives two tints the same colour. ` +
              `Found: ${body.trim().replace(/\s+/g, ' ') || '(empty rule)'}`,
          )
        }
      }
    }

    expectNoProblems(problems, 'the tint stylesheets')
  })
})
