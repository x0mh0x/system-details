import { BentoCard } from './BentoCard'

export interface SkeletonBentoProps {
  label?: string
}

/**
 * Monochrome Bento skeleton layout shown while initial telemetry loads.
 */
export function SkeletonBento({ label = 'Loading system details telemetry...' }: SkeletonBentoProps) {
  return (
    <div role="status" aria-label={label} className="sd-col sd-gap-4">
      <div className="sd-bento-grid-12">
        <BentoCard variant="elevated" className="sd-span-8">
          <div className="sd-col sd-gap-3">
            <div className="sd-skeleton-bar" style={{ width: '180px', height: '16px' }} />
            <div className="sd-skeleton-bar" style={{ width: '72%', height: '22px' }} />
            <div className="sd-grid-3" style={{ marginTop: '8px' }}>
              <div className="sd-skeleton-bar" style={{ height: '58px' }} />
              <div className="sd-skeleton-bar" style={{ height: '58px' }} />
              <div className="sd-skeleton-bar" style={{ height: '58px' }} />
            </div>
          </div>
        </BentoCard>
        <BentoCard className="sd-span-4">
          <div className="sd-col sd-gap-3">
            <div className="sd-skeleton-bar" style={{ width: '140px', height: '16px' }} />
            <div className="sd-skeleton-bar" style={{ height: '74px' }} />
            <div className="sd-skeleton-bar" style={{ width: '60%', height: '14px' }} />
          </div>
        </BentoCard>
      </div>

      <div className="sd-grid-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <BentoCard key={i} compact>
            <div className="sd-col sd-gap-2">
              <div className="sd-skeleton-bar" style={{ width: '110px', height: '16px' }} />
              <div className="sd-skeleton-bar" style={{ width: '88%', height: '14px' }} />
              <div className="sd-skeleton-bar" style={{ width: '50%', height: '12px' }} />
            </div>
          </BentoCard>
        ))}
      </div>
    </div>
  )
}
