import { Badge } from '@hermes/plugin-sdk'
import type { JournalProbeResponse, NormalizedObservation } from '../../api/types'
import { ActionButton } from '../../components/ActionButton'
import { AvailabilityBadge } from '../../components/AvailabilityBadge'
import { BentoCard } from '../../components/BentoCard'
import { MetricCard } from '../../components/MetricCard'
import { StateBanner } from '../../components/StateBanner'
import { asBoolVal, asNum, asObj, asStr, asStrList, findObservation } from '../../components/formatters'

export interface SecurityViewProps {
  observations: readonly NormalizedObservation[]
  journalProbe?: JournalProbeResponse | null
  onOpenNetwork: () => void
}

export function SecurityView({ observations, journalProbe, onOpenNetwork }: SecurityViewProps) {
  const seObs = findObservation(observations, 'selinux_status')
  const auditObs = findObservation(observations, 'audit_avc_visibility')
  const kernelObs = findObservation(observations, 'kernel_security_posture')
  const listenerSumObs = findObservation(observations, 'listener_exposure_summary')

  const se = asObj(seObs?.value)
  const audit = asObj(auditObs?.value)
  const kernel = asObj(kernelObs?.value)
  const lsum = asObj(listenerSumObs?.value)

  if (observations.length === 0 && !journalProbe) {
    return (
      <StateBanner
        kind="empty"
        title="No security observations available"
        message="SELinux, audit visibility, and kernel security telemetry has not been reported yet."
      />
    )
  }

  const avcCount = asNum(audit?.avc_record_count)
  const journalScope =
    journalProbe?.probe?.journal_scope ?? asStr(audit?.journal_scope) ?? 'user_only'
  const dataThreshold = journalProbe?.probe?.data_threshold_bytes ?? null

  return (
    <div className="sd-col sd-gap-4">
      <section aria-label="SELinux enforcement posture" className="sd-col sd-gap-2">
        <div className="sd-row sd-between sd-gap-2">
          <h3 className="sd-eyebrow" style={{ margin: 0 }}>
            SELinux Posture
          </h3>
          {seObs ? (
            <AvailabilityBadge availability={seObs.availability} reason={seObs.availability_reason} />
          ) : null}
        </div>
        {se ? (
          <div className="sd-grid-4">
            <MetricCard
              label="Observed Mode"
              value={asStr(se.mode) ?? 'unknown'}
              subtext={asBoolVal(se.enabled) === true ? 'SELinux enabled' : 'Not enabled'}
            />
            <MetricCard
              label="Configured Mode"
              value={asStr(se.configured_mode) ?? 'Unavailable'}
              subtext="/etc/selinux/config"
            />
            <MetricCard
              label="Policy Type"
              value={asStr(se.policy_type) ?? 'Unavailable'}
              subtext={
                asNum(se.policy_version) !== null ? `Policy v${asNum(se.policy_version)}` : null
              }
            />
            <MetricCard
              label="selinuxfs"
              value={asBoolVal(se.selinuxfs_mounted) === true ? 'Mounted' : 'Not mounted'}
            />
          </div>
        ) : (
          <StateBanner
            kind="empty"
            title="SELinux status unavailable"
            message={seObs?.availability_reason ?? 'Unable to read SELinux runtime state.'}
          />
        )}
      </section>

      <section aria-label="Audit and journal visibility boundaries" className="sd-col sd-gap-2">
        <h3 className="sd-eyebrow" style={{ margin: 0 }}>
          Audit & Journal Visibility Boundaries
        </h3>
        <div className="sd-grid-2">
          <BentoCard as="div" compact>
            <div className="sd-row sd-between sd-gap-2">
              <span className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                Audit Service & AVC Visibility
              </span>
              {auditObs ? (
                <AvailabilityBadge
                  availability={auditObs.availability}
                  reason={auditObs.availability_reason}
                />
              ) : null}
            </div>
            <div className="sd-body-sm">
              auditd.service:{' '}
              <span className="sd-mono">
                {asStr(audit?.audit_service_active_state) ?? 'unknown'}
              </span>{' '}
              ({asStr(audit?.audit_service_availability) ?? 'unknown'})
            </div>
            <div className="sd-body-sm">
              AVC Record Count:{' '}
              <span className="sd-mono">
                {avcCount !== null
                  ? String(avcCount)
                  : 'Unavailable (permission-limited — not zero)'}
              </span>
            </div>
            <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
              {auditObs?.availability_reason ??
                'Audit logs require privileged access; unprivileged mode never infers zero AVC events.'}
            </p>
          </BentoCard>

          <BentoCard as="div" compact>
            <div className="sd-row sd-between sd-wrap sd-gap-2">
              <span className="sd-text-primary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                Journal Scope Policy
              </span>
              <Badge variant="default" className="sd-pill sd-pill--badge sd-mono">
                SD_JOURNAL_SCOPE={journalScope}
              </Badge>
            </div>
            <div className="sd-body-sm">
              System journal:{' '}
              {journalProbe?.probe?.system_journal_policy_disabled !== false
                ? 'Disabled by policy (user_only)'
                : journalProbe?.probe?.system_journal_readable
                  ? 'Readable'
                  : 'Unavailable'}
            </div>
            <div className="sd-body-sm">
              User journal:{' '}
              {journalProbe?.probe?.user_journal_readable === true
                ? 'Readable'
                : journalProbe?.probe?.user_journal_readable === false
                  ? 'Unavailable'
                  : 'Not probed yet'}
              {dataThreshold !== null ? ` · Payload cap: ${dataThreshold} bytes` : ''}
            </div>
            <p className="sd-body-sm sd-text-tertiary" style={{ margin: 0, fontSize: '0.75rem' }}>
              Strict least-privilege policy enforced inside sd-daemon; no privileged log escalation.
            </p>
          </BentoCard>
        </div>
      </section>

      <div className="sd-grid-2">
        <BentoCard compact ariaLabel="Kernel security posture">
          <div className="sd-row sd-between sd-gap-2">
            <span className="sd-eyebrow">Kernel Security Posture</span>
            {kernelObs ? <AvailabilityBadge availability={kernelObs.availability} /> : null}
          </div>
          {kernel ? (
            <div className="sd-col sd-gap-1 sd-body-sm">
              <span>Lockdown mode: {asStr(kernel.lockdown_mode) ?? 'Unavailable'}</span>
              <span className="sd-mono">
                kptr_restrict={asNum(kernel.kptr_restrict) ?? '?'} · yama.ptrace_scope=
                {asNum(kernel.yama_ptrace_scope) ?? '?'} · unprivileged_bpf_disabled=
                {asNum(kernel.unprivileged_bpf_disabled) ?? '?'}
              </span>
              <span>
                Security mounts: {asStrList(kernel.security_mounts).join(', ') || 'None detected'}
              </span>
            </div>
          ) : (
            <span className="sd-body-sm sd-text-tertiary">
              Kernel security posture unavailable.
            </span>
          )}
        </BentoCard>

        <BentoCard compact ariaLabel="Listener exposure summary">
          <div className="sd-row sd-between sd-wrap sd-gap-2">
            <span className="sd-eyebrow">Listening Socket Summary</span>
            <ActionButton intent="secondary" size="sm" onClick={onOpenNetwork}>
              Inspect in Network
            </ActionButton>
          </div>
          {lsum ? (
            <div className="sd-grid-2 sd-body-sm sd-num" style={{ fontSize: '0.75rem' }}>
              <span>Total listeners: {asNum(lsum.total_listeners) ?? '?'}</span>
              <span>Known expected: {asNum(lsum.known_expected_count) ?? '?'}</span>
              <span>Loopback only: {asNum(lsum.loopback_only_count) ?? '?'}</span>
              <span>Unidentified wildcard: {asNum(lsum.unidentified_wildcard_count) ?? '?'}</span>
              <span className="sd-text-tertiary" style={{ gridColumn: '1 / -1' }}>
                Permission-limited attribution (other UIDs):{' '}
                {asNum(lsum.permission_limited_attribution_count) ?? '?'}
              </span>
            </div>
          ) : (
            <span className="sd-body-sm sd-text-tertiary">
              Listener exposure summary unavailable.
            </span>
          )}
        </BentoCard>
      </div>
    </div>
  )
}
