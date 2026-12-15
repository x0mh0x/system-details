import { StatusDot } from '@hermes/plugin-sdk'
import type { NormalizedObservation } from '../api/types'
import { DomainIcon } from '../design/icons'
import { AvailabilityBadge } from './AvailabilityBadge'
import { formatAgeSeconds } from './FreshnessBadge'
import {
  DOMAIN_META,
  deriveFreshnessPresentation,
  formatFeatureName,
  formatTimestampShort,
  summarizeObservationValue,
} from './formatters'

export interface ObservationTableProps {
  observations: readonly NormalizedObservation[]
  selectedObservationId: string | null
  onSelect: (observationId: string) => void
}

export function ObservationTable({
  observations,
  selectedObservationId,
  onSelect,
}: ObservationTableProps) {
  return (
    <div className="sd-col sd-gap-2" role="list" aria-label="Normalized observations">
      {observations.map((obs) => {
        const selected = obs.observation_id === selectedObservationId
        const domainMeta = DOMAIN_META[obs.domain]
        const fresh = deriveFreshnessPresentation(obs.freshness)
        const ageText =
          obs.freshness.age_seconds !== null ? formatAgeSeconds(obs.freshness.age_seconds) : null

        return (
          <button
            key={obs.observation_id}
            type="button"
            role="listitem"
            aria-pressed={selected}
            onClick={() => onSelect(obs.observation_id)}
            className="sd-row-item"
          >
            <div className="sd-row sd-between sd-wrap sd-gap-2">
              <div className="sd-row sd-wrap sd-flex-1 sd-gap-2">
                <span className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                  {formatFeatureName(obs.feature)}
                </span>
                <span className="sd-pill">
                  <DomainIcon domain={obs.domain} size={11} />
                  <span>{domainMeta.label}</span>
                </span>
                <span className="sd-break sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
                  {obs.feature}
                </span>
              </div>

              <div className="sd-row sd-wrap sd-gap-2">
                <AvailabilityBadge
                  availability={obs.availability}
                  reason={obs.availability_reason}
                />
                <span
                  title={fresh.detail}
                  className="sd-row sd-num sd-text-secondary"
                  style={{ fontSize: '0.75rem', gap: '6px' }}
                >
                  <StatusDot tone={fresh.tone} />
                  <span>{ageText ? `${fresh.label} · ${ageText}` : fresh.label}</span>
                </span>
              </div>
            </div>

            <div className="sd-row sd-between sd-wrap sd-gap-2" style={{ fontSize: '0.75rem' }}>
              <span className="sd-break sd-text-primary" style={{ fontWeight: 500 }}>
                {summarizeObservationValue(obs)}
                {obs.unit && typeof obs.value !== 'number' ? ` (${obs.unit})` : ''}
              </span>
              <span className="sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
                confidence={obs.confidence}
              </span>
            </div>

            <div className="sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
              <span className="sd-break">
                collector={obs.source_collector} · {obs.provenance}
              </span>
              <span>{formatTimestampShort(obs.collected_at)}</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}
