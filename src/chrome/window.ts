/**
 * `<laros-window>` — Framed OS window with 3 indicator dots, mono filename, and product chip.
 */
import { LitElement, html, nothing, type TemplateResult } from 'lit'
import type { LarosProduct } from '../theme/index.ts'

export class LarosWindowElement extends LitElement {
  static override properties = {
    product: { type: String, reflect: true },
    filename: { type: String },
    badge: { type: String },
    bodyText: { type: String, attribute: 'body-text' },
    content: { attribute: false },
  }

  declare product: LarosProduct
  declare filename: string
  declare badge: string
  declare bodyText: string
  declare content?: unknown

  constructor() {
    super()
    this.product = 'core'
    this.filename = ''
    this.badge = ''
    this.bodyText = ''
    this.content = undefined
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    return html`
      <article class="l-window" data-product=${this.product}>
        <header class="l-titlebar">
          <span class="l-titlebar-dots" aria-hidden="true">
            <span class="l-dot"></span>
            <span class="l-dot"></span>
            <span class="l-dot l-dot-active"></span>
          </span>
          <span class="l-titlebar-name">${this.filename}</span>
          ${
            this.badge
              ? html`<span class="l-chip l-chip-fill">${this.badge}</span>`
              : html`<span aria-hidden="true"></span>`
          }
        </header>
        <div class="l-window-body">
          ${this.content ?? (this.bodyText ? html`<p>${this.bodyText}</p>` : nothing)}
        </div>
      </article>
    `
  }
}
