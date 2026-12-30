/**
 * Selection and command primitives: `<laros-select>`, `<laros-combobox>`, and `<laros-command>`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps, type NormalizedPropTypes } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagCombobox, zagSelect } from '../zag.ts'
import type {
  LarosComboboxChangeDetail,
  LarosCommandItem,
  LarosCommandSelectDetail,
  LarosQueryChangeDetail,
  LarosSelectChangeDetail,
  LarosSelectItem,
} from './types.ts'

function buildSelectCollection(items: ReadonlyArray<LarosSelectItem>) {
  return zagSelect.collection<LarosSelectItem>({
    items: [...items],
    itemToString: (item) => item.label,
    itemToValue: (item) => item.value,
    isItemDisabled: (item) => Boolean(item.disabled),
  })
}

function buildComboboxCollection(items: ReadonlyArray<LarosSelectItem>) {
  return zagCombobox.collection<LarosSelectItem>({
    items: [...items],
    itemToString: (item) => item.label,
    itemToValue: (item) => item.value,
    isItemDisabled: (item) => Boolean(item.disabled),
  })
}

function filterSelectItems(
  items: ReadonlyArray<LarosSelectItem>,
  query: string,
): LarosSelectItem[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return [...items]
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(needle) || item.value.toLowerCase().includes(needle),
  )
}

function groupCommandItems(
  items: ReadonlyArray<LarosCommandItem>,
): Array<{ group: string; items: LarosCommandItem[] }> {
  const buckets = new Map<string, LarosCommandItem[]>()
  for (const item of items) {
    const key = item.group ?? ''
    const existing = buckets.get(key)
    if (existing) existing.push(item)
    else buckets.set(key, [item])
  }
  return [...buckets.entries()].map(([group, list]) => ({ group, items: list }))
}

type SelectOptionApi = Pick<
  zagSelect.Api<NormalizedPropTypes, LarosSelectItem>,
  'getItemState' | 'getItemProps' | 'getItemTextProps' | 'getItemIndicatorProps'
>

function renderSelectOption(item: LarosSelectItem, api: SelectOptionApi): TemplateResult {
  const state = api.getItemState({ item })
  return html`
    <div
      class=${cx(
        'lp-option',
        state.highlighted && 'lp-option--highlighted',
        state.selected && 'lp-option--selected',
        state.disabled && 'lp-option--disabled',
      )}
      ${spreadProps(api.getItemProps({ item }))}
    >
      <span ${spreadProps(api.getItemTextProps({ item }))}>${item.label}</span>
      ${
        state.selected
          ? html`<span class="lp-option-check" ${spreadProps(api.getItemIndicatorProps({ item }))}
              ><laros-icon name="check" .size=${14}></laros-icon
            ></span>`
          : nothing
      }
    </div>
  `
}

type LarosSelectVariant = 'default' | 'underline'

/** Accessible single-value select powered by `@zag-js/select`. */
export class LarosSelectElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    value: { type: String },
    placeholder: { type: String },
    disabled: { type: Boolean },
    label: { type: String },
    variant: { type: String, reflect: true },
  }

  declare items: LarosSelectItem[]
  declare value: string
  declare placeholder: string
  declare disabled: boolean
  declare label: string
  declare variant: LarosSelectVariant

  private cachedItems: LarosSelectItem[] | undefined
  private cachedCollection = buildSelectCollection([])

  private readonly zag: { readonly api: zagSelect.Api<NormalizedPropTypes, LarosSelectItem> }

  constructor() {
    super()
    this.items = []
    this.value = ''
    this.placeholder = 'Select…'
    this.disabled = false
    this.label = ''
    this.variant = 'default'
    this.zag = this.useZag(
      zagSelect.machine,
      () => ({
        collection: this.currentCollection(),
        value: this.value ? [this.value] : [],
        disabled: this.disabled,
        onValueChange: (details) => {
          const next = details.value[0] ?? ''
          this.value = next
          const item = this.items.find((entry) => entry.value === next)
          this.emit<LarosSelectChangeDetail>('laros-select-change', { value: next, item })
        },
      }),
      (service, normalize) =>
        zagSelect.connect(service, normalize as unknown as Parameters<typeof zagSelect.connect>[1]),
    )
  }

  private currentCollection() {
    if (this.cachedItems !== this.items) {
      this.cachedItems = this.items
      this.cachedCollection = buildSelectCollection(this.items)
    }
    return this.cachedCollection
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div
        class=${cx('lp-select', this.variant === 'underline' && 'lp-select--underline')}
        ${spreadProps(api.getRootProps())}
      >
        ${
          this.label
            ? html`<label class="lp-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</label
              >`
            : nothing
        }
        <div class="lp-select-control" ${spreadProps(api.getControlProps())}>
          <button class="lp-select-trigger" type="button" ${spreadProps(api.getTriggerProps())}>
            <span class="lp-select-value" ${spreadProps(api.getValueTextProps())}>
              ${api.valueAsString || this.placeholder}
            </span>
            <span class="lp-select-indicator" ${spreadProps(api.getIndicatorProps())}>
              <laros-icon name="caret-down" .size=${14}></laros-icon>
            </span>
          </button>
        </div>
        <select
          class="lp-sr-only"
          tabindex="-1"
          aria-hidden="true"
          ${spreadProps(api.getHiddenSelectProps())}
        >
          ${this.items.map((item) => html`<option value=${item.value}>${item.label}</option>`)}
        </select>
        <div class="lp-positioner" ${spreadProps(api.getPositionerProps())}>
          <div class="lp-listbox" ${spreadProps(api.getContentProps())}>
            ${this.items.map((item) => renderSelectOption(item, api))}
          </div>
        </div>
      </div>
    `
  }
}

/** Filterable combobox input and popup powered by `@zag-js/combobox`. */
export class LarosComboboxElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    value: { type: String },
    query: { type: String },
    placeholder: { type: String },
    disabled: { type: Boolean },
    label: { type: String },
  }

  declare items: LarosSelectItem[]
  declare value: string
  declare query: string
  declare placeholder: string
  declare disabled: boolean
  declare label: string

  private cachedItems: LarosSelectItem[] | undefined
  private cachedQuery: string | undefined
  private cachedFiltered: LarosSelectItem[] = []
  private cachedCollection = buildComboboxCollection([])

  private readonly zag: { readonly api: zagCombobox.Api<NormalizedPropTypes, LarosSelectItem> }

  constructor() {
    super()
    this.items = []
    this.value = ''
    this.query = ''
    this.placeholder = 'Search…'
    this.disabled = false
    this.label = ''
    this.zag = this.useZag(
      zagCombobox.machine,
      () => ({
        collection: this.currentCollection(),
        value: this.value ? [this.value] : [],
        inputValue: this.query,
        disabled: this.disabled,
        placeholder: this.placeholder,
        onInputValueChange: (details) => {
          this.query = details.inputValue
          this.emit<LarosQueryChangeDetail>('laros-query-change', { query: details.inputValue })
        },
        onValueChange: (details) => {
          const next = details.value[0] ?? ''
          this.value = next
          const item = this.items.find((entry) => entry.value === next)
          this.emit<LarosComboboxChangeDetail>('laros-combobox-change', { value: next, item })
        },
      }),
      (service, normalize) =>
        zagCombobox.connect(
          service,
          normalize as unknown as Parameters<typeof zagCombobox.connect>[1],
        ),
    )
  }

  private currentCollection() {
    if (this.cachedItems !== this.items || this.cachedQuery !== this.query) {
      this.cachedItems = this.items
      this.cachedQuery = this.query
      this.cachedFiltered = filterSelectItems(this.items, this.query)
      this.cachedCollection = buildComboboxCollection(this.cachedFiltered)
    }
    return this.cachedCollection
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const filtered =
      this.cachedItems === this.items && this.cachedQuery === this.query
        ? this.cachedFiltered
        : filterSelectItems(this.items, this.query)
    return html`
      <div class="lp-combobox" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="lp-label" ${spreadProps(api.getLabelProps())}
                >${this.label}</label
              >`
            : nothing
        }
        <div class="lp-combobox-control" ${spreadProps(api.getControlProps())}>
          <input
            class="lp-combobox-input"
            placeholder=${this.placeholder}
            ${spreadProps(api.getInputProps())}
          />
          <button
            class="lp-combobox-trigger"
            type="button"
            aria-label="Toggle options"
            ${spreadProps(api.getTriggerProps())}
          >
            <laros-icon name="caret-down" .size=${14}></laros-icon>
          </button>
        </div>
        <div class="lp-positioner" ${spreadProps(api.getPositionerProps())}>
          <div class="lp-listbox" ${spreadProps(api.getContentProps())}>
            ${
              filtered.length === 0
                ? html`<div class="lp-empty">No matches</div>`
                : filtered.map((item) => renderSelectOption(item, api))
            }
          </div>
        </div>
      </div>
    `
  }
}

