import { host, useValue, type PluginContext } from '@hermes/plugin-sdk'
import {
  useActiveIncidentsQuery,
  useCapabilitiesFreshnessQuery,
  useOverviewQuery,
  usePingQuery,
  useSystemHealthQuery,
} from '../api/queries'
import { ActionButton } from '../components/ActionButton'
import { BentoCard } from '../components/BentoCard'
import { FreshnessBadge } from '../components/FreshnessBadge'
import { SeverityBadge } from '../components/SeverityBadge'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { HusainLogoMark } from '../design/HusainLogoMark'
import { StyleSheet } from '../design/StyleSheet'
import { TabIcon, UiIcon } from '../design/icons'
import {
  $activeTab,
  $liveState,
  $observationDomainFilter,
  $selectedCollector,
  $selectedDomain,
  $selectedIncidentId,
  $selectedObservationId,
  NAV_TABS,
  openDomain,
  openIncidentDetail,
  openObservationDetail,
  setActiveTab,
} from '../state/navigation'
import { $theme, toggleTheme } from '../state/theme'
import { CollectorsView } from './CollectorsView'
import { DomainsView } from './DomainsView'
import { IncidentsView } from './IncidentsView'
import { ObservationsView } from './ObservationsView'
import { OverviewView } from './OverviewView'

export interface SystemDetailsShellProps {
  ctx: PluginContext
}

