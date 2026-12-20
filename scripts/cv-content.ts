/**
 * ─────────────────────────────────────────────────────────────
 *  Static (no-JavaScript) rendering of the CV.
 *
 *  Everything here is a pure function of the data in
 *  `src/data/profile.ts`. It is imported by `vite.config.ts`,
 *  which runs it at build time to:
 *    1. produce the <meta> tags (Open Graph / Twitter card),
 *    2. render a readable HTML CV into <div id="app">, so that
 *       crawlers and no-JS visitors get real content,
 *    3. emit a standalone plain page at /cv.html,
 *    4. emit the Open Graph preview image at /og.svg.
 *
 *  There is nothing browser- or Node-specific in this file, so
 *  it needs no dependencies and no extra build tooling.
 * ─────────────────────────────────────────────────────────────
 */

import { dock, profile, sections, widgets } from '../src/data/profile'
import type { Section } from '../src/data/types'

/* ── escaping ──────────────────────────────────────────────── */

/** Escape text for use in HTML element content. */
export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Escape text for use inside a double-quoted HTML attribute. */
const attr = esc

/* ── derived profile values ────────────────────────────────── */

/** "Your Name — Frontend Engineer" */
export function pageTitle(): string {
  return `${profile.name} — ${profile.role}`
}

/**
 * A one-sentence description for search results and link previews.
 * Built from the role, the location and the opening line of the
 * first `text` section (usually "About me") so that it stays
 * truthful when the user edits their own data.
 */
export function pageDescription(): string {
  const intro = sections.find((s): s is Extract<Section, { type: 'text' }> => s.type === 'text')
  const lead = intro?.body[0] ?? ''
  const head = `${profile.role} in ${profile.location}.`
  const text = lead ? `${head} ${lead}` : `${head} ${profile.name}'s portfolio and CV.`
  return text.length > 200 ? `${text.slice(0, 197).trimEnd()}...` : text
}

/* ── <head> tags ───────────────────────────────────────────── */

export interface MetaTag {
  tag: 'meta' | 'link'
  attrs: Record<string, string>
}

/**
 * Open Graph + Twitter card tags, driven entirely by `profile`.
 *
 * `siteUrl` must be absolute: crawlers do not resolve relative
 * `og:image` / `og:url` values.
 */
export function metaTags(siteUrl: string, ogImage: string): MetaTag[] {
  const base = siteUrl.replace(/\/+$/, '')
  const url = `${base}/`
  const image = `${base}/${ogImage.replace(/^\/+/, '')}`
  const title = pageTitle()
  const description = pageDescription()

  return [
    { tag: 'link', attrs: { rel: 'canonical', href: url } },

    // Open Graph (Facebook, LinkedIn, Slack, Discord, iMessage…)
    { tag: 'meta', attrs: { property: 'og:type', content: 'profile' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: profile.name } },
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:url', content: url } },
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    {
      tag: 'meta',
      attrs: { property: 'og:image:alt', content: `${profile.name}, ${profile.role}` },
    },
    { tag: 'meta', attrs: { property: 'og:locale', content: 'en_US' } },
    { tag: 'meta', attrs: { property: 'profile:first_name', content: profile.name.split(' ')[0] ?? '' } },

    // Twitter / X
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
    {
      tag: 'meta',
      attrs: { name: 'twitter:image:alt', content: `${profile.name}, ${profile.role}` },
    },

    // Generic
    { tag: 'meta', attrs: { name: 'author', content: profile.name } },
    { tag: 'meta', attrs: { name: 'robots', content: 'index, follow' } },
  ]
}

/** Serialise the tags above into plain HTML (used for /cv.html). */
export function metaTagsHtml(siteUrl: string, ogImage: string): string {
  return metaTags(siteUrl, ogImage)
    .map((t) => {
      const attrs = Object.entries(t.attrs)
        .map(([k, v]) => `${k}="${attr(v)}"`)
        .join(' ')
      return `    <${t.tag} ${attrs} />`
    })
    .join('\n')
}

/* ── section rendering ─────────────────────────────────────── */

function tagList(tags: string[] | undefined): string {
  if (!tags || tags.length === 0) return ''
  return `<p class="cv-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join(' ')}</p>`
}

