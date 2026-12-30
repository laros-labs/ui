/**
 * `<laros-recall-palette>` — `⌘K` command bar backed by `@zag-js/combobox` and native `<dialog>`.
 */
import * as combobox from '@zag-js/combobox'
import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { spreadProps, ZagController, type NormalizedPropTypes } from '../a11y/index.ts'
import type { LarosPaletteItem } from './types.ts'

export class LarosRecallPaletteElement extends LitElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    items: { attribute: false },
    placeholder: { type: String },
    inputValue: { state: true },
  }

  declare open: boolean
  declare items: readonly LarosPaletteItem[]
  declare placeholder: string
  declare inputValue: string

  private readonly onWindowKeyDown = (event: KeyboardEvent): void => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      this.setOpen(!this.open)
      return
    }
    if (event.key === 'Escape' && this.open) {
      this.setOpen(false)
    }
  }

  private filteredItems(): readonly LarosPaletteItem[] {
    const query = this.inputValue.trim().toLowerCase()
    if (query.length === 0) return this.items
    return this.items.filter(
      (item) =>
        item.alwaysShow === true ||
        item.label.toLowerCase().includes(query) ||
        (item.meta?.toLowerCase().includes(query) ?? false),
    )
  }

  private readonly zag: { readonly api: combobox.Api<NormalizedPropTypes, LarosPaletteItem> }

  constructor() {
    super()
    this.open = false
    this.items = []
    this.placeholder = 'Search…'
    this.inputValue = ''
    this.zag = new ZagController(
      this,
      combobox.machine,
      () => ({
        open: this.open,
        inputValue: this.inputValue,
        selectionBehavior: 'clear' as const,
        allowCustomValue: false,
        collection: combobox.collection({
          items: [...this.filteredItems()],
          itemToValue: (item: LarosPaletteItem) => item.id,
          itemToString: (item: LarosPaletteItem) => item.label,
          isItemDisabled: (item: LarosPaletteItem) => Boolean(item.disabled),
        }),
        onInputValueChange: (details: combobox.InputValueChangeDetails) => {
          this.inputValue = details.inputValue
          this.dispatchEvent(
            new CustomEvent<{ query: string }>('laros-query-change', {
              detail: { query: details.inputValue },
              bubbles: true,
              composed: true,
            }),
          )
        },
        onOpenChange: (details: combobox.OpenChangeDetails) => {
          if (details.open !== this.open) this.setOpen(details.open)
        },
        onValueChange: (details: combobox.ValueChangeDetails<LarosPaletteItem>) => {
          const picked = details.items[0]
          if (!picked) return
          this.dispatchEvent(
            new CustomEvent<{ item: LarosPaletteItem }>('laros-select', {
              detail: { item: picked },
              bubbles: true,
              composed: true,
            }),
          )
          this.setOpen(false)
        },
      }),
      combobox.connect,
    )
  }

  private setOpen(next: boolean): void {
    if (this.open === next) return
    this.open = next
    if (!next) {
      this.inputValue = ''
      this.dispatchEvent(
        new CustomEvent<{ query: string }>('laros-query-change', {
          detail: { query: '' },
          bubbles: true,
          composed: true,
        }),
      )
    }
    this.dispatchEvent(
      new CustomEvent<{ open: boolean }>('laros-open-change', {
        detail: { open: next },
        bubbles: true,
        composed: true,
      }),
    )
  }

  override createRenderRoot(): HTMLElement {
    return this
  }

  override connectedCallback(): void {
    super.connectedCallback()
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.onWindowKeyDown)
    }
  }

  override disconnectedCallback(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onWindowKeyDown)
    }
    super.disconnectedCallback()
  }

  override updated(changed: PropertyValues): void {
    if (!changed.has('open')) return
    const dialog = this.querySelector('dialog')
    if (!dialog) return
    if (this.open && !dialog.open && typeof dialog.showModal === 'function') dialog.showModal()
    if (!this.open && dialog.open && typeof dialog.close === 'function') dialog.close()
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const visible = this.filteredItems()
    return html`
      <dialog class="l-palette" @close=${() => this.setOpen(false)}>
        <div ${spreadProps(api.getRootProps())}>
          <div class="l-palette-bar" ${spreadProps(api.getControlProps())}>
            <span class="l-palette-badge" aria-hidden="true">/</span>
            <input
              class="l-palette-input"
              placeholder=${this.placeholder}
              ${spreadProps(api.getInputProps())}
            />
            <span class="l-mono">⌘K</span>
          </div>
          <ul class="l-palette-list" ${spreadProps(api.getContentProps())}>
            ${visible.map(
              (item) => html`
                <li
                  class="l-palette-option"
                  data-product=${item.product ?? 'core'}
                  ${spreadProps(api.getItemProps({ item }))}
                >
                  <span>
                    <span class="l-palette-dot" aria-hidden="true"></span>
                    ${item.label}
                  </span>
                  ${item.meta ? html`<span class="l-mono">${item.meta}</span>` : nothing}
                </li>
              `,
            )}
          </ul>
        </div>
      </dialog>
    `
  }
}
