import { Badge } from '@hermes/plugin-sdk'
import type { NormalizedObservation } from '../../api/types'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { BentoCard } from '../../components/BentoCard'
import { MetricCard } from '../../components/MetricCard'
import { StateBanner } from '../../components/StateBanner'
import {
  asBoolVal,
  asNum,
  asObj,
  asStr,
  asStrList,
  filterObservationsByPrefix,
  findObservation,
} from '../../components/formatters'

export interface NetworkViewProps {
  observations: readonly NormalizedObservation[]
}

function classificationLabel(cls: string | null): string {
  switch (cls) {
    case 'known_expected_application':
      return 'Known Expected Application (Info)'
    case 'loopback_only':
      return 'Loopback Only'
    case 'permission_limited_listener':
      return 'Permission-Limited Attribution'
    case 'unidentified_listener':
      return 'Unidentified Listener'
    default:
      return 'Unknown'
  }
}

function listenerSortRank(cls: string | null): number {
  if (cls === 'known_expected_application') return 0
  if (cls === 'unidentified_listener') return 1
  if (cls === 'permission_limited_listener') return 2
  return 3
}

export function NetworkView({ observations }: NetworkViewProps) {
  const nmObs = findObservation(observations, 'network_connectivity')
  const dnsObs = findObservation(observations, 'dns_status')
  const fwObs = findObservation(observations, 'firewall_status')
  const listenerObs = filterObservationsByPrefix(observations, 'listener:')

  const nm = asObj(nmObs?.value)
  const dns = asObj(dnsObs?.value)
  const fw = asObj(fwObs?.value)

  if (observations.length === 0) {
    return (
      <StateBanner
        kind="empty"
        title="No network observations available"
        message="NetworkManager, DNS, FirewallD, and socket telemetry has not been reported yet."
      />
    )
  }

  const sortedListeners = [...listenerObs].sort((a, b) => {
    const ao = asObj(a.value)
    const bo = asObj(b.value)
    const rDiff =
      listenerSortRank(asStr(ao?.classification)) - listenerSortRank(asStr(bo?.classification))
    if (rDiff !== 0) return rDiff
    return (asNum(ao?.port) ?? 0) - (asNum(bo?.port) ?? 0)
  })

  return (
    <div className="sd-col sd-gap-4">
      <section aria-label="Connectivity, DNS, and Firewall posture" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Connectivity, DNS & Firewall
        </h3>
        <div className="sd-grid-3">
          <MetricCard
            label="NetworkManager"
            value={asStr(nm?.state) ?? 'Unavailable'}
            subtext={
              nm
                ? `Connectivity: ${asStr(nm.connectivity) ?? 'unknown'} · Active connections: ${asNum(nm.active_connection_count) ?? '?'}${
                    asBoolVal(nm.tailscale_present) ? ' · Tailscale active' : ''
                  }`
                : nmObs?.availability_reason
            }
            badge={nmObs ? <AvailabilityBadge availability={nmObs.availability} /> : null}
          />
          <MetricCard
            label="DNS (systemd-resolved)"
            value={
              asBoolVal(dns?.service_available) === true
                ? `${asNum(dns?.server_count) ?? '?'} resolver(s)`
                : 'Unavailable'
            }
            subtext={
              dns
                ? `Search: ${asStrList(dns.search_domains).join(', ') || 'none'} · Stub: ${asStr(dns.stub_listener) ?? '?'} · DNSSEC: ${asStr(dns.dnssec) ?? '?'}`
                : dnsObs?.availability_reason
            }
            badge={dnsObs ? <AvailabilityBadge availability={dnsObs.availability} /> : null}
          />
          <MetricCard
            label="FirewallD"
            value={
              fwObs?.availability === 'permission_limited'
                ? 'Permission-Limited'
                : asBoolVal(fw?.running) === true
                  ? `Active (${asStr(fw?.default_zone) ?? 'default'})`
                  : asBoolVal(fw?.running) === false
                    ? 'Inactive'
                    : 'Unavailable'
            }
            subtext={
              fw
                ? `Active zones: ${asStrList(fw.active_zones).join(', ') || 'none'}`
                : fwObs?.availability_reason
            }
            badge={fwObs ? <AvailabilityBadge availability={fwObs.availability} /> : null}
          />
        </div>
      </section>

      <section aria-label="Listening sockets and exposure context" className="sd-col sd-gap-2">
        <div className="sd-row sd-between sd-wrap sd-gap-2">
          <h3 className="sd-eyebrow" style={{ margin: 0 }}>
            Non-Loopback Listening Sockets ({sortedListeners.length})
          </h3>
          <span className="sd-body-sm sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
            External reachability is never verified by active scanning
          </span>
        </div>

        {sortedListeners.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No non-loopback listeners reported"
            message="No non-loopback TCP/UDP listening sockets were found in current observations."
          />
        ) : (
          <div className="sd-col sd-gap-2">
            {sortedListeners.map((obs) => {
              const s = asObj(obs.value)
              if (!s) return null
              const proto = asStr(s.protocol) ?? '?'
              const bind = asStr(s.bind_address) ?? '?'
              const port = asNum(s.port)
              const cls = asStr(s.classification)
              const appLabel = asStr(s.application_label)
              const unit = asStr(s.unit_name)
              const proc = asStr(s.process_name)
              const uid = asNum(s.owner_uid)
              const attrAvail = asStr(s.attribution_availability)
              const fwPermits = asBoolVal(s.firewall_permits_port)
              const fwZones = asStrList(s.firewall_permitted_zones)
              const ifaces = asStrList(s.potential_interfaces)
              const notes = asStrList(s.notes)

              return (
                <BentoCard key={obs.observation_id} as="div" compact>
                  <div className="sd-row sd-between sd-wrap sd-gap-2">
                    <div className="sd-row sd-wrap sd-gap-2">
                      <span className="sd-mono sd-text-primary" style={{ fontWeight: 600 }}>
                        {proto} {bind}:{port ?? '?'}
                      </span>
                      <Badge variant="default" className="sd-pill sd-pill--badge">
                        {classificationLabel(cls)}
                      </Badge>
                      {appLabel ? (
                        <Badge variant="default" className="sd-pill sd-pill--badge">
                          {appLabel}
                        </Badge>
                      ) : null}
                    </div>
                    <span className="sd-body-sm sd-text-tertiary" style={{ fontSize: '0.75rem' }}>
                      External reachability: Not verified
                    </span>
                  </div>

                  <div className="sd-grid-3 sd-body-sm" style={{ fontSize: '0.75rem' }}>
                    <span>
                      Process:{' '}
                      {attrAvail === 'available'
                        ? `${proc ?? 'unknown'}${unit ? ` (${unit})` : ''}`
                        : attrAvail === 'permission_limited'
                          ? `Permission-limited (UID ${uid ?? '?'})`
                          : 'Unattributed'}
                    </span>
                    <span>
                      Local Firewall:{' '}
                      {fwPermits === true
                        ? `Permitted (${fwZones.join(', ') || 'zone'})`
                        : fwPermits === false
                          ? 'Not permitted by active zones'
                          : 'Unknown'}
                    </span>
                    <span>
                      Potential Interfaces: {ifaces.length > 0 ? ifaces.join(', ') : 'None matched'}
                    </span>
                  </div>

                  {notes.length > 0 ? (
                    <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
                      {notes.join(' ')}
                    </p>
                  ) : null}
                </BentoCard>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
