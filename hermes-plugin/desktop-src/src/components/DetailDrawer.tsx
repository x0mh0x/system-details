import type { ReactNode } from 'react'
import { UiIcon } from '../design/icons'
import { ActionButton } from './ActionButton'

export interface DetailDrawerProps {
  title: string
  subtitle?: string | null
  badges?: ReactNode
  onClose: () => void
  children: ReactNode
}

/**
 * Keyboard-accessible elevated read-only detail inspector panel.
 */
export function DetailDrawer({ title, subtitle, badges, onClose, children }: DetailDrawerProps) {
  return (
    <aside
      role="region"
      aria-label={`Details: ${title}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }}
      className="sd-drawer"
    >
      <div className="sd-row-start sd-between sd-wrap sd-gap-2 sd-divider-b">
        <div className="sd-col sd-flex-1 sd-gap-1" style={{ gap: '6px' }}>
          <div className="sd-row sd-wrap sd-gap-2">
            <h3 className="sd-heading-sm sd-break">{title}</h3>
            {badges}
          </div>
          {subtitle ? (
            <span className="sd-break sd-mono sd-text-tertiary" style={{ fontSize: '0.7rem' }}>
              {subtitle}
            </span>
          ) : null}
        </div>
        <ActionButton intent="quiet" size="sm" onClick={onClose}>
          <UiIcon name="close" size={12} />
          <span>Close</span>
        </ActionButton>
      </div>
      <div className="sd-col sd-gap-3">{children}</div>
    </aside>
  )
}
