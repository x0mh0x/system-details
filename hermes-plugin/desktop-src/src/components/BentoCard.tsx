import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

export interface BentoCardProps {
  variant?: 'surface' | 'elevated' | 'brand'
  compact?: boolean
  interactive?: boolean
  as?: 'section' | 'article' | 'div' | 'button' | 'header'
  ariaLabel?: string
  title?: string
  className?: string
  style?: CSSProperties
  onClick?: () => void
  children: ReactNode
}

function prefersReducedMotion(): boolean {
  try {
    return (
      typeof globalThis !== 'undefined' &&
      typeof (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia ===
        'function' &&
      (globalThis as { matchMedia: (q: string) => { matches: boolean } }).matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    )
  } catch {
    return false
  }
}

/**
 * Modular Husain Bento Card primitive with subtle hairline border, top-edge sheen,
 * and `requestAnimationFrame`-throttled radial pointer sheen on desktop pointers.
 */
export function BentoCard({
  variant = 'surface',
  compact = false,
  interactive = false,
  as = 'section',
  ariaLabel,
  title,
  className = '',
  style,
  onClick,
  children,
}: BentoCardProps) {
  const elRef = useRef<HTMLElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const pendingCoords = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || prefersReducedMotion()) {
      return
    }
    const target = elRef.current
    if (!target || typeof requestAnimationFrame !== 'function') {
      return
    }
    const rect = target.getBoundingClientRect()
    pendingCoords.current = {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    }
    if (rafRef.current !== null) {
      return
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const coords = pendingCoords.current
      if (coords && elRef.current) {
        elRef.current.style.setProperty('--pointer-x', `${coords.x}px`)
        elRef.current.style.setProperty('--pointer-y', `${coords.y}px`)
      }
    })
  }

  const classes = [
    'sd-bento-card',
    variant === 'elevated' ? 'sd-bento-card--elevated' : '',
    variant === 'brand' ? 'sd-bento-card--brand' : '',
    compact ? 'sd-bento-card--compact' : '',
    interactive ? 'sd-bento-card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (as === 'button') {
    return (
      <button
        ref={(node) => {
          elRef.current = node
        }}
        type="button"
        aria-label={ariaLabel}
        title={title}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        className={classes}
        style={style}
      >
        {children}
      </button>
    )
  }

  if (as === 'article') {
    return (
      <article
        ref={(node) => {
          elRef.current = node
        }}
        aria-label={ariaLabel}
        title={title}
        onPointerMove={handlePointerMove}
        className={classes}
        style={style}
      >
        {children}
      </article>
    )
  }

  if (as === 'div') {
    return (
      <div
        ref={(node) => {
          elRef.current = node
        }}
        aria-label={ariaLabel}
        title={title}
        onPointerMove={handlePointerMove}
        className={classes}
        style={style}
      >
        {children}
      </div>
    )
  }

  if (as === 'header') {
    return (
      <header
        ref={(node) => {
          elRef.current = node
        }}
        aria-label={ariaLabel}
        title={title}
        onPointerMove={handlePointerMove}
        className={classes}
        style={style}
      >
        {children}
      </header>
    )
  }

  return (
    <section
      ref={(node) => {
        elRef.current = node
      }}
      aria-label={ariaLabel}
      title={title}
      onPointerMove={handlePointerMove}
      className={classes}
      style={style}
    >
      {children}
    </section>
  )
}
