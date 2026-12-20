import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import {
  esc,
  metaTagsHtml,
  pageDescription,
  pageTitle,
  renderOgImage,
  renderStandalonePage,
  renderStaticCv,
} from './scripts/cv-content'

/**
 * ─────────────────────────────────────────────────────────────
 *  Deployment settings — the two values you may need to change.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * Absolute URL the site is served from. Crawlers do not resolve
 * relative `og:url` / `og:image`, so this has to be spelled out.
 *
 * This account has a custom Pages domain, so the project site is served
 * from `https://mannychau.com/Portfolio` rather than from
 * `yukisekimi.github.io`. Check it against the `html_url` that
 * `gh api repos/<owner>/<repo>/pages` reports before changing it: a
 * canonical URL pointing at a host that does not serve the site tells
 * search engines to index an address that 404s.
 */
const SITE_URL = 'https://mannychau.com/Portfolio'

/**
 * File used for the link-preview thumbnail, served from the site
 * root. `og.svg` is generated from `src/data/profile.ts` at build
 * time. X and LinkedIn only render raster thumbnails, so if you
 * want a picture there, drop a 1200x630 `og.png` into `public/`
 * and change this to `'og.png'`.
 */
const OG_IMAGE = 'og.svg'

/**
 * ─────────────────────────────────────────────────────────────
 *  Static-HTML plugin
 *
 *  Vue clears `#app` when it mounts, so anything we put inside it
 *  is served to crawlers and to visitors without JavaScript, and
 *  then replaced by the app. That is the whole mechanism — no
 *  prerenderer, no extra dependency.
 * ─────────────────────────────────────────────────────────────
 */
function staticCvPlugin(): Plugin {
  return {
    name: 'portfolio-static-cv',

    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        // Only the main document gets the CV treatment. Matching on
        // the mount point rather than on ctx.path keeps dev and build
        // identical (in dev, ctx.path for the root request is '/').
        if (!html.includes('<div id="app"></div>')) return html

        // Every replacement passes a function rather than a string:
        // a string replacement would interpret `$&`, `$'` and `$1`
        // inside the CV text as capture-group references.
        return html
          // Title and description come from `profile`, not from
          // hardcoded text in index.html.
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(pageTitle())}</title>`)
          .replace(
            /<meta\s+name="description"[^>]*>/,
            () => `<meta name="description" content="${esc(pageDescription())}" />`,
          )
          // Open Graph / Twitter card tags.
          .replace('<!--%meta%-->', () => metaTagsHtml(SITE_URL, OG_IMAGE).trimStart())
          // The real content, for crawlers and no-JS visitors.
          .replace('<div id="app"></div>', () => `<div id="app">${renderStaticCv()}</div>`)
      },
    },

    /** Emit the extra files into `dist/`. */
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'cv.html',
        source: renderStandalonePage(SITE_URL, OG_IMAGE),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'og.svg',
        source: renderOgImage(),
      })
    },

    /** Serve those same files from `npm run dev`. */
    configureServer(server) {
      server.middlewares.use('/cv.html', (_req, res) => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(renderStandalonePage(SITE_URL, OG_IMAGE))
      })
      server.middlewares.use('/og.svg', (_req, res) => {
        res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
        res.end(renderOgImage())
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), staticCvPlugin()],
  // Relative asset paths work both from a repo sub-path and from a
  // custom domain. If you ever need absolute paths on GitHub Pages
  // (see .github/workflows/deploy.yml), this must become
  // '/Portfolio/' instead.
  base: './',
})
