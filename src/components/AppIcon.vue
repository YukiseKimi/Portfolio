<script setup lang="ts">
import Glyph from './Glyph.vue'
import type { Tint } from '../data/types'

const props = withDefaults(
  defineProps<{
    label: string
    icon: string
    tint: Tint
    href?: string
    folder?: boolean
    /** Tints shown in the mini grid when `folder` is true. */
    folderTints?: Tint[]
  }>(),
  { folder: false, folderTints: () => [] },
)

const emit = defineEmits<{ open: [] }>()

function activate(event: MouseEvent) {
  if (props.href) return // let the anchor do its job
  event.preventDefault()
  emit('open')
}
</script>

<template>
  <component
    :is="props.href ? 'a' : 'button'"
    class="app"
    :href="props.href"
    :target="props.href?.startsWith('http') ? '_blank' : undefined"
    :rel="props.href?.startsWith('http') ? 'noreferrer' : undefined"
    :type="props.href ? undefined : 'button'"
    :aria-label="props.label"
    @click="activate"
  >
    <span class="tile" :class="[`tint-${props.tint}`, { folder: props.folder }]">
      <template v-if="props.folder">
        <span class="grid">
          <span
            v-for="(t, i) in props.folderTints.slice(0, 9)"
            :key="i"
            class="pip"
            :class="`tint-${t}`"
          />
        </span>
      </template>
      <Glyph v-else :name="props.icon" :size="30" />
    </span>
    <span class="label">{{ props.label }}</span>
  </component>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

.tile {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--icon-size, 58px);
  height: var(--icon-size, 58px);
  border-radius: var(--radius-icon);
  color: #fff;
  background: var(--t-slate);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 6px 16px rgba(0, 0, 0, 0.35);
  transition: transform 0.22s var(--ease), filter 0.22s var(--ease);
}

.tile::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), transparent 55%);
  pointer-events: none;
}

.app:hover .tile { transform: translateY(-3px) scale(1.04); }
.app:active .tile { transform: scale(0.92); filter: brightness(0.85); }

.tile.folder {
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11%;
  width: 76%;
  height: 76%;
}

.pip {
  border-radius: 28%;
  background: var(--t-slate);
}

.label {
  max-width: 100%;
  font-size: 11px;
  line-height: 1.2;
  text-align: center;
  color: var(--text);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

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
