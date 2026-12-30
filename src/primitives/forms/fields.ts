/**
 * Label and field wrapper Light-DOM form primitives.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { LarosPrimitiveElement, cx } from '../base.ts'

/** Accessible form label with optional required marker. */
export class LarosLabelElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    forId: { type: String, attribute: 'for-id' },
    required: { type: Boolean, reflect: true },
    label: { type: String },
    content: { attribute: false },
  }

  declare forId: string
  declare required: boolean
  declare label: string
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.forId = ''
    this.required = false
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
    const body = this.content ?? (this.label || this.capturedNodes || nothing)
    return html`
      <label class="l-label" for=${this.forId || nothing}>
        ${body}
        ${this.required ? html`<span class="l-label-required" aria-hidden="true">*</span>` : nothing}
      </label>
    `
  }
}

/** Field wrapper rendering label, control or empty state, description, and error text. */
export class LarosFieldElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    label: { type: String },
    description: { type: String },
    error: { type: String },
    empty: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    required: { type: Boolean, reflect: true },
    forId: { type: String, attribute: 'for-id' },
    content: { attribute: false },
  }

  declare label: string
  declare description: string
  declare error: string
  declare empty: boolean
  declare emptyText: string
  declare required: boolean
  declare forId: string
  declare content?: unknown

  private capturedNodes: ChildNode[] | null = null

  constructor() {
    super()
    this.label = ''
    this.description = ''
    this.error = ''
    this.empty = false
    this.emptyText = 'Not set'
    this.required = false
    this.forId = ''
    this.content = undefined
  }

  override connectedCallback(): void {
    if (this.capturedNodes === null && this.content === undefined && this.childNodes.length > 0) {
      this.capturedNodes = Array.from(this.childNodes)
    }
    super.connectedCallback()
  }

  override render(): TemplateResult {
    const hasError = this.error.length > 0
    return html`
      <div
        class=${cx('l-field', this.empty && 'is-empty', hasError && 'is-invalid')}
        data-empty=${this.empty ? '' : nothing}
        data-invalid=${hasError ? '' : nothing}
      >
        ${
          this.label
            ? html`<laros-label
                .forId=${this.forId}
                ?required=${this.required}
                .label=${this.label}
              ></laros-label>`
            : nothing
        }
        ${
          this.empty
            ? html`<div class="l-field-empty">${this.emptyText}</div>`
            : html`<div class="l-field-control">
                ${this.content ?? this.capturedNodes ?? nothing}
              </div>`
        }
        ${
          this.description && !hasError
            ? html`<p class="l-field-description">${this.description}</p>`
            : nothing
        }
        ${
          hasError
            ? html`<p class="l-field-error" role="alert">
                <laros-icon name="warning-circle" size=${13}></laros-icon>
                <span>${this.error}</span>
              </p>`
            : nothing
        }
      </div>
    `
  }
}
