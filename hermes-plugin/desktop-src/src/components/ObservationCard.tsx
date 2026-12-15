import type { NormalizedObservation } from '../api/types'
import { AvailabilityBadge } from './AvailabilityBadge'
import { FreshnessBadge } from './FreshnessBadge'
import { formatFeatureName, summarizeObservationValue } from './formatters'

export interface ObservationCardProps {
  observation: NormalizedObservation
}

export function ObservationCard({ observation }: ObservationCardProps) {
  return (
    <div className="sd-tile sd-pad-inset sd-col sd-gap-2" style={{ gap: '6px' }}>
      <div className="sd-row sd-between sd-wrap sd-gap-2">
        <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
          {formatFeatureName(observation.feature)}
        </span>
        <div className="sd-row sd-wrap sd-gap-2">
          <AvailabilityBadge
            availability={observation.availability}
            reason={observation.availability_reason}
          />
          <FreshnessBadge
            stale={observation.freshness.stale}
            ageSeconds={observation.freshness.age_seconds}
            timestamp={observation.collected_at}
          />
        </div>
      </div>

      <div className="sd-break sd-body-sm" style={{ fontSize: '0.75rem' }}>
        {summarizeObservationValue(observation)}
      </div>

      {observation.availability_reason ? (
        <div className="sd-break sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
          {observation.availability_reason}
        </div>
      ) : null}

      <div className="sd-row sd-wrap sd-gap-2 sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
        <span>{observation.provenance}</span>
        <span>·</span>
        <span>confidence={observation.confidence}</span>
        <span>·</span>
        <span>collector={observation.source_collector}</span>
      </div>
    </div>
  )
}
