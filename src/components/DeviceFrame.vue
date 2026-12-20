<script setup lang="ts">
import type { DeviceId } from '../data/types'

defineProps<{ device: DeviceId }>()
</script>

<template>
  <div class="frame" :class="device">
    <span class="btn mute" aria-hidden="true" />
    <span class="btn vol-up" aria-hidden="true" />
    <span class="btn vol-down" aria-hidden="true" />
    <span class="btn power" aria-hidden="true" />
    <div class="screen">
      <slot />
      <span class="indicator" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.frame {
  position: relative;
  flex: none;
  border-radius: var(--frame-radius);
  padding: var(--bezel);
  background: linear-gradient(145deg, #3c4055, #15161f 40%, #2a2d3c);
  box-shadow:
    0 0 0 1.5px rgba(255, 255, 255, 0.07),
    0 40px 90px rgba(0, 0, 0, 0.6);
  transition: width 0.45s var(--ease), height 0.45s var(--ease),
    border-radius 0.45s var(--ease);
}

.frame.iphone {
  --frame-radius: 56px;
  --bezel: 11px;
  --screen-radius: 46px;
  width: 390px;
  height: 820px;
}

.frame.ipad {
  --frame-radius: 34px;
  --bezel: 13px;
  --screen-radius: 23px;
  width: 760px;
  height: 1010px;
}

.screen {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--screen-radius);
  background: #0a0a14;
  container-type: inline-size;
}

.indicator {
  position: absolute;
  left: 50%;
  bottom: 7px;
  z-index: 10;
  width: 36%;
  max-width: 140px;
  height: 5px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.85);
  transform: translateX(-50%);
  pointer-events: none;
}

.btn {
  position: absolute;
  left: -2.5px;
  width: 3px;
  border-radius: 2px;
  background: linear-gradient(90deg, #4b4f63, #23252f);
}

.mute { top: 118px; height: 28px; }
.vol-up { top: 166px; height: 56px; }
.vol-down { top: 234px; height: 56px; }

.power {
  left: auto;
  right: -2.5px;
  top: 180px;
  height: 88px;
  background: linear-gradient(270deg, #4b4f63, #23252f);
}

.frame.ipad .mute,
.frame.ipad .vol-up,
.frame.ipad .vol-down,
.frame.ipad .power { display: none; }
</style>
