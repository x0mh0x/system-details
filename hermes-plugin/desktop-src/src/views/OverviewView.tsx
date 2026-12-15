import { Badge } from '@hermes/plugin-sdk'
import {
  ALL_DOMAINS,
  ApiClientError,
  type CapabilitiesFreshnessResponse,
  type CapabilityFreshnessItem,
  type DomainName,
  type IncidentsResponse,
  type OverviewResponse,
  type SystemHealthAssessment,
} from '../api/types'
import { ActionButton } from '../components/ActionButton'
import { AvailabilityBadge } from '../components/AvailabilityBadge'
import { BentoCard } from '../components/BentoCard'
import { FreshnessBadge } from '../components/FreshnessBadge'
import { ProgressBar } from '../components/ProgressBar'
import { SeverityBadge } from '../components/SeverityBadge'
import { SkeletonBento } from '../components/SkeletonBento'
import { StateBanner } from '../components/StateBanner'
import { SystemHealthMatrix } from '../components/SystemHealthMatrix'
import { DOMAIN_META, formatBytes, formatUptime } from '../components/formatters'
import { DomainIcon, UiIcon } from '../design/icons'
import { SEVERITY_CSS_VARS } from '../design/tokens'
import type { LiveEventState } from '../state/navigation'

export interface OverviewViewProps {
  systemHealth: SystemHealthAssessment | undefined
  overview: OverviewResponse | undefined
  capabilitiesFreshness: CapabilitiesFreshnessResponse | undefined
  activeIncidents: IncidentsResponse | undefined
  liveEvents: LiveEventState
  gatewayState: unknown
  isLoading: boolean
  error: unknown
  onRetry: () => void
  onSelectDomain: (domain: DomainName) => void
  onOpenIncidents: () => void
  onOpenCollectors: () => void
  onSelectIncident?: (incidentId: string) => void
}

function renderErrorBanner(error: unknown, onRetry: () => void) {
  if (error instanceof ApiClientError) {
    if (error.kind === 'daemon_offline') {
      return (
        <StateBanner
          kind="daemon_offline"
          title="System Details daemon is offline"
          message="Start sd-daemon.service (`systemctl --user start sd-daemon.service`) to enable live read-only telemetry. All seven sd_* tools and UI views stay safely read-only."
          actionLabel="Retry"
          onAction={onRetry}
        />
      )
    }
    if (error.kind === 'malformed_response') {
      return (
        <StateBanner
          kind="error"
          title="Unexpected daemon response"
          message={`Contract validation failed on ${error.endpoint}: ${error.message}`}
          actionLabel="Retry"
          onAction={onRetry}
        />
      )
    }
  }

  return (
    <StateBanner
      kind="error"
      title="Failed to load System Details telemetry"
      message={error instanceof Error ? error.message : String(error)}
      actionLabel="Retry"
      onAction={onRetry}
    />
  )
}

