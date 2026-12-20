/**
 * Invariants of `src/data/profile.ts`.
 *
 * Everything on screen is generated from that one hand-edited file, and almost
 * every field in it is a reference to something declared elsewhere: a widget id,
 * a section id, a key of the `icons` map, a tint name. None of those references
 * are checked by the compiler, because they are all plain `string`.
 *
 * These tests check the *structure*, never the placeholder values — the text,
 * numbers and links in `profile.ts` are meant to be replaced.
 */

import { describe, expect, it } from 'vitest'
import { dock, pages, profile, sections, widgets } from '../src/data/profile'
import { icons } from '../src/data/icons'
import {
  describeSection,
  duplicates,
  expectNoProblems,
  hrefUsages,
  iconUsages,
  reachableSectionIds,
  suggestions,
} from './support/invariants'

const PROFILE = 'src/data/profile.ts'

/**
 * Sections that are deliberately not placed on any home screen page, and so are
 * only reachable through their deep link (`/#some-id`). Add an id here to opt it
 * out of the reachability test below — and nothing else, since an id listed
 * here that does not exist is itself reported as a problem.
 */
const INTENTIONALLY_UNLISTED: readonly string[] = []

const sectionIds = sections.map((section) => section.id)
const widgetIds = widgets.map((widget) => widget.id)
const iconNames = Object.keys(icons)

/* ── 1. Home screen layout resolves ─────────────────────────────────────── */

describe('home screen pages', () => {
  it('is not empty', () => {
    expect(pages.length, `${PROFILE} declares no pages, so the home screen renders blank`)
      .toBeGreaterThan(0)
  })

  it('places only app ids that resolve to a section', () => {
    const problems: string[] = []

    pages.forEach((page, index) => {
      page.apps.forEach((id) => {
        if (!sectionIds.includes(id)) {
          problems.push(
            `pages[${index}].apps references unknown section '${id}' — no section has that id, ` +
              `so the icon is silently dropped from the home screen.${suggestions(sectionIds, id)}`,
          )
        }
      })
    })

    expectNoProblems(problems, `${PROFILE} (pages → sections)`)
  })

  it('places only widget ids that resolve to a widget', () => {
    const problems: string[] = []

    pages.forEach((page, index) => {
      page.widgets.forEach((id) => {
        if (!widgetIds.includes(id)) {
          problems.push(
            `pages[${index}].widgets references unknown widget '${id}' — no widget has that id, ` +
              `so nothing is rendered in its place.${suggestions(widgetIds, id)}`,
          )
        }
      })
    })

    expectNoProblems(problems, `${PROFILE} (pages → widgets)`)
  })

  it('never places the same app or widget twice', () => {
    const problems: string[] = []
    const placedApps = pages.flatMap((page) => page.apps)
    const placedWidgets = pages.flatMap((page) => page.widgets)

    for (const id of duplicates(placedApps, (id) => id)) {
      problems.push(
        `app '${id}' is placed on more than one page (or twice on one page), ` +
          `so the same icon appears in two places`,
      )
    }

    for (const id of duplicates(placedWidgets, (id) => id)) {
      problems.push(`widget '${id}' is placed on more than one page, so it renders twice`)
    }

    expectNoProblems(problems, `${PROFILE} (pages)`)
  })
})

/* ── 2. Ids are unique ──────────────────────────────────────────────────── */

describe('ids', () => {
  it('are unique across sections', () => {
    const problems = duplicates(sections, (section) => section.id).map(
      (id) =>
        `section id '${id}' is used more than once — only the first is ever opened, ` +
          `and the deep link /#${id} is ambiguous`,
    )

    expectNoProblems(problems, `${PROFILE} (sections)`)
  })

  it('are unique across widgets', () => {
    const problems = duplicates(widgets, (widget) => widget.id).map(
      (id) => `widget id '${id}' is used more than once — only the first is ever rendered`,
    )

    expectNoProblems(problems, `${PROFILE} (widgets)`)
  })

  it('are URL-fragment safe, since each section id becomes a deep link', () => {
    const problems = sections
      .filter((section) => !/^[a-z0-9][a-z0-9-]*$/.test(section.id))
      .map(
        (section) =>
          `section id '${section.id}' is not fragment-safe — App.vue reads ` +
            `window.location.hash to open a section, so ids should be lowercase ` +
            `letters, digits and hyphens only`,
      )

    expectNoProblems(problems, `${PROFILE} (sections)`)
  })
})

