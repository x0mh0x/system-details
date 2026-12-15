import { Badge, StatusDot } from '@hermes/plugin-sdk'
import {
  ApiClientError,
  type DomainHealthAssessment,
  type DomainName,
  type IncidentRecord,
  type NormalizedObservation,
} from '../api/types'
import { ActionButton } from './ActionButton'
import { AvailabilityBadge } from './AvailabilityBadge'
import { DetailDrawer } from './DetailDrawer'
import { formatAgeSeconds } from './FreshnessBadge'
import { MetricCard } from './MetricCard'
import { SeverityBadge } from './SeverityBadge'
import { StateBanner } from './StateBanner'
import {
  DOMAIN_META,
  asObj,
  deriveFreshnessPresentation,
  formatDurationMs,
  formatFeatureName,
  formatIntervalSeconds,
  formatTimestampShort,
  redactSensitiveEntries,
  sanitizeStructuredValue,
  summarizeObservationValue,
} from './formatters'

export interface ObservationDetailProps {
  observationId: string
  observation: NormalizedObservation | null
  domainAssessment?: DomainHealthAssessment | null
  relatedIncidents?: readonly IncidentRecord[]
  isLoading: boolean
  error: unknown
  onClose: () => void
  onOpenDomain: (domain: DomainName) => void
  onOpenIncident: (incidentId: string) => void
}

/**
 * Strictly read-only normalized observation detail panel with automatic
 * sensitive-key redaction and non-zero unavailable/permission-limited preservation.
 */
