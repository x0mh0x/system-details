import { Badge, StatusDot } from '@hermes/plugin-sdk'
import type { CapabilityFreshnessItem, DomainName, NormalizedObservation } from '../api/types'
import { ActionButton } from './ActionButton'
import { AvailabilityBadge } from './AvailabilityBadge'
import { DetailDrawer } from './DetailDrawer'
import { formatAgeSeconds } from './FreshnessBadge'
import { FreshnessScale } from './FreshnessScale'
import { MetricCard } from './MetricCard'
import {
  DOMAIN_META,
  collectorToDomain,
  deriveFreshnessPresentation,
  formatCollectorLabel,
  formatDurationMs,
  formatFeatureName,
  formatIntervalSeconds,
  formatTimestampShort,
  sanitizeErrorMessage,
  summarizeObservationValue,
} from './formatters'

export interface CollectorDetailProps {
  item: CapabilityFreshnessItem
  associatedObservations: readonly NormalizedObservation[]
  onClose: () => void
  onOpenDomain: (domain: DomainName) => void
  onOpenObservation: (observationId: string, domain: DomainName) => void
}

/**
 * Read-only collector & freshness detail panel.
 * Contains zero trigger, restart, reconfigure, or collector-execution controls.
 */
export function CollectorDetail({
  item,
  associatedObservations,
  onClose,
  onOpenDomain,
  onOpenObservation,
}: CollectorDetailProps) {
  const { collector, capability, freshness } = item
  const domain = collectorToDomain(collector)
  const fresh = deriveFreshnessPresentation(freshness)
  const sanitizedError = sanitizeErrorMessage(freshness?.last_error)

  return (
    <DetailDrawer
      title={formatCollectorLabel(collector)}
      subtitle={`Capability ID: ${collector}`}
      badges={
        <>
          <Badge variant="default" className="sd-pill sd-pill--badge">
            {domain ? `${DOMAIN_META[domain].glyph} ${DOMAIN_META[domain].label}` : 'Host Probe'}
          </Badge>
          <AvailabilityBadge availability={capability.status} reason={capability.reason} />
          <span title={fresh.detail} className="sd-pill">
            <StatusDot tone={fresh.tone} />
            <span>{fresh.label}</span>
          </span>
        </>
      }
      onClose={onClose}
    >
      <FreshnessScale freshness={freshness} />
      <div className="sd-grid-2">
        <MetricCard label="Capability Status" value={capability.status} mono />
        <MetricCard
          label="Freshness State"
          value={fresh.label}
          subtext={fresh.uiDerived ? 'Derived from cadence (UI)' : 'Backend status'}
        />
        <MetricCard
          label="Collection Cadence"
          value={formatIntervalSeconds(freshness?.interval_seconds)}
        />
        <MetricCard
          label="Last Duration"
          value={formatDurationMs(freshness?.last_duration_ms)}
        />
      </div>

      <div className="sd-tile sd-pad-tile sd-grid-2">
        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Freshness & Timestamps</span>
          <span className="sd-mono sd-text-secondary">
            Last success: {formatTimestampShort(freshness?.last_success_at)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Last attempt: {formatTimestampShort(freshness?.collected_at ?? capability.last_checked_at)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Age: {formatAgeSeconds(freshness?.age_seconds)} · Stale after:{' '}
            {formatIntervalSeconds(freshness?.stale_after_seconds)}
          </span>
        </div>

        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Reliability & Boundaries</span>
          <span className="sd-mono sd-text-secondary">
            Consecutive failures: {freshness ? freshness.consecutive_failures : 'Unavailable'}
          </span>
          <span className="sd-mono sd-text-secondary">
            Capability checked: {formatTimestampShort(capability.last_checked_at)}
          </span>
          {capability.reason ? (
            <span className="sd-body-sm">Note: {capability.reason}</span>
          ) : null}
          {domain ? (
            <div style={{ paddingTop: '4px' }}>
              <ActionButton intent="secondary" size="sm" onClick={() => onOpenDomain(domain)}>
                Open {DOMAIN_META[domain].label} Domain
              </ActionButton>
            </div>
          ) : null}
        </div>
      </div>

      {sanitizedError ? (
        <div className="sd-tile sd-pad-tile sd-col sd-gap-1">
          <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            Last Reported Error
          </span>
          <span className="sd-mono sd-text-secondary">{sanitizedError}</span>
        </div>
      ) : null}

      <div className="sd-grid-2">
        <div className="sd-tile sd-pad-tile sd-col sd-gap-2">
          <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            Available Features ({capability.available_features.length})
          </span>
          {capability.available_features.length === 0 ? (
            <span className="sd-body-sm sd-text-tertiary">None reported.</span>
          ) : (
            <div className="sd-row sd-wrap sd-gap-1" style={{ gap: '6px' }}>
              {capability.available_features.map((f) => (
                <Badge key={f} variant="default" className="sd-pill sd-pill--badge">
                  {f}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="sd-tile sd-pad-tile sd-col sd-gap-2">
          <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            Unavailable / Permission-Limited ({capability.unavailable_features.length})
          </span>
          {capability.unavailable_features.length === 0 ? (
            <span className="sd-body-sm sd-text-tertiary">No feature limitations reported.</span>
          ) : (
            <div className="sd-row sd-wrap sd-gap-1" style={{ gap: '6px' }}>
              {capability.unavailable_features.map((f) => (
                <Badge key={f} variant="default" className="sd-pill sd-pill--badge">
                  {f}
                </Badge>
              ))}
            </div>
          )}
          {capability.missing_permissions.length > 0 ? (
            <span className="sd-mono sd-text-tertiary">
              Missing permissions: {capability.missing_permissions.join(', ')}
            </span>
          ) : null}
        </div>
      </div>

      {associatedObservations.length > 0 ? (
        <div className="sd-col sd-gap-2">
          <span className="sd-eyebrow">
            Associated Observations ({associatedObservations.length})
          </span>
          <div className="sd-col sd-gap-2">
            {associatedObservations.slice(0, 8).map((obs) => (
              <button
                key={obs.observation_id}
                type="button"
                onClick={() => onOpenObservation(obs.observation_id, obs.domain)}
                className="sd-row-item"
                style={{ padding: '10px 12px' }}
              >
                <div className="sd-row sd-between sd-wrap sd-gap-2">
                  <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                    {formatFeatureName(obs.feature)}
                  </span>
                  <span className="sd-text-secondary" style={{ fontSize: '0.75rem' }}>
                    {summarizeObservationValue(obs)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
        Read-only collector inspection: scheduling is controlled exclusively by sd-daemon. Direct
        collector execution, restarts, and reconfiguration are disabled.
      </p>
    </DetailDrawer>
  )
}