export function OverviewView({
  systemHealth,
  overview,
  capabilitiesFreshness,
  activeIncidents,
  liveEvents,
  gatewayState,
  isLoading,
  error,
  onRetry,
  onSelectDomain,
  onOpenIncidents,
  onOpenCollectors,
  onSelectIncident,
}: OverviewViewProps) {
  if (error && !systemHealth && !overview) {
    return <div className="sd-col sd-gap-4">{renderErrorBanner(error, onRetry)}</div>
  }

  if (isLoading && !systemHealth && !overview) {
    return (
      <div className="sd-col sd-gap-4">
        <StateBanner
          kind="loading"
          title="Loading System Details telemetry..."
          message="Querying cached read-only assessments from sd-daemon via Hermes Gateway."
        />
        <SkeletonBento />
      </div>
    )
  }

  const collectors = capabilitiesFreshness?.collectors ?? []
  const collectorByName = new Map<string, CapabilityFreshnessItem>()
  for (const item of collectors) {
    collectorByName.set(item.collector, item)
  }

  const staleCollectors = collectors.filter((c) => c.freshness?.stale === true)
  const degradedCollectors = collectors.filter((c) => c.capability.status !== 'available')
  const availableCollectors = collectors.filter((c) => c.capability.status === 'available').length
  const totalLiveEvents = liveEvents.socketCount + liveEvents.eventBusCount

  const hostMetrics = overview?.host_metrics ?? null
  const memUsedBytes =
    hostMetrics?.mem_total_bytes !== null &&
    hostMetrics?.mem_total_bytes !== undefined &&
    hostMetrics?.mem_available_bytes !== null &&
    hostMetrics?.mem_available_bytes !== undefined
      ? Math.max(0, hostMetrics.mem_total_bytes - hostMetrics.mem_available_bytes)
      : null

  const incidentItems = activeIncidents?.items ?? []
  const incidentsByDomain = new Map<DomainName, number>()
  for (const inc of incidentItems) {
    incidentsByDomain.set(inc.domain, (incidentsByDomain.get(inc.domain) ?? 0) + 1)
  }

  const overallSeverity = systemHealth?.overall_severity ?? 'unknown'
  const overallVars = SEVERITY_CSS_VARS[overallSeverity]

  return (
    <div className="sd-col sd-gap-5">
      {error ? renderErrorBanner(error, onRetry) : null}

      {staleCollectors.length > 0 ? (
        <StateBanner
          kind="stale"
          title={`${staleCollectors.length} collector(s) reporting stale telemetry`}
          message={`Stale collectors: ${staleCollectors.map((c) => c.collector).join(', ')}.`}
          actionLabel="Inspect Collectors"
          onAction={onOpenCollectors}
        />
      ) : null}

      {/* Row 1: Bento Hero (8 cols System Health Matrix + 4 cols Daemon & Gateway Pulse) */}
      <div className="sd-bento-grid-12">
        <BentoCard
          variant="elevated"
          ariaLabel="Overall system health"
          className="sd-span-8"
          style={{ borderTop: `2.5px solid ${overallVars.color}` }}
        >
          <div className="sd-col sd-gap-3">
            <div className="sd-row sd-between sd-wrap sd-gap-2">
              <div className="sd-row sd-wrap sd-gap-2">
                <span className="sd-eyebrow">System Health</span>
                <SeverityBadge severity={overallSeverity} />
                <AvailabilityBadge
                  availability={
                    degradedCollectors.length > 0
                      ? 'degraded'
                      : systemHealth
                        ? 'available'
                        : 'unknown'
                  }
                />
              </div>
              <FreshnessBadge
                stale={staleCollectors.length > 0 ? true : systemHealth ? false : null}
                timestamp={systemHealth?.evaluated_at ?? overview?.generated_at}
              />
            </div>

            <p
              className="sd-break sd-heading-md"
              style={{ margin: 0, fontWeight: 500, lineHeight: 1.45 }}
            >
              {systemHealth?.summary ?? 'Waiting for initial deterministic health assessment.'}
            </p>

            <div className="sd-row sd-wrap sd-gap-3 sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
              <span>Confidence: {systemHealth?.confidence ?? 'unknown'}</span>
              <span>·</span>
              <span className="sd-num">
                Active incidents: {systemHealth?.active_incident_count ?? incidentItems.length}
              </span>
              <span>·</span>
              <span>
                PSI thresholds: {systemHealth?.psi_thresholds_enabled ? 'enabled' : 'disabled'}
              </span>
            </div>
          </div>

          {systemHealth ? (
            <SystemHealthMatrix systemHealth={systemHealth} onSelectDomain={onSelectDomain} />
          ) : null}
        </BentoCard>

        <BentoCard ariaLabel="Daemon and gateway telemetry status" className="sd-span-4">
          <div className="sd-col sd-gap-3">
            <div className="sd-row sd-between sd-gap-2">
              <span className="sd-eyebrow">Telemetry & Daemon Status</span>
              <AvailabilityBadge
                availability={overview ? 'available' : error ? 'unavailable' : 'unknown'}
              />
            </div>

            {overview ? (
              <div className="sd-tile sd-pad-inset sd-col sd-gap-1 sd-mono sd-num sd-text-secondary">
                <span className="sd-text-primary" style={{ fontWeight: 600 }}>
                  sd-daemon v{overview.daemon.daemon_version} · PID {overview.daemon.pid}
                </span>
                <span>
                  SQLite v{overview.daemon.db_schema_version} (
                  {overview.daemon.db_wal_mode ? 'WAL' : 'std'}) · D-Bus{' '}
                  {overview.daemon.dbus_registered ? 'on' : 'off'}
                </span>
                {collectors.length > 0 ? (
                  <span>
                    Collectors: {availableCollectors}/{collectors.length} available
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className="sd-break sd-mono sd-num sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
              Gateway heartbeats: {totalLiveEvents} (ws={liveEvents.socketCount}, bus=
              {liveEvents.eventBusCount}, seq={liveEvents.lastSeq ?? '-'}) · Gateway:{' '}
              {String(gatewayState ?? 'unknown')}
            </div>

            <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
              Gateway WebSocket ticks confirm plugin liveness only; domain telemetry refreshes on
              backend-aligned REST polling tiers without triggering collectors.
            </p>
          </div>

          <div className="sd-row sd-end">
            <ActionButton intent="secondary" size="sm" onClick={onOpenCollectors}>
              Inspect Collectors
            </ActionButton>
          </div>
        </BentoCard>
      </div>

      {/* Row 2: Six Domain Bento Cards */}
      {systemHealth ? (
        <section aria-label="Domain health summaries" className="sd-col sd-gap-3">
          <div className="sd-row sd-between sd-wrap sd-gap-2">
            <h2 className="sd-eyebrow" style={{ margin: 0 }}>
              Intelligence Domains
            </h2>
            <span className="sd-body-sm sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
              Select any domain to open its dedicated view
            </span>
          </div>
          <div className="sd-grid-3">
            {ALL_DOMAINS.map((domain) => {
              const meta = DOMAIN_META[domain]
              const assessment = systemHealth.domains[domain]
              const sevVars = SEVERITY_CSS_VARS[assessment.severity]
              const colInfo = collectorByName.get(domain)
              const domIncidents = incidentsByDomain.get(domain) ?? 0
              const unavailCount = colInfo?.capability.unavailable_features.length ?? 0

              return (
                <BentoCard
                  key={domain}
                  as="button"
                  compact
                  interactive
                  onClick={() => onSelectDomain(domain)}
                  style={{ borderLeft: `3px solid ${sevVars.color}` }}
                >
                  <div className="sd-row sd-between sd-gap-2">
                    <span className="sd-row sd-gap-2 sd-heading-sm">
                      <span
                        className="sd-icon-badge"
                        style={{
                          background: sevVars.soft,
                          borderColor: sevVars.border,
                          color: sevVars.text,
                        }}
                      >
                        <DomainIcon domain={domain} size={15} />
                      </span>
                      <span>{meta.label}</span>
                    </span>
                    <div className="sd-row sd-gap-2">
                      <SeverityBadge severity={assessment.severity} />
                      <span className="sd-circle-arrow" aria-hidden="true">
                        <UiIcon name="arrow-up-right" size={14} />
                      </span>
                    </div>
                  </div>

                  <p className="sd-break sd-body-sm" style={{ margin: 0 }}>
                    {assessment.summary}
                  </p>

                  <div
                    className="sd-row sd-between sd-wrap sd-gap-2 sd-text-tertiary"
                    style={{ marginTop: 'auto', paddingTop: '4px', fontSize: '0.72rem' }}
                  >
                    <span className="sd-num">
                      {assessment.observation_count} obs
                      {domIncidents > 0 ? ` · ${domIncidents} inc` : ''}
                      {unavailCount > 0 ? ` · ${unavailCount} limited` : ''}
                    </span>
                    <FreshnessBadge
                      stale={assessment.stale || colInfo?.freshness?.stale === true}
                      ageSeconds={colInfo?.freshness?.age_seconds ?? null}
                      timestamp={assessment.evaluated_at}
                    />
                  </div>
                </BentoCard>
              )
            })}
          </div>
        </section>
      ) : null}

      {/* Row 3: Host & Hardware Vitals (6 cols) + Active Incidents Preview (6 cols) */}
      <div className="sd-bento-grid-12">
        <BentoCard compact ariaLabel="Host vitals" className="sd-span-6">
          <div className="sd-row sd-between sd-wrap sd-gap-2">
            <span className="sd-eyebrow">Host & System Vitals</span>
            <div className="sd-row sd-gap-2 sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
              <span>{hostMetrics?.hostname ?? 'Unknown host'}</span>
              {hostMetrics?.uptime_seconds !== null && hostMetrics?.uptime_seconds !== undefined ? (
                <>
                  <span>·</span>
                  <span>Up {formatUptime(hostMetrics.uptime_seconds)}</span>
                </>
              ) : null}
            </div>
          </div>

          {hostMetrics ? (
            <>
              <div className="sd-break sd-body-sm" style={{ fontSize: '0.75rem' }}>
                {hostMetrics.os_pretty_name ?? 'Linux'} · kernel{' '}
                <span className="sd-mono">{hostMetrics.kernel_release ?? 'unknown'}</span>
              </div>
              {hostMetrics.cpu_usage_percent !== null ? (
                <ProgressBar label="CPU Utilization" value={hostMetrics.cpu_usage_percent} />
              ) : (
                <div className="sd-body-sm sd-text-tertiary">CPU utilization: unavailable</div>
              )}
              {hostMetrics.mem_used_percent !== null ? (
                <ProgressBar
                  label="Memory Utilization"
                  value={hostMetrics.mem_used_percent}
                  valueText={`${hostMetrics.mem_used_percent.toFixed(1)}% (${formatBytes(memUsedBytes)} used / ${formatBytes(hostMetrics.mem_available_bytes)} free)`}
                />
              ) : (
                <div className="sd-body-sm sd-text-tertiary">Memory utilization: unavailable</div>
              )}
              {hostMetrics.load_avg_1m !== null ? (
                <div className="sd-tile sd-pad-inset sd-mono sd-num sd-text-tertiary">
                  Load average: {hostMetrics.load_avg_1m.toFixed(2)} /{' '}
                  {hostMetrics.load_avg_5m?.toFixed(2) ?? '-'} /{' '}
                  {hostMetrics.load_avg_15m?.toFixed(2) ?? '-'}
                </div>
              ) : null}
            </>
          ) : (
            <span className="sd-body-sm sd-text-tertiary">Host metrics unavailable.</span>
          )}
        </BentoCard>

        <BentoCard compact ariaLabel="Active incidents" className="sd-span-6">
          <div className="sd-row sd-between sd-gap-2">
            <h2 className="sd-eyebrow" style={{ margin: 0 }}>
              Active Incidents ({incidentItems.length})
            </h2>
            <ActionButton intent="secondary" size="sm" onClick={onOpenIncidents}>
              Open Incident Center
            </ActionButton>
          </div>

          {incidentItems.length === 0 ? (
            <StateBanner
              kind="empty"
              title="No active incidents"
              message="Informational observations (such as Hermes Webapp port 9120 or battery threshold-controlled pause) are kept separate from incidents."
            />
          ) : (
            <div className="sd-col sd-gap-2">
              {incidentItems.slice(0, 3).map((inc) => (
                <button
                  key={inc.incident_id}
                  type="button"
                  onClick={() =>
                    onSelectIncident ? onSelectIncident(inc.incident_id) : onOpenIncidents()
                  }
                  className="sd-row-item"
                  style={{ borderLeftColor: SEVERITY_CSS_VARS[inc.severity].color }}
                >
                  <div className="sd-row sd-between sd-wrap sd-gap-2">
                    <div className="sd-row sd-wrap sd-flex-1 sd-gap-2">
                      <SeverityBadge severity={inc.severity} />
                      <span
                        className="sd-break sd-text-primary"
                        style={{ fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        {inc.title}
                      </span>
                    </div>
                    <div className="sd-row sd-gap-2 sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
                      <Badge variant="default" className="sd-pill sd-pill--badge">
                        {DOMAIN_META[inc.domain].label}
                      </Badge>
                      <span className="sd-mono sd-num">{inc.occurrence_count}x</span>
                    </div>
                  </div>
                  <span className="sd-break sd-body-sm" style={{ fontSize: '0.75rem' }}>
                    {inc.explanation}
                  </span>
                </button>
              ))}
            </div>
          )}
        </BentoCard>
      </div>
    </div>
  )
}
