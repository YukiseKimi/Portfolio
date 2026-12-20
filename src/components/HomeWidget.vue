<script setup lang="ts">
import { computed } from 'vue'
import { profile } from '../data/profile'
import { useClock } from '../composables/useClock'
import type { Widget } from '../data/types'

const props = defineProps<{ widget: Widget }>()
const emit = defineEmits<{ open: [id: string] }>()

const { time } = useClock()
const localTime = computed(() => time(profile.timeZone))

/** A deterministic contribution-graph pattern, so it never flickers on re-render. */
const cells = Array.from({ length: 7 * 17 }, (_, i) => {
  const n = Math.sin(i * 12.9898) * 43758.5453
  return Math.floor((n - Math.floor(n)) * 5)
})
</script>

<template>
  <component
    :is="props.widget.kind === 'stat' && props.widget.href ? 'a' : 'button'"
    class="widget"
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

    <template v-else>
      <div class="stat">
        <strong>{{ props.widget.value }}</strong>
        <span>{{ props.widget.caption }}</span>
      </div>
      <div class="graph">
        <span v-for="(level, i) in cells" :key="i" :data-level="level" />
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
.widget:has(.graph) {
  background: linear-gradient(165deg, rgba(24, 26, 34, 0.9), rgba(14, 15, 20, 0.92));
}

.stat strong {
  display: block;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.8px;
}

.stat span { font-size: 11px; color: var(--text-dim); }

.graph {
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  grid-auto-flow: column;
  gap: 2px;
  height: 52%;
}

.graph span { border-radius: 1.5px; background: rgba(255, 255, 255, 0.07); }
.graph span[data-level='1'] { background: #0e4429; }
.graph span[data-level='2'] { background: #006d32; }
.graph span[data-level='3'] { background: #26a641; }
.graph span[data-level='4'] { background: #39d353; }
</style>
