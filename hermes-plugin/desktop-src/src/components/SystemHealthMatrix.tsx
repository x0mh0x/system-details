import { ALL_DOMAINS, type DomainName, type SystemHealthAssessment } from '../api/types'
import { DomainIcon } from '../design/icons'
import { SEVERITY_CSS_VARS } from '../design/tokens'
import { getSeverityMeta } from './SeverityBadge'
import { DOMAIN_META } from './formatters'

export interface SystemHealthMatrixProps {
  systemHealth: SystemHealthAssessment
  onSelectDomain: (domain: DomainName) => void
}

/**
 * Primary restrained system-health visualization driven strictly by actual backend
 * domain severities — never invents a synthetic numerical health score.
 */
export function SystemHealthMatrix({ systemHealth, onSelectDomain }: SystemHealthMatrixProps) {
  const counts = ALL_DOMAINS.reduce(
    (acc, d) => {
      const sev = systemHealth.domains[d]?.severity ?? 'unknown'
      acc[sev] = (acc[sev] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  return (
    <div className="sd-col sd-gap-2" style={{ gap: '10px' }} aria-label="Domain health matrix">
      {/* Proportional 6-segment domain health ribbon */}
      <div
        className="sd-matrix-grid"
        role="group"
        aria-label="Six domain health segments"
      >
        {ALL_DOMAINS.map((domain) => {
          const assessment = systemHealth.domains[domain]
          const sev = assessment?.severity ?? 'unknown'
          const vars = SEVERITY_CSS_VARS[sev]
          const sevMeta = getSeverityMeta(sev)
          return (
            <button
              key={domain}
              type="button"
              onClick={() => onSelectDomain(domain)}
              title={`${DOMAIN_META[domain].label}: ${sevMeta.label} — ${assessment?.summary ?? ''}`}
              aria-label={`${DOMAIN_META[domain].label} health: ${sevMeta.label}`}
              className="sd-matrix-seg"
            >
              <div
                aria-hidden="true"
                style={{
                  height: '5px',
                  width: '100%',
                  borderRadius: 'var(--sd-radius-pill)',
                  background: vars.color,
                }}
              />
              <div className="sd-row sd-gap-1" style={{ gap: '6px' }}>
                <DomainIcon domain={domain} size={13} className="sd-text-tertiary" />
                <span
                  className="sd-text-primary"
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {DOMAIN_META[domain].label}
                </span>
              </div>
              <span style={{ fontSize: '0.6875rem', fontWeight: 500, color: vars.text }}>
                {sevMeta.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Compact real-count breakdown legend */}
      <div className="sd-row sd-wrap sd-gap-3 sd-text-tertiary" style={{ fontSize: '0.72rem' }}>
        {(['healthy', 'attention', 'warning', 'critical', 'info', 'unknown'] as const)
          .filter((s) => (counts[s] ?? 0) > 0)
          .map((s) => (
            <span
              key={s}
              className="sd-row sd-num"
              style={{ gap: '6px', display: 'inline-flex' }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: SEVERITY_CSS_VARS[s].color,
                }}
              />
              <span>
                {counts[s]} {getSeverityMeta(s).label}
              </span>
            </span>
          ))}
      </div>
    </div>
  )
}
