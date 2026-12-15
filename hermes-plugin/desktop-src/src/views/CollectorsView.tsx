import { Badge, type PluginContext } from '@hermes/plugin-sdk'
import { useMemo, useState } from 'react'
import { useDomainObservationsQuery, useJournalProbeQuery } from '../api/queries'
import {
  ALL_COLLECTOR_STATUSES,
  ApiClientError,
  type CapabilitiesFreshnessResponse,
  type CapabilityFreshnessItem,
  type CollectorStatus,
  type DomainName,
} from '../api/types'
import { ActionButton } from '../components/ActionButton'
import { BentoCard } from '../components/BentoCard'
import { CollectorCard } from '../components/CollectorCard'
import { CollectorDetail } from '../components/CollectorDetail'
import { FilterBar, type FilterSelectField } from '../components/FilterBar'
import { MetricCard } from '../components/MetricCard'
import { StateBanner } from '../components/StateBanner'
import {
  type DerivedFreshnessState,
  collectorToDomain,
  deriveFreshnessPresentation,
  formatCollectorLabel,
} from '../components/formatters'

export interface CollectorsViewProps {
  ctx: PluginContext
  capabilitiesFreshness: CapabilitiesFreshnessResponse | undefined
  isLoading: boolean
  error: unknown
  selectedCollector: string | null
  onSelectCollector: (collectorName: string | null) => void
  onRefresh: () => void
  onOpenDomain: (domain: DomainName) => void
  onOpenObservation: (observationId: string, domain: DomainName) => void
}

export function filterCollectors(
  collectors: readonly CapabilityFreshnessItem[],
  statusFilter: CollectorStatus | 'all',
  freshnessFilter: DerivedFreshnessState | 'all',
  searchText: string
): CapabilityFreshnessItem[] {
  const q = searchText.trim().toLowerCase()
  return collectors.filter((item) => {
    if (statusFilter !== 'all' && item.capability.status !== statusFilter) {
      return false
    }
    if (
      freshnessFilter !== 'all' &&
      deriveFreshnessPresentation(item.freshness).state !== freshnessFilter
    ) {
      return false
    }
    if (q) {
      const label = formatCollectorLabel(item.collector).toLowerCase()
      const hit =
        item.collector.toLowerCase().includes(q) ||
        label.includes(q) ||
        (item.capability.reason?.toLowerCase().includes(q) ?? false) ||
        item.capability.available_features.some((f) => f.toLowerCase().includes(q)) ||
        item.capability.unavailable_features.some((f) => f.toLowerCase().includes(q))
      if (!hit) return false
    }
    return true
  })
}

