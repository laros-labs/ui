import { describe, expect, it } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LAROS_STAMPS, stampSvgOf } from '@laros/ui/theme'

// laros-design/stamps/{core,metior,canon,celo,work,diary}.svg,
// Theme tokens and product stamp contract tests.

const UI_ROOT = join(import.meta.dirname, '..')
const STYLES_DIR = join(UI_ROOT, 'src/styles')
const TOKENS_CSS = readFileSync(join(STYLES_DIR, 'tokens.css'), 'utf8')
const UI_CSS = readFileSync(join(STYLES_DIR, 'ui.css'), 'utf8')

const REQUIRED_STYLESHEETS = [
  'tokens.css',
  'ui.css',
  'primitives.css',
  'primitives-forms.css',
  'primitives-pickers.css',
  'primitives-overlays.css',
  'primitives-display.css',
] as const

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

const PRODUCTS = ['core', 'metior', 'canon', 'celo', 'work', 'diary', 'ui'] as const

const CANONICAL_FILLS: Record<(typeof PRODUCTS)[number], string> = {
  core: '#DD3508',
  metior: '#127447',
  canon: '#7630B8',
  celo: '#2B6E68',
  work: '#1D56B8',
  diary: '#DE8A0C',
  ui: '#9F1239',
}

function parseBlock(css: string, selectorRe: RegExp): Record<string, string> {
  const match = css.match(selectorRe)
  if (!match?.[1]) return {}
  const vars: Record<string, string> = {}
  for (const [, name, value] of match[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    if (name && value) vars[name] = value.trim()
  }
  return vars
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '')
  const channels = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0)
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex)
  const l2 = relativeLuminance(bgHex)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

describe('tokens.css & ui.css DESIGN.md parity', () => {
  const light = parseBlock(TOKENS_CSS, /:root\s*\{([^}]*)\}/)
  const dark = parseBlock(TOKENS_CSS, /\[data-theme=['"]dark['"]\][^{]*\{([^}]*)\}/)

  it('preserves exact Light surface and ink tokens', () => {
    expect(light['--bg']?.toUpperCase()).toBe('#FFFFFF')
    expect(light['--item']?.toUpperCase()).toBe('#F5F4F0')
    expect(light['--ink']?.toUpperCase()).toBe('#141413')
    expect(light['--stamp-ink']?.toUpperCase()).toBe('#FFFFFF')
  })

  it('preserves exact Dark surface and ink tokens', () => {
    expect(dark['--bg']?.toUpperCase()).toBe('#0C0C0B')
    expect(dark['--window']?.toUpperCase()).toBe('#131311')
    expect(dark['--item']?.toUpperCase()).toBe('#1B1B18')
    expect(dark['--stamp-ink']?.toUpperCase()).toBe('#FFFFFF')
  })

  it('keeps canonical --color-*-fill unchanged across themes and dark accents >= 4.75:1 on #131311', () => {
    for (const product of PRODUCTS) {
      const fillKey = `--color-${product}-fill`
      const accentKey = `--color-${product}`
      const lightFill = light[fillKey]?.toUpperCase()
      expect(lightFill).toBe(CANONICAL_FILLS[product])
      if (dark[fillKey]) {
        expect(dark[fillKey].toUpperCase()).toBe(CANONICAL_FILLS[product])
      }
      const darkAccent = dark[accentKey]
      expect(darkAccent).toMatch(/^#[0-9A-Fa-f]{6}$/)
      expect(contrastRatio(darkAccent!, '#131311')).toBeGreaterThanOrEqual(4.75)
    }
  })

  it('exports all 6 square 24x24 SVG stamps via LAROS_STAMPS and stampSvgOf', () => {
    for (const product of PRODUCTS) {
      expect(LAROS_STAMPS[product]).toBeDefined()
      const svg = stampSvgOf(product, 24)
      expect(svg).toContain('<svg')
      expect(svg).toContain('width="24"')
      expect(svg).toContain('height="24"')
      expect(svg).toContain('viewBox="0 0 24 24"')
      expect(svg.toUpperCase()).toContain(CANONICAL_FILLS[product])
    }
  })

  it('enforces box-shadow: none, radii <= 4px, and zero CSS gradients', () => {
    const combined = `${TOKENS_CSS}\n${UI_CSS}`
    expect(UI_CSS).toMatch(/box-shadow\s*:\s*none/)
    expect(combined).not.toMatch(/linear-gradient\s*\(/i)
    expect(combined).not.toMatch(/radial-gradient\s*\(/i)

    for (const match of combined.matchAll(
      /(?:border-radius|--radius-[a-z-]+)\s*:\s*([^;}\n]+)/gi,
    )) {
      const value = match[1]?.trim() ?? ''
      for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/gi)) {
        expect(Number(px[1])).toBeLessThanOrEqual(4)
      }
    }
  })

  it('includes prefers-reduced-motion: reduce and >= 44px narrow touch targets', () => {
    expect(UI_CSS).toMatch(/prefers-reduced-motion\s*:\s*reduce/)
    expect(UI_CSS).toMatch(/(?:min-width|min-height)\s*:\s*44px/)
  })
})

describe('all packages/ui/src/styles/*.css DESIGN.md conformance', () => {
  const styleFiles = readdirSync(STYLES_DIR)
    .filter((file) => file.endsWith('.css'))
    .sort()

  it('includes tokens.css, ui.css, primitives.css, and all 4 shard stylesheets', () => {
    for (const file of REQUIRED_STYLESHEETS) {
      expect(styleFiles, `missing stylesheet ${file}`).toContain(file)
    }
  })

  it('enforces zero non-none box-shadows, border-radius <= 4px, and zero CSS gradients across every stylesheet', () => {
    for (const file of styleFiles) {
      const css = stripCssComments(readFileSync(join(STYLES_DIR, file), 'utf8'))

      expect(css, `${file}: forbidden linear-gradient`).not.toMatch(/linear-gradient\s*\(/i)
      expect(css, `${file}: forbidden radial-gradient`).not.toMatch(/radial-gradient\s*\(/i)

      for (const match of css.matchAll(/box-shadow\s*:\s*([^;}\n]+)/gi)) {
        const value = match[1]?.trim().toLowerCase() ?? ''
        expect(value, `${file}: forbidden box-shadow "${value}"`).toBe('none')
      }

      for (const match of css.matchAll(/(?:border-radius|--radius-[a-z-]+)\s*:\s*([^;}\n]+)/gi)) {
        const value = match[1]?.trim() ?? ''
        for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/gi)) {
          expect(Number(px[1]), `${file}: radius ${px[0]} exceeds 4px`).toBeLessThanOrEqual(4)
        }
      }
    }
  })
})
