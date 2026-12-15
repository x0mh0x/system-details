import { StatusDot } from '@hermes/plugin-sdk'
import { UiIcon } from '../design/icons'
import { ActionButton } from './ActionButton'

export type StateBannerKind =
  | 'loading'
  | 'error'
  | 'daemon_offline'
  | 'stale'
  | 'permission_limited'
  | 'empty'

interface BannerStyleMeta {
  tone: 'good' | 'warn' | 'bad' | 'muted'
  role: 'status' | 'alert'
  defaultTitle: string
}

const BANNER_META: Record<StateBannerKind, BannerStyleMeta> = {
  loading: {
    tone: 'muted',
    role: 'status',
    defaultTitle: 'Loading System Details telemetry...',
  },
  error: {
    tone: 'bad',
    role: 'alert',
    defaultTitle: 'Unable to load telemetry',
  },
  daemon_offline: {
    tone: 'bad',
    role: 'alert',
    defaultTitle: 'System Details daemon is offline',
  },
  stale: {
    tone: 'warn',
    role: 'status',
    defaultTitle: 'Telemetry may be stale',
  },
  permission_limited: {
    tone: 'muted',
    role: 'status',
    defaultTitle: 'Visibility limited by unprivileged permissions',
  },
  empty: {
    tone: 'good',
    role: 'status',
    defaultTitle: 'Nothing to report',
  },
}

export interface StateBannerProps {
  kind: StateBannerKind
  title?: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function StateBanner({
  kind,
  title,
  message,
  actionLabel,
  onAction,
  className = '',
}: StateBannerProps) {
  const meta = BANNER_META[kind]
  const heading = title ?? meta.defaultTitle

  return (
    <div
      role={meta.role}
      data-sd-banner={kind}
      className={`sd-banner sd-banner--${kind} ${className}`.trim()}
    >
      <div className="sd-col sd-flex-1 sd-gap-1">
        <div
          className="sd-row sd-gap-2 sd-text-primary"
          style={{ fontSize: '0.8125rem', fontWeight: 600 }}
        >
          {kind === 'permission_limited' ? (
            <UiIcon name="lock" size={13} className="sd-text-tertiary" />
          ) : (
            <StatusDot tone={meta.tone} />
          )}
          <span className="sd-break">{heading}</span>
        </div>
        {message ? (
          <p className="sd-break sd-body-sm" style={{ margin: 0, fontSize: '0.75rem' }}>
            {message}
          </p>
        ) : null}
      </div>
      {actionLabel && onAction ? (
        <ActionButton
          intent={kind === 'error' || kind === 'daemon_offline' ? 'alert' : 'primary'}
          size="sm"
          onClick={onAction}
        >
          {actionLabel}
        </ActionButton>
      ) : null}
    </div>
  )
}