export function CollectorsView({
  ctx,
  capabilitiesFreshness,
  isLoading,
  error,
  selectedCollector,
  onSelectCollector,
  onRefresh,
  onOpenDomain,
  onOpenObservation,
}: CollectorsViewProps) {
  const [statusFilter, setStatusFilter] = useState<CollectorStatus | 'all'>('all')
  const [freshnessFilter, setFreshnessFilter] = useState<DerivedFreshnessState | 'all'>('all')
  const [searchText, setSearchText] = useState<string>('')

  const journalQuery = useJournalProbeQuery(ctx, true)

  const collectors = capabilitiesFreshness?.collectors ?? []
  const selectedItem = useMemo(
    () =>
      selectedCollector ? collectors.find((c) => c.collector === selectedCollector) ?? null : null,
    [collectors, selectedCollector]
  )
  const selectedDomain = selectedItem ? collectorToDomain(selectedItem.collector) : null

  const assocObsQuery = useDomainObservationsQuery(
    ctx,
    selectedDomain ?? 'hardware',
    25,
    selectedDomain !== null
  )

  const filteredCollectors = useMemo(
    () => filterCollectors(collectors, statusFilter, freshnessFilter, searchText),
    [collectors, statusFilter, freshnessFilter, searchText]
  )

  const totalCount = collectors.length
  const availableCount = collectors.filter((c) => c.capability.status === 'available').length
  const degradedCount = collectors.filter((c) => c.capability.status === 'degraded').length
  const unavailableCount = collectors.filter((c) => c.capability.status === 'unavailable').length
  const failingCount = collectors.filter((c) => (c.freshness?.consecutive_failures ?? 0) > 0).length
  const staleCount = collectors.filter((c) => c.freshness?.stale === true).length
  const availableButStaleCount = collectors.filter(
    (c) => c.capability.status === 'available' && c.freshness?.stale === true
  ).length

  const selects: FilterSelectField[] = [
    {
      id: 'sd-col-status',
      label: 'Capability Availability',
      value: statusFilter,
      options: [
        { value: 'all', label: 'All capabilities' },
        ...ALL_COLLECTOR_STATUSES.map((s) => ({
          value: s,
          label: s.charAt(0).toUpperCase() + s.slice(1),
        })),
      ],
      onChange: (v) => setStatusFilter(v === 'all' ? 'all' : (v as CollectorStatus)),
    },
    {
      id: 'sd-col-freshness',
      label: 'Freshness State',
      value: freshnessFilter,
      options: [
        { value: 'all', label: 'All freshness' },
        { value: 'fresh', label: 'Fresh' },
        { value: 'aging', label: 'Aging (UI)' },
        { value: 'stale', label: 'Stale' },
        { value: 'unavailable', label: 'Unavailable' },
        { value: 'unknown', label: 'Unknown' },
      ],
      onChange: (v) => setFreshnessFilter(v === 'all' ? 'all' : (v as DerivedFreshnessState)),
    },
  ]

  const hasActiveFilters =
    statusFilter !== 'all' || freshnessFilter !== 'all' || searchText.trim().length > 0

  const handleReset = () => {
    setStatusFilter('all')
    setFreshnessFilter('all')
    setSearchText('')
  }

  return (
    <div className="sd-col sd-gap-4">
      <BentoCard compact ariaLabel="Collectors and freshness overview">
        <div className="sd-row sd-between sd-wrap sd-gap-2">
          <div className="sd-col sd-gap-1">
            <h2 className="sd-heading-sm">Collectors & Freshness</h2>
            <p className="sd-body-sm" style={{ margin: 0 }}>
              Capability availability and observation freshness are tracked independently. A
              permission-limited feature is not a collector failure.
            </p>
          </div>
          <ActionButton intent="secondary" size="sm" onClick={onRefresh}>
            Refresh Inventory
          </ActionButton>
        </div>

        <div className="sd-grid-3">
          <MetricCard label="Known Collectors" value={String(totalCount)} />
          <MetricCard label="Available" value={String(availableCount)} />
          <MetricCard label="Degraded" value={String(degradedCount)} />
          <MetricCard label="Unavailable" value={String(unavailableCount)} />
          <MetricCard label="Consecutive Failures" value={String(failingCount)} />
          <MetricCard label="Stale" value={String(staleCount)} />
        </div>

        {availableButStaleCount > 0 ? (
          <StateBanner
            kind="stale"
            title={`${availableButStaleCount} available collector(s) have stale data`}
            message="Capability remains available, but the last successful collection exceeded the freshness threshold."
          />
        ) : null}
      </BentoCard>

      {journalQuery.data?.probe ? (
        <section
          aria-label="Journal probe security policy"
          className="sd-tile sd-pad-inset sd-row sd-between sd-wrap sd-gap-2"
          style={{ fontSize: '0.75rem' }}
        >
          <div className="sd-row sd-wrap sd-gap-2">
            <span className="sd-text-primary" style={{ fontWeight: 600 }}>
              Journal Scope Policy:
            </span>
            <Badge variant="default" className="sd-pill sd-pill--badge sd-mono">
              SD_JOURNAL_SCOPE={journalQuery.data.probe.journal_scope}
            </Badge>
            <span className="sd-text-secondary">
              System journal:{' '}
              {journalQuery.data.probe.system_journal_policy_disabled
                ? 'Disabled by policy'
                : journalQuery.data.probe.system_journal_readable
                  ? 'Readable'
                  : 'Unavailable'}
            </span>
          </div>
          <span className="sd-mono sd-text-tertiary">
            Payload cap:{' '}
            {journalQuery.data.probe.data_threshold_bytes !== null
              ? `${journalQuery.data.probe.data_threshold_bytes} bytes`
              : 'Unavailable'}{' '}
            · Cached: {journalQuery.data.probe.cached ? 'yes' : 'no'}
          </span>
        </section>
      ) : null}

      <FilterBar
        ariaLabel="Filter collectors"
        selects={selects}
        searchValue={searchText}
        searchPlaceholder="Search collector name or feature..."
        onSearchChange={setSearchText}
        hasActiveFilters={hasActiveFilters}
        onReset={handleReset}
      />

      {error ? (
        <StateBanner
          kind={
            error instanceof ApiClientError && error.kind === 'daemon_offline'
              ? 'daemon_offline'
              : 'error'
          }
          title={
            error instanceof ApiClientError && error.kind === 'daemon_offline'
              ? 'System Details daemon is unreachable'
              : 'Failed loading collector inventory'
          }
          message={error instanceof Error ? error.message : String(error)}
          actionLabel="Retry"
          onAction={onRefresh}
        />
      ) : null}

      <div className="sd-bento-grid-12">
        <section
          aria-label="Collector capability and freshness list"
          className={`sd-col sd-gap-2 ${selectedItem ? 'sd-span-7' : 'sd-span-12'}`}
        >
          {isLoading && collectors.length === 0 ? (
            <StateBanner
              kind="loading"
              title="Loading collector inventory..."
              message="Fetching capability and freshness telemetry from sd-daemon."
            />
          ) : filteredCollectors.length === 0 ? (
            <StateBanner
              kind="empty"
              title="No collectors match current filters"
              message={
                collectors.length === 0
                  ? 'No collectors were reported by /daemon/capabilities/freshness.'
                  : 'Clear or adjust capability and freshness filters to see other collectors.'
              }
            />
          ) : (
            filteredCollectors.map((item) => (
              <CollectorCard
                key={item.collector}
                item={item}
                selected={item.collector === selectedCollector}
                onSelect={(name) => onSelectCollector(name === selectedCollector ? null : name)}
              />
            ))
          )}
        </section>

        {selectedItem ? (
          <div className="sd-span-5">
            <CollectorDetail
              item={selectedItem}
              associatedObservations={selectedDomain ? assocObsQuery.data?.items ?? [] : []}
              onClose={() => onSelectCollector(null)}
              onOpenDomain={onOpenDomain}
              onOpenObservation={onOpenObservation}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
