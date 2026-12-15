import { Button } from '@hermes/plugin-sdk'
import type { ReactNode } from 'react'

export type ActionIntent = 'primary' | 'secondary' | 'quiet' | 'alert'
export type ActionSize = 'sm' | 'md'

export interface ActionButtonProps {
  intent?: ActionIntent
  size?: ActionSize
  disabled?: boolean
  className?: string
  onClick?: () => void
  children: ReactNode
}

const INTENT_CLASS: Record<ActionIntent, string> = {
  primary: 'sd-btn sd-btn--primary',
  secondary: 'sd-btn sd-btn--secondary',
  quiet: 'sd-btn sd-btn--quiet',
  alert: 'sd-btn sd-btn--alert',
}

/**
 * Harmonized action button wrapping `@hermes/plugin-sdk` `Button` (`variant="ghost"`).
 * Renders Husain monochrome button hierarchy across Obsidian Dark & Alabaster Light.
 */
export function ActionButton({
  intent = 'secondary',
  size = 'md',
  disabled = false,
  className = '',
  onClick,
  children,
}: ActionButtonProps) {
  const sizeClass = size === 'sm' ? 'sd-btn--sm' : ''
  return (
    <Button
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
      className={`${INTENT_CLASS[intent]} ${sizeClass} ${className}`.trim()}
    >
      {children}
    </Button>
  )
}
