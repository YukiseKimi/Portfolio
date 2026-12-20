<script setup lang="ts">
defineProps<{ time: string; compact?: boolean }>()
</script>

<template>
  <div class="bar" :class="{ compact }">
    <span class="time">{{ time }}</span>
    <span v-if="!compact" class="notch" />
    <span class="right">
      <svg width="17" height="11" viewBox="0 0 17 11" aria-hidden="true">
        <rect x="0" y="7" width="3" height="4" rx="1" fill="currentColor" />
        <rect x="4.5" y="5" width="3" height="6" rx="1" fill="currentColor" />
        <rect x="9" y="2.5" width="3" height="8.5" rx="1" fill="currentColor" />
        <rect x="13.5" y="0" width="3" height="11" rx="1" fill="currentColor" />
      </svg>
      <span class="net">5G</span>
      <svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true">
        <rect x="0.5" y="0.5" width="21" height="11" rx="3.2" fill="none"
          stroke="currentColor" stroke-opacity="0.5" />
        <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
        <path d="M23 4v4a2.2 2.2 0 0 0 0-4Z" fill="currentColor" fill-opacity="0.5" />
      </svg>
    </span>
  </div>
</template>

<style scoped>
.bar {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 28px 4px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  pointer-events: none;
}

.bar.compact { padding: 10px 20px 4px; }

.time { min-width: 54px; letter-spacing: 0.2px; }

.notch {
  width: 110px;
  height: 28px;
  margin-top: -8px;
  border-radius: 999px;
  background: #000;
}

.right { display: flex; align-items: center; gap: 5px; }
.net { font-size: 12px; font-weight: 700; }
</style>
