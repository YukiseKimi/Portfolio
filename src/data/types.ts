export type Tint =
  | 'blue' | 'indigo' | 'violet' | 'green' | 'orange'
  | 'amber' | 'yellow' | 'rose' | 'cyan' | 'slate'

export interface Profile {
  name: string
  role: string
  initials: string
  avatar: string
  location: string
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

export type Widget =
  | { id: string; kind: 'profile'; label: string; opens: string }
  | { id: string; kind: 'stat'; label: string; value: string; caption: string; href?: string }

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
