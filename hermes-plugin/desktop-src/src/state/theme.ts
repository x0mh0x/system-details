/**
 * Dual-polarity theme state (`dark` Obsidian | `light` Alabaster) for Husain Design System.
 *
 * Persists polarity in `localStorage` under `'husain-theme'` and dispatches
 * `husain:themechange` CustomEvent on transitions without mutating Hermes core DOM.
 */

import { atom } from '@hermes/plugin-sdk'

export type HusainTheme = 'dark' | 'light'

export const THEME_STORAGE_KEY = 'husain-theme'
export const THEME_CHANGE_EVENT = 'husain:themechange'

export function readStoredTheme(): HusainTheme {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      const saved = globalThis.localStorage.getItem(THEME_STORAGE_KEY)
      if (saved === 'light' || saved === 'dark') {
        return saved
      }
    }
  } catch {
    // Ignore storage access errors in restricted frames/tests
  }
  try {
    if (typeof document !== 'undefined') {
      const rootEl = document.documentElement
      const attr = rootEl?.getAttribute?.('data-theme')
      if (attr === 'light' || attr === 'dark') {
        return attr
      }
      if (rootEl?.classList?.contains('dark')) {
        return 'dark'
      }
    }
    if (
      typeof globalThis !== 'undefined' &&
      typeof (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia === 'function'
    ) {
      const mq = (globalThis as { matchMedia: (q: string) => { matches: boolean } }).matchMedia(
        '(prefers-color-scheme: light)'
      )
      if (mq.matches) {
        return 'light'
      }
    }
  } catch {
    // Default safely to Obsidian dark
  }
  return 'dark'
}

export const $theme = atom<HusainTheme>(readStoredTheme())

export function setTheme(next: HusainTheme): void {
  $theme.set(next)
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      globalThis.localStorage.setItem(THEME_STORAGE_KEY, next)
    }
  } catch {
    // Ignore storage persistence errors
  }
  try {
    if (typeof globalThis !== 'undefined' && typeof globalThis.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      globalThis.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { theme: next } }))
    }
  } catch {
    // Ignore event dispatch errors in headless environments
  }
}

export function toggleTheme(): HusainTheme {
  const next: HusainTheme = $theme.get() === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}

export function resetThemeState(): void {
  $theme.set(readStoredTheme())
}
