<script setup lang="ts">
import Glyph from './Glyph.vue'
import { dock } from '../data/profile'
</script>

<template>
  <nav class="dock" aria-label="Contact">
    <a
      v-for="item in dock"
      :key="item.label"
      class="slot"
      :href="item.href"
      :target="item.href.startsWith('http') ? '_blank' : undefined"
      :rel="item.href.startsWith('http') ? 'noreferrer' : undefined"
      :title="item.label"
      :aria-label="item.label"
    >
      <span class="tile" :class="`tint-${item.tint}`">
        <Glyph :name="item.icon" :size="28" />
      </span>
    </a>
  </nav>
</template>

<style scoped>
.dock {
  display: grid;
  grid-auto-flow: column;
  justify-content: center;
  gap: var(--dock-gap, 20px);
  margin: 0 10px;
  padding: 11px 14px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.09);
}

.slot { text-decoration: none; -webkit-tap-highlight-color: transparent; }

.tile {
  display: grid;
  place-items: center;
  width: var(--icon-size, 58px);
  height: var(--icon-size, 58px);
  border-radius: var(--radius-icon);
  color: #fff;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 6px 14px rgba(0, 0, 0, 0.3);
  transition: transform 0.22s var(--ease);
}

.slot:hover .tile { transform: translateY(-4px) scale(1.06); }
.slot:active .tile { transform: scale(0.92); }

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
