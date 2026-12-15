import {
  ALL_DOMAINS,
  ALL_SEVERITIES,
  type DomainName,
  type HealthSeverity,
  type IncidentStatus,
} from '../api/types'
import { FilterBar, type FilterSelectField } from './FilterBar'
import { DOMAIN_META } from './formatters'

export type IncidentViewMode = 'active' | 'history'

export interface IncidentFiltersProps {
  mode: IncidentViewMode
  domain: DomainName | 'all'
  severity: HealthSeverity | 'all'
  status: IncidentStatus | 'all'
  limit: number
  searchText: string
  onModeChange: (mode: IncidentViewMode) => void
  onDomainChange: (domain: DomainName | 'all') => void
  onSeverityChange: (severity: HealthSeverity | 'all') => void
  onStatusChange: (status: IncidentStatus | 'all') => void
  onLimitChange: (limit: number) => void
  onSearchChange: (text: string) => void
  onReset: () => void
}

const INCIDENT_LIMITS = [25, 50, 100, 200] as const

export function IncidentFilters({
  mode,
  domain,
  severity,
  status,
  limit,
  searchText,
  onModeChange,
  onDomainChange,
  onSeverityChange,
  onStatusChange,
  onLimitChange,
  onSearchChange,
  onReset,
}: IncidentFiltersProps) {
  const selects: FilterSelectField[] = [
    {
      id: 'sd-inc-domain',
      label: 'Domain',
      value: domain,
      options: [
        { value: 'all', label: 'All domains' },
        ...ALL_DOMAINS.map((d) => ({ value: d, label: DOMAIN_META[d].label })),
      ],
      onChange: (v) => onDomainChange(v === 'all' ? 'all' : (v as DomainName)),
    },
    {
      id: 'sd-inc-severity',
      label: 'Severity',
      value: severity,
      options: [
        { value: 'all', label: 'All severities' },
        ...ALL_SEVERITIES.map((s) => ({
          value: s,
          label: s.charAt(0).toUpperCase() + s.slice(1),
        })),
      ],
      onChange: (v) => onSeverityChange(v === 'all' ? 'all' : (v as HealthSeverity)),
    },
  ]

  if (mode === 'history') {
    selects.push({
      id: 'sd-inc-status',
      label: 'Lifecycle Status',
      value: status,
      options: [
        { value: 'all', label: 'All statuses' },
        { value: 'active', label: 'Active' },
        { value: 'acknowledged', label: 'Acknowledged' },
        { value: 'resolved', label: 'Resolved' },
      ],
      onChange: (v) => onStatusChange(v === 'all' ? 'all' : (v as IncidentStatus)),
    })
  }

  selects.push({
    id: 'sd-inc-limit',
    label: 'Limit',
    value: String(limit),
    options: INCIDENT_LIMITS.map((n) => ({ value: String(n), label: `${n} max` })),
    onChange: (v) => onLimitChange(Number(v) || 50),
  })

  const hasActiveFilters =
    domain !== 'all' ||
    severity !== 'all' ||
    (mode === 'history' && status !== 'all') ||
    searchText.trim().length > 0

  return (
    <div className="sd-col sd-gap-2" style={{ gap: '10px' }}>
      <div role="tablist" aria-label="Incident list scope" className="sd-segmented" style={{ width: 'fit-content' }}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'active'}
          onClick={() => onModeChange('active')}
          className="sd-segmented__btn"
        >
          Active Incidents
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'history'}
          onClick={() => onModeChange('history')}
          className="sd-segmented__btn"
        >
          Incident History
        </button>
      </div>

      <FilterBar
        ariaLabel="Filter incidents"
        selects={selects}
        searchValue={searchText}
        searchPlaceholder="Filter title, rule, correlation, provenance..."
        onSearchChange={onSearchChange}
        hasActiveFilters={hasActiveFilters}
        onReset={onReset}
      />
    </div>
  )
}
