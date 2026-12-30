/**
 * `<laros-tabs>` — Accessible tab bar backed by `@zag-js/tabs` via `ZagController`.
 */
import * as tabs from '@zag-js/tabs'
import { LitElement, html, type TemplateResult } from 'lit'
import { spreadProps, ZagController, type NormalizedPropTypes } from '../a11y/index.ts'
import type { LarosProduct } from '../theme/index.ts'
import type { LarosTabItem } from './types.ts'

export class LarosTabsElement extends LitElement {
  static override properties = {
    items: { attribute: false },
    value: { type: String },
    orientation: { type: String },
    product: { type: String, reflect: true },
  }

  declare items: readonly LarosTabItem[]
  declare value: string
  declare orientation: 'horizontal' | 'vertical'
  declare product: LarosProduct

  private readonly zag: { readonly api: tabs.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.items = []
    this.value = ''
    this.orientation = 'horizontal'
    this.product = 'core'
    this.zag = new ZagController(
      this,
      tabs.machine,
      () => ({
        value: this.value || this.items[0]?.id,
        orientation: this.orientation,
        onValueChange: (details: tabs.ValueChangeDetails) => {
          if (!details.value) return
          this.value = details.value
          this.dispatchEvent(
            new CustomEvent<{ value: string }>('laros-tab-change', {
              detail: { value: details.value },
              bubbles: true,
              composed: true,
            }),
          )
        },
      }),
      tabs.connect,
    )
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="l-tabs" data-product=${this.product} ${spreadProps(api.getRootProps())}>
        <div class="l-tabs-list" ${spreadProps(api.getListProps())}>
          ${this.items.map(
            (item) => html`
              <button
                type="button"
                class="l-tab"
                ${spreadProps(api.getTriggerProps({ value: item.id, disabled: item.disabled }))}
              >
                ${item.label}
              </button>
            `,
          )}
        </div>
        ${this.items.map(
          (item) => html`
            <div class="l-tab-panel" ${spreadProps(api.getContentProps({ value: item.id }))}>
              ${item.panel ?? ''}
            </div>
          `,
        )}
      </div>
    `
  }
}
