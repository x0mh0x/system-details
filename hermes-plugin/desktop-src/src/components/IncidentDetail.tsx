import { Badge } from '@hermes/plugin-sdk'
import {
  ApiClientError,
  type DomainHealthAssessment,
  type DomainName,
  type IncidentRecord,
} from '../api/types'
import { ActionButton } from './ActionButton'
import { DetailDrawer } from './DetailDrawer'
import { formatIncidentStatusLabel } from './IncidentCard'
import { MetricCard } from './MetricCard'
import { SeverityBadge } from './SeverityBadge'
import { StateBanner } from './StateBanner'
import { DOMAIN_META, formatTimestampShort } from './formatters'

export interface IncidentDetailProps {
  incidentId: string
  incident: IncidentRecord | null
  domainAssessment?: DomainHealthAssessment | null
  isLoading: boolean
  error: unknown
  onClose: () => void
  onOpenDomain: (domain: DomainName) => void
  onOpenObservation: (observationId: string, domain: DomainName) => void
}

/**
 * Strictly read-only incident detail inspector.
 * Never renders acknowledge, resolve, dismiss, delete, or remediation controls.
 */
export function IncidentDetail({
  incidentId,
  incident,
  domainAssessment,
  isLoading,
  error,
  onClose,
  onOpenDomain,
  onOpenObservation,
}: IncidentDetailProps) {
  if (error instanceof ApiClientError && error.kind === 'not_found') {
    return (
      <DetailDrawer title="Incident Not Found" subtitle={incidentId} onClose={onClose}>
        <StateBanner
          kind="empty"
          title="Incident record is unavailable"
          message={`Incident '${incidentId}' was not found in sd-daemon storage (it may have been pruned or expired).`}
        />
      </DetailDrawer>
    )
  }

  if (error && !incident) {
    const isOffline = error instanceof ApiClientError && error.kind === 'daemon_offline'
    return (
      <DetailDrawer title="Incident Unavailable" subtitle={incidentId} onClose={onClose}>
        <StateBanner
          kind={isOffline ? 'daemon_offline' : 'error'}
          title={isOffline ? 'System Details daemon is unreachable' : 'Failed loading incident detail'}
          message={error instanceof Error ? error.message : String(error)}
        />
      </DetailDrawer>
    )
  }

  if (isLoading && !incident) {
    return (
      <DetailDrawer title="Loading incident..." subtitle={incidentId} onClose={onClose}>
        <StateBanner
          kind="loading"
          title="Loading incident record..."
          message="Fetching incident lifecycle state and provenance from sd-daemon."
        />
      </DetailDrawer>
    )
  }

  if (!incident) {
    return (
      <DetailDrawer title="Incident Not Found" subtitle={incidentId} onClose={onClose}>
        <StateBanner
          kind="empty"
          title="No incident data available"
          message={`Unable to display incident '${incidentId}'.`}
        />
      </DetailDrawer>
    )
  }

  const domainMeta = DOMAIN_META[incident.domain]

  return (
    <DetailDrawer
      title={incident.title}
      subtitle={`ID: ${incident.incident_id} · Rule: ${incident.rule_id}`}
      badges={
        <>
          <SeverityBadge severity={incident.severity} />
          <Badge variant="default" className="sd-pill sd-pill--badge">
            {formatIncidentStatusLabel(incident.status)}
          </Badge>
          <Badge variant="default" className="sd-pill sd-pill--badge">
            {domainMeta.glyph} {domainMeta.label}
          </Badge>
        </>
      }
      onClose={onClose}
    >
      <p className="sd-body sd-text-primary" style={{ margin: 0, fontSize: '0.8125rem' }}>
        {incident.explanation}
      </p>

      <div className="sd-grid-2">
        <MetricCard label="Lifecycle Status" value={formatIncidentStatusLabel(incident.status)} />
        <MetricCard label="Occurrences" value={`${incident.occurrence_count}x`} />
        <MetricCard label="Healthy Streak" value={String(incident.healthy_streak)} />
        <MetricCard label="Confidence" value={incident.confidence} mono />
      </div>

      <div className="sd-tile sd-pad-tile sd-grid-2">
        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Lifecycle Timestamps</span>
          <span className="sd-mono sd-text-secondary">
            First seen: {formatTimestampShort(incident.first_seen_at)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Last seen: {formatTimestampShort(incident.last_seen_at)}
          </span>
          <span className="sd-mono sd-text-secondary">
            Last evaluated: {formatTimestampShort(incident.last_evaluated_at)}
          </span>
          {incident.resolved_at ? (
            <span className="sd-mono sd-text-secondary">
              Resolved: {formatTimestampShort(incident.resolved_at)}
            </span>
          ) : null}
        </div>

        <div className="sd-col sd-gap-1">
          <span className="sd-eyebrow">Correlation & Provenance</span>
          <span className="sd-break sd-mono sd-text-secondary">
            Fingerprint: {incident.fingerprint}
          </span>
          <span className="sd-break sd-mono sd-text-secondary">
            Correlation: {incident.correlation_key ?? 'None'}
          </span>
          <span className="sd-break sd-mono sd-text-secondary">
            Provenance: {incident.provenance}
          </span>
        </div>
      </div>

      {domainAssessment ? (
        <div className="sd-tile sd-pad-tile sd-col sd-gap-2">
          <div className="sd-row sd-between sd-wrap sd-gap-2">
            <div className="sd-row sd-gap-2">
              <span className="sd-text-primary" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                {domainMeta.label} Domain Context
              </span>
              <SeverityBadge severity={domainAssessment.severity} />
            </div>
            <ActionButton intent="secondary" size="sm" onClick={() => onOpenDomain(incident.domain)}>
              Open {domainMeta.label} Domain
            </ActionButton>
          </div>
          <p className="sd-body-sm" style={{ margin: 0 }}>
            {domainAssessment.summary}
          </p>
          {domainAssessment.data_quality_notes.length > 0 ? (
            <ul className="sd-list">
              {domainAssessment.data_quality_notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="sd-col sd-gap-2">
        <span className="sd-eyebrow">
          Linked Observations ({incident.observation_ids.length})
        </span>
        {incident.observation_ids.length === 0 ? (
          <span className="sd-body-sm sd-text-tertiary">
            No observation IDs linked to this incident record.
          </span>
        ) : (
          <div className="sd-row sd-wrap sd-gap-2">
            {incident.observation_ids.map((obsId) => (
              <button
                key={obsId}
                type="button"
                onClick={() => onOpenObservation(obsId, incident.domain)}
                className="sd-btn sd-btn--secondary sd-btn--sm sd-mono"
              >
                {obsId}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
        Read-only view: incident lifecycle transitions are managed solely by the deterministic
        IncidentEngine inside sd-daemon.
      </p>
    </DetailDrawer>
  )
}
