import { UiIcon } from '../design/icons'
import type { HusainTheme } from '../state/theme'

export interface ThemeSwitchProps {
  theme: HusainTheme
  onToggle: () => void
  className?: string
}

/**
 * Tactile dual-polarity pill switch toggling Obsidian Dark (`dark`)
 * and Alabaster Light (`light`) themes.
 */
export function ThemeSwitch({ theme, onToggle, className = '' }: ThemeSwitchProps) {
  const isLight = theme === 'light'
  return (
    <button
      type="button"
      className={`sd-theme-switch ${className}`.trim()}
      data-theme-toggle
      aria-pressed={isLight}
      aria-label={isLight ? 'Switch to Obsidian dark mode' : 'Switch to Alabaster light mode'}
      title={isLight ? 'Alabaster Light (click for Obsidian Dark)' : 'Obsidian Dark (click for Alabaster Light)'}
      onClick={onToggle}
    >
      <span className="sd-theme-switch__thumb">
        <UiIcon name={isLight ? 'sun' : 'moon'} size={14} />
      </span>
    </button>
  )
}
