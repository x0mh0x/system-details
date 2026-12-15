import { SD_DESIGN_STYLESHEET } from './tokens'

/**
 * Mounts plugin-scoped Husain Obsidian & Alabaster Bento design tokens and styles
 * strictly beneath `.sd-root` via React JSX (zero host DOM mutation).
 */
export function StyleSheet() {
  return <style data-sd-design-system="husain-bento">{SD_DESIGN_STYLESHEET}</style>
}
