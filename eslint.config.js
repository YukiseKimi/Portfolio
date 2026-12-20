import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

export default defineConfigWithVueTs(
  {
    name: 'app/files',
    files: ['**/*.{ts,mts,vue}'],
  },
  {
    name: 'app/ignores',
    // .claude/worktrees holds other agents' checkouts of this same repo;
    // linting them would report every file four times over.
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', '.claude/**', '*.min.*'],
  },

  js.configs.recommended,

  // Vue's official style guide, priority A (essential) through C (recommended):
  // component naming, prop and emit declarations, directive order, self-closing
  // tags, attribute order.
  ...pluginVue.configs['flat/recommended'],

  // TypeScript rules, wired through vue-eslint-parser so <script setup> blocks
  // inside .vue files are type-aware.
  vueTsConfigs.recommended,

  {
    // Files under scripts/ are Node programs, not browser code: they use
    // process, console and the node: builtins. Without this they trip no-undef,
    // which reads as a defect in the script when it is really a config gap.
    name: 'app/node-scripts',
    files: ['scripts/**/*.{js,mjs,ts}', '*.config.{js,ts}', 'vitest.config.ts'],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly', fetch: 'readonly' },
    },
    rules: {
      'no-console': 'off',
    },
  },

  {
    name: 'app/rules',
    rules: {
      // Multi-word component names are the Vue convention, but every component
      // here lives in one app and reads better short (Dock, Glyph, Wallpaper).
      'vue/multi-word-component-names': 'off',

      // Prefer explicit intent over silent unused bindings; allow the
      // conventional leading underscore for deliberately ignored arguments.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-macros-order': ['error', {
        order: ['defineProps', 'defineEmits'],
      }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/no-unused-refs': 'error',
      'vue/prefer-true-attribute-shorthand': 'error',
      'eqeqeq': ['error', 'always', { null: 'ignore' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      // Whitespace and line-break rules are layout, not convention. They fight
      // hand-formatted SVG templates and would bury the rules that catch real
      // mistakes, so they are off; the semantic Vue rules above stay on.
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-closing-bracket-newline': 'off',
      'vue/first-attribute-linebreak': 'off',
      'vue/html-indent': 'off',
      'vue/html-self-closing': 'off',

      // With type-based prop declarations, optionality is already expressed by
      // the TypeScript type. Several props here are meaningfully absent rather
      // than defaulted: AppIcon renders an <a> when href is set and a <button>
      // when it is not, so a default would change behaviour.
      'vue/require-default-prop': 'off',
    },
  },
)
