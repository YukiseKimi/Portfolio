<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import HomeWidget from './HomeWidget.vue'
import Dock from './Dock.vue'
import Glyph from './Glyph.vue'
import { pages, sections, widgets } from '../data/profile'
import type { Section, Tint } from '../data/types'

const emit = defineEmits<{ open: [id: string]; search: [] }>()

const page = ref(0)

const byId = computed(() => new Map(sections.map((s) => [s.id, s])));
const widgetById = computed(() => new Map(widgets.map((w) => [w.id, w])))

function appsOn(index: number): Section[] {
  return pages[index].apps.map((id) => byId.value.get(id)).filter(Boolean) as Section[]
}

function widgetsOn(index: number) {
  return pages[index].widgets.map((id) => widgetById.value.get(id)).filter(Boolean)
}

/** Folder icons show the tints of the links they contain. */
function folderTints(section: Section): Tint[] {
  return section.type === 'links' ? section.items.map((i) => i.tint) : []
}

let startX: number | null = null
const swiped = ref(false)

function down(event: PointerEvent) {
  startX = event.clientX
  swiped.value = false
}

function up(event: PointerEvent) {
  if (startX === null) return
  const dx = event.clientX - startX
  if (Math.abs(dx) > 50) {
    swiped.value = true
    page.value = dx < 0
      ? Math.min(pages.length - 1, page.value + 1)
      : Math.max(0, page.value - 1)
  }
  startX = null
}

/** Swallows the click that follows a swipe, so dragging off an icon
 *  changes page instead of opening that app. */
function guard(event: MouseEvent) {
  if (!swiped.value) return
  event.preventDefault()
  event.stopPropagation()
  swiped.value = false
}
</script>

<template>
  <div
    class="home"
    @pointerdown="down"
    @pointerup="up"
    @pointercancel="startX = null"
    @click.capture="guard"
  >
    <div class="viewport">
      <div class="track" :style="{ transform: `translateX(${-page * 100}%)` }">
        <section v-for="(p, i) in pages" :key="i" class="page" :inert="i !== page || undefined">
          <div v-if="widgetsOn(i).length" class="widgets">
            <HomeWidget
              v-for="w in widgetsOn(i)"
              :key="w!.id"
              :widget="w!"
              @open="emit('open', $event)"
            />
          </div>

          <div class="apps">
            <AppIcon
              v-for="s in appsOn(i)"
              :key="s.id"
              :label="s.name"
              :icon="s.icon"
              :tint="s.tint"
              :folder="s.isFolder"
              :folder-tints="folderTints(s)"
              @open="emit('open', s.id)"
            />
          </div>
        </section>
      </div>
    </div>

    <footer class="footer">
      <div class="dots" role="tablist" aria-label="Home screen pages">
        <button
          v-for="(p, i) in pages"
          :key="i"
          class="dot"
          :class="{ on: i === page }"
          type="button"
          role="tab"
          :aria-selected="i === page"
          :aria-label="`Page ${i + 1}`"
          @click="page = i"
        />
      </div>

      <button class="search" type="button" @click="emit('search')">
        <Glyph name="search" :size="13" :width="2.4" />
        <span>Search</span>
      </button>

      <Dock />
    </footer>
  </div>
</template>

<style scoped>
.home {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  /* Clear the status bar, which floats above this layer. */
  padding-top: var(--top-pad, 46px);
  padding-bottom: 16px;
  /* Horizontal gestures belong to the page swipe below, not to the browser's
     own scroll or back-navigation; vertical panning is left alone. */
  touch-action: pan-y;
}

.viewport { flex: 1; overflow: hidden; }

.track {
  display: flex;
  height: 100%;
  transition: transform 0.42s var(--ease);
}

.page {
  flex: none;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--row-gap, 20px);
  padding: 6px var(--side-pad, 20px) 0;
}

.widgets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--col-gap, 18px);
}

.apps {
  display: grid;
  grid-template-columns: repeat(var(--cols, 4), 1fr);
  gap: var(--row-gap, 20px) var(--col-gap, 18px);
  align-content: start;
}

.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding-top: 10px;
}

.dots { display: flex; gap: 7px; }

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.35);
  transition: background 0.2s var(--ease);
}

.dot.on { background: #fff; }

.search {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  font-size: 12.5px;
  font-weight: 500;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transition: background 0.2s var(--ease);
}

.search:hover { background: rgba(255, 255, 255, 0.26); }
</style>
