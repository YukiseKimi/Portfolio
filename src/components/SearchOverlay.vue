<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Glyph from './Glyph.vue'
import { useFocusTrap } from '../composables/useFocusTrap'
import { dock, sections } from '../data/profile'

const emit = defineEmits<{ close: []; open: [id: string] }>()

const query = ref('')
const field = ref<HTMLInputElement | null>(null)
const overlay = ref<HTMLElement | null>(null)

onMounted(() => field.value?.focus())

/** Keeps Tab inside the overlay and returns focus to whatever opened it. */
useFocusTrap(overlay)

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  const apps = sections
    .filter((s) => !q || s.name.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q))
    .map((s) => ({ id: s.id, label: s.name, hint: s.subtitle, icon: s.icon, tint: s.tint, href: '' }))
  const links = dock
    .filter((d) => !q || d.label.toLowerCase().includes(q))
    .map((d) => ({ id: d.href, label: d.label, hint: 'Contact', icon: d.icon, tint: d.tint, href: d.href }))
  return [...apps, ...links]
})
</script>

<template>
  <div
    ref="overlay"
    class="overlay"
    role="dialog"
    aria-modal="true"
    aria-label="Search"
    @click.self="emit('close')"
  >
    <div class="panel">
      <label class="field">
        <Glyph name="search" :size="16" :width="2.2" />
        <input
          ref="field"
          v-model="query"
          type="search"
          placeholder="Search"
          aria-label="Search the portfolio"
          @keydown.esc="emit('close')"
        />
        <button type="button" aria-label="Close search" @click="emit('close')">
          <Glyph name="close" :size="14" :width="2.4" />
        </button>
      </label>

      <ul class="results">
        <li v-for="r in results" :key="r.id">
          <component
            :is="r.href ? 'a' : 'button'"
            class="row"
            :href="r.href || undefined"
            :target="r.href.startsWith('http') ? '_blank' : undefined"
            rel="noreferrer"
            :type="r.href ? undefined : 'button'"
            @click="!r.href && emit('open', r.id)"
          >
            <span class="chip" :class="`tint-${r.tint}`"><Glyph :name="r.icon" :size="18" /></span>
            <span class="text">
              <strong>{{ r.label }}</strong>
              <span>{{ r.hint }}</span>
            </span>
          </component>
        </li>
        <li v-if="!results.length" class="empty">No results</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  z-index: 9;
  padding: 58px 14px 14px;
  background: rgba(10, 10, 18, 0.55);
  backdrop-filter: blur(26px);
  -webkit-backdrop-filter: blur(26px);
}

.panel { display: flex; flex-direction: column; gap: 12px; height: 100%; }

.field {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.7);
}

.field input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 15px;
  color: var(--text);
  background: none;
  border: 0;
  outline: none;
}

.field input::-webkit-search-cancel-button { display: none; }

.results { list-style: none; margin: 0; padding: 0; overflow-y: auto; display: grid; gap: 6px; }

.row {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 8px 10px;
  text-align: left;
  text-decoration: none;
  border-radius: 14px;
  transition: background 0.18s var(--ease);
}

.row:hover { background: rgba(255, 255, 255, 0.12); }

.chip {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 11px;
  color: #fff;
}

.text { display: flex; flex-direction: column; min-width: 0; }
.text strong { font-size: 14.5px; font-weight: 600; }
.text span { font-size: 12px; color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.empty { padding: 20px; text-align: center; font-size: 13px; color: var(--text-dim); }

.tint-blue { background: var(--t-blue); }
.tint-indigo { background: var(--t-indigo); }
.tint-violet { background: var(--t-violet); }
.tint-green { background: var(--t-green); }
.tint-orange { background: var(--t-orange); }
.tint-amber { background: var(--t-amber); }
.tint-yellow { background: var(--t-yellow); }
.tint-rose { background: var(--t-rose); }
.tint-cyan { background: var(--t-cyan); }
.tint-slate { background: var(--t-slate); }
</style>
