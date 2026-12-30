/**
 * `<laros-menu>` — Accessible action menu backed by `@zag-js/menu` via `ZagController`.
 */
import * as menu from '@zag-js/menu'
import { LitElement, html, nothing, type TemplateResult } from 'lit'
import { spreadProps, ZagController, type NormalizedPropTypes } from '../a11y/index.ts'
import type { LarosMenuItem } from './types.ts'

export class LarosMenuElement extends LitElement {
  static override properties = {
    items: { attribute: false },
    label: { type: String },
  }

  declare items: readonly LarosMenuItem[]
  declare label: string

  private readonly zag: { readonly api: menu.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.items = []
    this.label = 'Actions'
    this.zag = new ZagController(
      this,
      menu.machine,
      () => ({
        onSelect: (details: menu.SelectionDetails) => {
          this.dispatchEvent(
            new CustomEvent<{ value: string }>('laros-menu-select', {
              detail: { value: details.value },
              bubbles: true,
              composed: true,
            }),
          )
        },
      }),
      menu.connect,
    )
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="l-menu">
        <button type="button" class="l-btn" ${spreadProps(api.getTriggerProps())}>
          ${this.label}
        </button>
        <div ${spreadProps(api.getPositionerProps())}>
          <div class="l-menu-content" ${spreadProps(api.getContentProps())}>
            ${this.items.map(
              (item) => html`
                <div
                  class="l-menu-item"
                  ${spreadProps(api.getItemProps({ value: item.id, disabled: item.disabled }))}
                >
                  <span>${item.label}</span>
                  ${item.shortcut ? html`<span class="l-mono">${item.shortcut}</span>` : nothing}
                </div>
              `,
            )}
          </div>
        </div>
      </div>
    `
  }
}
