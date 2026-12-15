import type { HostMetricsSnapshot, NormalizedObservation } from '../../api/types'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { BentoCard } from '../../components/BentoCard'
import { MetricCard } from '../../components/MetricCard'
import { ProgressBar } from '../../components/ProgressBar'
import { StateBanner } from '../../components/StateBanner'
import {
  asArr,
  asBoolVal,
  asNum,
  asObj,
  asStr,
  asStrList,
  findObservation,
  formatBytes,
  formatMhz,
  formatTempC,
} from '../../components/formatters'

export interface HardwareViewProps {
  observations: readonly NormalizedObservation[]
  hostMetrics: HostMetricsSnapshot | null
}

export function HardwareView({ observations, hostMetrics }: HardwareViewProps) {
  const cpuObs = findObservation(observations, 'cpu_scaling')
  const pkgTempObs = findObservation(observations, 'cpu_package_temp')
  const maxSensorObs = findObservation(observations, 'thermal_sensors_max')
  const fanObs = findObservation(observations, 'fan_telemetry')
  const gpuObs = findObservation(observations, 'discrete_gpu')

  const cpu = asObj(cpuObs?.value)
  const maxSensor = asObj(maxSensorObs?.value)
  const fans = asArr(fanObs?.value).map(asObj).filter((f): f is Record<string, unknown> => f !== null)
  const gpu = asObj(gpuObs?.value)

  const curMhz = asNum(cpu?.current_freq_mhz)
  const minMhz = asNum(cpu?.min_freq_mhz)
  const maxMhz = asNum(cpu?.max_freq_mhz)
  const freqPct =
    curMhz !== null && maxMhz !== null && maxMhz > 0 ? Math.min(100, (curMhz / maxMhz) * 100) : null

  if (observations.length === 0 && !hostMetrics) {
    return (
      <StateBanner
        kind="empty"
        title="No hardware observations available"
        message="Hardware telemetry has not been reported by sd-daemon yet."
      />
    )
  }

  return (
    <div className="sd-col sd-gap-4">
      <section aria-label="Processor and frequency scaling" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Processor & Scaling
        </h3>
        {cpu ? (
          <BentoCard as="div" compact>
            <div className="sd-row sd-between sd-wrap sd-gap-2">
              <div className="sd-col sd-gap-1">
                <span className="sd-heading-sm">
                  {asStr(cpu.model_name) ?? 'Processor identity unavailable'}
                </span>
                <span className="sd-body-sm">
                  {asStr(cpu.vendor_id) ?? 'Unknown vendor'} ·{' '}
                  {asStr(cpu.architecture) ?? 'Unknown arch'} · {asNum(cpu.physical_cores) ?? '?'}{' '}
                  cores / {asNum(cpu.logical_cpus) ?? '?'} threads
                </span>
              </div>
              {cpuObs ? <AvailabilityBadge availability={cpuObs.availability} /> : null}
            </div>
            <div className="sd-grid-3">
              <MetricCard label="Scaling Driver" value={asStr(cpu.scaling_driver) ?? 'Unavailable'} mono />
              <MetricCard label="Governor" value={asStr(cpu.scaling_governor) ?? 'Unavailable'} mono />
              <MetricCard
                label="Energy Preference"
                value={asStr(cpu.energy_performance_preference) ?? 'Unavailable'}
                mono
              />
            </div>
            {freqPct !== null ? (
              <ProgressBar
                label="Current Frequency"
                value={freqPct}
                valueText={`${formatMhz(curMhz)} (range ${formatMhz(minMhz)} – ${formatMhz(maxMhz)})`}
              />
            ) : null}
          </BentoCard>
        ) : (
          <StateBanner
            kind="empty"
            title="Processor scaling data unavailable"
            message={cpuObs?.availability_reason ?? 'CPU topology or cpufreq telemetry not exposed.'}
          />
        )}
      </section>

      <section aria-label="Thermal sensors and cooling" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Thermals & Cooling
        </h3>
        <div className="sd-grid-3">
          <MetricCard
            label="CPU Package Temp"
            value={
              pkgTempObs?.availability === 'available' ? formatTempC(pkgTempObs.value) : 'Unavailable'
            }
            subtext={
              pkgTempObs?.availability_reason ?? (pkgTempObs ? `Source: ${pkgTempObs.provenance}` : null)
            }
            badge={pkgTempObs ? <AvailabilityBadge availability={pkgTempObs.availability} /> : null}
          />
          <MetricCard
            label="Peak Hardware Sensor"
            value={maxSensor ? formatTempC(maxSensor.temp_c) : 'Unavailable'}
            subtext={
              maxSensor
                ? `${asStr(maxSensor.label) ?? asStr(maxSensor.driver) ?? 'Sensor'} · ${asNum(maxSensor.sensor_count) ?? '?'} active, ${asNum(maxSensor.filtered_count) ?? 0} invalid/inactive filtered`
                : 'No hwmon peak sensor reported'
            }
          />
          <MetricCard
            label="Cooling Fan"
            value={
              fans.length > 0 && asNum(fans[0]?.rpm) !== null
                ? `${asNum(fans[0]?.rpm)} RPM`
                : fanObs?.availability === 'not_detected'
                  ? 'Not detected'
                  : 'Unavailable'
            }
            subtext={
              fans.length > 0
                ? `${asStr(fans[0]?.driver) ?? 'fan'} · level=${asStr(fans[0]?.level) ?? 'unknown'}${
                    asNum(fans[0]?.rpm) === 0 && asStr(fans[0]?.level) === 'auto'
                      ? ' (0 RPM idle under auto control is normal)'
                      : ''
                  }`
                : fanObs?.availability_reason
            }
            badge={fanObs ? <AvailabilityBadge availability={fanObs.availability} /> : null}
          />
        </div>
      </section>

      <div className="sd-grid-2">
        <BentoCard compact ariaLabel="System memory">
          <span className="sd-eyebrow">System Memory</span>
          {hostMetrics && hostMetrics.mem_used_percent !== null ? (
            <>
              <ProgressBar
                label="Memory Utilization"
                value={hostMetrics.mem_used_percent}
                valueText={`${hostMetrics.mem_used_percent.toFixed(1)}%`}
              />
              <div className="sd-row sd-between sd-wrap sd-gap-2 sd-body-sm">
                <span>Total: {formatBytes(hostMetrics.mem_total_bytes)}</span>
                <span>Available: {formatBytes(hostMetrics.mem_available_bytes)}</span>
              </div>
            </>
          ) : (
            <span className="sd-body-sm sd-text-tertiary">Memory telemetry unavailable.</span>
          )}
        </BentoCard>

        <BentoCard compact ariaLabel="Graphics devices">
          <div className="sd-row sd-between sd-gap-2">
            <span className="sd-eyebrow">Graphics & Discrete GPU</span>
            {gpuObs ? (
              <AvailabilityBadge
                availability={gpuObs.availability}
                reason={gpuObs.availability_reason}
              />
            ) : null}
          </div>
          {gpu ? (
            <>
              <div className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                {asBoolVal(gpu.detected) === true
                  ? 'Discrete GPU detected'
                  : 'Integrated graphics only (no discrete GPU present — normal)'}
              </div>
              <div className="sd-mono sd-text-secondary">
                DRM devices: {asStrList(gpu.drm_cards).join(', ') || 'None'} · Drivers:{' '}
                {asStrList(gpu.drivers).join(', ') || 'None'}
              </div>
            </>
          ) : (
            <span className="sd-body-sm sd-text-tertiary">Graphics telemetry unavailable.</span>
          )}
        </BentoCard>
      </div>
    </div>
  )
}
