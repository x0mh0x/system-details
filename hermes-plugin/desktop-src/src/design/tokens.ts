/**
 * Husain (حسين) — Obsidian & Alabaster Monochrome Bento Design System Tokens
 *
 * Strictly plugin-scoped under `.sd-root`:
 * - Zero global `:root` or `body` mutations, zero Hermes core DOM interference.
 * - Dual polarity: Obsidian Dark (`[data-theme="dark"]`, default) & Alabaster Light (`[data-theme="light"]`).
 * - Restrained mineral semantic status tones (Sage, Steel, Ochre, Terracotta) + Warm Neutral dashed Unknown.
 * - Zero purple/violet/indigo hues, zero neon borders/glows, zero decorative grid/dot backgrounds,
 *   zero gradient headline text fills.
 */

import type { HealthSeverity } from '../api/types'

export interface HusainThemeTokenSet {
  bgCanvas: string
  bgSurface: string
  bgSurfaceElevated: string
  bgSurfaceBrand: string
  bgTile: string
  bgTileHover: string
  bgActive: string
  bgGlass: string
  borderSubtle: string
  borderDefault: string
  borderStrong: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  accentSolid: string
  accentSolidHover: string
  accentOnSolid: string
  healthyFg: string
  healthyBg: string
  healthyBorder: string
  infoFg: string
  infoBg: string
  infoBorder: string
  attentionFg: string
  attentionBg: string
  attentionBorder: string
  warningFg: string
  warningBg: string
  warningBorder: string
  criticalFg: string
  criticalBg: string
  criticalBorder: string
  unknownFg: string
  unknownBg: string
  unknownBorder: string
  shadowCard: string
  shadowCardHover: string
  shadowTile: string
  shadowDrawer: string
  focusRing: string
  sheenColor: string
}

export const OBSIDIAN_DARK_TOKENS: HusainThemeTokenSet = {
  bgCanvas: '#080808',
  bgSurface: '#131314',
  bgSurfaceElevated: '#1C1C1C',
  bgSurfaceBrand: '#1C1C1C',
  bgTile: '#1E1E20',
  bgTileHover: '#28282B',
  bgActive: '#2E2E30',
  bgGlass: 'rgba(19, 19, 20, 0.82)',
  borderSubtle: 'rgba(237, 234, 225, 0.08)',
  borderDefault: 'rgba(237, 234, 225, 0.14)',
  borderStrong: 'rgba(237, 234, 225, 0.26)',
  textPrimary: '#F5F4EF',
  textSecondary: '#AEACA4',
  textTertiary: '#918F88',
  accentSolid: '#EDEAE1',
  accentSolidHover: '#FFFFFF',
  accentOnSolid: '#121212',
  // Restrained Mineral Status Tokens (Obsidian Dark)
  healthyFg: '#6BBF8E',
  healthyBg: 'rgba(107, 191, 142, 0.12)',
  healthyBorder: 'rgba(107, 191, 142, 0.24)',
  infoFg: '#8FA8C8',
  infoBg: 'rgba(143, 168, 200, 0.12)',
  infoBorder: 'rgba(143, 168, 200, 0.24)',
  attentionFg: '#E0B46A',
  attentionBg: 'rgba(224, 180, 106, 0.10)',
  attentionBorder: 'rgba(224, 180, 106, 0.24)',
  warningFg: '#E0B46A',
  warningBg: 'rgba(224, 180, 106, 0.18)',
  warningBorder: 'rgba(224, 180, 106, 0.42)',
  criticalFg: '#E58079',
  criticalBg: 'rgba(229, 128, 121, 0.12)',
  criticalBorder: 'rgba(229, 128, 121, 0.24)',
  unknownFg: '#918F88',
  unknownBg: '#1E1E20',
  unknownBorder: 'rgba(237, 234, 225, 0.14)',
  shadowCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 28px rgba(0, 0, 0, 0.36)',
  shadowCardHover: 'inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 16px 34px rgba(0, 0, 0, 0.50)',
  shadowTile: 'inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 2px 6px rgba(0, 0, 0, 0.35)',
  shadowDrawer: 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 24px 64px rgba(0, 0, 0, 0.65)',
  focusRing: '0 0 0 2px #080808, 0 0 0 4px #EDEAE1',
  sheenColor: 'rgba(245, 244, 239, 0.055)',
}

