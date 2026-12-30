/**
 * `<laros-shellview>` — Fixed 3-column × 2-row desktop navigation shell hosting `<laros-bar>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import type { LarosProduct } from '../../theme/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'

/** Shared desktop shell layout with header, sidebar rail, main workspace, and unified bar slot. */
export class LarosShellviewElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    brandLabel: { type: String, attribute: 'brand-label' },
    accountLabel: { type: String, attribute: 'account-label' },
    stampProduct: { type: String, attribute: 'stamp-product' },
    density: { type: String, reflect: true },
    barDocked: { type: Boolean, attribute: 'bar-docked', reflect: true },
    navContent: { attribute: false },
    toolsContent: { attribute: false },
    sidebarContent: { attribute: false },
    sidebarFooter: { attribute: false },
    mainContent: { attribute: false },
    barContent: { attribute: false },
    overlaysContent: { attribute: false },
  }

  declare brandLabel: string
  declare accountLabel: string
  declare stampProduct: LarosProduct
  declare density: 'compact' | 'comfortable'
  declare barDocked: boolean
  declare navContent: unknown
  declare toolsContent: unknown
  declare sidebarContent: unknown
  declare sidebarFooter: unknown
  declare mainContent: unknown
  declare barContent: unknown
  declare overlaysContent: unknown

  constructor() {
    super()
    this.brandLabel = 'Laros'
    this.accountLabel = 'WORK'
    this.stampProduct = 'core'
    this.density = 'comfortable'
    this.barDocked = false
  }

  private handleBrandClick(): void {
    this.emit('laros-brand-click', {})
  }

  override render(): TemplateResult {
    return html`
      <div class=${cx('l-shellview', this.barDocked && 'l-shellview--bar-docked')}>
        <div class="l-shellview-corner">
          <button type="button" class="l-shellview-brand" @click=${() => this.handleBrandClick()}>
            <laros-stamp product=${this.stampProduct} size="26" square></laros-stamp>
            <span class="l-shellview-wordmark">${this.brandLabel}</span>
            <span class="l-shellview-account">${this.accountLabel}</span>
          </button>
        </div>
        <header class="l-shellview-header">
          <div class="l-shellview-nav">${this.navContent ?? nothing}</div>
          <div class="l-shellview-tools">${this.toolsContent ?? nothing}</div>
        </header>
        <aside
          id="sidebar"
          class=${cx('l-shellview-sidebar', this.density === 'comfortable' && 'l-shellview-roomy')}
          aria-label="App sidebar"
        >
          <div class="l-shellview-sidebar-scroll">${this.sidebarContent ?? nothing}</div>
          ${
            this.sidebarFooter
              ? html`<div class="l-shellview-sidebar-footer">${this.sidebarFooter}</div>`
              : nothing
          }
        </aside>
        <main class="l-shellview-main" aria-label="Workspace">${this.mainContent ?? nothing}</main>
        ${this.barContent ?? nothing} ${this.overlaysContent ?? nothing}
      </div>
    `
  }
}
