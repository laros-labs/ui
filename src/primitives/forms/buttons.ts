/**
 * Button, button-group, toggle, and toggle-group Light-DOM form primitives.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import type { LarosSegmentedItem } from '../../chrome/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagToggle, zagToggleGroup } from '../zag.ts'

export type LarosButtonVariant =
  | 'default'
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'link'

export type LarosButtonSize = 'sm' | 'md' | 'lg' | 'icon'
export type LarosButtonType = 'button' | 'submit' | 'reset'
export type LarosFormOrientation = 'horizontal' | 'vertical'

export type LarosToggleGroupItem = LarosSegmentedItem

export interface LarosToggleChangeDetail {
  pressed: boolean
}

export interface LarosToggleGroupChangeDetail {
  value: string[]
}

/** Light-DOM button supporting DESIGN.md variants, sizes, and loading state. */
export class LarosButtonElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    type: { type: String },
    label: { type: String },
    name: { type: String },
    value: { type: String },
    ariaLabel: { type: String, attribute: 'aria-label' },
    content: { attribute: false },
  }

  declare variant: LarosButtonVariant
  declare size: LarosButtonSize
  declare disabled: boolean
  declare loading: boolean
  declare type: LarosButtonType
  declare label: string
  declare name: string
  declare value: string
  declare ariaLabel: string
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.variant = 'default'
    this.size = 'md'
    this.disabled = false
    this.loading = false
    this.type = 'button'
    this.label = ''
    this.name = ''
    this.value = ''
    this.ariaLabel = ''
    this.content = undefined
  }

  override connectedCallback(): void {
    if (this.capturedNodes === null && this.content === undefined && this.childNodes.length > 0) {
      this.capturedNodes = Array.from(this.childNodes)
    }
    super.connectedCallback()
  }

  override render(): TemplateResult {
    const isDisabled = this.disabled || this.loading
    const body = this.content ?? (this.label || this.capturedNodes || nothing)
    return html`
      <button
        type=${this.type}
        class=${cx(
          'l-btn',
          `l-btn--${this.variant}`,
          `l-btn--${this.size}`,
          this.loading && 'is-loading',
        )}
        ?disabled=${isDisabled}
        name=${this.name || nothing}
        value=${this.value || nothing}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-label=${this.ariaLabel || nothing}
        data-variant=${this.variant}
        data-size=${this.size}
        data-loading=${this.loading ? '' : nothing}
      >
        ${
          this.loading
            ? html`<laros-icon name="spinner" size=${14} class="l-btn-spinner"></laros-icon>`
            : nothing
        }
        ${body}
      </button>
    `
  }
}

/** Framed horizontal or vertical group container for adjacent `<laros-button>` elements. */
export class LarosButtonGroupElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    orientation: { type: String, reflect: true },
    label: { type: String },
    content: { attribute: false },
  }

  declare orientation: LarosFormOrientation
  declare label: string
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.orientation = 'horizontal'
    this.label = ''
    this.content = undefined
  }

  override connectedCallback(): void {
    if (this.capturedNodes === null && this.content === undefined && this.childNodes.length > 0) {
      this.capturedNodes = Array.from(this.childNodes)
    }
    super.connectedCallback()
  }

  override render(): TemplateResult {
    return html`
      <div
        role="group"
        class=${cx('l-btn-group', `l-btn-group--${this.orientation}`)}
        data-orientation=${this.orientation}
        aria-label=${this.label || nothing}
      >
        ${this.content ?? this.capturedNodes ?? nothing}
      </div>
    `
  }
}