export const ALABASTER_LIGHT_TOKENS: HusainThemeTokenSet = {
  bgCanvas: '#ECEAE3',
  bgSurface: '#F7F6F2',
  bgSurfaceElevated: '#FFFFFF',
  bgSurfaceBrand: '#F5F4EF',
  bgTile: '#EFECE5',
  bgTileHover: '#E5E2D9',
  bgActive: '#DDDAD0',
  bgGlass: 'rgba(247, 246, 242, 0.84)',
  borderSubtle: 'rgba(28, 28, 27, 0.09)',
  borderDefault: 'rgba(28, 28, 27, 0.16)',
  borderStrong: 'rgba(28, 28, 27, 0.28)',
  textPrimary: '#141413',
  textSecondary: '#52504A',
  textTertiary: '#646159',
  accentSolid: '#1C1C1B',
  accentSolidHover: '#2E2E2C',
  accentOnSolid: '#F7F6F2',
  // Restrained Mineral Status Tokens (Alabaster Light)
  healthyFg: '#1D663E',
  healthyBg: 'rgba(29, 102, 62, 0.10)',
  healthyBorder: 'rgba(29, 102, 62, 0.22)',
  infoFg: '#2A4F7A',
  infoBg: 'rgba(42, 79, 122, 0.10)',
  infoBorder: 'rgba(42, 79, 122, 0.22)',
  attentionFg: '#855510',
  attentionBg: 'rgba(133, 85, 16, 0.08)',
  attentionBorder: 'rgba(133, 85, 16, 0.22)',
  warningFg: '#855510',
  warningBg: 'rgba(133, 85, 16, 0.15)',
  warningBorder: 'rgba(133, 85, 16, 0.36)',
  criticalFg: '#A32E27',
  criticalBg: 'rgba(163, 46, 39, 0.10)',
  criticalBorder: 'rgba(163, 46, 39, 0.22)',
  unknownFg: '#646159',
  unknownBg: '#EFECE5',
  unknownBorder: 'rgba(28, 28, 27, 0.16)',
  shadowCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.90), 0 4px 16px rgba(28, 28, 27, 0.05)',
  shadowCardHover: 'inset 0 1px 0 rgba(255, 255, 255, 1), 0 10px 26px rgba(28, 28, 27, 0.09)',
  shadowTile: 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 6px rgba(28, 28, 27, 0.06)',
  shadowDrawer: 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 24px 64px rgba(28, 28, 27, 0.18)',
  focusRing: '0 0 0 2px #F7F6F2, 0 0 0 4px #1C1C1B',
  sheenColor: 'rgba(255, 255, 255, 0.55)',
}

export const HUSAIN_TYPOGRAPHY = {
  fontDisplay:
    "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
} as const

export const HUSAIN_RADII = {
  bentoOuter: '24px',
  bentoMobile: '20px',
  card: '16px',
  tile: '14px',
  control: '12px',
  badge: '8px',
  pill: '9999px',
} as const

