export type Tint =
  | 'blue' | 'indigo' | 'violet' | 'green' | 'orange'
  | 'amber' | 'yellow' | 'rose' | 'cyan' | 'slate'

export interface Profile {
  name: string
  role: string
  initials: string
  avatar: string
  location: string
  /** GitHub login. Used by scripts/sync-github-contributions.mjs. */
  githubUser: string
  timeZone: string
  openToWork: boolean
  lockScreenNote: string
}

export interface DockItem {
  label: string
  icon: string
  tint: Tint
  href: string
}

/** One day of real contribution data, exactly as GitHub reported it. */
export interface ContributionDay {
  /** Calendar date in ISO form, e.g. '2026-03-14'. */
  date: string
  /** How many contributions GitHub counted on that date. */
  count: number
}

export type Widget =
  | { id: string; kind: 'profile'; label: string; opens: string }
  | {
      id: string
      kind: 'stat'
      label: string
      href?: string
      /**
       * Real, per-day contribution data. The widget draws a contribution grid
       * only when this is present, and the headline figure is the sum of
       * `count` over these days - never a number typed by hand. Generate it
       * with `npm run sync:github`, which writes contributions.generated.ts.
       * Leave it out and the widget shows a plain link instead of any statistic.
       */
      contributions?: ContributionDay[]
      /**
       * Show only the most recent N days of `contributions`. A full year is
       * ~53 columns in a tile this size, which is too fine to read; ~26 weeks
       * gives each day roughly twice the width. The headline figure and the
       * caption follow the window, so the number always describes exactly the
       * days drawn. Omit to show everything.
       */
      windowDays?: number
      /**
       * Optional caption under the total. Defaults to an honest description of
       * how many days of data are shown. Only rendered with `contributions`.
       */
      caption?: string
    }

export interface TimelineItem {
  title: string
  subtitle: string
  period: string
  description: string
  tags?: string[]
}

export interface CardItem {
  title: string
  subtitle: string
  description: string
  href?: string
  tags?: string[]
}

export interface QuoteItem {
  quote: string
  author: string
  role: string
}

export interface LinkItem {
  label: string
  href: string
  icon: string
  tint: Tint
}

export interface Fact {
  label: string
  value: string
}

export interface Action {
  label: string
  href: string
}

interface SectionBase {
  id: string
  name: string
  subtitle: string
  icon: string
  tint: Tint
  /** Draws the icon as a folder (mini grid) instead of a glyph. */
  isFolder?: boolean
}

export type Section = SectionBase &
  (
    | { type: 'text'; body: string[]; facts?: Fact[]; actions?: Action[] }
    | { type: 'timeline'; items: TimelineItem[] }
    | { type: 'tags'; groups: { title: string; items: string[] }[] }
    | { type: 'cards'; items: CardItem[] }
    | { type: 'quotes'; items: QuoteItem[] }
    | { type: 'links'; items: LinkItem[] }
  )

export interface HomePage {
  widgets: string[]
  apps: string[]
}

export type DeviceId = 'iphone' | 'ipad'