/** Pressable two-state toggle button powered by `@zag-js/toggle`. */
export class LarosToggleElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    pressed: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
    ariaLabel: { type: String, attribute: 'aria-label' },
    content: { attribute: false },
  }

  declare pressed: boolean
  declare disabled: boolean
  declare variant: 'default' | 'outline'
  declare tone: 'default' | 'accent'
  declare size: 'sm' | 'md' | 'lg'
  declare label: string
  declare ariaLabel: string
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  private readonly zag: { readonly api: ReturnType<typeof zagToggle.connect> }

  constructor() {
    super()
    this.pressed = false
    this.disabled = false
    this.variant = 'default'
    this.tone = 'default'
    this.size = 'md'
    this.label = ''
    this.ariaLabel = ''
    this.content = undefined
    this.zag = this.useZag(
      zagToggle.machine,
      () => ({
        pressed: this.pressed,
        disabled: this.disabled,
        onPressedChange: (pressed: boolean) => {
          this.pressed = pressed
          this.emit<LarosToggleChangeDetail>('laros-toggle-change', { pressed })
        },
      }),
      (service, normalize) =>
        zagToggle.connect(service, normalize as Parameters<typeof zagToggle.connect>[1]),
    )
  }

  override connectedCallback(): void {
    if (this.capturedNodes === null && this.content === undefined && this.childNodes.length > 0) {
      this.capturedNodes = Array.from(this.childNodes)
    }
    super.connectedCallback()
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const body = this.content ?? (this.label || this.capturedNodes || nothing)
    return html`
      <button
        type="button"
        class=${cx(
          'l-toggle',
          `l-toggle--${this.variant}`,
          this.tone === 'accent' && 'l-toggle--accent',
          `l-toggle--${this.size}`,
          api.pressed && 'is-pressed',
        )}
        aria-label=${this.ariaLabel || nothing}
        ${spreadProps(api.getRootProps())}
      >
        <span class="l-toggle-indicator" ${spreadProps(api.getIndicatorProps())}> ${body} </span>
      </button>
    `
  }
}

/** Single- or multi-select toggle group powered by `@zag-js/toggle-group`. */
export class LarosToggleGroupElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    items: { attribute: false },
    value: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
  }

  declare items: LarosToggleGroupItem[]
  declare value: string[]
  declare multiple: boolean
  declare disabled: boolean
  declare orientation: LarosFormOrientation
  declare variant: 'default' | 'outline'
  declare size: 'sm' | 'md' | 'lg'
  declare label: string

  private readonly zag: { readonly api: ReturnType<typeof zagToggleGroup.connect> }

  constructor() {
    super()
    this.items = []
    this.value = []
    this.multiple = false
    this.disabled = false
    this.orientation = 'horizontal'
    this.variant = 'default'
    this.size = 'md'
    this.label = ''
    this.zag = this.useZag(
      zagToggleGroup.machine,
      () => ({
        value: this.value,
        multiple: this.multiple,
        disabled: this.disabled,
        orientation: this.orientation,
        onValueChange: (details: { value: string[] }) => {
          this.value = details.value
          this.emit<LarosToggleGroupChangeDetail>('laros-toggle-group-change', {
            value: details.value,
          })
        },
      }),
      (service, normalize) =>
        zagToggleGroup.connect(service, normalize as Parameters<typeof zagToggleGroup.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div
        class=${cx(
          'l-toggle-group',
          `l-toggle-group--${this.orientation}`,
          `l-toggle-group--${this.variant}`,
        )}
        aria-label=${this.label || nothing}
        ${spreadProps(api.getRootProps())}
      >
        ${this.items.map((item) => {
          const itemProps = {
            value: item.value,
            disabled: Boolean(this.disabled || item.disabled),
          }
          const state = api.getItemState(itemProps)
          return html`
            <button
              type="button"
              class=${cx(
                'l-toggle-group-item',
                `l-toggle--${this.size}`,
                state.pressed && 'is-pressed',
              )}
              ${spreadProps(api.getItemProps(itemProps))}
            >
              ${item.icon ? html`<laros-icon name=${item.icon} size=${14}></laros-icon>` : nothing}
              <span>${item.label}</span>
            </button>
          `
        })}
      </div>
    `
  }
}
