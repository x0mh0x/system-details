import { Badge } from '@hermes/plugin-sdk'
import type { CapabilityFreshnessItem, DomainHealthAssessment, DomainName } from '../api/types'
import { DomainIcon, UiIcon } from '../design/icons'
import { SEVERITY_CSS_VARS } from '../design/tokens'
import { ActionButton } from './ActionButton'
import { AvailabilityBadge } from './AvailabilityBadge'
import { BentoCard } from './BentoCard'
import { FreshnessBadge } from './FreshnessBadge'
import { SeverityBadge } from './SeverityBadge'
import { DOMAIN_META } from './formatters'

export interface DomainHeaderProps {
  domain: DomainName
  assessment: DomainHealthAssessment | undefined
  collectorInfo: CapabilityFreshnessItem | undefined
  onBackToOverview: () => void
}

export function DomainHeader({
  domain,
  assessment,
  collectorInfo,
  onBackToOverview,
}: DomainHeaderProps) {
  const meta = DOMAIN_META[domain]
  const severity = assessment?.severity ?? 'unknown'
  const sevVars = SEVERITY_CSS_VARS[severity]
  const collectorStatus = collectorInfo?.capability.status ?? 'unknown'
  const isStale = assessment?.stale === true || collectorInfo?.freshness?.stale === true

  return (
    <div className="sd-col sd-gap-3">
      <BentoCard
        variant="elevated"
        compact
        ariaLabel={`${meta.label} header`}
        style={{ borderTop: `2.5px solid ${sevVars.color}` }}
      >
        <div className="sd-row-start sd-between sd-wrap sd-gap-3">
          <div className="sd-row-start sd-gap-3">
            <span
              className="sd-icon-badge"
              style={{
                background: sevVars.soft,
                borderColor: sevVars.border,
                color: sevVars.text,
              }}
            >
              <DomainIcon domain={domain} size={16} />
            </span>
            <div className="sd-col sd-gap-1">
              <div className="sd-row sd-wrap sd-gap-2">
                <h2 className="sd-heading-sm">{meta.label} Intelligence</h2>
                <SeverityBadge severity={severity} />
                <AvailabilityBadge
                  availability={collectorStatus}
                  reason={collectorInfo?.capability.reason}
                />
                <span className="sd-pill">{meta.cadenceLabel}</span>
              </div>
              <p className="sd-body-sm" style={{ margin: 0 }}>
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="sd-row sd-wrap sd-gap-2">
            <FreshnessBadge
              stale={isStale}
              ageSeconds={collectorInfo?.freshness?.age_seconds ?? null}
              timestamp={assessment?.evaluated_at ?? collectorInfo?.freshness?.last_success_at}
            />
            <ActionButton intent="quiet" size="sm" onClick={onBackToOverview}>
              <UiIcon name="chevron-left" size={12} />
              <span>Overview</span>
            </ActionButton>
          </div>
        </div>

        <p className="sd-body sd-text-primary" style={{ margin: 0, fontSize: '0.8125rem' }}>
          {assessment?.summary ?? `Waiting for ${meta.label.toLowerCase()} domain health assessment.`}
        </p>

        <div className="sd-row sd-wrap sd-gap-3 sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
          <span>Confidence: {assessment?.confidence ?? 'unknown'}</span>
          <span>·</span>
          <span className="sd-num">Observations: {assessment?.observation_count ?? 0}</span>
          {collectorInfo?.freshness?.last_duration_ms !== null &&
          collectorInfo?.freshness?.last_duration_ms !== undefined ? (
            <>
              <span>·</span>
              <span className="sd-mono sd-num">
                Last collect: {collectorInfo.freshness.last_duration_ms.toFixed(1)} ms
              </span>
            </>
          ) : null}
        </div>
      </BentoCard>

      {assessment && assessment.data_quality_notes.length > 0 ? (
        <section
          aria-label="Data quality and permission notes"
          className="sd-tile sd-pad-tile sd-col sd-gap-2"
        >
          <span className="sd-eyebrow">Data Quality & Capability Notes</span>
          <ul className="sd-list">
            {assessment.data_quality_notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {assessment && assessment.findings.length > 0 ? (
        <section aria-label="Evaluated health findings" className="sd-col sd-gap-2">
          <span className="sd-eyebrow">Evaluated Findings ({assessment.findings.length})</span>
          <div className="sd-col sd-gap-2">
            {assessment.findings.map((finding) => (
              <BentoCard
                key={`${finding.rule_id}-${finding.fingerprint}`}
                as="div"
                compact
                style={{ borderLeft: `3px solid ${SEVERITY_CSS_VARS[finding.severity].color}` }}
              >
                <div className="sd-row sd-between sd-wrap sd-gap-2">
                  <div className="sd-row sd-wrap sd-gap-2">
                    <SeverityBadge severity={finding.severity} />
                    <span className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                      {finding.title}
                    </span>
                  </div>
                  <Badge variant="default" className="sd-pill sd-pill--badge">
                    {finding.is_incident_candidate ? 'Incident candidate' : 'Informational context'}
                  </Badge>
                </div>
                <p className="sd-body-sm" style={{ margin: 0 }}>
                  {finding.explanation}
                </p>
                <span className="sd-mono sd-text-tertiary">
                  {finding.rule_id} · {finding.provenance}
                </span>
              </BentoCard>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