/** Keyboard-navigable grouped command palette list. */
export class LarosCommandElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    query: { type: String },
    placeholder: { type: String },
    emptyText: { type: String },
    activeIndex: { state: true },
  }

  declare items: LarosCommandItem[]
  declare query: string
  declare placeholder: string
  declare emptyText: string
  declare activeIndex: number

  constructor() {
    super()
    this.items = []
    this.query = ''
    this.placeholder = 'Type a command…'
    this.emptyText = 'No commands found.'
    this.activeIndex = 0
  }

  private filteredItems(): LarosCommandItem[] {
    const needle = this.query.trim().toLowerCase()
    if (!needle) return this.items
    return this.items.filter(
      (item) =>
        item.label.toLowerCase().includes(needle) ||
        (item.group?.toLowerCase().includes(needle) ?? false) ||
        item.id.toLowerCase().includes(needle),
    )
  }

  private selectItem(item: LarosCommandItem): void {
    if (item.disabled) return
    this.emit<LarosCommandSelectDetail>('laros-command-select', { id: item.id, item })
  }

  private handleInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value
    this.query = value
    this.activeIndex = 0
    this.emit<LarosQueryChangeDetail>('laros-query-change', { query: value })
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const list = this.filteredItems()
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (list.length > 0) this.activeIndex = (this.activeIndex + 1) % list.length
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (list.length > 0) this.activeIndex = (this.activeIndex - 1 + list.length) % list.length
      return
    }
    if (event.key === 'Enter') {
      const target = list[this.activeIndex]
      if (!target) return
      event.preventDefault()
      this.selectItem(target)
      return
    }
    if (event.key === 'Escape' && this.query) {
      event.preventDefault()
      this.query = ''
      this.activeIndex = 0
      this.emit<LarosQueryChangeDetail>('laros-query-change', { query: '' })
    }
  }

  override render(): TemplateResult {
    const filtered = this.filteredItems()
    const groups = groupCommandItems(filtered)
    const clampedActive = filtered.length > 0 ? Math.min(this.activeIndex, filtered.length - 1) : -1
    let flatIndex = 0
    return html`
      <div class="lp-command" @keydown=${this.handleKeyDown}>
        <div class="lp-command-search">
          <laros-icon name="magnifying-glass" .size=${15}></laros-icon>
          <input
            class="lp-command-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            placeholder=${this.placeholder}
            .value=${this.query}
            @input=${this.handleInput}
          />
        </div>
        <div class="lp-command-list" role="listbox">
          ${
            filtered.length === 0
              ? html`<div class="lp-empty">${this.emptyText}</div>`
              : groups.map(
                  (bucket) => html`
                    <div
                      class="lp-command-group"
                      role="group"
                      aria-label=${bucket.group || 'Commands'}
                    >
                      ${
                        bucket.group
                          ? html`<div class="lp-command-group-label">${bucket.group}</div>`
                          : nothing
                      }
                      ${bucket.items.map((item) => {
                        const idx = flatIndex++
                        const active = idx === clampedActive
                        return html`
                          <div
                            class=${cx(
                              'lp-command-item',
                              active && 'lp-command-item--active',
                              item.disabled && 'lp-option--disabled',
                            )}
                            role="option"
                            aria-selected=${active ? 'true' : 'false'}
                            aria-disabled=${item.disabled ? 'true' : 'false'}
                            @mouseenter=${() => {
                              this.activeIndex = idx
                            }}
                            @click=${() => this.selectItem(item)}
                          >
                            ${
                              item.icon
                                ? html`<laros-icon name=${item.icon} .size=${14}></laros-icon>`
                                : nothing
                            }
                            <span class="lp-command-item-label">${item.label}</span>
                            ${
                              item.shortcut
                                ? html`<kbd class="lp-command-shortcut">${item.shortcut}</kbd>`
                                : nothing
                            }
                          </div>
                        `
                      })}
                    </div>
                  `,
                )
          }
        </div>
      </div>
    `
  }
}