/* ── 3. Icons resolve ───────────────────────────────────────────────────── */

describe('icons', () => {
  it('are all keys of the icons map', () => {
    const problems = iconUsages()
      .filter((usage) => !Object.prototype.hasOwnProperty.call(icons, usage.value))
      .map(
        (usage) =>
          `${usage.where} references unknown icon '${usage.value}' — Glyph.vue falls back to ` +
            `the 'link' glyph, so it renders a wrong icon rather than failing.` +
            suggestions(iconNames, usage.value),
      )

    expectNoProblems(problems, `${PROFILE} (icon names → src/data/icons.ts)`)
  })

  it('all resolve to a non-empty SVG path', () => {
    const problems = Object.entries(icons)
      .filter(([, path]) => !/^[Mm]/.test(path.trim()))
      .map(
        ([name, path]) =>
          `icon '${name}' is not a valid SVG path — it must start with a moveto ` +
            `command (M or m), got '${path.slice(0, 20)}'`,
      )

    expectNoProblems(problems, 'src/data/icons.ts')
  })
})

/* ── 4. Every section is reachable ──────────────────────────────────────── */

describe('reachability', () => {
  /*
   * This FAILS rather than warns. A section that sits on no page is invisible:
   * the only other way in is the /#id deep link, which you can only use if you
   * already know the id, and nothing in the UI ever produces that link. For a
   * CV, an invisible section is a lost job application, and a `console.warn`
   * in a test run is a warning nobody reads. The INTENTIONALLY_UNLISTED escape
   * hatch above covers the rare deliberate case.
   */
  it('places every section on a page (or opens it from a placed widget)', () => {
    const reachable = reachableSectionIds()
    const problems: string[] = []

    for (const section of sections) {
      if (reachable.has(section.id)) continue
      if (INTENTIONALLY_UNLISTED.includes(section.id)) continue

      problems.push(
        `section '${section.id}' ('${section.name}') appears on no page — add it to a ` +
          `pages[].apps array, or add '${section.id}' to INTENTIONALLY_UNLISTED in this ` +
          `test file if it is meant to be reachable only via the /#${section.id} deep link`,
      )
    }

    expectNoProblems(problems, `${PROFILE} (sections → pages)`)
  })

  it('has no stale entries in INTENTIONALLY_UNLISTED', () => {
    const problems = INTENTIONALLY_UNLISTED.filter((id) => !sectionIds.includes(id)).map(
      (id) =>
        `INTENTIONALLY_UNLISTED names '${id}', but no section has that id — ` +
          `remove it from this test file`,
    )

    expectNoProblems(problems, 'tests/profile-data.spec.ts')
  })
})

/* ── 5. Widgets ─────────────────────────────────────────────────────────── */

describe('widgets', () => {
  it('open a section that exists', () => {
    const problems = widgets
      .filter((widget) => widget.kind === 'profile' && !sectionIds.includes(widget.opens))
      .map((widget) => {
        const opens = widget.kind === 'profile' ? widget.opens : ''
        return (
          `widget '${widget.id}' opens unknown section '${opens}' — tapping it does ` +
            `nothing at all.${suggestions(sectionIds, opens)}`
        )
      })

    expectNoProblems(problems, `${PROFILE} (widgets → sections)`)
  })

  it('have a label and, for stat widgets, a caption', () => {
    const problems: string[] = []

    for (const widget of widgets) {
      if (!widget.label.trim()) {
        problems.push(`widget '${widget.id}' has an empty label`)
      }
      // Deliberately no assertion on a stat widget's `value`: that field is
      // optional, because real contribution data may supply the number instead.
      // A stat widget's caption is optional and derived: HomeWidget.vue builds
      // it from the contribution data so the words always match the figure, and
      // renders no statistic at all when there is no data. Only reject a
      // caption that is present but blank, which would render as a bare number.
      if (widget.kind === 'stat' && widget.caption !== undefined && !widget.caption.trim()) {
        problems.push(`widget '${widget.id}' has a blank caption, so the stat reads as a bare number`)
      }
    }

    expectNoProblems(problems, `${PROFILE} (widgets)`)
  })
})

