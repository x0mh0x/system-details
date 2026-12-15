import type { ObservationFreshness } from '../api/types'
import { deriveFreshnessPresentation, formatIntervalSeconds } from './formatters'

export interface FreshnessScaleProps {
  freshness: ObservationFreshness | null
}

/**
 * Compact visual freshness scale showing collector age relative to expected cadence
 * (`interval_seconds`) and backend staleness threshold (`stale_after_seconds`).
 * Pure UI visualization — never mutates backend health or severity.
 */
export function FreshnessScale({ freshness }: FreshnessScaleProps) {
  const presentation = deriveFreshnessPresentation(freshness)

  if (!freshness || freshness.age_seconds === null || freshness.stale_after_seconds <= 0) {
    return (
      <div className="sd-col sd-gap-1" aria-label={`Freshness scale: ${presentation.label}`}>
        <div
          style={{
            height: '6px',
            width: '100%',
            borderRadius: 'var(--sd-radius-pill)',
            background: 'var(--sd-bg-tile)',
            border: '1px dashed var(--sd-border-default)',
          }}
        />
      </div>
    )
  }

  const ratio = Math.min(100, Math.max(4, (freshness.age_seconds / freshness.stale_after_seconds) * 100))
  const cadenceMark = Math.min(
    96,
    Math.max(4, (freshness.interval_seconds / freshness.stale_after_seconds) * 100)
  )
  const fillColor =
    presentation.state === 'stale'
      ? 'var(--sd-warning-fg)'
      : presentation.state === 'aging'
        ? 'var(--sd-attention-fg)'
        : 'var(--sd-healthy-fg)'

  return (
    <div
      className="sd-col sd-gap-1"
      title={presentation.detail}
      aria-label={`Freshness scale: ${presentation.label}`}
    >
      <div
        style={{
          position: 'relative',
          height: '6px',
          width: '100%',
          overflow: 'hidden',
          borderRadius: 'var(--sd-radius-pill)',
          background: 'var(--sd-bg-tile)',
          border: '1px solid var(--sd-border-subtle)',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 'var(--sd-radius-pill)',
            width: `${ratio}%`,
            background: fillColor,
          }}
        />
        <div
          aria-hidden="true"
          title={`Expected cadence: ${formatIntervalSeconds(freshness.interval_seconds)}`}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${cadenceMark}%`,
            width: '1.5px',
            background: 'var(--sd-text-tertiary)',
            opacity: 0.75,
          }}
        />
      </div>
    </div>
  )
}
