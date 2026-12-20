<script setup lang="ts">
import { icons } from '../data/icons'

const props = withDefaults(
  defineProps<{ name: string; size?: number | string; width?: number }>(),
  { size: 24, width: 1.8 },
)
</script>

<template>
  <svg
    class="glyph"
    :width="props.size"
    :height="props.size"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="props.width"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="icons[props.name] ?? icons.link" />
  </svg>
</template>

<style scoped>
.glyph { display: block; flex: none; }
</style>