export function SystemDetailsShell({ ctx }: SystemDetailsShellProps) {
  const theme = useValue($theme)
  const activeTab = useValue($activeTab)
  const selectedDomain = useValue($selectedDomain)
  const selectedIncidentId = useValue($selectedIncidentId)
  const selectedObservationId = useValue($selectedObservationId)
  const selectedCollector = useValue($selectedCollector)
  const observationDomainFilter = useValue($observationDomainFilter)
  const liveEvents = useValue($liveState)
  const gatewayState = useValue(host.state.gateway)

  const isOverview = activeTab === 'overview'
  const isDomains = activeTab === 'domains'
  const isIncidents = activeTab === 'incidents'
  const isObservations = activeTab === 'observations'
  const isCollectors = activeTab === 'collectors'

  // Deduplicated shared React Query hooks — only active views poll.
  const systemHealthQuery = useSystemHealthQuery(ctx, true)
  const overviewQuery = useOverviewQuery(ctx, isOverview || isDomains)
  const capFreshQuery = useCapabilitiesFreshnessQuery(ctx, isOverview || isDomains || isCollectors)
  const incidentsQuery = useActiveIncidentsQuery(ctx, 50, isOverview || isIncidents)
  const pingQuery = usePingQuery(ctx, !isOverview && !isDomains)

  const isFetching =
    systemHealthQuery.isFetching ||
    overviewQuery.isFetching ||
    capFreshQuery.isFetching ||
    incidentsQuery.isFetching ||
    pingQuery.isFetching

  const primaryError =
    systemHealthQuery.error ??
    overviewQuery.error ??
    capFreshQuery.error ??
    incidentsQuery.error ??
    null

  const handleRefresh = () => {
    void systemHealthQuery.refetch()
    if (isOverview || isDomains) {
      void overviewQuery.refetch()
    }
    if (isOverview || isDomains || isCollectors) {
      void capFreshQuery.refetch()
    }
    if (isOverview || isIncidents) {
      void incidentsQuery.refetch()
    }
    if (!isOverview && !isDomains) {
      void pingQuery.refetch()
    }
  }

  const activeIncidentCount =
    systemHealthQuery.data?.active_incident_count ?? incidentsQuery.data?.count ?? 0
  const currentTabMeta = NAV_TABS.find((t) => t.id === activeTab)

  return (
    <div className="sd-root" data-theme={theme}>
      <StyleSheet />
      <div className="sd-shell">
        {/* Elevated Husain Bento Application Header */}
        <BentoCard as="header" variant="elevated" ariaLabel="System Details header">
          <div className="sd-row sd-between sd-wrap sd-gap-4">
            <div className="sd-brand-lockup">
              <div className="sd-brand-clearspace" title="Husain Design System">
                <HusainLogoMark height={22} />
              </div>
              <span className="sd-brand-divider" aria-hidden="true" />
              <div className="sd-col sd-gap-1">
                <div className="sd-row sd-wrap sd-gap-2">
                  <h1 className="sd-display-sm">System Details</h1>
                  <span className="sd-pill sd-pill--accent">
                    <UiIcon name="lock" size={11} />
                    <span>Read-Only</span>
                  </span>
                  {systemHealthQuery.data ? (
                    <SeverityBadge severity={systemHealthQuery.data.overall_severity} />
                  ) : null}
                </div>
                <p className="sd-break sd-body-sm" style={{ margin: 0 }}>
                  {overviewQuery.data?.host_metrics?.os_pretty_name
                    ? `${overviewQuery.data.host_metrics.os_pretty_name} · Native Hermes Desktop Intelligence`
                    : currentTabMeta?.description ??
                      'Read-only Linux system intelligence and diagnostics for Hermes Desktop'}
                </p>
              </div>
            </div>

            <div className="sd-row sd-wrap sd-gap-3">
              {systemHealthQuery.data ? (
                <FreshnessBadge stale={false} timestamp={systemHealthQuery.data.evaluated_at} />
              ) : null}
              <ThemeSwitch theme={theme} onToggle={() => void toggleTheme()} />
              <ActionButton intent="primary" disabled={isFetching} onClick={handleRefresh}>
                <UiIcon name="refresh" size={13} />
                <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
              </ActionButton>
            </div>
          </div>
        </BentoCard>

        {/* Husain Segmented Control Navigation (5 views inside single Hermes route) */}
        <nav aria-label="System Details sections" className="sd-row sd-between sd-wrap sd-gap-3">
          <div role="tablist" aria-label="System Details views" className="sd-segmented">
            {NAV_TABS.map((tab) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`sd-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`sd-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className="sd-segmented__btn"
                >
                  <TabIcon tab={tab.id} size={14} />
                  <span>{tab.label}</span>
                  {tab.id === 'incidents' && activeIncidentCount > 0 ? (
                    <span className="sd-count-pill">({activeIncidentCount})</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Active Tab Panel */}
        <main
          role="tabpanel"
          id={`sd-panel-${activeTab}`}
          aria-labelledby={`sd-tab-${activeTab}`}
          className="sd-col sd-flex-1 sd-gap-4"
        >
          {isOverview ? (
            <OverviewView
              systemHealth={systemHealthQuery.data}
              overview={overviewQuery.data}
              capabilitiesFreshness={capFreshQuery.data}
              activeIncidents={incidentsQuery.data}
              liveEvents={liveEvents}
              gatewayState={gatewayState}
              isLoading={systemHealthQuery.isPending && overviewQuery.isPending}
              error={primaryError}
              onRetry={handleRefresh}
              onSelectDomain={openDomain}
              onOpenIncidents={() => setActiveTab('incidents')}
              onOpenCollectors={() => setActiveTab('collectors')}
              onSelectIncident={openIncidentDetail}
            />
          ) : isDomains ? (
            <DomainsView
              ctx={ctx}
              selectedDomain={selectedDomain}
              systemHealth={systemHealthQuery.data}
              overview={overviewQuery.data}
              capabilitiesFreshness={capFreshQuery.data}
              onSelectDomain={(dom) => $selectedDomain.set(dom)}
              onBackToOverview={() => setActiveTab('overview')}
            />
          ) : isIncidents ? (
            <IncidentsView
              ctx={ctx}
              systemHealth={systemHealthQuery.data}
              sharedActiveIncidents={incidentsQuery.data}
              selectedIncidentId={selectedIncidentId}
              onSelectIncident={(id) => $selectedIncidentId.set(id)}
              onOpenDomain={openDomain}
              onOpenObservation={(obsId, dom) => openObservationDetail(obsId, dom)}
            />
          ) : isObservations ? (
            <ObservationsView
              ctx={ctx}
              systemHealth={systemHealthQuery.data}
              activeIncidents={incidentsQuery.data?.items ?? []}
              domainFilter={observationDomainFilter}
              selectedObservationId={selectedObservationId}
              onDomainFilterChange={(dom) => $observationDomainFilter.set(dom)}
              onSelectObservation={(id) => $selectedObservationId.set(id)}
              onOpenDomain={openDomain}
              onOpenIncident={openIncidentDetail}
            />
          ) : isCollectors ? (
            <CollectorsView
              ctx={ctx}
              capabilitiesFreshness={capFreshQuery.data}
              isLoading={capFreshQuery.isPending}
              error={capFreshQuery.error}
              selectedCollector={selectedCollector}
              onSelectCollector={(name) => $selectedCollector.set(name)}
              onRefresh={() => void capFreshQuery.refetch()}
              onOpenDomain={openDomain}
              onOpenObservation={(obsId, dom) => openObservationDetail(obsId, dom)}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}
