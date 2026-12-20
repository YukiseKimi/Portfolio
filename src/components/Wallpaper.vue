<template>
  <div class="wall" aria-hidden="true">
    <span class="blob a" />
    <span class="blob b" />
    <span class="blob c" />
    <span class="grain" />
  </div>
</template>

<style scoped>
.wall {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(120% 80% at 50% 0%, #2b2a63 0%, #16163a 45%, #0c0c20 100%);
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(48px);
  opacity: 0.55;
}

.a {
  width: 70%; aspect-ratio: 1; left: -18%; top: 8%;
  background: #4a5bd4;
  animation: drift 18s var(--ease) infinite alternate;
}

.b {
  width: 62%; aspect-ratio: 1; right: -16%; top: 32%;
  background: #8a3fb0;
  animation: drift 22s var(--ease) infinite alternate-reverse;
}

.c {
  width: 85%; aspect-ratio: 1; left: 8%; bottom: -30%;
  background: #1f6aa8;
  opacity: 0.45;
  animation: drift 26s var(--ease) infinite alternate;
}

.grain {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 3px 3px;
  mix-blend-mode: overlay;
}

@keyframes drift {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to { transform: translate3d(6%, -8%, 0) scale(1.14); }
}
</style>
