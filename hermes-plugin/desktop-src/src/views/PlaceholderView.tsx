import { Badge } from '@hermes/plugin-sdk'
import type { DomainName } from '../api/types'
import { ActionButton } from '../components/ActionButton'
import { BentoCard } from '../components/BentoCard'
import type { NavigationTab } from '../state/navigation'

interface PlaceholderMeta {
  title: string
  description: string
  endpointHint: string
}

const PLACEHOLDERS: Record<Exclude<NavigationTab, 'overview'>, PlaceholderMeta> = {
  domains: {
    title: 'Domain Explorer',
    description:
      'Dedicated read-only panels for Hardware, Power, Storage, Network, Security, and Services render live observations and domain-specific context here.',
    endpointHint: 'GET /daemon/health/domains/{domain} · GET /daemon/observations?domain={domain}',
  },
  incidents: {
    title: 'Incident Center',
    description:
      'Active incidents, resolved incident history, correlation keys, and linked observation provenance are inspected here.',
    endpointHint: 'GET /daemon/incidents · GET /daemon/incidents/history · GET /daemon/incidents/{id}',
  },
  observations: {
    title: 'Observation Explorer',
    description:
      'Filterable read-only normalized telemetry explorer across all six domains with explicit availability, confidence, and freshness metadata.',
    endpointHint: 'GET /daemon/observations · GET /daemon/observations/{id}',
  },
  collectors: {
    title: 'Collectors & Freshness',
    description:
      'Independent availability vs. freshness monitoring across collectors, scheduler cadences, durations, and permission boundaries.',
    endpointHint: 'GET /daemon/capabilities/freshness · GET /daemon/probes/journal',
  },
}

export interface PlaceholderViewProps {
  tab: Exclude<NavigationTab, 'overview'>
  selectedDomain?: DomainName
  onBackToOverview: () => void
}

export function PlaceholderView({
  tab,
  selectedDomain,
  onBackToOverview,
}: PlaceholderViewProps) {
  const meta = PLACEHOLDERS[tab]

  return (
    <BentoCard compact ariaLabel={meta.title}>
      <div className="sd-row sd-between sd-wrap sd-gap-2">
        <div className="sd-row sd-wrap sd-gap-2">
          <h2 className="sd-heading-sm">{meta.title}</h2>
          {tab === 'domains' && selectedDomain ? (
            <Badge variant="default" className="sd-pill sd-pill--badge">
              Selected: {selectedDomain}
            </Badge>
          ) : null}
        </div>
        <ActionButton intent="quiet" size="sm" onClick={onBackToOverview}>
          Back to Overview
        </ActionButton>
      </div>
      <p className="sd-body-sm" style={{ margin: 0 }}>
        {meta.description}
      </p>
      <p className="sd-mono sd-text-tertiary" style={{ margin: 0 }}>
        Backend APIs: {meta.endpointHint}
      </p>
    </BentoCard>
  )
}