export const HUSAIN_LAYOUT = {
  bentoGap: '14px',
  bentoGapMobile: '12px',
  bentoPad: '24px',
  containerMax: '1320px',
  durFast: '150ms',
  durNormal: '240ms',
  durSlow: '380ms',
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const

export const SEVERITY_CSS_VARS: Record<
  HealthSeverity,
  { color: string; soft: string; border: string; text: string }
> = {
  healthy: {
    color: 'var(--sd-healthy-fg)',
    soft: 'var(--sd-healthy-bg)',
    border: 'var(--sd-healthy-border)',
    text: 'var(--sd-healthy-fg)',
  },
  info: {
    color: 'var(--sd-info-fg)',
    soft: 'var(--sd-info-bg)',
    border: 'var(--sd-info-border)',
    text: 'var(--sd-info-fg)',
  },
  attention: {
    color: 'var(--sd-attention-fg)',
    soft: 'var(--sd-attention-bg)',
    border: 'var(--sd-attention-border)',
    text: 'var(--sd-attention-fg)',
  },
  warning: {
    color: 'var(--sd-warning-fg)',
    soft: 'var(--sd-warning-bg)',
    border: 'var(--sd-warning-border)',
    text: 'var(--sd-warning-fg)',
  },
  critical: {
    color: 'var(--sd-critical-fg)',
    soft: 'var(--sd-critical-bg)',
    border: 'var(--sd-critical-border)',
    text: 'var(--sd-critical-fg)',
  },
  unknown: {
    color: 'var(--sd-unknown-fg)',
    soft: 'var(--sd-unknown-bg)',
    border: 'var(--sd-unknown-border)',
    text: 'var(--sd-unknown-fg)',
  },
}

function serializeThemeVars(t: HusainThemeTokenSet): string {
  return [
    `--sd-bg-canvas: ${t.bgCanvas};`,
    `--sd-bg-surface: ${t.bgSurface};`,
    `--sd-bg-surface-elevated: ${t.bgSurfaceElevated};`,
    `--sd-bg-surface-brand: ${t.bgSurfaceBrand};`,
    `--sd-bg-tile: ${t.bgTile};`,
    `--sd-bg-tile-hover: ${t.bgTileHover};`,
    `--sd-bg-active: ${t.bgActive};`,
    `--sd-bg-glass: ${t.bgGlass};`,
    `--sd-border-subtle: ${t.borderSubtle};`,
    `--sd-border-default: ${t.borderDefault};`,
    `--sd-border-strong: ${t.borderStrong};`,
    `--sd-text-primary: ${t.textPrimary};`,
    `--sd-text-secondary: ${t.textSecondary};`,
    `--sd-text-tertiary: ${t.textTertiary};`,
    `--sd-accent-solid: ${t.accentSolid};`,
    `--sd-accent-solid-hover: ${t.accentSolidHover};`,
    `--sd-accent-on-solid: ${t.accentOnSolid};`,
    `--sd-healthy-fg: ${t.healthyFg};`,
    `--sd-healthy-bg: ${t.healthyBg};`,
    `--sd-healthy-border: ${t.healthyBorder};`,
    `--sd-info-fg: ${t.infoFg};`,
    `--sd-info-bg: ${t.infoBg};`,
    `--sd-info-border: ${t.infoBorder};`,
    `--sd-attention-fg: ${t.attentionFg};`,
    `--sd-attention-bg: ${t.attentionBg};`,
    `--sd-attention-border: ${t.attentionBorder};`,
    `--sd-warning-fg: ${t.warningFg};`,
    `--sd-warning-bg: ${t.warningBg};`,
    `--sd-warning-border: ${t.warningBorder};`,
    `--sd-critical-fg: ${t.criticalFg};`,
    `--sd-critical-bg: ${t.criticalBg};`,
    `--sd-critical-border: ${t.criticalBorder};`,
    `--sd-unknown-fg: ${t.unknownFg};`,
    `--sd-unknown-bg: ${t.unknownBg};`,
    `--sd-unknown-border: ${t.unknownBorder};`,
    `--sd-shadow-card: ${t.shadowCard};`,
    `--sd-shadow-card-hover: ${t.shadowCardHover};`,
    `--sd-shadow-tile: ${t.shadowTile};`,
    `--sd-shadow-drawer: ${t.shadowDrawer};`,
    `--sd-focus-ring: ${t.focusRing};`,
    `--sd-sheen-color: ${t.sheenColor};`,
  ].join('\n  ')
}

export const SD_DESIGN_STYLESHEET = `
.sd-root {
  ${serializeThemeVars(OBSIDIAN_DARK_TOKENS)}
  --sd-font-display: ${HUSAIN_TYPOGRAPHY.fontDisplay};
  --sd-font-body: ${HUSAIN_TYPOGRAPHY.fontBody};
  --sd-font-mono: ${HUSAIN_TYPOGRAPHY.fontMono};
  --sd-radius-bento: ${HUSAIN_RADII.bentoOuter};
  --sd-radius-mobile: ${HUSAIN_RADII.bentoMobile};
  --sd-radius-card: ${HUSAIN_RADII.card};
  --sd-radius-tile: ${HUSAIN_RADII.tile};
  --sd-radius-control: ${HUSAIN_RADII.control};
  --sd-radius-badge: ${HUSAIN_RADII.badge};
  --sd-radius-pill: ${HUSAIN_RADII.pill};
  --sd-bento-gap: ${HUSAIN_LAYOUT.bentoGap};
  --sd-bento-gap-mobile: ${HUSAIN_LAYOUT.bentoGapMobile};
  --sd-bento-pad: ${HUSAIN_LAYOUT.bentoPad};
  --sd-container-max: ${HUSAIN_LAYOUT.containerMax};
  --sd-dur-fast: ${HUSAIN_LAYOUT.durFast};
  --sd-dur-normal: ${HUSAIN_LAYOUT.durNormal};
  --sd-dur-slow: ${HUSAIN_LAYOUT.durSlow};
  --sd-ease-out: ${HUSAIN_LAYOUT.easeOut};
  --sd-ease-spring: ${HUSAIN_LAYOUT.easeSpring};
  color-scheme: dark;
  background: var(--sd-bg-canvas);
  color: var(--sd-text-primary);
  font-family: var(--sd-font-body);
  min-width: 0;
  width: 100%;
  min-height: 100%;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.sd-root *,
.sd-root *::before,
.sd-root *::after {
  box-sizing: border-box;
}

.sd-root[data-theme="light"] {
  ${serializeThemeVars(ALABASTER_LIGHT_TOKENS)}
  color-scheme: light;
}

.sd-root .sd-shell {
  margin: 0 auto;
  width: 100%;
  max-width: var(--sd-container-max);
  padding: clamp(16px, 2.2vw, 28px);
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* Typography Utilities */
.sd-root .sd-display-sm {
  font-family: var(--sd-font-display);
  font-size: clamp(1.375rem, 2vw, 1.75rem);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.022em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-heading-md {
  font-family: var(--sd-font-display);
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.012em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-heading-sm {
  font-family: var(--sd-font-display);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.006em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-body {
  font-family: var(--sd-font-body);
  font-size: 0.875rem;
  line-height: 1.55;
  color: var(--sd-text-secondary);
}

.sd-root .sd-body-sm {
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  line-height: 1.52;
  letter-spacing: 0.004em;
  color: var(--sd-text-secondary);
}

.sd-root .sd-eyebrow {
  font-family: var(--sd-font-body);
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--sd-text-tertiary);
}

.sd-root .sd-mono {
  font-family: var(--sd-font-mono);
  font-size: 0.75rem;
  line-height: 1.5;
  letter-spacing: 0.01em;
}

.sd-root .sd-num {
  font-variant-numeric: tabular-nums;
}

.sd-root .sd-break {
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Bento Cards */
.sd-root .sd-bento-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: var(--sd-bento-pad);
  border-radius: var(--sd-radius-bento);
  background: var(--sd-bg-surface);
  border: 1px solid var(--sd-border-default);
  box-shadow: var(--sd-shadow-card);
  overflow: hidden;
  min-width: 0;
  color: var(--sd-text-primary);
  transition: transform var(--sd-dur-normal) var(--sd-ease-out),
              border-color var(--sd-dur-normal) var(--sd-ease-out),
              box-shadow var(--sd-dur-normal) var(--sd-ease-out),
              background-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card--compact {
  padding: 18px;
  border-radius: var(--sd-radius-card);
  gap: 12px;
}

.sd-root .sd-bento-card--elevated {
  background: var(--sd-bg-surface-elevated);
}

.sd-root .sd-bento-card--brand {
  background: var(--sd-bg-surface-brand);
}

.sd-root .sd-bento-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    420px circle at var(--pointer-x, 50%) var(--pointer-y, 0%),
    var(--sd-sheen-color),
    transparent 65%
  );
  transition: opacity var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card:hover::before {
  opacity: 1;
}

.sd-root .sd-bento-card > * {
  position: relative;
  z-index: 2;
}

.sd-root .sd-bento-card--interactive {
  cursor: pointer;
  text-align: left;
  width: 100%;
}

.sd-root .sd-bento-card--interactive:hover {
  transform: translateY(-2px);
  border-color: var(--sd-border-strong);
  box-shadow: var(--sd-shadow-card-hover);
}

.sd-root .sd-bento-card--interactive:active {
  transform: translateY(0);
}

/* Recessed Bento Tile */
.sd-root .sd-tile {
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  border-radius: var(--sd-radius-tile);
  box-shadow: var(--sd-shadow-tile);
  min-width: 0;
}

/* 12-Column Modular Bento Grid */
.sd-root .sd-bento-grid-12 {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
  align-items: stretch;
}

.sd-root .sd-span-12 { grid-column: span 12; }
.sd-root .sd-span-8  { grid-column: span 8; }
.sd-root .sd-span-7  { grid-column: span 7; }
.sd-root .sd-span-6  { grid-column: span 6; }
.sd-root .sd-span-5  { grid-column: span 5; }
.sd-root .sd-span-4  { grid-column: span 4; }
.sd-root .sd-span-3  { grid-column: span 3; }

.sd-root .sd-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
}

.sd-root .sd-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
}

.sd-root .sd-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 1024px) {
  .sd-root .sd-span-8,
  .sd-root .sd-span-7,
  .sd-root .sd-span-6,
  .sd-root .sd-span-5,
  .sd-root .sd-span-4,
  .sd-root .sd-span-3 {
    grid-column: span 12;
  }
  .sd-root .sd-grid-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sd-root .sd-grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sd-root .sd-bento-grid-12,
  .sd-root .sd-grid-2,
  .sd-root .sd-grid-3 {
    gap: var(--sd-bento-gap-mobile);
    grid-template-columns: 1fr;
  }
  .sd-root .sd-bento-card {
    border-radius: var(--sd-radius-mobile);
    padding: 20px;
  }
}

/* Brand Lockup & 24px Clear Space */
.sd-root .sd-brand-lockup {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.sd-root .sd-brand-clearspace {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border-radius: var(--sd-radius-card);
  background: var(--sd-bg-surface-brand);
  border: 1px solid var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
  color: var(--sd-text-primary);
  flex-shrink: 0;
}

.sd-root .sd-brand-divider {
  width: 1px;
  height: 28px;
  background: var(--sd-border-default);
}

/* Tactile Dual-Polarity Theme Switch Pill */
.sd-root .sd-theme-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 64px;
  height: 34px;
  padding: 3px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.24);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--sd-dur-normal) var(--sd-ease-out),
              border-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-theme-switch:hover {
  border-color: var(--sd-border-strong);
}

.sd-root .sd-theme-switch__thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-accent-solid);
  color: var(--sd-accent-on-solid);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
  transform: translateX(30px);
  transition: transform var(--sd-dur-normal) var(--sd-ease-spring),
              background-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root[data-theme="light"] .sd-theme-switch__thumb {
  transform: translateX(0);
}

/* Segmented Navigation Control */
.sd-root .sd-segmented {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border-radius: var(--sd-radius-control);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  max-width: 100%;
}

.sd-root .sd-segmented__btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 34px;
  padding: 6px 13px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--sd-text-secondary);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-segmented__btn:hover {
  color: var(--sd-text-primary);
}

.sd-root .sd-segmented__btn[aria-selected="true"] {
  background: var(--sd-bg-surface-elevated);
  color: var(--sd-text-primary);
  border-color: var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
}

/* Circular Diagonal Arrow Motif */
.sd-root .sd-circle-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  color: var(--sd-text-primary);
  box-shadow: var(--sd-shadow-tile);
  flex-shrink: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-circle-arrow svg {
  transition: transform var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card--interactive:hover .sd-circle-arrow,
.sd-root .sd-circle-arrow:hover {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-bento-card--interactive:hover .sd-circle-arrow svg,
.sd-root .sd-circle-arrow:hover svg {
  transform: translate(2px, -2px);
}

/* Mineral Pills & Badges */
.sd-root .sd-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px;
  border-radius: var(--sd-radius-pill);
  border: 1px solid var(--sd-border-default);
  background: var(--sd-bg-tile);
  color: var(--sd-text-secondary);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.sd-root .sd-pill--badge {
  border-radius: var(--sd-radius-badge);
}

.sd-root .sd-pill--healthy { background: var(--sd-healthy-bg); border-color: var(--sd-healthy-border); color: var(--sd-healthy-fg); }
.sd-root .sd-pill--info { background: var(--sd-info-bg); border-color: var(--sd-info-border); color: var(--sd-info-fg); }
.sd-root .sd-pill--attention { background: var(--sd-attention-bg); border-color: var(--sd-attention-border); color: var(--sd-attention-fg); }
.sd-root .sd-pill--warning { background: var(--sd-warning-bg); border-color: var(--sd-warning-border); color: var(--sd-warning-fg); }
.sd-root .sd-pill--critical { background: var(--sd-critical-bg); border-color: var(--sd-critical-border); color: var(--sd-critical-fg); }
.sd-root .sd-pill--unknown { background: var(--sd-unknown-bg); border-color: var(--sd-unknown-border); color: var(--sd-unknown-fg); }
.sd-root .sd-pill--accent { background: var(--sd-bg-tile); border-color: var(--sd-border-strong); color: var(--sd-text-primary); }
.sd-root .sd-pill--dashed { border-style: dashed; }

.sd-root .sd-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--sd-radius-badge);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  color: var(--sd-text-primary);
  box-shadow: var(--sd-shadow-tile);
  flex-shrink: 0;
}

/* Form Controls */
.sd-root .sd-control {
  height: 38px;
  padding: 0 12px;
  border-radius: var(--sd-radius-control);
  border: 1px solid var(--sd-border-default);
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  transition: border-color var(--sd-dur-fast) var(--sd-ease-out),
              background-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-control:hover {
  border-color: var(--sd-border-strong);
}

.sd-root .sd-control:focus {
  outline: none;
  border-color: var(--sd-accent-solid);
  background: var(--sd-bg-surface-elevated);
}

.sd-root .sd-control:focus-visible,
.sd-root button:focus-visible,
.sd-root summary:focus-visible {
  outline: none;
  box-shadow: var(--sd-focus-ring);
}

/* Monochrome Button Hierarchy */
.sd-root .sd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: var(--sd-radius-control);
  border: 1px solid transparent;
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: -0.008em;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-btn--sm {
  min-height: 30px;
  padding: 0 11px;
  font-size: 0.75rem;
  border-radius: 10px;
}

.sd-root .sd-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  pointer-events: none;
}

.sd-root .sd-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.sd-root .sd-btn--primary {
  background: var(--sd-accent-solid);
  color: var(--sd-accent-on-solid);
  border-color: var(--sd-accent-solid);
}

.sd-root .sd-btn--primary:hover:not(:disabled) {
  background: var(--sd-accent-solid-hover);
  border-color: var(--sd-accent-solid-hover);
}

.sd-root .sd-btn--secondary {
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
  border-color: var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
}

.sd-root .sd-btn--secondary:hover:not(:disabled) {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-btn--quiet {
  background: transparent;
  color: var(--sd-text-secondary);
  border-color: transparent;
}

.sd-root .sd-btn--quiet:hover:not(:disabled) {
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
}

.sd-root .sd-btn--alert {
  background: var(--sd-critical-bg);
  color: var(--sd-critical-fg);
  border-color: var(--sd-critical-border);
}

.sd-root .sd-btn--alert:hover:not(:disabled) {
  border-color: var(--sd-critical-fg);
}

/* Mineral Status Banners */
.sd-root .sd-banner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--sd-radius-card);
  border: 1px solid var(--sd-border-default);
  border-left-width: 3px;
  background: var(--sd-bg-tile);
}

.sd-root .sd-banner--error,
.sd-root .sd-banner--daemon_offline {
  background: var(--sd-critical-bg);
  border-color: var(--sd-critical-border);
  border-left-color: var(--sd-critical-fg);
}

.sd-root .sd-banner--stale {
  background: var(--sd-warning-bg);
  border-color: var(--sd-warning-border);
  border-left-color: var(--sd-warning-fg);
}

.sd-root .sd-banner--permission_limited {
  background: var(--sd-unknown-bg);
  border-color: var(--sd-unknown-border);
  border-left-color: var(--sd-unknown-fg);
}

.sd-root .sd-banner--empty {
  background: var(--sd-bg-tile);
  border-color: var(--sd-border-default);
  border-left-color: var(--sd-border-strong);
}

.sd-root .sd-banner--loading {
  background: var(--sd-info-bg);
  border-color: var(--sd-info-border);
  border-left-color: var(--sd-info-fg);
}

/* Detail Drawer */
.sd-root .sd-drawer {
  background: var(--sd-bg-surface-elevated);
  border: 1px solid var(--sd-border-default);
  border-radius: var(--sd-radius-bento);
  box-shadow: var(--sd-shadow-drawer);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

/* Interactive List Rows & Matrix Segments */
.sd-root .sd-row-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 14px 16px;
  text-align: left;
  background: var(--sd-bg-surface);
  border: 1px solid var(--sd-border-default);
  border-left: 3px solid transparent;
  border-radius: var(--sd-radius-card);
  color: var(--sd-text-primary);
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-row-item:hover {
  background: var(--sd-bg-tile);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-row-item[aria-pressed="true"] {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
  border-left-color: var(--sd-accent-solid);
}

.sd-root .sd-matrix-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 900px) {
  .sd-root .sd-matrix-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .sd-root .sd-matrix-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.sd-root .sd-matrix-seg {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: var(--sd-radius-tile);
  border: 1px solid var(--sd-border-subtle);
  background: var(--sd-bg-tile);
  box-shadow: var(--sd-shadow-tile);
  color: var(--sd-text-primary);
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-matrix-seg:hover {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
  transform: translateY(-1px);
}

/* Progress Bars */
.sd-root .sd-progress-track {
  position: relative;
  height: 8px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
}

.sd-root .sd-progress-fill {
  height: 100%;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-accent-solid);
  transition: width var(--sd-dur-normal) var(--sd-ease-out);
}

/* Monochrome Skeleton Loader */
@keyframes sd-skeleton-pulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.85; }
}

.sd-root .sd-skeleton-bar {
  border-radius: 8px;
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  animation: sd-skeleton-pulse 1.6s var(--sd-ease-out) infinite;
}

/* Scoped Layout & Text Helpers (framework-independent) */
.sd-root .sd-col { display: flex; flex-direction: column; min-width: 0; }
.sd-root .sd-row { display: flex; flex-direction: row; align-items: center; min-width: 0; }
.sd-root .sd-row-start { display: flex; flex-direction: row; align-items: flex-start; min-width: 0; }
.sd-root .sd-between { justify-content: space-between; }
.sd-root .sd-end { justify-content: flex-end; }
.sd-root .sd-wrap { flex-wrap: wrap; }
.sd-root .sd-flex-1 { flex: 1 1 0%; min-width: 0; }
.sd-root .sd-min-w-0 { min-width: 0; }
.sd-root .sd-w-full { width: 100%; }
.sd-root .sd-gap-1 { gap: 4px; }
.sd-root .sd-gap-2 { gap: 8px; }
.sd-root .sd-gap-3 { gap: 12px; }
.sd-root .sd-gap-4 { gap: 16px; }
.sd-root .sd-gap-5 { gap: 20px; }
.sd-root .sd-pad-tile { padding: 14px; }
.sd-root .sd-pad-inset { padding: 12px 14px; }
.sd-root .sd-text-primary { color: var(--sd-text-primary); }
.sd-root .sd-text-secondary { color: var(--sd-text-secondary); }
.sd-root .sd-text-tertiary { color: var(--sd-text-tertiary); }
.sd-root .sd-divider-b { padding-bottom: 12px; border-bottom: 1px solid var(--sd-border-subtle); }
.sd-root .sd-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-attention-bg);
  border: 1px solid var(--sd-attention-border);
  color: var(--sd-attention-fg);
  font-family: var(--sd-font-mono);
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.sd-root .sd-details {
  padding: 12px 14px;
  border-radius: var(--sd-radius-tile);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
}
.sd-root .sd-details summary {
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--sd-text-secondary);
}
.sd-root .sd-details summary:hover {
  color: var(--sd-text-primary);
}
.sd-root .sd-pre {
  margin: 10px 0 0;
  overflow-x: auto;
  font-family: var(--sd-font-mono);
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--sd-text-secondary);
}
.sd-root .sd-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--sd-text-secondary);
}

@media (prefers-reduced-motion: reduce) {
  .sd-root *,
  .sd-root *::before,
  .sd-root *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
`
