# iOS-style portfolio

A personal portfolio and CV presented as an iPhone home screen: a lock screen you
swipe up, widgets, app icons that open each CV section as a sheet, a dock of
contact links, search, and an iPhone/iPad switcher.

Built with Vue 3 (`<script setup>`), TypeScript and Vite. No UI libraries.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the built files
```

## Make it yours

Everything on screen comes from **`src/data/profile.ts`**. You should not need to
touch any component.

| What | Where in `profile.ts` |
| --- | --- |
| Name, role, photo, location, time zone | `profile` |
| Contact icons in the dock | `dock` |
| The two widgets on page 1 | `widgets` |
| Each CV section (an app icon + its sheet) | `sections` |
| Which icons sit on which home page | `pages` |

### Adding a section

Append an entry to `sections` and list its `id` in `pages`. Each section picks a
layout with `type`:

- `text` — paragraphs, an optional facts grid and an optional button
- `timeline` — jobs or schools, with period and tags
- `tags` — grouped skill pills
- `cards` — projects, each optionally a link
- `quotes` — testimonials
- `links` — a link list; set `isFolder: true` to draw the icon as a folder

`icon` is a key from `src/data/icons.ts` (add your own 24×24 SVG path there) and
`tint` is one of the gradients defined at the top of `src/styles/global.css`.

### Photo and CV file

Put `avatar.jpg` and `cv.pdf` in `public/`, then set `profile.avatar` to
`'/avatar.jpg'`. The CV button already points at `/cv.pdf`.

## Notes

- **Deep links.** Every section has a URL: `/#experience` opens that sheet
  directly, and the page title follows it, so links you share read properly.
- **Keyboard.** Enter, Space or ↑ unlocks; Escape closes a sheet or search.
- **Scaling.** The frame is a fixed 390×820 (iPhone) or 760×1010 (iPad) and the
  whole thing is scaled to fit the window, so sizes inside stay exact at any
  screen size.
- **Deploying to a sub-path** (e.g. GitHub Pages at `/portfolio/`): set `base`
  in `vite.config.ts`.

## Layout

```
src/
  App.vue                  device frame, screens, transitions, deep links
  data/profile.ts          ← your content
  data/types.ts            the shape of that content
  data/icons.ts            SVG glyph paths
  components/
    DeviceFrame.vue        phone/tablet shell
    DeviceSwitcher.vue     iPhone / iPad toggle
    Wallpaper.vue          animated gradient background
    StatusBar.vue          clock, signal, battery
    LockScreen.vue         clock, notifications, swipe to unlock
    HomeScreen.vue         pages of widgets and icons, dots, search pill
    HomeWidget.vue         profile and stat widgets
    AppIcon.vue            an app or folder icon
    AppSheet.vue           the sheet an app opens into, one renderer per type
    SearchOverlay.vue      filter across sections and contacts
    Dock.vue               contact links
  composables/
    useClock.ts            ticking clock in your time zone
    useFitScale.ts         scales the frame to fit the window
```
