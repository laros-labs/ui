/**
 * Feedback, progress, keycap, typography, and code-block primitives for `@laros/ui/primitives`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagProgress } from '../zag.ts'

export type LarosSpinnerSize = 'sm' | 'md' | 'lg'
export type LarosTypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'p'
  | 'lead'
  | 'large'
  | 'small'
  | 'muted'
  | 'blockquote'
  | 'code'

/** Placeholder loading shimmer block with optional multi-line mode. */
export class LarosSkeletonElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    width: { type: String },
    height: { type: String },
    lines: { type: Number },
  }

  declare width: string
  declare height: string
  declare lines: number

  constructor() {
    super()
    this.width = '100%'
    this.height = '1rem'
    this.lines = 1
  }

  override render(): TemplateResult {
    const count = Number.isFinite(this.lines) && this.lines > 1 ? Math.floor(this.lines) : 1
    if (count === 1) {
      return html`
        <span
          class="l-skeleton"
          data-slot="skeleton"
          aria-hidden="true"
          style=${`width: ${this.width || '100%'}; height: ${this.height || '1rem'}`}
        ></span>
      `
    }
    const items = Array.from({ length: count }, (_, idx) => idx)
    return html`
      <div class="l-skeleton-group" data-slot="skeleton" aria-hidden="true">
        ${items.map((idx) => {
          const w = idx === count - 1 ? '72%' : this.width || '100%'
          return html`<span
            class="l-skeleton"
            style=${`width: ${w}; height: ${this.height || '1rem'}`}
          ></span>`
        })}
      </div>
    `
  }
}

/** Accessible rotating activity indicator. */
export class LarosSpinnerElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    size: { type: String, reflect: true },
    label: { type: String },
  }

  declare size: LarosSpinnerSize
  declare label: string

  constructor() {
    super()
    this.size = 'md'
    this.label = 'Loading'
  }

  override render(): TemplateResult {
    return html`
      <span
        class=${cx('l-spinner', `l-spinner--${this.size}`)}
        role="status"
        aria-label=${this.label || 'Loading'}
        data-slot="spinner"
        data-size=${this.size}
      >
        <span class="l-spinner-ring" aria-hidden="true"></span>
        ${this.label ? html`<span class="l-sr-only">${this.label}</span>` : nothing}
      </span>
    `
  }
}

/** Linear progress bar powered by `@zag-js/progress`. */
export class LarosProgressElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: Number },
    max: { type: Number },
    min: { type: Number },
    label: { type: String },
    indeterminate: { type: Boolean, reflect: true },
  }

  declare value: number
  declare max: number
  declare min: number
  declare label: string
  declare indeterminate: boolean

  private readonly zag: { readonly api: ReturnType<typeof zagProgress.connect> }

  constructor() {
    super()
    this.value = 0
    this.max = 100
    this.min = 0
    this.label = ''
    this.indeterminate = false
    this.zag = this.useZag(
      zagProgress.machine,
      () => ({
        id: this.id || undefined,
        value: this.indeterminate ? null : this.value,
        min: Number.isFinite(this.min) ? this.min : 0,
        max: Number.isFinite(this.max) && this.max > 0 ? this.max : 100,
      }),
      (service, normalize) =>
        zagProgress.connect(service, normalize as Parameters<typeof zagProgress.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const isIndeterminate = this.indeterminate || api.indeterminate
    const min = Number.isFinite(this.min) ? this.min : 0
    const max = Number.isFinite(this.max) && this.max > min ? this.max : 100
    const rawPct =
      Number.isFinite(this.value) && !isIndeterminate
        ? ((this.value - min) / (max - min)) * 100
        : api.percent
    const pct = isIndeterminate ? 35 : Math.max(0, Math.min(100, rawPct))
    return html`
      <div
        ${spreadProps(api.getRootProps())}
        class=${cx('l-progress', isIndeterminate && 'l-progress--indeterminate')}
        data-slot="progress"
      >
        ${
          this.label || !isIndeterminate
            ? html`
                <div class="l-progress-head">
                  ${
                    this.label
                      ? html`<span ${spreadProps(api.getLabelProps())} class="l-progress-label"
                          >${this.label}</span
                        >`
                      : html`<span></span>`
                  }
                  ${
                    isIndeterminate
                      ? nothing
                      : html`<span
                          ${spreadProps(api.getValueTextProps())}
                          class="l-progress-value tabular-nums"
                          >${Math.round(pct)}%</span
                        >`
                  }
                </div>
              `
            : nothing
        }
        <div
          ${spreadProps(api.getTrackProps())}
          class="l-progress-track"
          data-slot="progress-track"
          role="progressbar"
          aria-valuemin=${String(min)}
          aria-valuemax=${String(max)}
          aria-valuenow=${isIndeterminate ? nothing : String(this.value)}
        >
          <div
            ${spreadProps(api.getRangeProps())}
            class="l-progress-range"
            data-slot="progress-range"
            style=${`width: ${pct}%`}
          ></div>
        </div>
      </div>
    `
  }
}

type LarosKbdVariant = 'default' | 'ghost'

/** Keyboard shortcut keycap or sequence of keycaps. */
export class LarosKbdElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    keys: { attribute: false },
    variant: { type: String, reflect: true },
  }

  declare keys: string | string[]
  declare variant: LarosKbdVariant

  constructor() {
    super()
    this.keys = ''
    this.variant = 'default'
  }

  override render(): TemplateResult {
    const kbdCls = cx('l-kbd', this.variant === 'ghost' && 'l-kbd--ghost')
    const list = Array.isArray(this.keys)
      ? this.keys.filter((k) => k.length > 0)
      : this.keys
          .split('+')
          .map((part) => part.trim())
          .filter((part) => part.length > 0)
    if (list.length <= 1) {
      return html`<kbd class=${kbdCls} data-slot="kbd">${list[0] ?? ''}</kbd>`
    }
    return html`
      <span class="l-kbd-group" data-slot="kbd-group">
        ${list.map((key) => html`<kbd class=${kbdCls} data-slot="kbd">${key}</kbd>`)}
      </span>
    `
  }
}

