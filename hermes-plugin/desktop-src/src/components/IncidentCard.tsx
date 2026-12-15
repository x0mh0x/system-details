import { Badge } from '@hermes/plugin-sdk'
import type { IncidentRecord, IncidentStatus } from '../api/types'
import { DomainIcon } from '../design/icons'
import { SEVERITY_CSS_VARS } from '../design/tokens'
import { SeverityBadge } from './SeverityBadge'
import { DOMAIN_META, formatTimestampShort } from './formatters'

export interface IncidentCardProps {
  incident: IncidentRecord
  selected: boolean
  onSelect: (incidentId: string) => void
}

export function formatIncidentStatusLabel(status: IncidentStatus): string {
  switch (status) {
    case 'active':
      return 'Active'
    case 'acknowledged':
      return 'Acknowledged'
    case 'resolved':
      return 'Resolved'
  }
}

export function IncidentCard({ incident, selected, onSelect }: IncidentCardProps) {
  const domainMeta = DOMAIN_META[incident.domain]
  const sevVars = SEVERITY_CSS_VARS[incident.severity]

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(incident.incident_id)}
      className="sd-row-item"
      style={{
        borderLeftColor: selected ? 'var(--sd-accent-solid)' : sevVars.color,
      }}
    >
      <div className="sd-row-start sd-between sd-wrap sd-gap-2">
        <div className="sd-row sd-wrap sd-gap-2">
          <SeverityBadge severity={incident.severity} />
          <Badge variant="default" className="sd-pill sd-pill--badge">
            {formatIncidentStatusLabel(incident.status)}
          </Badge>
          <span className="sd-pill">
            <DomainIcon domain={incident.domain} size={11} />
            <span>{domainMeta.label}</span>
          </span>
        </div>
        <span className="sd-mono sd-num sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
          Seen {incident.occurrence_count}x · {incident.observation_ids.length} obs
        </span>
      </div>

      <div className="sd-break sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
        {incident.title}
      </div>
      <p className="sd-break sd-body-sm" style={{ margin: 0 }}>
        {incident.explanation}
      </p>

      <div className="sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
        <span>
          First: {formatTimestampShort(incident.first_seen_at)} · Last:{' '}
          {formatTimestampShort(incident.last_seen_at)}
        </span>
        <span className="sd-break">
          {incident.correlation_key
            ? `corr=${incident.correlation_key}`
            : `fp=${incident.fingerprint.slice(0, 12)}`}
        </span>
      </div>
    </button>
  )
}
