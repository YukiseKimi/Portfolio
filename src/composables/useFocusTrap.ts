import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * Keeps keyboard focus inside one overlay, and hands it back when the overlay
 * goes away. Pair it with `inert` on everything behind the overlay, so that
 * `aria-modal="true"` is true for assistive technology as well.
 */

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

/**
 * The elements that held focus most recently, newest first.
 *
 * `document.activeElement` alone is not enough to find the opener: marking the
 * page behind the overlay `inert` blurs whatever was focused there, and that
 * happens in the same render pass that creates the overlay — by then
 * `activeElement` is already `<body>`. A short history also gives the restore
 * step somewhere to fall back to when the opener itself has gone away.
 */
const history: HTMLElement[] = []
const HISTORY_MAX = 10

if (typeof document !== 'undefined') {
  document.addEventListener(
    'focusin',
    (event) => {
      const el = event.target
      if (!(el instanceof HTMLElement)) return
      const seen = history.indexOf(el)
      if (seen !== -1) history.splice(seen, 1)
      history.unshift(el)
      // Drop entries that have left the page, so this never pins dead nodes.
      for (let i = history.length - 1; i >= 1; i--) {
        if (!history[i].isConnected || i >= HISTORY_MAX) history.splice(i, 1)
      }
    },
    true,
  )
}

function isVisible(el: HTMLElement): boolean {
  return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
}

/** Everything inside `root` that Tab can reach, in document order. */
function focusableWithin(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      el.tabIndex >= 0 &&
      el.getAttribute('aria-hidden') !== 'true' &&
      !el.closest('[inert]') &&
      isVisible(el),
  )
}

/** True while the overlay itself is switched off, e.g. a second one sits above it. */
function isInert(root: HTMLElement): boolean {
  return root.hasAttribute('inert') || root.closest('[inert]') !== null
}

function focusFirst(root: HTMLElement): void {
  const items = focusableWithin(root)
  // With no focusable children, focus the container itself, so the dialog is
  // still announced and still owns the keyboard.
  ;(items[0] ?? root).focus()
}

export function useFocusTrap(container: Ref<HTMLElement | null>): void {
  /**
   * Where focus may go back to, best first. Taken during `setup`, before the
   * overlay's own DOM exists and before anything in it can take focus.
   */
  const openers = history.slice()

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || event.defaultPrevented) return
    const root = container.value
    if (!root || isInert(root)) return

    const items = focusableWithin(root)
    if (!items.length) {
      event.preventDefault()
      root.focus()
      return
    }

    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    const inside = active instanceof HTMLElement && root.contains(active)

    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault()
        last.focus()
      }
      return
    }

    if (!inside || active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  /** Safety net: anything that takes focus out of the overlay has it taken back. */
  function onFocusIn(event: FocusEvent) {
    const root = container.value
    if (!root || !root.isConnected || isInert(root)) return
    const target = event.target
    if (target instanceof Node && root.contains(target)) return
    focusFirst(root)
  }

  onMounted(() => {
    const root = container.value
    if (!root) return

    // The container must be focusable for the no-focusable-children case.
    if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1')

    focusFirst(root)
    root.addEventListener('keydown', onKeydown)
    document.addEventListener('focusin', onFocusIn)
  })

  onBeforeUnmount(() => {
    const root = container.value
    root?.removeEventListener('keydown', onKeydown)
    document.removeEventListener('focusin', onFocusIn)

    const active = document.activeElement
    const inside = !!root && active instanceof Node && root.contains(active)
    const loose = active === null || active === document.body

    // Focus has already moved somewhere useful outside the overlay: leave it.
    if (!inside && !loose) return

    for (const el of openers) {
      // The opener may have been removed from the page, or be sitting inside
      // this overlay, or be inert — try it, then try the next one.
      if (!el.isConnected || (root && root.contains(el))) continue
      el.focus()
      if (document.activeElement === el) return
    }
  })
}