function link(label: string, href: string): string {
  const external = /^https?:/i.test(href)
  const rel = external ? ' rel="noopener noreferrer"' : ''
  return `<a href="${attr(relative(href))}"${rel}>${esc(label)}</a>`
}

/**
 * Turn a root-relative href such as `/cv.pdf` into `./cv.pdf`.
 *
 * `vite.config.ts` uses `base: './'` so the site also works from a
 * repo sub-path (`/Portfolio/`). A bare `/cv.pdf` would escape that
 * sub-path and 404, so the static pages — which sit at the site
 * root next to the asset — link relatively instead.
 */
function relative(href: string): string {
  return /^\/[^/]/.test(href) ? `.${href}` : href
}

/**
 * Render one section's body.
 *
 * Every member of the `Section` union has a case here. If you add
 * a new section `type` to `src/data/types.ts`, add it here too —
 * the type-level check at the bottom of this file will fail the
 * build until you do.
 */
function sectionBody(section: Section): string {
  switch (section.type) {
    case 'text': {
      const paragraphs = section.body.map((p) => `<p>${esc(p)}</p>`).join('\n      ')
      const facts = section.facts?.length
        ? `<dl class="cv-facts">\n        ${section.facts
            .map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`)
            .join('\n        ')}\n      </dl>`
        : ''
      const actions = section.actions?.length
        ? `<ul class="cv-actions">\n        ${section.actions
            .map((a) => `<li>${link(a.label, a.href)}</li>`)
            .join('\n        ')}\n      </ul>`
        : ''
      return [paragraphs, facts, actions].filter(Boolean).join('\n      ')
    }

    case 'timeline': {
      return `<ol class="cv-timeline">\n        ${section.items
        .map((item) =>
          [
            `<li>`,
            `          <h3>${esc(item.title)}</h3>`,
            `          <p class="cv-meta">${esc(item.subtitle)} · ${esc(item.period)}</p>`,
            `          <p>${esc(item.description)}</p>`,
            tagList(item.tags) && `          ${tagList(item.tags)}`,
            `        </li>`,
          ]
            .filter(Boolean)
            .join('\n'),
        )
        .join('\n        ')}\n      </ol>`
    }

    case 'tags': {
      return section.groups
        .map(
          (group) =>
            `<h3>${esc(group.title)}</h3>\n      <ul class="cv-chips">${group.items
              .map((i) => `<li>${esc(i)}</li>`)
              .join('')}</ul>`,
        )
        .join('\n      ')
    }

    case 'cards': {
      return `<ul class="cv-cards">\n        ${section.items
        .map((item) => {
          const heading = item.href
            ? `<h3>${link(item.title, item.href)}</h3>`
            : `<h3>${esc(item.title)}</h3>`
          return [
            `<li>`,
            `          ${heading}`,
            `          <p class="cv-meta">${esc(item.subtitle)}</p>`,
            `          <p>${esc(item.description)}</p>`,
            tagList(item.tags) && `          ${tagList(item.tags)}`,
            `        </li>`,
          ]
            .filter(Boolean)
            .join('\n')
        })
        .join('\n        ')}\n      </ul>`
    }

    case 'quotes': {
      return section.items
        .map(
          (q) =>
            `<figure class="cv-quote">\n        <blockquote><p>${esc(q.quote)}</p></blockquote>\n` +
            `        <figcaption>${esc(q.author)} — ${esc(q.role)}</figcaption>\n      </figure>`,
        )
        .join('\n      ')
    }

    case 'links': {
      return `<ul class="cv-links">\n        ${section.items
        .map((l) => `<li>${link(l.label, l.href)}</li>`)
        .join('\n        ')}\n      </ul>`
    }

    default: {
      // Unknown section type: still emit something rather than
      // silently dropping the whole section.
      return '<p class="cv-meta">(no static view for this section yet)</p>'
    }
  }
}

function renderSection(section: Section): string {
  return (
    `    <section id="cv-${attr(section.id)}" class="cv-section">\n` +
    `      <h2>${esc(section.name)}</h2>\n` +
    `      <p class="cv-subtitle">${esc(section.subtitle)}</p>\n` +
    `      ${sectionBody(section)}\n` +
    `    </section>`
  )
}

/* ── whole-document pieces ─────────────────────────────────── */

function header(): string {
  const availability = profile.openToWork
    ? `<p class="cv-badge">Open to work</p>`
    : ''
  const note = profile.lockScreenNote ? `<p>${esc(profile.lockScreenNote)}</p>` : ''
  const contact = dock.length
    ? `<ul class="cv-links">\n        ${dock
        .map((d) => `<li>${link(d.label, d.href)}</li>`)
        .join('\n        ')}\n      </ul>`
    : ''
  // Mirrors HomeWidget.vue: a figure appears only when real per-day data backs
  // it, and it is the sum of that data. With no data, the link alone — the
  // static page must not claim a statistic the component refuses to show.
  const grouped = new Intl.NumberFormat('en-US')
  const highlights = widgets
    .filter((w): w is Extract<typeof w, { kind: 'stat' }> => w.kind === 'stat')
    .map((w) => {
      const days = w.contributions ?? []
      const label = w.href ? link(w.label, w.href) : esc(w.label)
      if (!days.length) return `<li>${label}</li>`
      const total = days.reduce((sum, day) => sum + day.count, 0)
      const caption =
        w.caption ?? `contributions, ${days.length} ${days.length === 1 ? 'day' : 'days'}`
      return `<li><strong>${esc(grouped.format(total))}</strong> ${esc(caption)} — ${label}</li>`
    })
    .join('\n        ')

  return (
    `    <header class="cv-header">\n` +
    `      <h1>${esc(profile.name)}</h1>\n` +
    `      <p class="cv-subtitle">${esc(profile.role)} · ${esc(profile.location)}</p>\n` +
    `      ${availability}\n` +
    `      ${note}\n` +
    `      ${contact}\n` +
    (highlights ? `      <ul class="cv-highlights">\n        ${highlights}\n      </ul>\n` : '') +
    `    </header>`
  )
}

/**
 * The CV as semantic HTML. Injected into <div id="app"> so that it
 * is in the served markup; Vue wipes it when it mounts.
 */
export function renderStaticCv(): string {
  return (
    `\n  <main id="static-cv" class="cv">\n` +
    `${header()}\n` +
    `${sections.map(renderSection).join('\n')}\n` +
    `    <footer class="cv-footer">\n` +
    `      <p>This is the plain-text version. <a href="cv.html">Open the readable CV page</a>, or enable JavaScript for the interactive home screen.</p>\n` +
    `    </footer>\n` +
    `  </main>\n`
  )
}

/** Minimal, readable styling for the standalone /cv.html page. */
const standaloneCss = `
    :root { color-scheme: light dark; --fg: #16181d; --dim: #5b6170; --bg: #ffffff; --line: #e3e5ea; --accent: #2f6bff; }
    @media (prefers-color-scheme: dark) {
      :root { --fg: #e9eaf0; --dim: #a0a6b4; --bg: #0f1116; --line: #262a33; --accent: #8ab4ff; }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0 auto; padding: 3rem 1.25rem 5rem; max-width: 46rem;
      background: var(--bg); color: var(--fg); line-height: 1.6;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    h1 { font-size: 2rem; line-height: 1.2; margin: 0 0 .25rem; }
    h2 { font-size: 1.25rem; margin: 2.75rem 0 .25rem; padding-top: 1.5rem; border-top: 1px solid var(--line); }
    h3 { font-size: 1rem; margin: 1.5rem 0 .2rem; }
    p { margin: .6rem 0; }
    a { color: var(--accent); }
    ul, ol, dl { margin: .6rem 0; padding-left: 1.2rem; }
    .cv-subtitle, .cv-meta { color: var(--dim); margin: .15rem 0 .5rem; }
    .cv-badge { display: inline-block; margin: .5rem 0; padding: .15rem .6rem; border: 1px solid var(--line); border-radius: 999px; font-size: .85rem; color: var(--dim); }
    .cv-links, .cv-actions, .cv-highlights, .cv-chips, .cv-cards, .cv-timeline { list-style: none; padding-left: 0; }
    .cv-links li, .cv-chips li { display: inline-block; margin: 0 .75rem .35rem 0; }
    .cv-chips li { padding: .1rem .55rem; border: 1px solid var(--line); border-radius: 999px; font-size: .85rem; }
    .cv-timeline li, .cv-cards li { margin-bottom: 1.5rem; }
    .cv-facts { display: grid; grid-template-columns: auto 1fr; gap: .25rem 1rem; padding-left: 0; }
    .cv-facts dt { color: var(--dim); }
    .cv-facts dd { margin: 0; }
    .cv-tags { color: var(--dim); font-size: .85rem; }
    .cv-tags span::after { content: ' · '; }
    .cv-tags span:last-child::after { content: ''; }
    .cv-quote { margin: 1.25rem 0; padding-left: 1rem; border-left: 3px solid var(--line); }
    .cv-quote blockquote { margin: 0; }
    .cv-quote figcaption { color: var(--dim); font-size: .9rem; }
    .cv-footer { margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid var(--line); color: var(--dim); font-size: .9rem; }
    @media print { body { max-width: none; } a { color: inherit; } h2 { break-after: avoid; } }
`

/** The standalone "just let me read the CV" page, emitted as /cv.html. */
export function renderStandalonePage(siteUrl: string, ogImage: string): string {
  const body = renderStaticCv()
    // The standalone page is the canonical plain view; drop the
    // self-referential footer link and point back at the app.
    .replace(
      /<footer class="cv-footer">[\s\S]*?<\/footer>/,
      () =>
        `<footer class="cv-footer">\n      <p><a href="./">Back to the interactive home screen</a></p>\n    </footer>`,
    )

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(pageTitle())} — CV</title>
    <meta name="description" content="${attr(pageDescription())}" />
    <meta name="theme-color" content="#0b0b12" />
${metaTagsHtml(siteUrl, ogImage)}
    <style>${standaloneCss}    </style>
  </head>
  <body>${body}</body>
</html>
`
}

/* ── Open Graph preview image ──────────────────────────────── */

/**
 * A 1200x630 Open Graph card, generated from `profile`.
 *
 * SVG keeps this dependency-free. Some crawlers (notably X and
 * LinkedIn) only render raster images — if you want a guaranteed
 * thumbnail everywhere, drop a 1200x630 `og.png` into `public/`
 * and set `OG_IMAGE` in `vite.config.ts` to `'og.png'`.
 */
export function renderOgImage(): string {
  const initials = profile.initials || profile.name.slice(0, 2).toUpperCase()
  const sub = [profile.role, profile.location].filter(Boolean).join(' · ')
  const badge = profile.openToWork ? 'Open to work' : 'Portfolio &amp; CV'

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${attr(
    `${profile.name}, ${profile.role}`,
  )}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#15172a"/>
      <stop offset="0.55" stop-color="#0d0e18"/>
      <stop offset="1" stop-color="#1b1430"/>
    </linearGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5aa9ff"/>
      <stop offset="1" stop-color="#2f6bff"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.12" r="0.6">
      <stop offset="0" stop-color="#6b8cff" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#6b8cff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">
    <rect x="96" y="150" width="150" height="150" rx="35" fill="url(#tile)"/>
    <text x="171" y="247" fill="#ffffff" font-size="62" font-weight="700" text-anchor="middle">${esc(
      initials,
    )}</text>
    <text x="96" y="400" fill="#f5f6fa" font-size="78" font-weight="700">${esc(profile.name)}</text>
    <text x="96" y="462" fill="#9aa3b8" font-size="38" font-weight="500">${esc(sub)}</text>
    <rect x="96" y="508" width="${badge.length * 17 + 44}" height="54" rx="27" fill="none" stroke="#3a4157" stroke-width="2"/>
    <text x="${96 + (badge.length * 17 + 44) / 2}" y="543" fill="#9aa3b8" font-size="25" text-anchor="middle">${badge}</text>
  </g>
</svg>
`
}

/* ── compile-time guard ────────────────────────────────────── */

/**
 * Fails typecheck if `Section` gains a `type` that `sectionBody`
 * above does not handle. If this errors, add the missing case.
 */
type Handled = 'text' | 'timeline' | 'tags' | 'cards' | 'quotes' | 'links'
type Unhandled = Exclude<Section['type'], Handled>
const _allSectionTypesHandled: Unhandled extends never ? true : Unhandled = true
void _allSectionTypesHandled
