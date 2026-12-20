import { defineConfig } from 'vitest/config'

/**
 * Vitest reads this file in preference to `vite.config.ts`, which keeps the test
 * run and the app build completely separate: the build never loads Vitest, and
 * the tests never load the Vue plugin or the app's `base` path.
 *
 * The suite under `tests/` validates plain data — `src/data/profile.ts` and the
 * tint declarations in the stylesheet — so it needs no DOM and mounts no
 * components, hence the `node` environment and no plugins.
 */
export default defineConfig({
  test: {
    environment: 'node',

    // Only `*.spec.ts` are specs. `tests/support/` holds helpers the specs
    // import, and must not be collected as a test file. Co-located specs under
    // `src/` are collected too (icons.spec.ts sits beside the data it checks).
    include: ['tests/**/*.spec.ts', 'src/**/*.spec.ts'],

    // .claude/worktrees holds other agents' checkouts of this same repo. Their
    // specs resolve their imports against their own root, so collecting them
    // here reports failures that do not exist. Belt and braces: the `include`
    // globs above are already root-relative and would not reach them.
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/**'],

    // Assertions are imported explicitly (`import { expect } from 'vitest'`),
    // so no globals are injected and no extra tsconfig "types" entry is needed.
    globals: false,

    // Required, and not obvious: Vitest stubs every CSS import to an EMPTY
    // STRING unless this is on, and the stub is chosen by file extension, so
    // even `import css from '…/global.css?raw'` comes back as ''. Without it,
    // `tint-styles.spec.ts` parses an empty stylesheet and reports all ten
    // tints as missing. The app's own CSS is never imported by these tests —
    // only read as text — so turning this on costs nothing.
    css: true,
  },
})
