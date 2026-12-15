import { Badge } from '@hermes/plugin-sdk'
import type { NormalizedObservation, SystemdProbeSnapshot } from '../../api/types'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { BentoCard } from '../../components/BentoCard'
import { MetricCard } from '../../components/MetricCard'
import { StateBanner } from '../../components/StateBanner'
import {
  asNum,
  asObj,
  asStr,
  filterObservationsByPrefix,
  findObservation,
} from '../../components/formatters'

export interface ServicesViewProps {
  observations: readonly NormalizedObservation[]
  systemdProbe: SystemdProbeSnapshot | null
}

function ManagerCard({
  title,
  subtitle,
  obs,
  extraLine,
}: {
  title: string
  subtitle: string
  obs: NormalizedObservation | undefined
  extraLine?: string | null
}) {
  const val = asObj(obs?.value)
  const failedCount = asNum(val?.failed_count)

  return (
    <BentoCard compact ariaLabel={title}>
      <div className="sd-row sd-between sd-wrap sd-gap-2">
        <div className="sd-col sd-gap-1">
          <span className="sd-heading-sm">{title}</span>
          <span className="sd-body-sm sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
            {subtitle}
          </span>
        </div>
        {obs ? (
          <AvailabilityBadge availability={obs.availability} reason={obs.availability_reason} />
        ) : (
          <AvailabilityBadge availability="unknown" />
        )}
      </div>

      {val ? (
        <>
          <div className="sd-grid-3">
            <MetricCard label="Manager State" value={asStr(val.manager_state) ?? 'unknown'} mono />
            <MetricCard
              label="Running Units"
              value={asNum(val.running_count) !== null ? String(asNum(val.running_count)) : 'Unavailable'}
            />
            <MetricCard
              label="Failed Units"
              value={failedCount !== null ? String(failedCount) : 'Unavailable'}
            />
            <MetricCard
              label="Loaded Units"
              value={asNum(val.loaded_count) !== null ? String(asNum(val.loaded_count)) : 'Unavailable'}
            />
            <MetricCard
              label="Active Units"
              value={asNum(val.active_count) !== null ? String(asNum(val.active_count)) : 'Unavailable'}
            />
            <MetricCard
              label="Service Units"
              value={asNum(val.service_count) !== null ? String(asNum(val.service_count)) : 'Unavailable'}
            />
          </div>
          {extraLine ? <div className="sd-body-sm">{extraLine}</div> : null}
        </>
      ) : (
        <span className="sd-body-sm sd-text-tertiary">
          {obs?.availability_reason ?? 'Manager summary unavailable.'}
        </span>
      )}
    </BentoCard>
  )
}

export function ServicesView({ observations, systemdProbe }: ServicesViewProps) {
  const sysObs = findObservation(observations, 'systemd_manager:system')
  const usrObs = findObservation(observations, 'systemd_manager:user')
  const attrObs = findObservation(observations, 'process_attribution')
  const failedUnitObs = filterObservationsByPrefix(observations, 'systemd_failed_unit:')

  if (observations.length === 0 && !systemdProbe) {
    return (
      <StateBanner
        kind="empty"
        title="No services observations available"
        message="System and user systemd manager telemetry has not been reported yet."
      />
    )
  }

  const hermesSummary = systemdProbe?.hermes_gateway_active_state
    ? `hermes-gateway.service: ${systemdProbe.hermes_gateway_active_state} (${systemdProbe.hermes_gateway_sub_state ?? 'unknown'})`
    : null

  return (
    <div className="sd-col sd-gap-4">
      <div className="sd-grid-2">
        <ManagerCard
          title="System Service Manager"
          subtitle="systemd --system (host services; read-only visibility)"
          obs={sysObs}
        />
        <ManagerCard
          title="Current User Service Manager"
          subtitle="systemd --user (current UID session only; other users never inspected)"
          obs={usrObs}
          extraLine={hermesSummary}
        />
      </div>

      <section aria-label="Failed systemd units" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Failed Units ({failedUnitObs.length})
        </h3>
        {failedUnitObs.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No failed system or user units"
            message="Both system and current-user systemd managers report zero failed units. Service controls are disabled in strictly read-only mode."
          />
        ) : (
          <div className="sd-col sd-gap-2">
            {failedUnitObs.map((obs) => {
              const u = asObj(obs.value)
              const name = asStr(u?.name) ?? obs.feature
              const scope = asStr(u?.scope) ?? 'unknown'
              return (
                <BentoCard key={obs.observation_id} as="div" compact>
                  <div className="sd-row sd-between sd-wrap sd-gap-2">
                    <div className="sd-col sd-gap-1">
                      <div className="sd-row sd-wrap sd-gap-2">
                        <span className="sd-mono sd-text-primary" style={{ fontWeight: 600 }}>
                          {name}
                        </span>
                        <Badge variant="default" className="sd-pill sd-pill--badge">
                          {scope}
                        </Badge>
                        <Badge variant="default" className="sd-pill sd-pill--badge">
                          {asStr(u?.active_state) ?? 'failed'}/{asStr(u?.sub_state) ?? 'failed'}
                        </Badge>
                      </div>
                      {asStr(u?.description) ? (
                        <span className="sd-body-sm">{asStr(u?.description)}</span>
                      ) : null}
                    </div>
                    <span className="sd-mono sd-text-tertiary">{obs.provenance}</span>
                  </div>
                </BentoCard>
              )
            })}
          </div>
        )}
      </section>

      {attrObs && attrObs.availability === 'permission_limited' ? (
        <StateBanner
          kind="permission_limited"
          title="Other-UID service process attribution is permission-limited"
          message={
            attrObs.availability_reason ??
            'Unprivileged mode reads unit state safely without escalating to inspect other users’ private process state.'
          }
        />
      ) : null}
    </div>
  )
}
