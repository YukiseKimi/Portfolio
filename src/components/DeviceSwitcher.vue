<script setup lang="ts">
import type { DeviceId } from '../data/types'

defineProps<{ device: DeviceId }>()
const emit = defineEmits<{ change: [id: DeviceId] }>()

const options: { id: DeviceId; label: string; w: number; h: number; r: number }[] = [
  { id: 'iphone', label: 'iPhone', w: 17, h: 30, r: 5 },
  { id: 'ipad', label: 'iPad', w: 26, h: 34, r: 4 },
]
</script>

<template>
  <div class="switcher" role="group" aria-label="Preview device">
    <button
      v-for="o in options"
      :key="o.id"
      class="opt"
      :class="{ on: o.id === device }"
      type="button"
      :aria-pressed="o.id === device"
      @click="emit('change', o.id)"
    >
      <svg :width="o.w" :height="o.h" :viewBox="`0 0 ${o.w} ${o.h}`" aria-hidden="true">
        <rect
          x="0.75" y="0.75" :width="o.w - 1.5" :height="o.h - 1.5" :rx="o.r"
          fill="none" stroke="currentColor" stroke-width="1.5"
        />
      </svg>
      <span>{{ o.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.switcher {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 78px;
  height: 78px;
  border-radius: 18px;
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
  transition: background 0.2s var(--ease), color 0.2s var(--ease);
}

.opt:hover { color: rgba(255, 255, 255, 0.85); }

.opt.on {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

@media (max-width: 900px) {
  .switcher { flex-direction: row; }
}
</style>
