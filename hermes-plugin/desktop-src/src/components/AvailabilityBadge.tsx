import { StatusDot } from '@hermes/plugin-sdk'
import type { CollectorStatus, FeatureAvailability } from '../api/types'

export type AvailabilityState = FeatureAvailability | CollectorStatus

interface AvailabilityMeta {
  label: string
  tone: 'good' | 'warn' | 'bad' | 'muted'
  description: string
  pillClass: string
}

const AVAILABILITY_META: Record<AvailabilityState, AvailabilityMeta> = {
  available: {
    label: 'Available',
    tone: 'good',
    description: 'Telemetry source is accessible and returning real data.',
    pillClass: 'sd-pill--healthy',
  },
  degraded: {
    label: 'Degraded',
    tone: 'warn',
    description: 'Some features are unavailable or permission-limited.',
    pillClass: 'sd-pill--warning',
  },
  unavailable: {
    label: 'Unavailable',
    tone: 'bad',
    description: 'Collector could not access telemetry.',
    pillClass: 'sd-pill--critical',
  },
  permission_limited: {
    label: 'Permission Limited',
    tone: 'muted',
    description: 'Restricted by unprivileged user boundary (never inferred as zero).',
    pillClass: 'sd-pill--unknown sd-pill--dashed',
  },
  not_detected: {
    label: 'Not Detected',
    tone: 'muted',
    description: 'Hardware or subsystem is not present on this host.',
    pillClass: 'sd-pill--unknown sd-pill--dashed',
  },
  unsupported: {
    label: 'Unsupported',
    tone: 'muted',
    description: 'Interface is not supported on this platform.',
    pillClass: 'sd-pill--unknown sd-pill--dashed',
  },
  dependency_missing: {
    label: 'Dependency Missing',
    tone: 'warn',
    description: 'Optional host library or service is not installed.',
    pillClass: 'sd-pill--attention sd-pill--dashed',
  },
  temporarily_unavailable: {
    label: 'Temporarily Unavailable',
    tone: 'warn',
    description: 'Host service did not respond in time or is currently offline.',
    pillClass: 'sd-pill--warning',
  },
  disabled_by_policy: {
    label: 'Disabled by Policy',
    tone: 'muted',
    description: 'Intentionally disabled by security policy.',
    pillClass: 'sd-pill--info sd-pill--dashed',
  },
  unknown: {
    label: 'Unknown',
    tone: 'muted',
    description: 'Availability has not been determined yet.',
    pillClass: 'sd-pill--unknown sd-pill--dashed',
  },
}

export function getAvailabilityMeta(state: AvailabilityState): AvailabilityMeta {
  return AVAILABILITY_META[state]
}

export interface AvailabilityBadgeProps {
  availability: AvailabilityState
  reason?: string | null
  className?: string
}

export function AvailabilityBadge({ availability, reason, className = '' }: AvailabilityBadgeProps) {
  const meta = getAvailabilityMeta(availability)
  return (
    <span
      title={reason ?? meta.description}
      aria-label={`Availability: ${meta.label}`}
      data-sd-availability={availability}
      className={`sd-pill ${meta.pillClass} ${className}`.trim()}
    >
      <StatusDot tone={meta.tone} />
      <span>{meta.label}</span>
    </span>
  )
}