/* ── 6. Links ───────────────────────────────────────────────────────────── */

describe('hrefs', () => {
  const SHAPES: { label: string; matches: (href: string) => boolean }[] = [
    {
      label: 'absolute http(s) URL',
      matches: (href) => {
        if (!/^https?:\/\//i.test(href)) return false
        try {
          return new URL(href).hostname.length > 0
        } catch {
          return false
        }
      },
    },
    { label: 'mailto: address', matches: (href) => /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href) },
    { label: 'tel: number', matches: (href) => /^tel:\+?[0-9\s().-]{4,}$/.test(href) },
    // Root-relative, but not protocol-relative: '//evil.com' is a different host.
    { label: 'root-relative path', matches: (href) => /^\/(?!\/)\S*$/.test(href) },
  // './file' resolves against the deployed base, so it survives being served
  // from a repo sub-path such as /Portfolio/ — where a root-relative '/file'
  // would 404. Bare 'file' is still rejected: it resolves against the current
  // page, which changes as you navigate.
  { label: 'explicitly relative path', matches: (href) => /^\.\/\S+$/.test(href) },
  ]

  it('are non-empty', () => {
    const problems = hrefUsages()
      .filter((usage) => usage.value.trim() === '')
      .map(
        (usage) =>
          `${usage.where} has an empty href — it renders as a link that goes nowhere. ` +
            `Remove the field entirely if there is no link`,
      )

    expectNoProblems(problems, `${PROFILE} (hrefs)`)
  })

  it('are an absolute URL, a mailto:/tel: URI, or a relative path', () => {
    const problems = hrefUsages()
      .filter((usage) => usage.value.trim() !== '')
      .filter((usage) => !SHAPES.some((shape) => shape.matches(usage.value)))
      .map(
        (usage) =>
          `${usage.where} has href '${usage.value}', which is none of: ` +
            `${SHAPES.map((shape) => shape.label).join(', ')}. ` +
            `A bare path like 'cv.pdf' or 'example.com' resolves against the current ` +
            `page and usually 404s`,
      )

    expectNoProblems(problems, `${PROFILE} (hrefs)`)
  })

  it('never leave a placeholder scheme like "http://" or a bare "#"', () => {
    const problems = hrefUsages()
      .filter((usage) => /^(https?:\/\/)$|^#$/.test(usage.value.trim()))
      .map((usage) => `${usage.where} still holds the placeholder href '${usage.value}'`)

    expectNoProblems(problems, `${PROFILE} (hrefs)`)
  })
})

/* ── 7. Section content matches its type discriminator ──────────────────── */

describe('section content', () => {
  it('matches the type discriminator and is non-empty', () => {
    const problems: string[] = []

    for (const section of sections) {
      const at = describeSection(section)

      for (const [field, value] of [
        ['name', section.name],
        ['subtitle', section.subtitle],
        ['icon', section.icon],
      ] as const) {
        if (!value.trim()) problems.push(`${at} has an empty '${field}'`)
      }

      switch (section.type) {
        case 'text': {
          if (section.body.length === 0) {
            problems.push(`${at} has an empty 'body' array, so the sheet opens blank`)
          }
          section.body.forEach((paragraph, i) => {
            if (!paragraph.trim()) problems.push(`${at} has an empty paragraph at body[${i}]`)
          })
          for (const fact of section.facts ?? []) {
            if (!fact.label.trim() || !fact.value.trim()) {
              problems.push(`${at} has a fact with an empty label or value ('${fact.label}')`)
            }
          }
          for (const action of section.actions ?? []) {
            if (!action.label.trim()) problems.push(`${at} has an action with an empty label`)
          }
          break
        }

        case 'timeline': {
          if (section.items.length === 0) {
            problems.push(`${at} has an empty 'items' array, so the sheet opens blank`)
          }
          section.items.forEach((item, i) => {
            for (const [field, value] of [
              ['title', item.title],
              ['subtitle', item.subtitle],
              ['period', item.period],
              ['description', item.description],
            ] as const) {
              if (!value.trim()) problems.push(`${at} items[${i}] has an empty '${field}'`)
            }
            for (const tag of item.tags ?? []) {
              if (!tag.trim()) problems.push(`${at} items[${i}] has an empty tag`)
            }
          })
          break
        }

        case 'tags': {
          if (section.groups.length === 0) {
            problems.push(`${at} has an empty 'groups' array, so the sheet opens blank`)
          }
          section.groups.forEach((group, i) => {
            if (!group.title.trim()) problems.push(`${at} groups[${i}] has an empty title`)
            if (group.items.length === 0) {
              problems.push(`${at} group '${group.title}' has no items, so it renders as a bare heading`)
            }
            for (const item of group.items) {
              if (!item.trim()) problems.push(`${at} group '${group.title}' has an empty item`)
            }
          })
          break
        }

        case 'cards': {
          if (section.items.length === 0) {
            problems.push(`${at} has an empty 'items' array, so the sheet opens blank`)
          }
          section.items.forEach((item, i) => {
            for (const [field, value] of [
              ['title', item.title],
              ['subtitle', item.subtitle],
              ['description', item.description],
            ] as const) {
              if (!value.trim()) problems.push(`${at} items[${i}] has an empty '${field}'`)
            }
          })
          break
        }

        case 'quotes': {
          if (section.items.length === 0) {
            problems.push(`${at} has an empty 'items' array, so the sheet opens blank`)
          }
          section.items.forEach((item, i) => {
            for (const [field, value] of [
              ['quote', item.quote],
              ['author', item.author],
              ['role', item.role],
            ] as const) {
              if (!value.trim()) problems.push(`${at} items[${i}] has an empty '${field}'`)
            }
          })
          break
        }

        case 'links': {
          if (section.items.length === 0) {
            problems.push(`${at} has an empty 'items' array, so the folder opens blank`)
          }
          section.items.forEach((item, i) => {
            if (!item.label.trim()) problems.push(`${at} items[${i}] has an empty 'label'`)
          })
          break
        }

        default: {
          // Exhaustiveness guard: adding a new member to the `Section` union in
          // src/data/types.ts without a case above fails to type-check here.
          const unhandled: never = section
          problems.push(`unhandled section type: ${JSON.stringify(unhandled)}`)
        }
      }
    }

    expectNoProblems(problems, `${PROFILE} (section content)`)
  })

  it('is folder-shaped only when it really is a folder of links', () => {
    const problems = sections
      .filter((section) => section.isFolder && section.type !== 'links')
      .map(
        (section) =>
          `${describeSection(section)} sets isFolder: true, but a folder icon draws a ` +
            `mini grid of its links' tints and only a 'links' section has any — ` +
            `the icon renders empty`,
      )

    expectNoProblems(problems, `${PROFILE} (sections)`)
  })
})

/* ── 8. Vue :key uniqueness ─────────────────────────────────────────────── */

/*
 * The templates key their v-for loops on content, not an index: Dock.vue keys on
 * `item.label`, AppSheet.vue on a card's `title`, a quote's `author`, a link's
 * `label`, a tag's own text, and a timeline entry's `title + period`. Duplicate
 * keys make Vue reuse the wrong DOM node and log a dev-only warning that never
 * appears in a production build.
 */
describe('v-for keys stay unique', () => {
  it('across dock items', () => {
    const problems = duplicates(dock, (item) => item.label).map(
      (label) => `two dock items are both labelled '${label}'; Dock.vue keys its v-for on the label`,
    )

    expectNoProblems(problems, `${PROFILE} (dock)`)
  })

  it('within every section', () => {
    const problems: string[] = []

    for (const section of sections) {
      const at = describeSection(section)

      switch (section.type) {
        case 'text': {
          for (const label of duplicates(section.facts ?? [], (fact) => fact.label)) {
            problems.push(`${at} has two facts labelled '${label}'`)
          }
          for (const href of duplicates(section.actions ?? [], (action) => action.href)) {
            problems.push(`${at} has two actions pointing at '${href}'`)
          }
          break
        }
        case 'timeline': {
          for (const key of duplicates(section.items, (item) => `${item.title} · ${item.period}`)) {
            problems.push(`${at} has two entries with the same title and period: '${key}'`)
          }
          section.items.forEach((item, i) => {
            for (const tag of duplicates(item.tags ?? [], (tag) => tag)) {
              problems.push(`${at} items[${i}] repeats the tag '${tag}'`)
            }
          })
          break
        }
        case 'tags': {
          for (const title of duplicates(section.groups, (group) => group.title)) {
            problems.push(`${at} has two groups titled '${title}'`)
          }
          for (const group of section.groups) {
            for (const item of duplicates(group.items, (item) => item)) {
              problems.push(`${at} group '${group.title}' repeats '${item}'`)
            }
          }
          break
        }
        case 'cards': {
          for (const title of duplicates(section.items, (item) => item.title)) {
            problems.push(`${at} has two cards titled '${title}'`)
          }
          break
        }
        case 'quotes': {
          for (const author of duplicates(section.items, (item) => item.author)) {
            problems.push(`${at} has two quotes attributed to '${author}'`)
          }
          break
        }
        case 'links': {
          for (const label of duplicates(section.items, (item) => item.label)) {
            problems.push(`${at} has two links labelled '${label}'`)
          }
          break
        }
      }
    }

    expectNoProblems(problems, `${PROFILE} (section content)`)
  })
})

/* ── 9. Profile and dock ────────────────────────────────────────────────── */

describe('profile', () => {
  it('has the fields the lock screen and About widget render', () => {
    const problems: string[] = []

    for (const [field, value] of [
      ['name', profile.name],
      ['role', profile.role],
      ['initials', profile.initials],
      ['location', profile.location],
      ['timeZone', profile.timeZone],
      ['lockScreenNote', profile.lockScreenNote],
    ] as const) {
      if (!value.trim()) problems.push(`profile.${field} is empty, and it is rendered on screen`)
    }

    expectNoProblems(problems, PROFILE)
  })

  it('has initials short enough for the avatar circle', () => {
    expect(
      profile.initials.length,
      `profile.initials is '${profile.initials}' (${profile.initials.length} characters). ` +
        `It is drawn inside a small circle when no avatar image is set; more than ` +
        `3 characters overflows it.`,
    ).toBeLessThanOrEqual(3)
  })

  it('has a time zone the live clock can format', () => {
    // An unknown zone makes Intl.DateTimeFormat throw a RangeError, which blanks
    // both the status-bar clock and the About widget.
    expect(
      () => new Intl.DateTimeFormat('en-US', { timeZone: profile.timeZone }),
      `profile.timeZone is '${profile.timeZone}', which is not an IANA time zone. ` +
        `Use a 'Region/City' name such as 'Asia/Tokyo' or 'Europe/Berlin'.`,
    ).not.toThrow()
  })
})

describe('dock', () => {
  it('is not empty', () => {
    expect(dock.length, `${PROFILE} declares no dock items, so the dock renders as an empty bar`)
      .toBeGreaterThan(0)
  })

  it('fits inside the iPhone frame', () => {
    // Dock.vue lays its tiles out with `grid-auto-flow: column` and no wrapping:
    // 4 tiles are 4 × 58px + 3 × 20px gap + 28px padding = 320px, inside the
    // 390px frame. A fifth adds 78px and overflows it.
    expect(
      dock.length,
      `${PROFILE} declares ${dock.length} dock items. Dock.vue never wraps, so more ` +
        `than 4 overflow the 390px iPhone frame.`,
    ).toBeLessThanOrEqual(4)
  })
})
