import { Badge } from '@hermes/plugin-sdk'
import type { NormalizedObservation } from '../../api/types'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { BentoCard } from '../../components/BentoCard'
import { MetricCard } from '../../components/MetricCard'
import { ProgressBar } from '../../components/ProgressBar'
import { StateBanner } from '../../components/StateBanner'
import {
  asBoolVal,
  asNum,
  asObj,
  asStr,
  asStrList,
  findObservation,
  formatPercent,
} from '../../components/formatters'

export interface PowerViewProps {
  observations: readonly NormalizedObservation[]
}

function formatChargeStateLabel(chargeState: string | null, thresholdPause: boolean): string {
  if (thresholdPause || chargeState === 'threshold_controlled') {
    return 'Threshold-Controlled Pause'
  }
  switch (chargeState) {
    case 'charging':
      return 'Charging'
    case 'discharging':
      return 'Discharging'
    case 'full':
      return 'Full'
    case 'not_charging':
      return 'Not Charging'
    default:
      return 'Unknown'
  }
}

export function PowerView({ observations }: PowerViewProps) {
  const acObs = findObservation(observations, 'ac_power')
  const chargeObs = findObservation(observations, 'battery_charge')
  const healthObs = findObservation(observations, 'battery_health')
  const profileObs = findObservation(observations, 'power_profile')

  const charge = asObj(chargeObs?.value)
  const health = asObj(healthObs?.value)
  const profile = asObj(profileObs?.value)

  if (observations.length === 0) {
    return (
      <StateBanner
        kind="empty"
        title="No power observations available"
        message="Power and battery telemetry has not been reported by sd-daemon yet."
      />
    )
  }

  const onAc = asBoolVal(acObs?.value) ?? asBoolVal(charge?.on_ac_power)
  const pct = asNum(charge?.percentage)
  const startThreshold = asNum(charge?.charge_start_threshold)
  const endThreshold = asNum(charge?.charge_end_threshold)
  const thresholdPause = asBoolVal(charge?.threshold_controlled_pause) === true
  const chargeState = asStr(charge?.charge_state)
  const rawStatus = asStr(charge?.raw_status)

  const healthPct = asNum(health?.health_percent)
  const cycles = asNum(health?.cycle_count)
  const fullWh = asNum(health?.energy_full_wh)
  const designWh = asNum(health?.energy_full_design_wh)

  const activeProfile = asStr(profile?.active_profile)
  const availableProfiles = asStrList(profile?.available_profiles)
  const profileDriver = asStr(profile?.driver)

  return (
    <div className="sd-col sd-gap-4">
      <section aria-label="Battery charge and thresholds" className="sd-col sd-gap-2">
        <div className="sd-row sd-between sd-gap-2">
          <h3 className="sd-eyebrow" style={{ margin: 0 }}>
            Charge Level & Thresholds
          </h3>
          {chargeObs ? (
            <AvailabilityBadge
              availability={chargeObs.availability}
              reason={chargeObs.availability_reason}
            />
          ) : null}
        </div>

        {chargeObs?.availability === 'not_detected' ? (
          <StateBanner
            kind="empty"
            title="No battery detected"
            message="No battery was reported via sysfs or UPower on this host."
          />
        ) : charge ? (
          <BentoCard as="div" compact>
            <div className="sd-row sd-between sd-wrap sd-gap-2">
              <div className="sd-row sd-wrap sd-gap-2">
                <span className="sd-heading-sm sd-num">{formatPercent(pct, 0)}</span>
                <Badge variant="default" className="sd-pill sd-pill--badge">
                  {formatChargeStateLabel(chargeState, thresholdPause)}
                </Badge>
                <Badge variant="default" className="sd-pill sd-pill--badge">
                  {onAc === true ? 'AC Connected' : onAc === false ? 'On Battery' : 'AC Unknown'}
                </Badge>
              </div>
              {startThreshold !== null && endThreshold !== null ? (
                <span className="sd-mono sd-num sd-text-secondary">
                  Thresholds: {startThreshold}% – {endThreshold}%
                </span>
              ) : null}
            </div>

            {pct !== null ? (
              <ProgressBar
                label="Current Charge"
                value={pct}
                valueText={formatPercent(pct, 0)}
                thresholdStart={startThreshold}
                thresholdEnd={endThreshold}
              />
            ) : null}

            {thresholdPause ? (
              <p className="sd-body-sm" style={{ margin: 0 }}>
                Charging is intentionally paused within the configured {startThreshold ?? '?'}%–
                {endThreshold ?? '?'}% hardware charge thresholds while on AC power (raw status:{' '}
                {rawStatus ?? 'Not charging'}). This is expected protective behavior, not a fault.
              </p>
            ) : rawStatus ? (
              <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0 }}>
                Hardware status: {rawStatus}
              </p>
            ) : null}
          </BentoCard>
        ) : (
          <StateBanner
            kind="empty"
            title="Battery charge telemetry unavailable"
            message={chargeObs?.availability_reason ?? 'Unable to read current battery charge.'}
          />
        )}
      </section>

      <section aria-label="Battery health and long-term wear" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Battery Health & Wear (Independent of Charge Level)
        </h3>
        {health ? (
          <BentoCard as="div" compact>
            {healthPct !== null ? (
              <ProgressBar
                label="Retained Design Capacity"
                value={Math.min(100, healthPct)}
                valueText={formatPercent(healthPct, 2)}
              />
            ) : null}
            <div className="sd-grid-3">
              <MetricCard label="Battery Health" value={formatPercent(healthPct, 2)} />
              <MetricCard
                label="Cycle Count"
                value={cycles !== null ? `${cycles} cycles` : 'Unavailable'}
              />
              <MetricCard
                label="Full vs Design Capacity"
                value={
                  fullWh !== null && designWh !== null
                    ? `${fullWh.toFixed(2)} / ${designWh.toFixed(2)} Wh`
                    : 'Unavailable'
                }
              />
            </div>
          </BentoCard>
        ) : (
          <StateBanner
            kind="empty"
            title="Battery health wear data unavailable"
            message={healthObs?.availability_reason ?? 'Design capacity telemetry not available.'}
          />
        )}
      </section>

      <BentoCard compact ariaLabel="Power profile (read-only)">
        <div className="sd-row sd-between sd-wrap sd-gap-2">
          <span className="sd-eyebrow">System Power Profile (Read-Only)</span>
          {profileObs ? (
            <AvailabilityBadge
              availability={profileObs.availability}
              reason={profileObs.availability_reason}
            />
          ) : null}
        </div>
        {profile ? (
          <>
            <div className="sd-row sd-wrap sd-gap-2">
              <span className="sd-heading-sm">{activeProfile ?? 'Unavailable'}</span>
              {profileDriver ? (
                <span className="sd-mono sd-text-tertiary">driver={profileDriver}</span>
              ) : null}
            </div>
            {availableProfiles.length > 0 ? (
              <div className="sd-row sd-wrap sd-gap-2 sd-body-sm">
                <span>Available profiles:</span>
                {availableProfiles.map((p) => (
                  <Badge key={p} variant="default" className="sd-pill sd-pill--badge">
                    {p === activeProfile ? `${p} (active)` : p}
                  </Badge>
                ))}
              </div>
            ) : null}
            <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
              Read-only observation via UPower.PowerProfiles. Profile and threshold changes are
              disabled in strictly read-only mode.
            </p>
          </>
        ) : (
          <span className="sd-body-sm sd-text-tertiary">
            Power profile telemetry unavailable.
          </span>
        )}
      </BentoCard>
    </div>
  )
}
