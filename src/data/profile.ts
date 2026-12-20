/**
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE — it is the only file you need to change to
 *  turn this into your own portfolio. Everything on screen is
 *  generated from the values below.
 * ─────────────────────────────────────────────────────────────
 */

import type { DockItem, HomePage, Profile, Section, Widget } from './types'

/* ── 1. Who you are ─────────────────────────────────────────── */

export const profile: Profile = {
  name: 'Your Name',
  role: 'Frontend Engineer',
  initials: 'YN',
  // Drop a square photo in /public and set e.g. avatar: '/avatar.jpg'
  avatar: '',
  location: 'Tokyo',
  // IANA time zone — used for the live clock in the About widget.
  timeZone: 'Asia/Tokyo',
  openToWork: true,
  // Shown on the lock screen notification.
  lockScreenNote: 'Swipe up to see my work and CV.',
}

/* ── 2. The dock (always-visible contact links) ─────────────── */

export const dock: DockItem[] = [
  { label: 'Call', icon: 'phone', tint: 'green', href: 'tel:+810000000000' },
  { label: 'Email', icon: 'mail', tint: 'blue', href: 'mailto:you@example.com' },
  { label: 'GitHub', icon: 'github', tint: 'slate', href: 'https://github.com/yourname' },
  { label: 'LinkedIn', icon: 'linkedin', tint: 'indigo', href: 'https://linkedin.com/in/yourname' },
]

/* ── 3. Widgets on the first home screen ────────────────────── */

export const widgets: Widget[] = [
  { id: 'about', kind: 'profile', label: 'About me', opens: 'about' },
  {
    id: 'stats',
    kind: 'stat',
    label: 'GitHub',
    href: 'https://github.com/yourname',
    // No figures here on purpose. A CV must not show numbers you have not
    // measured, so with no `contributions` data below the widget shows the
    // GitHub mark and a "View my GitHub" link - no count, no graph.
    //
    // To show a REAL contribution graph, add your own per-day data, oldest
    // day first. The headline number is the sum of these counts, so it always
    // matches the graph:
    //
    //   contributions: [
    //     { date: '2026-01-01', count: 3 },
    //     { date: '2026-01-02', count: 0 },
    //     // ... one entry per day
    //   ],
    //
    // To pull it from GitHub instead of typing it, make a personal access
    // token (no scopes needed for public contributions), then run:
    //
    //   GITHUB_TOKEN=... GITHUB_USER=yourname \
    //     node scripts/fetch-github-contributions.mjs >> src/data/profile.ts
    //
    // and move the printed `contributions: [...]` array in here.
  },
]

/* ── 4. Sections — each one is an "app" icon that opens a sheet */

