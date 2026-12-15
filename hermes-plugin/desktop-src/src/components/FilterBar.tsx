import type { ReactNode } from 'react'
import { ActionButton } from './ActionButton'

export interface FilterSelectOption {
  value: string
  label: string
}

export interface FilterSelectField {
  id: string
  label: string
  value: string
  options: readonly FilterSelectOption[]
  onChange: (value: string) => void
}

export interface FilterBarProps {
  ariaLabel: string
  selects: readonly FilterSelectField[]
  searchValue?: string
  searchPlaceholder?: string
  onSearchChange?: (value: string) => void
  hasActiveFilters?: boolean
  onReset?: () => void
  trailing?: ReactNode
}

export function FilterBar({
  ariaLabel,
  selects,
  searchValue,
  searchPlaceholder = 'Search...',
  onSearchChange,
  hasActiveFilters = false,
  onReset,
  trailing,
}: FilterBarProps) {
  return (
    <div
      role="search"
      aria-label={ariaLabel}
      className="sd-tile sd-pad-tile sd-row sd-wrap sd-gap-3"
      style={{ alignItems: 'flex-end' }}
    >
      {selects.map((sel) => (
        <label key={sel.id} htmlFor={sel.id} className="sd-col sd-gap-1">
          <span className="sd-eyebrow" style={{ fontSize: '0.6875rem' }}>
            {sel.label}
          </span>
          <select
            id={sel.id}
            value={sel.value}
            onChange={(e) => sel.onChange(e.target.value)}
            className="sd-control"
          >
            {sel.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      ))}

      {onSearchChange !== undefined ? (
        <label
          htmlFor={`${ariaLabel}-search`}
          className="sd-col sd-flex-1 sd-gap-1"
          style={{ minWidth: '180px' }}
        >
          <span className="sd-eyebrow" style={{ fontSize: '0.6875rem' }}>
            Search
          </span>
          <input
            id={`${ariaLabel}-search`}
            type="search"
            value={searchValue ?? ''}
            placeholder={searchPlaceholder}
            onChange={(e) => onSearchChange(e.target.value)}
            className="sd-control sd-w-full"
          />
        </label>
      ) : null}

      {hasActiveFilters && onReset ? (
        <ActionButton intent="quiet" onClick={onReset}>
          Reset Filters
        </ActionButton>
      ) : null}

      {trailing}
    </div>
  )
}