export function ObservationDetail({
  observationId,
  observation,
  domainAssessment,
  relatedIncidents = [],
  isLoading,
  error,
  onClose,
  onOpenDomain,
  onOpenIncident,
}: ObservationDetailProps) {
  if (error instanceof ApiClientError && error.kind === 'not_found') {
    return (
      <DetailDrawer title="Observation Not Found" subtitle={observationId} onClose={onClose}>
        <StateBanner
          kind="empty"
          title="Observation record is unavailable"
          message={`Observation '${observationId}' was not found in sd-daemon storage (it may have rotated out of the 24h retention window).`}
        />
      </DetailDrawer>
    )
  }

  if (error && !observation) {
    const isOffline = error instanceof ApiClientError && error.kind === 'daemon_offline'
    return (
      <DetailDrawer title="Observation Unavailable" subtitle={observationId} onClose={onClose}>
        <StateBanner
          kind={isOffline ? 'daemon_offline' : 'error'}
          title={
            isOffline
              ? 'System Details daemon is unreachable'
              : 'Failed loading observation detail'
          }
          message={error instanceof Error ? error.message : String(error)}
        />
      </DetailDrawer>
    )
  }

  if (isLoading && !observation) {
    return (
      <DetailDrawer title="Loading observation..." subtitle={observationId} onClose={onClose}>
        <StateBanner
          kind="loading"
          title="Loading observation detail..."
          message="Fetching normalized observation record from sd-daemon."
        />
      </DetailDrawer>
    )
  }

  if (!observation) {
    return (
      <DetailDrawer title="Observation Not Found" subtitle={observationId} onClose={onClose}>
        <StateBanner
          kind="empty"
          title="No observation data available"
          message={`Unable to display observation '${observationId}'.`}
        />
      </DetailDrawer>
    )
  }

  const domainMeta = DOMAIN_META[observation.domain]
  const fresh = deriveFreshnessPresentation(observation.freshness)
  const objVal = asObj(observation.value)
  const redactedEntries = objVal ? redactSensitiveEntries(objVal) : []
  const sanitizedJson = JSON.stringify(sanitizeStructuredValue(observation.value), null, 2)

  return (
    <DetailDrawer
      title={formatFeatureName(observation.feature)}
      subtitle={`ID: ${observation.observation_id} · Feature: ${observation.feature}`}
      badges={
        <>
          <Badge variant="default" className="sd-pill sd-pill--badge">
            {domainMeta.glyph} {domainMeta.label}
          </Badge>
          <AvailabilityBadge
            availability={observation.availability}
            reason={observation.availability_reason}
          />
          <span title={fresh.detail} className="sd-pill">
            <StatusDot tone={fresh.tone} />
            <span>{fresh.label}</span>
          </span>
        </>
      }
      onClose={onClose}
    >
      <div className="sd-tile sd-pad-tile sd-col sd-gap-1" style={{ gap: '6px' }}>
        <span className="sd-eyebrow">Observed Value</span>
        <span className="sd-break sd-text-primary" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
          {summarizeObservationValue(observation)}
        </span>
        {observation.availability_reason ? (
          <p className="sd-break sd-body-sm" style={{ margin: 0, fontSize: '0.75rem' }}>
            Availability note: {observation.availability_reason}
          </p>
        ) : null}
        {observation.availability === 'permission_limited' ? (
          <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
            Permission-limited telemetry is unavailable under the unprivileged user daemon and is
            never interpreted as zero or negative.
          </p>
        ) : null}
      </div>

      <div className="sd-grid-2">
        <MetricCard label="Type" value={observation.observation_type} mono />
        <MetricCard label="Unit" value={observation.unit ?? 'None'} mono />
        <MetricCard label="Confidence" value={observation.confidence} mono />
        <MetricCard label="Collector" value={observation.source_collector} mono />
      </div>

      {redactedEntries.length > 0 ? (
        <div className="sd-tile sd-pad-tile sd-col sd-gap-2">
          <span className="sd-eyebrow">Structured Attributes (Sensitive Keys Redacted)</span>
          <dl className="sd-grid-2" style={{ margin: 0 }}>
            {redactedEntries.map(([key, val]) => (
              <div key={key} className="sd-col sd-gap-1">
                <dt className="sd-mono sd-text-tertiary">{key}</dt>
                <dd className="sd-text-primary sd-break" style={{ margin: 0, fontSize: '0.75rem' }}>
                  {val}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="sd-tile sd-pad-tile sd-grid-2">
        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Freshness & Timing</span>
          <span className="sd-mono sd-text-secondary">
            Collected: {formatTimestampShort(observation.collected_at)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Source time: {formatTimestampShort(observation.source_timestamp)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Age: {formatAgeSeconds(observation.freshness.age_seconds)} · Cadence:{' '}
            {formatIntervalSeconds(observation.freshness.interval_seconds)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Duration: {formatDurationMs(observation.freshness.last_duration_ms)} · Failures:{' '}
            {observation.freshness.consecutive_failures}
          </span>
        </div>

        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Provenance & Identity</span>
          <span className="sd-mono sd-text-secondary sd-break">
            Source: {observation.provenance}
          </span>
          <span className="sd-mono sd-text-secondary sd-break">
            Fingerprint: {observation.fingerprint}
          </span>
          <span className="sd-mono sd-text-secondary sd-break">
            Correlation: {observation.correlation_key ?? 'None'}
          </span>
          <div style={{ paddingTop: '4px' }}>
            <ActionButton
              intent="secondary"
              size="sm"
              onClick={() => onOpenDomain(observation.domain)}
            >
              Open {domainMeta.label} Domain
            </ActionButton>
          </div>
        </div>
      </div>

      {domainAssessment && domainAssessment.data_quality_notes.length > 0 ? (
        <div className="sd-tile sd-pad-tile sd-col sd-gap-1">
          <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            Domain Data-Quality Notes
          </span>
          <ul className="sd-list">
            {domainAssessment.data_quality_notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {relatedIncidents.length > 0 ? (
        <div className="sd-col sd-gap-2">
          <span className="sd-eyebrow">Related Incidents ({relatedIncidents.length})</span>
          <div className="sd-col sd-gap-2">
            {relatedIncidents.map((inc) => (
              <button
                key={inc.incident_id}
                type="button"
                onClick={() => onOpenIncident(inc.incident_id)}
                className="sd-row-item"
                style={{ padding: '10px 12px' }}
              >
                <div className="sd-row sd-between sd-wrap sd-gap-2">
                  <div className="sd-row sd-gap-2">
                    <SeverityBadge severity={inc.severity} />
                    <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                      {inc.title}
                    </span>
                  </div>
                  <span className="sd-mono sd-text-tertiary">{inc.incident_id}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <details className="sd-details">
        <summary>Sanitized Structured Value (JSON — Collapsed by Default)</summary>
        <pre className="sd-pre">{sanitizedJson}</pre>
      </details>
    </DetailDrawer>
  )
}
