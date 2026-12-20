import { onUnmounted, ref } from 'vue'

/** A ticking Date, updated once a second. */
export function useClock() {
  const now = ref(new Date())
  const id = window.setInterval(() => (now.value = new Date()), 1000)
  onUnmounted(() => window.clearInterval(id))

  function time(timeZone?: string) {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    }).format(now.value)
  }

  function longDate(timeZone?: string) {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone,
    }).format(now.value)
  }

  return { now, time, longDate }
}
