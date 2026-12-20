<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import DeviceFrame from './components/DeviceFrame.vue'
import DeviceSwitcher from './components/DeviceSwitcher.vue'
import Wallpaper from './components/Wallpaper.vue'
import StatusBar from './components/StatusBar.vue'
import LockScreen from './components/LockScreen.vue'
import HomeScreen from './components/HomeScreen.vue'
import AppSheet from './components/AppSheet.vue'
import SearchOverlay from './components/SearchOverlay.vue'
import { profile, sections } from './data/profile'
import { useClock } from './composables/useClock'
import { useFitScale } from './composables/useFitScale'
import type { DeviceId } from './data/types'

const { time, longDate } = useClock()
const clock = computed(() => time(profile.timeZone))
const date = computed(() => longDate(profile.timeZone))

const device = ref<DeviceId>('iphone')

/** True pixel size of each frame, including its bezel. */
const SIZES: Record<DeviceId, { w: number; h: number }> = {
  iphone: { w: 390, h: 820 },
  ipad: { w: 760, h: 1010 },
}

const size = computed(() => SIZES[device.value])
const { scale } = useFitScale(size)

/** The slot the scaled frame occupies, so the page lays out correctly. */
const slotStyle = computed(() => ({
  width: `${size.value.w * scale.value}px`,
  height: `${size.value.h * scale.value}px`,
}))

const frameStyle = computed(() => ({
  transform: `scale(${scale.value})`,
  transformOrigin: 'top left',
}))
const locked = ref(true)
const openId = ref<string | null>(null)
const searching = ref(false)

const openSection = computed(() => sections.find((s) => s.id === openId.value) ?? null)

/** True while a modal overlay owns the screen; everything behind it goes inert
 *  so Tab and assistive technology agree with its `aria-modal`. */
const overlayOpen = computed(() => openSection.value !== null || searching.value)

/* ── Deep links: /#experience opens that app straight away ──── */

function readHash() {
  const id = window.location.hash.replace('#', '')
  if (id && sections.some((s) => s.id === id)) {
    locked.value = false
    openId.value = id
  }
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (searching.value) searching.value = false
    else if (openId.value) close()
    return
  }
  if (locked.value && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowUp')) {
    event.preventDefault()
    locked.value = false
  }
}

onMounted(() => {
  readHash()
  window.addEventListener('hashchange', readHash)
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', readHash)
  window.removeEventListener('keydown', onKey)
})

function open(id: string) {
  openId.value = id
  searching.value = false
  history.replaceState(null, '', `#${id}`)
}

function close() {
  openId.value = null
  history.replaceState(null, '', window.location.pathname + window.location.search)
}

/* Title follows whatever is open, so shared links read well. */
watch(openSection, (s) => {
  document.title = s
    ? `${s.name} — ${profile.name}`
    : `${profile.name} — ${profile.role}`
}, { immediate: true })
</script>

<template>
  <div class="stage">
    <h1 class="sr-only">{{ profile.name }} — {{ profile.role }}</h1>

    <div class="rail" />

    <div class="slot" :style="slotStyle">
      <DeviceFrame :device="device" :class="device" :style="frameStyle">
        <Wallpaper />
        <StatusBar :time="clock" :compact="device === 'ipad'" />

      <Transition name="lift">
        <LockScreen
          v-if="locked"
          :time="clock"
          :date="date"
          @unlock="locked = false"
        />
      </Transition>

      <HomeScreen :inert="overlayOpen || undefined" @open="open" @search="searching = true" />

      <Transition name="fade">
        <div v-if="openSection" class="scrim" @click="close" />
      </Transition>

      <Transition name="rise">
        <AppSheet
          v-if="openSection"
          :section="openSection"
          :inert="searching || undefined"
          @close="close"
        />
      </Transition>

      <Transition name="fade">
        <SearchOverlay v-if="searching" @close="searching = false" @open="open" />
      </Transition>
      </DeviceFrame>
    </div>

    <aside class="rail" :inert="overlayOpen || undefined">
      <DeviceSwitcher :device="device" @change="device = $event" />
    </aside>
  </div>
</template>

<style scoped>
.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 34px;
  min-height: 100svh;
  padding: 28px 16px;
}

.rail {
  flex: none;
  width: 78px;
  display: flex;
  justify-content: center;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.scrim {
  position: absolute;
  inset: 0;
  z-index: 7;
  background: rgba(0, 0, 0, 0.45);
}

/* Transitions */
.lift-leave-active { transition: transform 0.5s var(--ease), opacity 0.4s var(--ease); }
.lift-leave-to { transform: translateY(-100%); opacity: 0; }

.rise-enter-active, .rise-leave-active { transition: transform 0.42s var(--ease), opacity 0.3s var(--ease); }
.rise-enter-from, .rise-leave-to { transform: translateY(102%); opacity: 0.4; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.28s var(--ease); }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Phone-sized layout tokens, applied inside the screen. */
.stage :deep(.iphone .screen) {
  --cols: 4;
  --icon-size: 58px;
  --col-gap: 18px;
  --row-gap: 20px;
  --side-pad: 20px;
  --dock-gap: 20px;
  --top-pad: 48px;
}

.stage :deep(.ipad .screen) {
  --cols: 6;
  --icon-size: 72px;
  --col-gap: 36px;
  --row-gap: 28px;
  --side-pad: 52px;
  --dock-gap: 30px;
  --top-pad: 44px;
  --sheet-max: 640px;
}

/* The iPad shows widgets beside the apps rather than stacked. */
.stage :deep(.ipad .widgets) {
  grid-template-columns: repeat(4, 1fr);
  max-width: 56%;
}

@media (max-width: 1000px) {
  .stage { flex-direction: column; gap: 18px; padding: 16px 10px 28px; }
  .stage > .rail:first-child { display: none; }
  .rail { width: auto; }
}

.slot {
  position: relative;
  flex: none;
  transition: width 0.45s var(--ease), height 0.45s var(--ease);
}
</style>
