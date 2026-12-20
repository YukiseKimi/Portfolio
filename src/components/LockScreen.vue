<script setup lang="ts">
import { ref } from 'vue'
import Glyph from './Glyph.vue'
import Wallpaper from './Wallpaper.vue'
import { profile, sections } from '../data/profile'

defineProps<{ time: string; date: string }>()
const emit = defineEmits<{ unlock: [] }>()

const dragY = ref(0)
let startY: number | null = null

/** A few sections shown as fake notifications. */
const teasers = sections.slice(1, 3)

function down(event: PointerEvent) {
  // Never start a drag on a button: capturing the pointer would retarget
  // the click to this element and the button would stop working.
  if ((event.target as HTMLElement).closest('button')) return
  startY = event.clientY
}

function move(event: PointerEvent) {
  if (startY === null) return
  dragY.value = Math.min(0, event.clientY - startY)
}

function up() {
  if (startY === null) return
  if (dragY.value < -60) emit('unlock')
  dragY.value = 0
  startY = null
}
</script>

<template>
  <div
    class="lock"
    :style="{ transform: `translateY(${dragY}px)` }"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="up"
    @wheel.passive="(e: WheelEvent) => e.deltaY > 10 && emit('unlock')"
  >
    <Wallpaper />
    <div class="clock">
      <Glyph name="lock" :size="17" :width="2" class="padlock" />
      <p class="date">{{ date }}</p>
      <p class="hhmm">{{ time }}</p>
    </div>

    <div class="notifications">
      <button class="note hero" type="button" @click="emit('unlock')">
        <span class="avatar">
          <img v-if="profile.avatar" :src="profile.avatar" :alt="''" />
          <span v-else>{{ profile.initials }}</span>
        </span>
        <span class="copy">
          <strong>{{ profile.name }}</strong>
          <span>{{ profile.lockScreenNote }}</span>
        </span>
      </button>

      <button
        v-for="s in teasers"
        :key="s.id"
        class="note"
        type="button"
        @click="emit('unlock')"
      >
        <span class="mini" :class="`tint-${s.tint}`"><Glyph :name="s.icon" :size="18" /></span>
        <span class="copy">
          <strong>{{ s.name }}</strong>
          <span>{{ s.subtitle }}</span>
        </span>
      </button>
    </div>

    <button class="hint" type="button" @click="emit('unlock')">
      <span>Swipe up to open</span>
      <span class="bar" />
    </button>
  </div>
</template>

<style scoped>
.lock {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  padding: 8px 14px 10px;
  touch-action: none;
  cursor: grab;
  transition: transform 0.25s var(--ease);
}

.lock:active { cursor: grabbing; }

.clock { position: relative; margin-top: 26px; text-align: center; }
.padlock { margin: 0 auto 10px; opacity: 0.85; }

.date {
  margin: 0;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: 0.1px;
}

.hhmm {
  margin: 2px 0 0;
  font-size: clamp(60px, 18cqw, 82px);
  font-weight: 300;
  line-height: 1;
  letter-spacing: -2px;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 6px 26px rgba(0, 0, 0, 0.4);
}

.notifications {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
}

.note {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 11px 13px;
  text-align: left;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.13);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: background 0.2s var(--ease), transform 0.2s var(--ease);
}

.note:hover { background: rgba(255, 255, 255, 0.2); }
.note:active { transform: scale(0.98); }

.avatar, .mini {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  font-size: 13px;
  font-weight: 700;
  background: var(--t-indigo);
  color: #fff;
}

.mini { border-radius: 10px; }
.avatar img { width: 100%; height: 100%; object-fit: cover; }

.copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.copy strong { font-size: 13.5px; font-weight: 650; }
.copy span {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hint {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
  animation: nudge 2.6s ease-in-out infinite;
}

.hint .bar {
  width: 120px;
  height: 5px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.9);
}

@keyframes nudge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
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
