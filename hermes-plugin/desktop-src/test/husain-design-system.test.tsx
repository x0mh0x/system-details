/**
 * Husain (حسين) Obsidian & Alabaster Monochrome Bento Design System verification tests.
 *
 * Enforces:
 * - Exact Obsidian Dark & Alabaster Light token values and Bento radii.
 * - Programmatic WCAG 2.1 AA contrast (>= 4.5:1) across all surface/ink/accent/mineral pairs.
 * - Zero banned styling (no purple/violet/indigo hues, no neon glow shadows,
 *   no decorative background grids/meshes, no gradient headline text).
 * - Strict scoping beneath `.sd-root` (zero `:root` or `body` leaks, zero leftover `--fi-`/`--ui-`).
 * - Calligraphic Husain logo mark with >= 24px clear space and adaptive contrast.
 * - Dual-polarity theme switching (`localStorage['husain-theme']` + `husain:themechange` event).
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, it } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { type PluginContext, __clearMockQueries, __setMockQuery } from './sdk-mock'

import {
  ALL_COLLECTOR_STATUSES,
  ALL_DOMAINS,
  ALL_FEATURE_AVAILABILITIES,
  ALL_SEVERITIES,
  type SystemHealthAssessment,
} from '../src/api/types'
import { ActionButton } from '../src/components/ActionButton'
import { AvailabilityBadge, getAvailabilityMeta } from '../src/components/AvailabilityBadge'
import { DetailDrawer } from '../src/components/DetailDrawer'
import { FilterBar } from '../src/components/FilterBar'
import { FreshnessScale } from '../src/components/FreshnessScale'
import { SeverityBadge, getSeverityMeta } from '../src/components/SeverityBadge'
import { SkeletonBento } from '../src/components/SkeletonBento'
import { StateBanner } from '../src/components/StateBanner'
import { SystemHealthMatrix } from '../src/components/SystemHealthMatrix'
import { ThemeSwitch } from '../src/components/ThemeSwitch'
import { HusainLogoMark } from '../src/design/HusainLogoMark'
import { DomainIcon, SystemEmblemIcon, TabIcon, UiIcon } from '../src/design/icons'
import {
  ALABASTER_LIGHT_TOKENS,
  HUSAIN_LAYOUT,
  HUSAIN_RADII,
  HUSAIN_TYPOGRAPHY,
  OBSIDIAN_DARK_TOKENS,
  SD_DESIGN_STYLESHEET,
  SEVERITY_CSS_VARS,
} from '../src/design/tokens'
import { NAV_TABS, resetPluginState } from '../src/state/navigation'
import {
  $theme,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  resetThemeState,
  setTheme,
  toggleTheme,
} from '../src/state/theme'
import { SystemDetailsShell } from '../src/views/SystemDetailsShell'

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  assert.equal(clean.length, 6, `Expected 6-digit hex color, got ${hex}`)
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ]
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA)
  const l2 = relativeLuminance(hexB)
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

const FAKE_CTX: PluginContext = {
  source: 'test-husain',
  rest: async () => ({}),
  socket: () => () => {},
  onEvent: () => () => {},
  registerMany: () => {},
  onDispose: () => {},
}

const SAMPLE_HEALTH: SystemHealthAssessment = {
  api_version: 'v1',
  mode: 'read_only',
  evaluated_at: '2026-12-15T18:10:00Z',
  overall_severity: 'warning',
  confidence: 'high',
  psi_thresholds_enabled: false,
  active_incident_count: 1,
  summary: 'System health is warning: 1 active storage condition',
  domains: {
    hardware: {
      domain: 'hardware',
      severity: 'healthy',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'high',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 5,
      summary: 'hardware health is healthy',
    },
    power: {
      domain: 'power',
      severity: 'attention',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'high',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 4,
      summary: 'power health is attention',
    },
    storage: {
      domain: 'storage',
      severity: 'warning',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'high',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 8,
      summary: 'storage health is warning',
    },
    network: {
      domain: 'network',
      severity: 'healthy',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'high',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 10,
      summary: 'network health is healthy',
    },
    security: {
      domain: 'security',
      severity: 'healthy',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'high',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 4,
      summary: 'security health is healthy',
    },
    services: {
      domain: 'services',
      severity: 'unknown',
      evaluated_at: '2026-12-15T18:10:00Z',
      confidence: 'low',
      stale: false,
      data_quality_notes: [],
      findings: [],
      observation_count: 0,
      summary: 'services health is unknown',
    },
  },
}

describe('Husain Obsidian & Alabaster token fidelity and WCAG AA contrast', () => {
  it('matches exact Husain Obsidian Dark and Alabaster Light palette, radii, and typography', () => {
    assert.equal(OBSIDIAN_DARK_TOKENS.bgCanvas, '#080808')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgSurface, '#131314')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgSurfaceElevated, '#1C1C1C')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgSurfaceBrand, '#1C1C1C')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgTile, '#1E1E20')
    assert.equal(OBSIDIAN_DARK_TOKENS.textPrimary, '#F5F4EF')
    assert.equal(OBSIDIAN_DARK_TOKENS.textSecondary, '#AEACA4')
    assert.equal(OBSIDIAN_DARK_TOKENS.textTertiary, '#918F88')
    assert.equal(OBSIDIAN_DARK_TOKENS.accentSolid, '#EDEAE1')
    assert.equal(OBSIDIAN_DARK_TOKENS.accentOnSolid, '#121212')
    assert.equal(OBSIDIAN_DARK_TOKENS.healthyFg, '#6BBF8E')
    assert.equal(OBSIDIAN_DARK_TOKENS.warningFg, '#E0B46A')
    assert.equal(OBSIDIAN_DARK_TOKENS.criticalFg, '#E58079')
    assert.equal(OBSIDIAN_DARK_TOKENS.infoFg, '#8FA8C8')

    assert.equal(ALABASTER_LIGHT_TOKENS.bgCanvas, '#ECEAE3')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgSurface, '#F7F6F2')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgSurfaceElevated, '#FFFFFF')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgSurfaceBrand, '#F5F4EF')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgTile, '#EFECE5')
    assert.equal(ALABASTER_LIGHT_TOKENS.textPrimary, '#141413')
    assert.equal(ALABASTER_LIGHT_TOKENS.textSecondary, '#52504A')
    assert.equal(ALABASTER_LIGHT_TOKENS.textTertiary, '#646159')
    assert.equal(ALABASTER_LIGHT_TOKENS.accentSolid, '#1C1C1B')
    assert.equal(ALABASTER_LIGHT_TOKENS.accentOnSolid, '#F7F6F2')
    assert.equal(ALABASTER_LIGHT_TOKENS.healthyFg, '#1D663E')
    assert.equal(ALABASTER_LIGHT_TOKENS.warningFg, '#855510')
    assert.equal(ALABASTER_LIGHT_TOKENS.criticalFg, '#A32E27')
    assert.equal(ALABASTER_LIGHT_TOKENS.infoFg, '#2A4F7A')

    assert.equal(HUSAIN_RADII.bentoOuter, '24px')
    assert.equal(HUSAIN_RADII.bentoMobile, '20px')
    assert.equal(HUSAIN_RADII.card, '16px')
    assert.equal(HUSAIN_RADII.tile, '14px')
    assert.equal(HUSAIN_RADII.control, '12px')
    assert.equal(HUSAIN_RADII.badge, '8px')
    assert.equal(HUSAIN_RADII.pill, '9999px')
    assert.equal(HUSAIN_LAYOUT.bentoGap, '14px')
    assert.equal(HUSAIN_LAYOUT.bentoPad, '24px')
    assert.match(HUSAIN_TYPOGRAPHY.fontDisplay, /Plus Jakarta Sans/)
    assert.match(HUSAIN_TYPOGRAPHY.fontBody, /Inter/)
    assert.match(HUSAIN_TYPOGRAPHY.fontMono, /JetBrains Mono/)
  })

  it('meets WCAG 2.1 AA contrast (>= 4.5:1) across all Obsidian Dark and Alabaster Light surfaces', () => {
    const darkSurfaces = [
      OBSIDIAN_DARK_TOKENS.bgCanvas,
      OBSIDIAN_DARK_TOKENS.bgSurface,
      OBSIDIAN_DARK_TOKENS.bgSurfaceElevated,
      OBSIDIAN_DARK_TOKENS.bgTile,
    ]
    const darkInks = [
      OBSIDIAN_DARK_TOKENS.textPrimary,
      OBSIDIAN_DARK_TOKENS.textSecondary,
      OBSIDIAN_DARK_TOKENS.textTertiary,
      OBSIDIAN_DARK_TOKENS.healthyFg,
      OBSIDIAN_DARK_TOKENS.infoFg,
      OBSIDIAN_DARK_TOKENS.attentionFg,
      OBSIDIAN_DARK_TOKENS.warningFg,
      OBSIDIAN_DARK_TOKENS.criticalFg,
    ]
    for (const bg of darkSurfaces) {
      for (const fg of darkInks) {
        const ratio = contrastRatio(fg, bg)
        assert.ok(ratio >= 4.5, `Dark contrast too low (${ratio.toFixed(2)}) for ${fg} on ${bg}`)
      }
    }
    assert.ok(
      contrastRatio(OBSIDIAN_DARK_TOKENS.accentOnSolid, OBSIDIAN_DARK_TOKENS.accentSolid) >= 4.5
    )

    const lightSurfaces = [
      ALABASTER_LIGHT_TOKENS.bgCanvas,
      ALABASTER_LIGHT_TOKENS.bgSurface,
      ALABASTER_LIGHT_TOKENS.bgSurfaceElevated,
      ALABASTER_LIGHT_TOKENS.bgTile,
    ]
    const lightInks = [
      ALABASTER_LIGHT_TOKENS.textPrimary,
      ALABASTER_LIGHT_TOKENS.textSecondary,
      ALABASTER_LIGHT_TOKENS.textTertiary,
      ALABASTER_LIGHT_TOKENS.healthyFg,
      ALABASTER_LIGHT_TOKENS.infoFg,
      ALABASTER_LIGHT_TOKENS.attentionFg,
      ALABASTER_LIGHT_TOKENS.warningFg,
      ALABASTER_LIGHT_TOKENS.criticalFg,
    ]
    for (const bg of lightSurfaces) {
      for (const fg of lightInks) {
        const ratio = contrastRatio(fg, bg)
        assert.ok(ratio >= 4.5, `Light contrast too low (${ratio.toFixed(2)}) for ${fg} on ${bg}`)
      }
    }
    assert.ok(
      contrastRatio(ALABASTER_LIGHT_TOKENS.accentOnSolid, ALABASTER_LIGHT_TOKENS.accentSolid) >= 4.5
    )
  })

  it('enforces Husain hard bans: zero purple/violet hues, glow halos, decorative grid backgrounds, gradient text, or global selector leaks', () => {
    // No global :root / body / button selectors
    assert.doesNotMatch(SD_DESIGN_STYLESHEET, /(?:^|\n)\s*(?::root|body|button)\s*\{/)
    // No leftover --fi- or --ui- or fedora-intelligence references
    assert.doesNotMatch(SD_DESIGN_STYLESHEET, /--(?:fi|ui)-/)
    // No banned gradient text or decorative background textures
    assert.doesNotMatch(SD_DESIGN_STYLESHEET, /background-clip\s*:\s*text/i)
    assert.doesNotMatch(SD_DESIGN_STYLESHEET, /linear-gradient[^;]*dot|repeating-linear-gradient/i)
    // No purple/violet/indigo hues anywhere in the stylesheet
    const hexMatches = SD_DESIGN_STYLESHEET.match(/#[0-9a-fA-F]{6}\b/g) ?? []
    for (const hex of hexMatches) {
      const [r, g, b] = parseHexRgb(hex)
      // Purple/violet/indigo has blue & red strongly dominating green
      const isPurpleLike = b > g + 25 && r > g + 15
      assert.equal(isPurpleLike, false, `Banned purple/violet hue detected: ${hex}`)
    }
    // Check src files contain zero --fi-, --ui-, or fedora-intelligence leaks
    const srcRoot = path.resolve(process.cwd(), 'src')
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        return entry.isDirectory() ? walk(full) : [full]
      })
    for (const file of walk(srcRoot)) {
      const content = fs.readFileSync(file, 'utf8')
      assert.doesNotMatch(content, /--(?:fi|ui)-/, `Stale CSS variable in ${file}`)
      assert.doesNotMatch(content, /\bfi-[a-z]/, `Stale fi-* class/key in ${file}`)
      assert.doesNotMatch(content, /fedora-intelligence/i, `Stale fedora-intelligence ref in ${file}`)
    }
  })
})

describe('Husain components, brand mark, and dual-polarity theme toggling', () => {
  beforeEach(() => {
    resetPluginState()
    resetThemeState()
    __clearMockQueries()
  })

  it('renders HusainLogoMark with aria-label="Husain" and >= 24px clearspace in SystemDetailsShell', () => {
    const logoHtml = renderToStaticMarkup(<HusainLogoMark />)
    assert.match(logoHtml, /aria-label="Husain"/)
    assert.match(logoHtml, /fill="currentColor"/)
    assert.doesNotMatch(logoHtml, /Hussain|Husayn|Husein/)

    assert.match(SD_DESIGN_STYLESHEET, /\.sd-root \.sd-brand-clearspace\s*\{[^}]*padding:\s*24px;/)

    __setMockQuery('sd-system-health', { data: SAMPLE_HEALTH })
    const shellDark = renderToStaticMarkup(<SystemDetailsShell ctx={FAKE_CTX} />)
    assert.match(shellDark, /class="sd-root" data-theme="dark"/)
    assert.match(shellDark, /data-sd-design-system="husain-bento"/)
    assert.match(shellDark, /class="sd-brand-clearspace"/)
    assert.match(shellDark, /title="Settings"/)
    assert.doesNotMatch(shellDark, /aria-label="Husain"/)
    assert.match(shellDark, /System Details/)
    assert.match(shellDark, /class="sd-segmented"/)
    assert.match(shellDark, /class="sd-circle-arrow"/)
    assert.match(shellDark, /data-theme-toggle="true"/)
  })

  it('toggles Obsidian Dark and Alabaster Light, persists husain-theme, and dispatches husain:themechange', () => {
    const storageMap = new Map<string, string>()
    const dispatched: Array<{ type: string; detail: unknown }> = []
    const origStorage = (globalThis as Record<string, unknown>).localStorage
    const origDispatch = globalThis.dispatchEvent
    const origCustomEvent = (globalThis as Record<string, unknown>).CustomEvent

    try {
      ;(globalThis as Record<string, unknown>).localStorage = {
        getItem: (k: string) => storageMap.get(k) ?? null,
        setItem: (k: string, v: string) => storageMap.set(k, v),
      }
      ;(globalThis as Record<string, unknown>).CustomEvent = class MockCustomEvent {
        type: string
        detail: unknown
        constructor(type: string, init?: { detail?: unknown }) {
          this.type = type
          this.detail = init?.detail
        }
      }
      globalThis.dispatchEvent = ((evt: Event) => {
        dispatched.push({
          type: evt.type,
          detail: (evt as unknown as { detail: unknown }).detail,
        })
        return true
      }) as typeof globalThis.dispatchEvent

      setTheme('dark')
      assert.equal($theme.get(), 'dark')
      assert.equal(storageMap.get(THEME_STORAGE_KEY), 'dark')

      const next = toggleTheme()
      assert.equal(next, 'light')
      assert.equal($theme.get(), 'light')
      assert.equal(storageMap.get(THEME_STORAGE_KEY), 'light')
      assert.deepEqual(dispatched[dispatched.length - 1], {
        type: THEME_CHANGE_EVENT,
        detail: { theme: 'light' },
      })

      const shellLight = renderToStaticMarkup(<SystemDetailsShell ctx={FAKE_CTX} />)
      assert.match(shellLight, /class="sd-root" data-theme="light"/)

      const switchLightHtml = renderToStaticMarkup(
        <ThemeSwitch theme="light" onToggle={() => {}} />
      )
      assert.match(switchLightHtml, /aria-pressed="true"/)
      assert.match(switchLightHtml, /Switch to Obsidian dark mode/)
    } finally {
      ;(globalThis as Record<string, unknown>).localStorage = origStorage
      globalThis.dispatchEvent = origDispatch
      ;(globalThis as Record<string, unknown>).CustomEvent = origCustomEvent
    }
  })

  it('renders all 6 severities, all 10 availability states, icons, and SkeletonBento cleanly', () => {
    const classes = new Set<string>()
    for (const sev of ALL_SEVERITIES) {
      assert.ok(SEVERITY_CSS_VARS[sev].color.startsWith('var(--sd-'))
      const meta = getSeverityMeta(sev)
      classes.add(meta.pillClass)
      const html = renderToStaticMarkup(<SeverityBadge severity={sev} />)
      assert.match(html, new RegExp(`data-sd-severity="${sev}"`))
    }
    assert.equal(classes.size, ALL_SEVERITIES.length)

    for (const st of [...ALL_FEATURE_AVAILABILITIES, ...ALL_COLLECTOR_STATUSES]) {
      const html = renderToStaticMarkup(<AvailabilityBadge availability={st} />)
      assert.match(html, new RegExp(`data-sd-availability="${st}"`))
      assert.match(html, new RegExp(getAvailabilityMeta(st).label))
    }

    assert.match(renderToStaticMarkup(<SystemEmblemIcon />), /<svg[^>]*aria-hidden="true"/)
    for (const d of ALL_DOMAINS) {
      assert.match(renderToStaticMarkup(<DomainIcon domain={d} />), /<svg[^>]*aria-hidden="true"/)
    }
    for (const t of NAV_TABS) {
      assert.match(renderToStaticMarkup(<TabIcon tab={t.id} />), /<svg[^>]*aria-hidden="true"/)
    }
    assert.match(renderToStaticMarkup(<UiIcon name="arrow-up-right" />), /<svg[^>]*aria-hidden="true"/)

    const skel = renderToStaticMarkup(<SkeletonBento />)
    assert.match(skel, /sd-skeleton-bar/)

    const mat = renderToStaticMarkup(
      <SystemHealthMatrix systemHealth={SAMPLE_HEALTH} onSelectDomain={() => {}} />
    )
    assert.match(mat, /Six domain health segments/)
    assert.doesNotMatch(mat, /\/\s*100|Health Score/i)

    const scale = renderToStaticMarkup(<FreshnessScale freshness={null} />)
    assert.match(scale, /Freshness scale: Unknown/)

    const primary = renderToStaticMarkup(<ActionButton intent="primary">Refresh</ActionButton>)
    assert.match(primary, /sd-btn sd-btn--primary/)
    const drawer = renderToStaticMarkup(
      <DetailDrawer title="Test" onClose={() => {}}>
        <span>Body</span>
      </DetailDrawer>
    )
    assert.match(drawer, /sd-btn--quiet/)
    const filter = renderToStaticMarkup(
      <FilterBar ariaLabel="Test" selects={[]} hasActiveFilters onReset={() => {}} />
    )
    assert.match(filter, /sd-btn--quiet/)
    const banner = renderToStaticMarkup(
      <StateBanner kind="daemon_offline" actionLabel="Retry" onAction={() => {}} />
    )
    assert.match(banner, /sd-btn--alert/)
  })
})
