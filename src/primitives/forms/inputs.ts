/**
 * Input, input-group, textarea, and native-select Light-DOM form primitives.
 */
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'

export type LarosInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'time'

export interface LarosInputChangeDetail {
  value: string
}

export interface LarosNativeSelectOption {
  value: string
  label: string
  disabled?: boolean
}

/** Single-line text input primitive emitting `laros-input` and `laros-change`. */
export class LarosInputElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    type: { type: String },
    value: { type: String },
    placeholder: { type: String },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    required: { type: Boolean, reflect: true },
    name: { type: String },
    inputId: { type: String, attribute: 'input-id' },
    autocomplete: { type: String },
    ariaLabel: { type: String, attribute: 'aria-label' },
  }

  declare type: LarosInputType
  declare value: string
  declare placeholder: string
  declare disabled: boolean
  declare invalid: boolean
  declare readOnly: boolean
  declare required: boolean
  declare name: string
  declare inputId: string
  declare autocomplete: string
  declare ariaLabel: string

  constructor() {
    super()
    this.type = 'text'
    this.value = ''
    this.placeholder = ''
    this.disabled = false
    this.invalid = false
    this.readOnly = false
    this.required = false
    this.name = ''
    this.inputId = ''
    this.autocomplete = ''
    this.ariaLabel = ''
  }

  private handleInput(event: Event): void {
    const target = event.target as HTMLInputElement
    this.value = target.value
    this.emit<LarosInputChangeDetail>('laros-input', { value: this.value })
  }

  private handleChange(event: Event): void {
    const target = event.target as HTMLInputElement
    this.value = target.value
    this.emit<LarosInputChangeDetail>('laros-change', { value: this.value })
  }

  override render(): TemplateResult {
    return html`
      <input
        id=${this.inputId || nothing}
        type=${this.type}
        class=${cx('l-input', this.invalid && 'is-invalid')}
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        ?disabled=${this.disabled}
        ?readonly=${this.readOnly}
        ?required=${this.required}
        name=${this.name || nothing}
        autocomplete=${this.autocomplete || nothing}
        aria-invalid=${this.invalid ? 'true' : nothing}
        aria-label=${this.ariaLabel || nothing}
        data-invalid=${this.invalid ? '' : nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
    `
  }
}

/** Input framing container supporting optional prefix and suffix addons. */
export class LarosInputGroupElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    prefix: { type: String },
    suffix: { type: String },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    content: { attribute: false },
  }

  declare prefix: string
  declare suffix: string
  declare disabled: boolean
  declare invalid: boolean
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.prefix = ''
    this.suffix = ''
    this.disabled = false
    this.invalid = false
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
        class=${cx('l-input-group', this.disabled && 'is-disabled', this.invalid && 'is-invalid')}
        data-disabled=${this.disabled ? '' : nothing}
        data-invalid=${this.invalid ? '' : nothing}
      >
        ${
          this.prefix
            ? html`<span class="l-input-addon l-input-addon--prefix">${this.prefix}</span>`
            : nothing
        }
        <div class="l-input-group-main">${this.content ?? this.capturedNodes ?? nothing}</div>
        ${
          this.suffix
            ? html`<span class="l-input-addon l-input-addon--suffix">${this.suffix}</span>`
            : nothing
        }
      </div>
    `
  }
}

/** Multi-line textarea primitive with optional auto-grow height sizing. */
export class LarosTextareaElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: String },
    rows: { type: Number },
    autoGrow: { type: Boolean, attribute: 'auto-grow', reflect: true },
    placeholder: { type: String },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    required: { type: Boolean, reflect: true },
    name: { type: String },
    inputId: { type: String, attribute: 'input-id' },
    ariaLabel: { type: String, attribute: 'aria-label' },
  }

  declare value: string
  declare rows: number
  declare autoGrow: boolean
  declare placeholder: string
  declare disabled: boolean
  declare invalid: boolean
  declare readOnly: boolean
  declare required: boolean
  declare name: string
  declare inputId: string
  declare ariaLabel: string

  constructor() {
    super()
    this.value = ''
    this.rows = 3
    this.autoGrow = false
    this.placeholder = ''
    this.disabled = false
    this.invalid = false
    this.readOnly = false
    this.required = false
    this.name = ''
    this.inputId = ''
    this.ariaLabel = ''
  }

  private syncHeight(): void {
    if (!this.autoGrow) return
    const el = this.querySelector('textarea')
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  protected override updated(_changed: PropertyValues): void {
    this.syncHeight()
  }

  private handleInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement
    this.value = target.value
    this.syncHeight()
    this.emit<LarosInputChangeDetail>('laros-input', { value: this.value })
  }

  private handleChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement
    this.value = target.value
    this.emit<LarosInputChangeDetail>('laros-change', { value: this.value })
  }

  override render(): TemplateResult {
    const rowCount = Number.isFinite(this.rows) && this.rows > 0 ? this.rows : 3
    return html`
      <textarea
        id=${this.inputId || nothing}
        rows=${rowCount}
        class=${cx('l-textarea', this.autoGrow && 'is-auto-grow', this.invalid && 'is-invalid')}
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        ?disabled=${this.disabled}
        ?readonly=${this.readOnly}
        ?required=${this.required}
        name=${this.name || nothing}
        aria-invalid=${this.invalid ? 'true' : nothing}
        aria-label=${this.ariaLabel || nothing}
        data-invalid=${this.invalid ? '' : nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
      ></textarea>
    `
  }
}

/** Styled native `<select>` element emitting `laros-change`. */
export class LarosNativeSelectElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    options: { attribute: false },
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    label: { type: String },
    name: { type: String },
    placeholder: { type: String },
    inputId: { type: String, attribute: 'input-id' },
  }

  declare options: LarosNativeSelectOption[]
  declare value: string
  declare disabled: boolean
  declare invalid: boolean
  declare required: boolean
  declare label: string
  declare name: string
  declare placeholder: string
  declare inputId: string

  constructor() {
    super()
    this.options = []
    this.value = ''
    this.disabled = false
    this.invalid = false
    this.required = false
    this.label = ''
    this.name = ''
    this.placeholder = ''
    this.inputId = ''
  }

  private handleChange(event: Event): void {
    const target = event.target as HTMLSelectElement
    this.value = target.value
    this.emit<LarosInputChangeDetail>('laros-change', { value: this.value })
  }

  override render(): TemplateResult {
    return html`
      <div class="l-select-wrap">
        ${
          this.label
            ? html`<laros-label
                .forId=${this.inputId}
                ?required=${this.required}
                .label=${this.label}
              ></laros-label>`
            : nothing
        }
        <div class=${cx('l-select-box', this.invalid && 'is-invalid')}>
          <select
            id=${this.inputId || nothing}
            class="l-select"
            .value=${this.value}
            ?disabled=${this.disabled}
            ?required=${this.required}
            name=${this.name || nothing}
            aria-invalid=${this.invalid ? 'true' : nothing}
            data-invalid=${this.invalid ? '' : nothing}
            @change=${this.handleChange}
          >
            ${
              this.placeholder
                ? html`<option value="" disabled ?selected=${!this.value}>
                    ${this.placeholder}
                  </option>`
                : nothing
            }
            ${this.options.map(
              (opt) => html`
                <option
                  value=${opt.value}
                  ?disabled=${Boolean(opt.disabled)}
                  ?selected=${opt.value === this.value}
                >
                  ${opt.label}
                </option>
              `,
            )}
          </select>
          <span class="l-select-caret" aria-hidden="true">
            <laros-icon name="caret-down" size=${14}></laros-icon>
          </span>
        </div>
      </div>
    `
  }
}
