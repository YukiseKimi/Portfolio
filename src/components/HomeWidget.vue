<script setup lang="ts">
import { computed } from 'vue'
import { profile } from '../data/profile'
import { useClock } from '../composables/useClock'
import Glyph from './Glyph.vue'
import type { Widget } from '../data/types'

const props = defineProps<{ widget: Widget }>()
const emit = defineEmits<{ open: [id: string] }>()

const { time } = useClock()
const localTime = computed(() => time(profile.timeZone))

/**
 * The contribution grid, built strictly from the per-day data in the data file.
 * There is deliberately no fallback pattern: with no data this is empty and the
 * widget falls back to a plain link, so the graph can never imply activity that
 * was not actually recorded.
 */
const graph = computed(() => {
  const all =
    props.widget.kind === 'stat' && props.widget.contributions?.length
      ? props.widget.contributions
      : []

  // Trim on a whole-week boundary. The calendar starts on a Sunday, so cutting
  // at a multiple of seven keeps every column one Sun-Sat week and the rows
  // aligned to weekdays; an arbitrary cut would rotate the grid.
  const window = props.widget.kind === 'stat' ? props.widget.windowDays : undefined
  const days =
    window && window < all.length
      ? all.slice(Math.max(0, Math.floor((all.length - window) / 7) * 7))
      : all

  const max = days.reduce((hi, day) => Math.max(hi, day.count), 0)
  return days.map((day) => ({
    ...day,
    // Five shades, scaled to the busiest day in the supplied range.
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

    <template v-else-if="graph.length">
      <div class="stat">
        <strong>{{ groupedNumber.format(total) }}</strong>
        <span>{{ caption }}</span>
      </div>
      <div class="graph">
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

.stat strong {
  display: block;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.8px;
}

.stat span { font-size: 11px; color: var(--text-dim); }

/*
 * Columns are driven by the number of weeks shown, and each cell is square
 * via aspect-ratio, so the grid takes exactly the height its width implies.
 * The previous version fixed the height at 52% and stretched the rows, which
 * made every day a tall thin streak rather than a square — and a 3px gap
 * between 26 columns ate more width than the cells themselves had.
 */
.graph {
  display: grid;
  grid-template-rows: repeat(7, auto);
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 1px;
  align-content: end;
}

.graph span {
  aspect-ratio: 1;
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.07);
}
.graph span[data-level='1'] { background: #0e4429; }
.graph span[data-level='2'] { background: #006d32; }
.graph span[data-level='3'] { background: #26a641; }
.graph span[data-level='4'] { background: #39d353; }
</style>