export const sections: Section[] = [
  {
    id: 'about',
    name: 'About me',
    subtitle: 'Hello 👋',
    icon: 'user',
    tint: 'blue',
    type: 'text',
    body: [
      'I build interfaces that feel fast and obvious. Most of my work is Vue and TypeScript on the front, with enough backend to be dangerous.',
      'I care about accessibility, small bundles and code that the next person can read. Before engineering I studied design, which still shows in how I work.',
      'Outside work I ride bikes badly and take photos of them.',
    ],
    facts: [
      { label: 'Based in', value: 'Tokyo, Japan' },
      { label: 'Experience', value: '6 years' },
      { label: 'Languages', value: 'Japanese, English' },
      { label: 'Focus', value: 'Vue, TypeScript, design systems' },
    ],
  },
  {
    id: 'experience',
    name: 'Experience',
    subtitle: '6 years shipping products',
    icon: 'briefcase',
    tint: 'indigo',
    type: 'timeline',
    items: [
      {
        title: 'Example Corp',
        subtitle: 'Senior Frontend Engineer',
        period: 'Apr 2023 — now',
        description:
          'Lead the design-system team. Migrated 40+ screens to Vue 3 and the Composition API, cut first-load JS by 38%, mentor three engineers.',
        tags: ['Vue 3', 'TypeScript', 'Vite', 'Design systems'],
      },
      {
        title: 'Studio Placeholder',
        subtitle: 'Frontend Engineer',
        period: 'Jun 2021 — Mar 2023',
        description:
          'Built client dashboards and marketing sites. Introduced end-to-end tests and a shared component library used across six projects.',
        tags: ['Nuxt', 'Pinia', 'Playwright'],
      },
      {
        title: 'First Job Inc.',
        subtitle: 'Junior Developer',
        period: 'Apr 2020 — May 2021',
        description:
          'Maintained a legacy jQuery storefront and gradually replaced it, page by page, with modern components.',
        tags: ['JavaScript', 'SCSS'],
      },
    ],
  },
  {
    id: 'skills',
    name: 'Skills',
    subtitle: 'What I reach for',
    icon: 'star',
    tint: 'orange',
    type: 'tags',
    groups: [
      { title: 'Core', items: ['Vue 3', 'TypeScript', 'JavaScript', 'HTML', 'CSS'] },
      { title: 'Ecosystem', items: ['Vite', 'Nuxt', 'Pinia', 'Vue Router', 'Vitest'] },
      { title: 'Design', items: ['Figma', 'Design tokens', 'Accessibility', 'Motion'] },
      { title: 'Also', items: ['Node.js', 'PostgreSQL', 'Docker', 'GitHub Actions'] },
    ],
  },
  {
    id: 'education',
    name: 'Education',
    subtitle: 'Where I learned it',
    icon: 'graduation',
    tint: 'green',
    type: 'timeline',
    items: [
      {
        title: 'Example University',
        subtitle: 'BSc Computer Science',
        period: '2016 — 2020',
        description: 'Thesis on interface latency and perceived performance.',
      },
      {
        title: 'Self-taught, ongoing',
        subtitle: 'Courses and certificates',
        period: '2020 — now',
        description: 'Accessibility fundamentals, advanced TypeScript, systems design.',
      },
    ],
  },
  {
    id: 'cv',
    name: 'CV',
    subtitle: 'The one-page version',
    icon: 'document',
    tint: 'violet',
    type: 'text',
    body: [
      'Prefer paper? Grab the PDF — it is the same story, one page, printer-friendly.',
    ],
    // public/cv.pdf is only a placeholder: it says so when you open it.
    // Replace that file with your real CV before you publish this site.
    actions: [{ label: 'Download CV (PDF)', href: './cv.pdf' }],
  },
  {
    id: 'projects',
    name: 'Projects',
    subtitle: 'Things I built',
    icon: 'folder',
    tint: 'amber',
    type: 'cards',
    items: [
      {
        title: 'Project One',
        subtitle: 'Vue 3 · Vite · IndexedDB',
        description:
          'An offline-first note app. Local-first sync, keyboard-driven, 40 kB of JavaScript.',
        href: 'https://github.com/yourname/project-one',
        tags: ['Vue', 'PWA'],
      },
      {
        title: 'Project Two',
        subtitle: 'Nuxt · Supabase',
        description:
          'A small booking tool for a local studio. Handles 300 bookings a month and has not fallen over yet.',
        href: 'https://github.com/yourname/project-two',
        tags: ['Nuxt', 'Postgres'],
      },
      {
        title: 'Project Three',
        subtitle: 'TypeScript library',
        description:
          'A tiny date-range picker with no dependencies. 1.2k downloads a week.',
        href: 'https://github.com/yourname/project-three',
        tags: ['Library', 'npm'],
      },
    ],
  },
  {
    id: 'testimonials',
    name: 'Kind words',
    subtitle: 'What colleagues say',
    icon: 'chat',
    tint: 'yellow',
    type: 'quotes',
    items: [
      {
        quote:
          'Took the messiest part of our codebase and made it the part nobody worries about any more.',
        author: 'A. Manager',
        role: 'Engineering Lead, Example Corp',
      },
      {
        quote: 'Reviews code like a friend and designs like someone who has used a computer.',
        author: 'B. Colleague',
        role: 'Product Designer',
      },
    ],
  },
  {
    id: 'links',
    name: 'Elsewhere',
    subtitle: 'Find me online',
    icon: 'link',
    tint: 'slate',
    type: 'links',
    isFolder: true,
    items: [
      { label: 'GitHub', href: 'https://github.com/yourname', icon: 'github', tint: 'slate' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/yourname', icon: 'linkedin', tint: 'indigo' },
      { label: 'Email', href: 'mailto:you@example.com', icon: 'mail', tint: 'blue' },
      { label: 'Website', href: 'https://example.com', icon: 'globe', tint: 'cyan' },
      { label: 'Writing', href: 'https://example.com/blog', icon: 'pen', tint: 'rose' },
      { label: 'Résumé', href: './cv.pdf', icon: 'document', tint: 'violet' },
    ],
  },
]

/* ── 5. Home screen layout — which icons sit on which page ──── */

export const pages: HomePage[] = [
  { widgets: ['about', 'stats'], apps: ['experience', 'skills', 'education', 'cv'] },
  { widgets: [], apps: ['about', 'projects', 'testimonials', 'links'] },
]
