/**
 * `src/data/contributions.generated.ts` is written by a script, unattended, on
 * every scheduled deploy — and its numbers are shown on a CV. Nothing else in
 * this suite guards it, so a parse failure upstream could publish a grid of
 * zeros captioned as a year of work. These are the invariants the renderer and
 * the honesty rule depend on.
 */

import { describe, expect, it } from 'vitest'
import { contributions } from '../src/data/contributions.generated'

describe('generated contribution data', () => {
  it('is not empty', () => {
    expect(contributions.length, 'no contribution days were generated').toBeGreaterThan(0)
  })

  it('has no duplicate dates', () => {
    const seen = new Set<string>()
    const duplicates = contributions
      .map((day) => day.date)
      .filter((date) => (seen.has(date) ? true : (seen.add(date), false)))
    expect(
      duplicates,
      `HomeWidget.vue keys the grid on date, so duplicates silently reuse ` +
        `DOM nodes. Repeated: ${duplicates.join(', ')}`,
    ).toEqual([])
  })

  it('is sorted oldest first', () => {
    const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date))
    expect(
      contributions.map((d) => d.date),
      'the grid renders in array order, so unsorted data draws the year jumbled',
    ).toEqual(sorted.map((d) => d.date))
  })

  it('uses ISO dates', () => {
    const malformed = contributions.filter((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d.date))
    expect(
      malformed.map((d) => d.date),
      'dates are shown verbatim in each cell tooltip',
    ).toEqual([])
  })

  it('has non-negative whole counts', () => {
    const invalid = contributions.filter(
      (d) => !Number.isInteger(d.count) || d.count < 0,
    )
    expect(
      invalid,
      `counts are summed for the headline figure: ${JSON.stringify(invalid)}`,
    ).toEqual([])
  })

  it('is not an all-zero calendar', () => {
    const total = contributions.reduce((sum, day) => sum + day.count, 0)
    expect(
      total,
      'every day is zero, which almost always means the upstream parse failed. ' +
        'The widget would render "0 contributions" on the CV. Drop the ' +
        '`contributions` import to show the plain GitHub link instead.',
    ).toBeGreaterThan(0)
  })
})
