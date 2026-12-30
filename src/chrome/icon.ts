/**
 * `<laros-icon>` — Minimal SVG icon renderer keyed by Phosphor regular names,
 * with a neutral geometric fallback mark when a name is missing.
 */
import { LitElement, html, svg, type TemplateResult } from 'lit'
import { FALLBACK_ICON, ICON_REGISTRY } from './icon-paths.ts'
import type { LarosIconEntry } from './types.ts'

/** Looks up a registered icon descriptor or returns the neutral square fallback mark. */
export function iconEntryOf(name: string): LarosIconEntry {
  return ICON_REGISTRY[name] ?? FALLBACK_ICON
}

export class LarosIconElement extends LitElement {
  static override properties = {
    name: { type: String },
    size: { type: Number },
    label: { type: String },
  }

  declare name: string
  declare size: number
  declare label: string

  constructor() {
    super()
    this.name = ''
    this.size = 16
    this.label = ''
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const entry = iconEntryOf(this.name)
    const dim = Number.isFinite(this.size) && this.size > 0 ? this.size : 16
    const decorative = this.label.length === 0
    return html`
      <svg
        class="l-icon"
        xmlns="http://www.w3.org/2000/svg"
        width=${dim}
        height=${dim}
        viewBox=${entry.viewBox}
        fill="currentColor"
        aria-hidden=${decorative ? 'true' : 'false'}
        aria-label=${decorative ? '' : this.label}
        role=${decorative ? 'presentation' : 'img'}
      >
        ${entry.paths.map((d) => svg`<path d=${d} />`)}
      </svg>
    `
  }
}
