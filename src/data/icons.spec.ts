import { describe, expect, it } from 'vitest'
import { icons } from './icons'

/**
 * The glyph map is hand-edited: every entry is a raw SVG path string rendered
 * by Glyph.vue into a 24x24 viewBox. A malformed path fails silently — the
 * browser draws nothing and the icon tile renders empty — so these checks
 * cover the mistakes that are easy to make and hard to notice.
 */
describe('icon glyphs', () => {
  const entries = Object.entries(icons)

  it('is not empty', () => {
    expect(entries.length).toBeGreaterThan(0)
  })

  it.each(entries)('%s has a non-empty path', (name, path) => {
    expect(path, `icon '${name}' has an empty path`).toBeTruthy()
    expect(path.trim(), `icon '${name}' is only whitespace`).not.toBe('')
  })

  it.each(entries)('%s starts with a move command', (name, path) => {
    expect(
      path.trimStart().charAt(0),
      `icon '${name}' should start with M or m, got '${path.slice(0, 8)}'`,
    ).toMatch(/[Mm]/)
  })

  it.each(entries)('%s uses only valid path commands', (name, path) => {
    const commands = path.match(/[a-zA-Z]/g) ?? []
    const invalid = commands.filter((c) => !'MmLlHhVvCcSsQqTtAaZz'.includes(c))
    expect(invalid, `icon '${name}' has invalid path commands: ${invalid.join(', ')}`)
      .toEqual([])
  })

  it('has no duplicate paths', () => {
    const seen = new Map<string, string>()
    const duplicates: string[] = []
    for (const [name, path] of entries) {
      const key = path.replace(/\s+/g, ' ').trim()
      const first = seen.get(key)
      if (first) duplicates.push(`'${name}' duplicates '${first}'`)
      else seen.set(key, name)
    }
    expect(duplicates, `copy-paste in icons.ts: ${duplicates.join('; ')}`).toEqual([])
  })
})
