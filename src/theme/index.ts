/**
 * Theme tokens, product constellation metadata, exact square SVG stamps, and contrast helpers.
 */

export type LarosTheme = 'light' | 'dark'

export type LarosProduct = 'core' | 'metior' | 'canon' | 'celo' | 'work' | 'diary' | 'ui'

export const LAROS_PRODUCTS: readonly LarosProduct[] = [
  'core',
  'metior',
  'canon',
  'celo',
  'work',
  'diary',
  'ui',
] as const

export const PHONE_BELOW = 640
export const WIDE_FROM = 1024

export interface LarosSurfaceTokens {
  readonly bg: string
  readonly window: string
  readonly item: string
  readonly rule: string
  readonly ruleStrong: string
  readonly ink: string
  readonly body: string
  readonly muted: string
  readonly ctaBg: string
  readonly ctaInk: string
  readonly stampInk: string
}

export interface LarosProductTokens {
  readonly fill: string
  readonly light: string
  readonly dark: string
}

export const LAROS_TOKENS: {
  readonly light: LarosSurfaceTokens
  readonly dark: LarosSurfaceTokens
  readonly products: Readonly<Record<LarosProduct, LarosProductTokens>>
} = {
  light: {
    bg: '#FFFFFF',
    window: '#FFFFFF',
    item: '#F5F4F0',
    rule: '#E4E2DA',
    ruleStrong: '#141413',
    ink: '#141413',
    body: '#54524C',
    muted: '#62605A',
    ctaBg: '#141413',
    ctaInk: '#FFFFFF',
    stampInk: '#FFFFFF',
  },
  dark: {
    bg: '#0C0C0B',
    window: '#131311',
    item: '#1B1B18',
    rule: '#2B2A26',
    ruleStrong: '#403E38',
    ink: '#F5F4F0',
    body: '#B8B5AC',
    muted: '#8C8980',
    ctaBg: '#F5F4F0',
    ctaInk: '#0C0C0B',
    stampInk: '#FFFFFF',
  },
  products: {
    core: { fill: '#DD3508', light: '#DD3508', dark: '#F04E23' },
    metior: { fill: '#127447', light: '#127447', dark: '#24A366' },
    canon: { fill: '#7630B8', light: '#7630B8', dark: '#9F62EB' },
    celo: { fill: '#2B6E68', light: '#2B6E68', dark: '#48B5AA' },
    work: { fill: '#1D56B8', light: '#1D56B8', dark: '#4B83E8' },
    diary: { fill: '#DE8A0C', light: '#DE8A0C', dark: '#EEA024' },
    ui: { fill: '#9F1239', light: '#9F1239', dark: '#FB7185' },
  },
}

export interface LarosStampRect {
  readonly kind: 'rect'
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export interface LarosStampText {
  readonly kind: 'text'
  readonly glyph: string
}

export type LarosStampMark = LarosStampRect | LarosStampText

export interface LarosStampDescriptor {
  readonly product: LarosProduct
  readonly fill: string
  readonly viewBox: '0 0 24 24'
  readonly rx: 3
  readonly marks: readonly LarosStampMark[]
}

export const LAROS_STAMPS: Readonly<Record<LarosProduct, LarosStampDescriptor>> = {
  core: {
    product: 'core',
    fill: '#DD3508',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [
      { kind: 'rect', x: 6.5, y: 5.5, width: 4, height: 13 },
      { kind: 'rect', x: 6.5, y: 14.5, width: 11, height: 4 },
    ],
  },
  metior: {
    product: 'metior',
    fill: '#127447',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [
      { kind: 'rect', x: 5, y: 15, width: 14, height: 3.2 },
      { kind: 'rect', x: 5, y: 9.5, width: 3.2, height: 8.7 },
      { kind: 'rect', x: 10.4, y: 5.5, width: 3.2, height: 12.7 },
      { kind: 'rect', x: 15.8, y: 9.5, width: 3.2, height: 8.7 },
    ],
  },
  canon: {
    product: 'canon',
    fill: '#7630B8',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [
      { kind: 'rect', x: 6, y: 5.25, width: 4, height: 13.5 },
      { kind: 'rect', x: 6, y: 6.5, width: 12, height: 3.5 },
      { kind: 'rect', x: 6, y: 14, width: 12, height: 3.5 },
    ],
  },
  celo: {
    product: 'celo',
    fill: '#2B6E68',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [
      { kind: 'rect', x: 4, y: 6, width: 16, height: 3.2 },
      { kind: 'rect', x: 4, y: 10.8, width: 10, height: 3.2 },
      { kind: 'rect', x: 4, y: 15.6, width: 16, height: 3.2 },
    ],
  },
  work: {
    product: 'work',
    fill: '#1D56B8',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [{ kind: 'text', glyph: 'W' }],
  },
  diary: {
    product: 'diary',
    fill: '#DE8A0C',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [{ kind: 'text', glyph: 'D' }],
  },
  ui: {
    product: 'ui',
    fill: '#9F1239',
    viewBox: '0 0 24 24',
    rx: 3,
    marks: [{ kind: 'text', glyph: 'U' }],
  },
}

/** Builds the canonical square SVG stamp markup for a Laros product. */
export function stampSvgOf(product: LarosProduct, size = 24): string {
  const stamp = LAROS_STAMPS[product]
  const inner = stamp.marks
    .map((mark) =>
      mark.kind === 'rect'
        ? `<rect x="${mark.x}" y="${mark.y}" width="${mark.width}" height="${mark.height}" fill="#FFFFFF" />`
        : `<text x="12" y="12.5" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="'IBM Plex Mono', monospace" font-weight="600" font-size="12">${mark.glyph}</text>`,
    )
    .join('\n  ')
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${stamp.viewBox}" fill="none">`,
    `  <rect width="24" height="24" rx="${stamp.rx}" fill="${stamp.fill}" />`,
    `  ${inner}`,
    '</svg>',
  ].join('\n')
}

function parseHexChannel(hex: string, start: number): number {
  const normalized = hex.startsWith('#') ? hex.slice(1) : hex
  const value = Number.parseInt(normalized.slice(start, start + 2), 16)
  if (!Number.isFinite(value)) throw new Error(`Invalid hex color: ${hex}`)
  const srgb = value / 255
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

function relativeLuminanceOf(hex: string): number {
  const normalized = hex.startsWith('#') ? hex.slice(1) : hex
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) throw new Error(`Invalid hex color: ${hex}`)
  const r = parseHexChannel(normalized, 0)
  const g = parseHexChannel(normalized, 2)
  const b = parseHexChannel(normalized, 4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Computes the WCAG 2.1 contrast ratio between two `#RRGGBB` hex colors. */
export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminanceOf(hexA)
  const lumB = relativeLuminanceOf(hexB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return (lighter + 0.05) / (darker + 0.05)
}
