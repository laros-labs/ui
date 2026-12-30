/**
 * `<laros-desk>` — Outer `--item` OS desk tray housing one or more framed windows.
 */
import { LitElement, html, nothing, type TemplateResult } from 'lit'
import type { LarosTheme } from '../theme/index.ts'

export class LarosDeskElement extends LitElement {
  static override properties = {
    theme: { type: String, reflect: true },
    label: { type: String },
    content: { attribute: false },
  }

  declare theme?: LarosTheme
  declare label: string
  declare content?: unknown

  constructor() {
    super()
    this.theme = undefined
    this.label = ''
    this.content = undefined
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    return html`
      <section
        class="l-desk"
        data-theme=${this.theme ?? 'light'}
        aria-label=${this.label || 'Workspace desk'}
      >
        <div class="l-desk-grid">${this.content ?? nothing}</div>
      </section>
    `
  }
}
