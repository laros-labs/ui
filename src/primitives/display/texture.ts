/**
 * `<laros-texture>` — Canonical five semantic surface textures (Flat, Line art,
 * Wireframe, Halftone, Grain) backed by deterministic SVG mask tokens.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'

type LarosTextureVariant = 'default' | 'banner'
export type LarosTextureKind = 'flat' | 'line-art' | 'wireframe' | 'halftone' | 'grain'
export type LarosTextureDensity = 10 | 30 | 50 | 70 | 90
export type LarosTextureTone =
  | 'ink'
  | 'muted'
  | 'accent'
  | 'core'
  | 'metior'
  | 'canon'
  | 'work'
  | 'diary'
  | 'celo'

export interface LarosTextureSpec {
  readonly kind: LarosTextureKind
  readonly name: string
  readonly meaning: string
  readonly visualAssociation: string
  readonly applications: string
}

/** Canonical metadata table for the five semantic Laros surface textures. */
export const LAROS_TEXTURES: readonly LarosTextureSpec[] = [
  {
    kind: 'flat',
    name: 'Flat',
    meaning: 'Identity',
    visualAssociation: 'Solid, defined, established',
    applications: 'Projects, repositories, products, workspaces',
  },
  {
    kind: 'line-art',
    name: 'Line art',
    meaning: 'Structure',
    visualAssociation: 'Precision, definition, intention',
    applications: 'Specifications, plans, architecture, tasks',
  },
  {
    kind: 'wireframe',
    name: 'Wireframe',
    meaning: 'Computation',
    visualAssociation: 'Connected, dynamic, technical',
    applications: 'Agents, workflows, execution, automation',
  },
  {
    kind: 'halftone',
    name: 'Halftone',
    meaning: 'Information',
    visualAssociation: 'Many discrete points forming a whole',
    applications: 'Knowledge, memory, evidence, research',
  },
  {
    kind: 'grain',
    name: 'Grain',
    meaning: 'Human',
    visualAssociation: 'Organic, individual, imperfect',
    applications: 'People, conversations, personal notes, human input',
  },
] as const

const VALID_KINDS = new Set<string>(['flat', 'line-art', 'wireframe', 'halftone', 'grain'])
const VALID_DENSITIES = new Set<number>([10, 30, 50, 70, 90])
const VALID_TONES = new Set<string>([
  'ink',
  'muted',
  'accent',
  'core',
  'metior',
  'canon',
  'work',
  'diary',
  'celo',
])

/** Renders one of the five semantic textures using CSS mask tokens. */
export class LarosTextureElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    kind: { type: String },
    density: { type: Number },
    tone: { type: String },
    label: { type: String },
    variant: { type: String, reflect: true },
    body: { attribute: false },
  }

  declare kind: LarosTextureKind
  declare density: LarosTextureDensity
  declare tone: LarosTextureTone
  declare label: string
  declare variant: LarosTextureVariant
  declare body: unknown

  constructor() {
    super()
    this.kind = 'flat'
    this.density = 50
    this.tone = 'accent'
    this.label = ''
    this.variant = 'default'
    this.body = undefined
  }

  protected override render(): TemplateResult {
    const kind: LarosTextureKind = VALID_KINDS.has(this.kind) ? this.kind : 'flat'
    const density: LarosTextureDensity = VALID_DENSITIES.has(this.density) ? this.density : 50
    const tone: LarosTextureTone = VALID_TONES.has(this.tone) ? this.tone : 'accent'
    const isBanner = this.variant === 'banner'
    const classes = cx(
      'l-texture',
      `l-texture--${kind}`,
      `l-texture-d${density}`,
      `l-texture-tone-${tone}`,
      isBanner && 'l-texture--banner',
    )
    const hasLabel = this.label.trim().length > 0
    return html`
      <div
        class=${classes}
        data-kind=${kind}
        data-density=${String(density)}
        data-tone=${tone}
        data-variant=${isBanner ? 'banner' : 'default'}
        role=${hasLabel ? 'img' : nothing}
        aria-label=${hasLabel ? this.label : nothing}
        aria-hidden=${hasLabel || this.body !== undefined ? nothing : 'true'}
      >
        <div class="l-texture-fill"></div>
        ${
          this.body !== undefined && this.body !== null
            ? html`<div class="l-texture-body">${this.body}</div>`
            : nothing
        }
      </div>
    `
  }
}
