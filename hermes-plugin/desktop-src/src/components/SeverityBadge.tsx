import { StatusDot } from '@hermes/plugin-sdk'
import type { HealthSeverity } from '../api/types'

interface SeverityDisplayMeta {
  label: string
  tone: 'good' | 'warn' | 'bad' | 'muted'
  pillClass: string
}

const SEVERITY_META: Record<HealthSeverity, SeverityDisplayMeta> = {
  healthy: {
    label: 'Healthy',
    tone: 'good',
    pillClass: 'sd-pill--healthy',
  },
  info: {
    label: 'Info',
    tone: 'muted',
    pillClass: 'sd-pill--info',
  },
  attention: {
    label: 'Attention',
    tone: 'warn',
    pillClass: 'sd-pill--attention',
  },
  warning: {
    label: 'Warning',
    tone: 'warn',
    pillClass: 'sd-pill--warning',
  },
  critical: {
    label: 'Critical',
    tone: 'bad',
    pillClass: 'sd-pill--critical',
  },
  unknown: {
    label: 'Unknown',
    tone: 'muted',
    pillClass: 'sd-pill--unknown sd-pill--dashed',
  },
}

export function getSeverityMeta(severity: HealthSeverity): SeverityDisplayMeta {
  return SEVERITY_META[severity]
}

export interface SeverityBadgeProps {
  severity: HealthSeverity
  className?: string
}

export function SeverityBadge({ severity, className = '' }: SeverityBadgeProps) {
  const meta = getSeverityMeta(severity)
  return (
    <span
      aria-label={`Severity: ${meta.label}`}
      data-sd-severity={severity}
      className={`sd-pill ${meta.pillClass} ${className}`.trim()}
    >
      <StatusDot tone={meta.tone} />
      <span>{meta.label}</span>
    </span>
  )
}