/** Semantic typography element mapping variants to HTML headings, prose, quote, or inline code. */
export class LarosTypographyElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    variant: { type: String, reflect: true },
    text: { type: String },
  }

  declare variant: LarosTypographyVariant
  declare text: string

  constructor() {
    super()
    this.variant = 'p'
    this.text = ''
  }

  override render(): TemplateResult {
    const cls = cx('l-typography', `l-type--${this.variant}`)
    switch (this.variant) {
      case 'h1':
        return html`<h1 class=${cls} data-slot="typography">${this.text}</h1>`
      case 'h2':
        return html`<h2 class=${cls} data-slot="typography">${this.text}</h2>`
      case 'h3':
        return html`<h3 class=${cls} data-slot="typography">${this.text}</h3>`
      case 'h4':
        return html`<h4 class=${cls} data-slot="typography">${this.text}</h4>`
      case 'blockquote':
        return html`<blockquote class=${cls} data-slot="typography">${this.text}</blockquote>`
      case 'code':
        return html`<code class=${cls} data-slot="typography">${this.text}</code>`
      case 'small':
        return html`<small class=${cls} data-slot="typography">${this.text}</small>`
      default:
        return html`<p class=${cls} data-slot="typography">${this.text}</p>`
    }
  }
}

/** Monospace code block with optional header filename, line numbers, and copy feedback. */
export class LarosCodeBlockElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    code: { type: String },
    language: { type: String },
    filename: { type: String },
    showLineNumbers: { type: Boolean, attribute: 'show-line-numbers', reflect: true },
    copyable: { type: Boolean, reflect: true },
    copied: { state: true },
  }

  declare code: string
  declare language: string
  declare filename: string
  declare showLineNumbers: boolean
  declare copyable: boolean
  declare copied: boolean

  private copyTimer: ReturnType<typeof setTimeout> | undefined

  constructor() {
    super()
    this.code = ''
    this.language = ''
    this.filename = ''
    this.showLineNumbers = false
    this.copyable = true
    this.copied = false
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback()
    if (this.copyTimer !== undefined) {
      clearTimeout(this.copyTimer)
      this.copyTimer = undefined
    }
  }

  private async handleCopy(): Promise<void> {
    try {
      if (globalThis.navigator?.clipboard?.writeText) {
        await globalThis.navigator.clipboard.writeText(this.code)
      }
      this.copied = true
      if (this.copyTimer !== undefined) clearTimeout(this.copyTimer)
      this.copyTimer = setTimeout(() => {
        this.copied = false
        this.copyTimer = undefined
      }, 1800)
    } catch {
      this.copied = false
    }
  }

  private renderHeader(): TemplateResult | typeof nothing {
    if (!this.filename && !this.language && !this.copyable) return nothing
    const copyLabel = this.copied ? 'Copied' : 'Copy'
    return html`
      <div class="l-code-block-header">
        <span class="l-code-block-meta">
          ${this.filename ? html`<span class="l-code-filename">${this.filename}</span>` : nothing}
          ${this.language ? html`<span class="l-code-lang">${this.language}</span>` : nothing}
        </span>
        ${
          this.copyable
            ? html`
                <button
                  type="button"
                  class="l-code-copy"
                  data-slot="copy-button"
                  aria-label=${this.copied ? 'Copied' : 'Copy code'}
                  @click=${() => void this.handleCopy()}
                >
                  <laros-icon name=${this.copied ? 'check-circle' : 'copy'} size="14"></laros-icon>
                  <span>${copyLabel}</span>
                </button>
              `
            : nothing
        }
      </div>
    `
  }

  private renderLine(line: string, idx: number): TemplateResult {
    return html`<span class="l-code-line"
      >${
        this.showLineNumbers
          ? html`<span class="l-code-lineno tabular-nums" aria-hidden="true">${idx + 1}</span>`
          : nothing
      }<span class="l-code-text">${line.length > 0 ? line : ' '}</span></span
    >`
  }

  override render(): TemplateResult {
    const lines = this.code.split('\n')
    return html`
      <div class="l-code-block" data-slot="code-block" data-language=${this.language || nothing}>
        ${this.renderHeader()}
        <pre class="l-code-pre"><code class="l-code-content">${lines.map((line, idx) =>
          this.renderLine(line, idx),
        )}</code></pre>
      </div>
    `
  }
}
