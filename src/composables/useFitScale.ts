import { computed, onMounted, onUnmounted, ref, type Ref } from 'vue'

/**
 * Scales a fixed-size device frame down so it always fits the window,
 * never above 1:1. Keeping the frame at its true pixel size and scaling
 * the whole thing means every size inside it stays exact.
 *
 * Measured with a ResizeObserver on the document element rather than the
 * `resize` event: that event is missed when the viewport changes without a
 * window resize (device emulation, the mobile URL bar collapsing, a pane
 * being dragged), which left the frame scaled for the old size.
 */
export function useFitScale(
  size: Ref<{ w: number; h: number }>,
  margin = { x: 230, y: 56 },
) {
  const root = document.documentElement
  const vw = ref(root.clientWidth)
  const vh = ref(root.clientHeight)

  function measure() {
    vw.value = root.clientWidth
    vh.value = root.clientHeight
  }

  let observer: ResizeObserver | null = null

  onMounted(() => {
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(root)
    window.addEventListener('resize', measure, { passive: true })
    window.addEventListener('orientationchange', measure)
  })

  onUnmounted(() => {
    observer?.disconnect()
    window.removeEventListener('resize', measure)
    window.removeEventListener('orientationchange', measure)
  })

  const scale = computed(() => {
    // Wide windows keep room beside the frame for the device switcher.
    const gutter = vw.value > 1000 ? margin.x : 20
    const availW = Math.max(200, vw.value - gutter)
    const availH = Math.max(280, vh.value - margin.y)
    return Math.min(1, availW / size.value.w, availH / size.value.h)
  })

  return { scale }
}
