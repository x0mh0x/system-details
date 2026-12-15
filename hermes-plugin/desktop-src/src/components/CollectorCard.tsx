import { Badge, StatusDot } from '@hermes/plugin-sdk'
import type { CapabilityFreshnessItem } from '../api/types'
import { DomainIcon } from '../design/icons'
import { AvailabilityBadge } from './AvailabilityBadge'
import { formatAgeSeconds } from './FreshnessBadge'
import { FreshnessScale } from './FreshnessScale'
import {
  DOMAIN_META,
  collectorToDomain,
  deriveFreshnessPresentation,
  formatCollectorLabel,
  formatDurationMs,
  formatIntervalSeconds,
  formatTimestampShort,
  sanitizeErrorMessage,
} from './formatters'

export interface CollectorCardProps {
  item: CapabilityFreshnessItem
  selected: boolean
  onSelect: (collector: string) => void
}

export function CollectorCard({ item, selected, onSelect }: CollectorCardProps) {
  const { collector, capability, freshness } = item
  const domain = collectorToDomain(collector)
  const fresh = deriveFreshnessPresentation(freshness)
  const ageText =
    freshness?.age_seconds !== null && freshness?.age_seconds !== undefined
      ? formatAgeSeconds(freshness.age_seconds)
      : null
  const sanitizedError = sanitizeErrorMessage(freshness?.last_error)

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(collector)}
      className="sd-row-item"
    >
      <div className="sd-row-start sd-between sd-wrap sd-gap-2">
        <div className="sd-col sd-flex-1 sd-gap-1">
          <div className="sd-row sd-wrap sd-gap-2">
            {domain ? <DomainIcon domain={domain} size={14} className="sd-text-tertiary" /> : null}
            <span className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
              {formatCollectorLabel(collector)}
            </span>
            <Badge variant="default" className="sd-pill sd-pill--badge">
              {domain ? DOMAIN_META[domain].label : 'Host Probe'}
            </Badge>
            <span className="sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
              {collector}
            </span>
          </div>
          {capability.reason ? (
            <span className="sd-break sd-body-sm" style={{ fontSize: '0.75rem' }}>
              {capability.reason}
            </span>
          ) : null}
        </div>

        <div className="sd-row sd-wrap sd-gap-2">
          <AvailabilityBadge availability={capability.status} reason={capability.reason} />
          <span
            title={fresh.detail}
            aria-label={`Freshness: ${fresh.label}`}
            className="sd-pill sd-num"
          >
            <StatusDot tone={fresh.tone} />
            <span>{ageText ? `${fresh.label} · ${ageText}` : fresh.label}</span>
          </span>
        </div>
      </div>

      <FreshnessScale freshness={freshness} />

      <div className="sd-grid-4 sd-text-secondary" style={{ fontSize: '0.75rem' }}>
        <span>Cadence: {formatIntervalSeconds(freshness?.interval_seconds)}</span>
        <span>Duration: {formatDurationMs(freshness?.last_duration_ms)}</span>
        <span className="sd-num">
          Failures: {freshness ? freshness.consecutive_failures : 'Unavailable'}
        </span>
        <span className="sd-num">
          Features: {capability.available_features.length} avail
          {capability.unavailable_features.length > 0
            ? ` · ${capability.unavailable_features.length} limited`
            : ''}
        </span>
      </div>

      <div className="sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
        <span>Last success: {formatTimestampShort(freshness?.last_success_at)}</span>
        <span>
          Last check: {formatTimestampShort(freshness?.collected_at ?? capability.last_checked_at)}
        </span>
      </div>

      {sanitizedError ? (
        <div
          className="sd-break sd-mono"
          style={{
            padding: '6px 10px',
            borderRadius: 'var(--sd-radius-badge)',
            background: 'var(--sd-critical-bg)',
            border: '1px solid var(--sd-critical-border)',
            color: 'var(--sd-critical-fg)',
            fontSize: '0.7rem',
          }}
        >
          Last error: {sanitizedError}
        </div>
      ) : null}
    </button>
  )
}
