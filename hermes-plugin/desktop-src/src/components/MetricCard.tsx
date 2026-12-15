import type { ReactNode } from 'react'

export interface MetricCardProps {
  label: string
  value: string
  subtext?: string | null
  badge?: ReactNode
  mono?: boolean
}

export function MetricCard({ label, value, subtext, badge, mono = false }: MetricCardProps) {
  return (
    <div className="sd-tile sd-pad-inset sd-col sd-gap-1">
      <div className="sd-row sd-between sd-gap-2">
        <span className="sd-eyebrow">{label}</span>
        {badge}
      </div>
      <span
        className={`sd-break sd-num ${mono ? 'sd-mono' : 'sd-heading-sm'}`}
        style={{
          color: 'var(--sd-text-primary)',
          fontWeight: 600,
        }}
      >
        {value}
      </span>
      {subtext ? (
        <span className="sd-break sd-body-sm" style={{ fontSize: '0.75rem' }}>
          {subtext}
        </span>
      ) : null}
    </div>
  )
}
