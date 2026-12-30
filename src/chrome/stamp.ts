/**
 * `<laros-stamp>` — Square 24x24 canonical brand pigment stamp for any Laros product.
 */
import { LitElement, html, svg, type TemplateResult } from 'lit'
import { LAROS_STAMPS, type LarosProduct } from '../theme/index.ts'

export class LarosStampElement extends LitElement {
  static override properties = {
    product: { type: String, reflect: true },
    size: { type: Number },
    label: { type: String },
    square: { type: Boolean, reflect: true },
  }

  declare product: LarosProduct
  declare size: number
  declare label: string
  declare square: boolean

  constructor() {
    super()
    this.product = 'core'
    this.size = 24
    this.label = ''
    this.square = false
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const descriptor = LAROS_STAMPS[this.product] ?? LAROS_STAMPS.core
    const dim = Number.isFinite(this.size) && this.size > 0 ? this.size : 24
    const ariaLabel = this.label || descriptor.product
    const rx = this.square ? 0 : descriptor.rx

    return html`
      <span class="l-stamp" data-product=${descriptor.product}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width=${dim}
          height=${dim}
          viewBox=${descriptor.viewBox}
          fill="none"
          role="img"
          aria-label=${ariaLabel}
        >
          ${svg`<rect width="24" height="24" rx=${rx} fill=${descriptor.fill} />`}
          ${descriptor.marks.map((mark) =>
            mark.kind === 'rect'
              ? svg`<rect x=${mark.x} y=${mark.y} width=${mark.width} height=${mark.height} fill="#FFFFFF" />`
              : svg`<text x="12" y="12.5" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="'IBM Plex Mono', monospace" font-weight="600" font-size="12">${mark.glyph}</text>`,
          )}
        </svg>
      </span>
    `
  }
}
