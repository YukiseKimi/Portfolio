import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Set `base` to '/<repo-name>/' if you deploy to GitHub Pages under a sub-path.
export default defineConfig({
  plugins: [vue()],
  base: './',
})
