export interface ProgressBarProps {
  value: number
  label: string
  valueText?: string
  thresholdStart?: number | null
  thresholdEnd?: number | null
  tone?: 'accent' | 'healthy' | 'attention' | 'warning' | 'critical'
  className?: string
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, value))
}

const TONE_FILL: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  accent: 'var(--sd-accent-solid)',
  healthy: 'var(--sd-healthy-fg)',
  attention: 'var(--sd-attention-fg)',
  warning: 'var(--sd-warning-fg)',
  critical: 'var(--sd-critical-fg)',
}

export function ProgressBar({
  value,
  label,
  valueText,
  thresholdStart,
  thresholdEnd,
  tone = 'accent',
  className = '',
}: ProgressBarProps) {
  const pct = clampPercent(value)
  const hasRange =
    typeof thresholdStart === 'number' &&
    typeof thresholdEnd === 'number' &&
    thresholdEnd >= thresholdStart

  const rangeStart = hasRange ? clampPercent(thresholdStart) : 0
  const rangeWidth = hasRange ? clampPercent(thresholdEnd) - rangeStart : 0

  return (
    <div className={`sd-col sd-gap-1 ${className}`.trim()} style={{ gap: '6px' }}>
      <div className="sd-row sd-between sd-gap-2" style={{ fontSize: '0.75rem' }}>
        <span className="sd-text-secondary" style={{ fontWeight: 500 }}>
          {label}
        </span>
        <span className="sd-mono sd-num sd-text-primary">
          {valueText ?? `${pct.toFixed(1)}%`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        className="sd-progress-track"
      >
        {hasRange ? (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${rangeStart}%`,
              width: `${rangeWidth}%`,
              background: 'var(--sd-healthy-bg)',
              borderLeft: '1.5px solid var(--sd-healthy-fg)',
              borderRight: '1.5px solid var(--sd-healthy-fg)',
            }}
          />
        ) : null}
        <div
          className="sd-progress-fill"
          style={{ width: `${pct}%`, background: TONE_FILL[tone] }}
        />
      </div>
    </div>
  )
}
