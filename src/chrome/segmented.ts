/**
 * `<laros-segmented>` — 2-or-more option segmented control backed by `@zag-js/radio-group`.
 */
import * as radioGroup from '@zag-js/radio-group'
import { LitElement, html, nothing, type TemplateResult } from 'lit'
import { spreadProps, ZagController, type NormalizedPropTypes } from '../a11y/index.ts'
import type { LarosProduct } from '../theme/index.ts'
import type { LarosSegmentedItem } from './types.ts'

export class LarosSegmentedElement extends LitElement {
  static override properties = {
    items: { attribute: false },
    value: { type: String },
    name: { type: String },
    label: { type: String },
    product: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
  }

  declare items: readonly LarosSegmentedItem[]
  declare value: string
  declare name: string
  declare label: string
  declare product: LarosProduct
  declare variant: 'default' | 'subtle'
  declare fullWidth: boolean

  private readonly zag: { readonly api: radioGroup.Api<NormalizedPropTypes> }

  constructor() {
    super()
    this.items = []
    this.value = ''
    this.name = ''
    this.label = ''
    this.product = 'core'
    this.variant = 'default'
    this.fullWidth = false
    this.zag = new ZagController(
      this,
      radioGroup.machine,
      () => ({
        name: this.name || undefined,
        orientation: 'horizontal' as const,
        value: this.value || this.items[0]?.value,
        onValueChange: (details: radioGroup.ValueChangeDetails) => {
          if (!details.value) return
          this.value = details.value
          this.dispatchEvent(
            new CustomEvent<{ value: string }>('laros-change', {
              detail: { value: details.value },
              bubbles: true,
              composed: true,
            }),
          )
        },
      }),
      radioGroup.connect,
    )
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div
        class="l-segmented"
        data-product=${this.product}
        data-variant=${this.variant}
        ?data-full-width=${this.fullWidth}
        aria-label=${this.label || 'Options'}
        ${spreadProps(api.getRootProps())}
      >
        ${this.items.map(
          (item) => html`
            <label
              class="l-segmented-item"
              ${spreadProps(api.getItemProps({ value: item.value, disabled: item.disabled }))}
            >
              ${item.icon ? html`<laros-icon name=${item.icon} size="15"></laros-icon>` : nothing}
              <span ${spreadProps(api.getItemTextProps({ value: item.value }))}>${item.label}</span>
              <input
                ${spreadProps(
                  api.getItemHiddenInputProps({ value: item.value, disabled: item.disabled }),
                )}
              />
            </label>
          `,
        )}
      </div>
    `
  }
}
