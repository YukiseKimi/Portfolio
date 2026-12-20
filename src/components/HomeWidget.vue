<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { profile } from '../data/profile'
import { useClock } from '../composables/useClock'
import Glyph from './Glyph.vue'
import type { Widget } from '../data/types'

const props = defineProps<{ widget: Widget }>()
const emit = defineEmits<{ open: [id: string] }>()

const { time } = useClock()
const localTime = computed(() => time(profile.timeZone))

/** Gap between cells, in px. Shared with the CSS below via a custom property. */
const GAP = 2

const graphEl = ref<HTMLElement | null>(null)
const cell = ref(0)
const maxColumns = ref(0)

/**
 * Every day the data file offers, capped by `windowDays`. Cut on a whole-week
 * boundary: the calendar starts on a Sunday, so slicing at a multiple of seven
 * keeps each column one Sun-Sat week and each row a weekday.
 */
const available = computed(() => {
  const all =
    props.widget.kind === 'stat' && props.widget.contributions?.length
      ? props.widget.contributions
      : []
  const cap = props.widget.kind === 'stat' ? props.widget.windowDays : undefined
  return cap && cap < all.length
    ? all.slice(Math.max(0, Math.floor((all.length - cap) / 7) * 7))
    : all
})

/**
 * Cells are square, like GitHub's, so their size is set by the height: seven
 * rows have to fit whatever vertical space the heading leaves. How many weeks
 * fit across then follows from that size rather than being fixed, which is
 * what lets the grid fill the tile at any widget size instead of leaving a
 * band of empty space or squashing the days into streaks.
 */
function measure() {
  const el = graphEl.value
  if (!el) return
  const { width, height } = el.getBoundingClientRect()
  const size = (height - 6 * GAP) / 7
  if (size <= 0 || width <= 0) {
    cell.value = 0
    maxColumns.value = 0
    return
  }
  cell.value = size
  maxColumns.value = Math.max(1, Math.floor((width + GAP) / (size + GAP)))
}

let observer: ResizeObserver | null = null

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (graphEl.value) observer.observe(graphEl.value)
})

onUnmounted(() => observer?.disconnect())

/**
 * The contribution grid, built strictly from the per-day data in the data file.
 * There is deliberately no fallback pattern: with no data this is empty and the
 * widget falls back to a plain link, so the graph can never imply activity that
 * was not actually recorded.
 */
const graph = computed(() => {
  const all = available.value
  if (!all.length) return []

  // Keep the most recent weeks that fit. Rounding the start up to a multiple
  // of seven preserves the weekday rows and guarantees the result is never
  // wider than the space measured.
  const start = maxColumns.value
    ? Math.max(0, Math.ceil((all.length - maxColumns.value * 7) / 7) * 7)
    : 0
  const shown = all.slice(start)

  const max = shown.reduce((hi, day) => Math.max(hi, day.count), 0)
  return shown.map((day) => ({
    ...day,
    // Five shades, scaled to the busiest day in the range shown.
    level: max === 0 ? 0 : Math.min(4, Math.ceil((day.count / max) * 4)),
  }))
})

/** The headline figure: the sum of the supplied days, so it always matches the grid. */
const total = computed(() => graph.value.reduce((sum, day) => sum + day.count, 0))

// A fixed locale, so pre-rendered HTML and the browser format the number the
// same way and hydration does not mismatch.
const groupedNumber = new Intl.NumberFormat('en-US')

const caption = computed(() => {
  if (props.widget.kind === 'stat' && props.widget.caption) return props.widget.caption
  const days = graph.value.length
  return `contributions, ${days} ${days === 1 ? 'day' : 'days'}`
})
</script>

<template>
  <component
    :is="props.widget.kind === 'stat' && props.widget.href ? 'a' : 'button'"
    class="widget"
    :class="props.widget.kind === 'stat' ? 'is-stat' : 'is-profile'"
    :href="props.widget.kind === 'stat' ? props.widget.href : undefined"
    target="_blank"
    rel="noreferrer"
    :type="props.widget.kind === 'profile' ? 'button' : undefined"
    @click="props.widget.kind === 'profile' && emit('open', props.widget.opens)"
  >
    <template v-if="props.widget.kind === 'profile'">
      <div class="top">
        <span class="avatar">
          <img v-if="profile.avatar" :src="profile.avatar" alt="" />
          <span v-else>{{ profile.initials }}</span>
        </span>
        <span class="place">
          <span>{{ profile.location }}</span>
          <span class="dim">{{ localTime }}</span>
        </span>
      </div>
      <div class="bottom">
        <strong class="name">{{ profile.name }}</strong>
        <span class="role">{{ profile.role }}</span>
        <span v-if="profile.openToWork" class="open">
          <span class="dot" />Open to work
        </span>
      </div>
    </template>

    <template v-else-if="available.length">
      <div class="stat">
        <strong>{{ groupedNumber.format(total) }}</strong>
        <span>{{ caption }}</span>
      </div>
      <div
        ref="graphEl"
        class="graph"
        :style="{ '--cell': `${cell}px`, '--gap': `${GAP}px` }"
      >
        <span
          v-for="day in graph"
          :key="day.date"
          :data-level="day.level"
          :title="`${day.date}: ${day.count}`"
        />
      </div>
    </template>

    <!-- No per-day data supplied, so nothing is claimed: mark plus a link, no figures. -->
    <template v-else>
      <div class="mark"><Glyph name="github" :size="30" /></div>
      <div class="bottom">
        <strong class="name">{{ props.widget.label }}</strong>
        <span v-if="props.widget.href" class="cta">
          View my GitHub<Glyph name="arrowUpRight" :size="13" />
        </span>
      </div>
    </template>
  </component>
</template>

<style scoped>
.widget {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  aspect-ratio: 1;
  padding: 13px;
  text-align: left;
  text-decoration: none;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(165deg, rgba(90, 120, 220, 0.42), rgba(30, 36, 70, 0.68));
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.32);
  transition: transform 0.22s var(--ease);
}

.widget:hover { transform: translateY(-3px); }
.widget:active { transform: scale(0.97); }

.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }

.avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.2);
  border: 1.5px solid rgba(255, 255, 255, 0.3);
}

.avatar img { width: 100%; height: 100%; object-fit: cover; }

.place {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-size: 11px;
  line-height: 1.35;
  text-align: right;
}

.dim { color: var(--text-dim); font-variant-numeric: tabular-nums; }

.bottom { display: flex; flex-direction: column; gap: 1px; }
.name { font-size: 16px; font-weight: 700; letter-spacing: -0.2px; }
.role { font-size: 12px; color: rgba(255, 255, 255, 0.78); }

.open {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
  font-size: 11px;
  font-weight: 600;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3ddc84;
  box-shadow: 0 0 8px #3ddc84;
}

/* Stat widget */
.widget.is-stat {
  background: linear-gradient(165deg, rgba(24, 26, 34, 0.9), rgba(14, 15, 20, 0.92));
}

.mark { color: rgba(255, 255, 255, 0.92); }

.cta {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-top: 3px;
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.78);
}

.stat { flex: none; }

.stat strong {
  display: block;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.8px;
}

.stat span { font-size: 11px; color: var(--text-dim); }

/*
 * Square cells, sized from the height so seven rows exactly fill the space the
 * heading leaves; the script decides how many weeks fit across. Anchored right
 * so the most recent week is flush with the edge, as GitHub's calendar is.
 */
.graph {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-rows: repeat(7, var(--cell, 8px));
  grid-auto-flow: column;
  grid-auto-columns: var(--cell, 8px);
  gap: var(--gap, 2px);
  justify-content: end;
  align-content: center;
}

.graph span {
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.07);
}
.graph span[data-level='1'] { background: #0e4429; }
.graph span[data-level='2'] { background: #006d32; }
.graph span[data-level='3'] { background: #26a641; }
.graph span[data-level='4'] { background: #39d353; }
</style>
