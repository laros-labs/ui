/**
 * Number-input, slider, and OTP pin-input Light-DOM form primitives powered by `@zag-js/*`.
 */
import { html, nothing, type TemplateResult } from 'lit'
import { spreadProps } from '../../a11y/index.ts'
import { LarosPrimitiveElement, cx } from '../base.ts'
import { zagNumberInput, zagPinInput, zagSlider } from '../zag.ts'
import type { LarosFormOrientation } from './buttons.ts'

export interface LarosNumberChangeDetail {
  value: string
  valueAsNumber: number
}

export interface LarosSliderChangeDetail {
  value: number[]
  valueAsNumber: number
}

export interface LarosOtpChangeDetail {
  value: string[]
  valueAsString: string
}

function toOtpArray(raw: string | string[] | undefined, length: number): string[] {
  const safeLen = Number.isFinite(length) && length > 0 ? Math.floor(length) : 6
  const chars = Array.isArray(raw) ? raw : Array.from(raw ?? '')
  return Array.from({ length: safeLen }, (_, idx) => chars[idx] ?? '')
}

function toSliderArray(raw: number | number[] | undefined): number[] {
  if (Array.isArray(raw) && raw.length > 0) return raw.map((n) => (Number.isFinite(n) ? n : 0))
  const single = typeof raw === 'number' && Number.isFinite(raw) ? raw : 0
  return [single]
}

/** Accessible numeric stepper input powered by `@zag-js/number-input`. */
export class LarosNumberInputElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { type: String },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    required: { type: Boolean, reflect: true },
    label: { type: String },
    name: { type: String },
  }

  declare value: string
  declare min?: number
  declare max?: number
  declare step: number
  declare disabled: boolean
  declare invalid: boolean
  declare readOnly: boolean
  declare required: boolean
  declare label: string
  declare name: string

  private readonly zag: { readonly api: ReturnType<typeof zagNumberInput.connect> }

  constructor() {
    super()
    this.value = ''
    this.min = undefined
    this.max = undefined
    this.step = 1
    this.disabled = false
    this.invalid = false
    this.readOnly = false
    this.required = false
    this.label = ''
    this.name = ''
    this.zag = this.useZag(
      zagNumberInput.machine,
      () => ({
        value: this.value,
        min: this.min,
        max: this.max,
        step: Number.isFinite(this.step) ? this.step : 1,
        disabled: this.disabled,
        invalid: this.invalid,
        readOnly: this.readOnly,
        required: this.required,
        name: this.name || undefined,
        onValueChange: (details: { value: string; valueAsNumber: number }) => {
          this.value = details.value
          this.emit<LarosNumberChangeDetail>('laros-number-change', {
            value: details.value,
            valueAsNumber: details.valueAsNumber,
          })
        },
      }),
      (service, normalize) =>
        zagNumberInput.connect(service, normalize as Parameters<typeof zagNumberInput.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    return html`
      <div class="l-number-input" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="l-label" ${spreadProps(api.getLabelProps())}>${this.label}</label>`
            : nothing
        }
        <div
          class=${cx('l-number-control', this.invalid && 'is-invalid')}
          ${spreadProps(api.getControlProps())}
        >
          <button
            type="button"
            class="l-number-btn"
            aria-label="Decrease"
            ${spreadProps(api.getDecrementTriggerProps())}
          >
            <laros-icon name="minus" size=${12}></laros-icon>
          </button>
          <input class="l-number-field" ${spreadProps(api.getInputProps())} />
          <button
            type="button"
            class="l-number-btn"
            aria-label="Increase"
            ${spreadProps(api.getIncrementTriggerProps())}
          >
            <laros-icon name="plus" size=${12}></laros-icon>
          </button>
        </div>
      </div>
    `
  }
}

/** Accessible single- or multi-thumb range slider powered by `@zag-js/slider`. */
export class LarosSliderElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    value: { attribute: false },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    orientation: { type: String, reflect: true },
    label: { type: String },
    name: { type: String },
    showValue: { type: Boolean, attribute: 'show-value' },
  }

  declare value: number | number[]
  declare min: number
  declare max: number
  declare step: number
  declare disabled: boolean
  declare invalid: boolean
  declare readOnly: boolean
  declare orientation: LarosFormOrientation
  declare label: string
  declare name: string
  declare showValue: boolean

  private readonly zag: { readonly api: ReturnType<typeof zagSlider.connect> }

  constructor() {
    super()
    this.value = 50
    this.min = 0
    this.max = 100
    this.step = 1
    this.disabled = false
    this.invalid = false
    this.readOnly = false
    this.orientation = 'horizontal'
    this.label = ''
    this.name = ''
    this.showValue = false
    this.zag = this.useZag(
      zagSlider.machine,
      () => ({
        value: toSliderArray(this.value),
        min: Number.isFinite(this.min) ? this.min : 0,
        max: Number.isFinite(this.max) ? this.max : 100,
        step: Number.isFinite(this.step) && this.step > 0 ? this.step : 1,
        disabled: this.disabled,
        invalid: this.invalid,
        readOnly: this.readOnly,
        orientation: this.orientation,
        name: this.name || undefined,
        onValueChange: (details: { value: number[] }) => {
          this.value = details.value
          this.emit<LarosSliderChangeDetail>('laros-slider-change', {
            value: details.value,
            valueAsNumber: details.value[0] ?? 0,
          })
        },
      }),
      (service, normalize) =>
        zagSlider.connect(service, normalize as Parameters<typeof zagSlider.connect>[1]),
    )
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const values = api.value.length > 0 ? api.value : toSliderArray(this.value)
    return html`
      <div
        class=${cx('l-slider', `l-slider--${this.orientation}`)}
        ${spreadProps(api.getRootProps())}
      >
        ${
          this.label || this.showValue
            ? html`<div class="l-slider-head">
                ${
                  this.label
                    ? html`<label class="l-label" ${spreadProps(api.getLabelProps())}
                        >${this.label}</label
                      >`
                    : html`<span></span>`
                }
                ${
                  this.showValue
                    ? html`<output class="l-slider-value" ${spreadProps(api.getValueTextProps())}>
                        ${values.join(' – ')}
                      </output>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <div class="l-slider-control" ${spreadProps(api.getControlProps())}>
          <div class="l-slider-track" ${spreadProps(api.getTrackProps())}>
            <div class="l-slider-range" ${spreadProps(api.getRangeProps())}></div>
          </div>
          ${values.map(
            (_, index) => html`
              <div class="l-slider-thumb" ${spreadProps(api.getThumbProps({ index }))}>
                <input ${spreadProps(api.getHiddenInputProps({ index }))} />
              </div>
            `,
          )}
        </div>
      </div>
    `
  }
}

/** One-time password / PIN segmented input powered by `@zag-js/pin-input`. */
export class LarosInputOtpElement extends LarosPrimitiveElement {
  static override properties = {
    ...LarosPrimitiveElement.properties,
    length: { type: Number },
    value: { type: String },
    otp: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    required: { type: Boolean, reflect: true },
    mask: { type: Boolean, reflect: true },
    maskDelay: { type: Number, attribute: 'mask-delay' },
    placeholder: { type: String },
    type: { type: String },
    label: { type: String },
    name: { type: String },
  }

  declare length: number
  declare value: string
  declare otp: boolean
  declare disabled: boolean
  declare invalid: boolean
  declare readOnly: boolean
  declare required: boolean
  declare mask: boolean
  declare maskDelay: number
  declare placeholder: string
  declare type: 'numeric' | 'alphanumeric' | 'alphabetic'
  declare label: string
  declare name: string

  private readonly zag: { readonly api: ReturnType<typeof zagPinInput.connect> }
  private revealedIndices = new Set<number>()
  private revealTimers = new Map<number, ReturnType<typeof setTimeout>>()

  constructor() {
    super()
    this.length = 6
    this.value = ''
    this.otp = true
    this.disabled = false
    this.invalid = false
    this.readOnly = false
    this.required = false
    this.mask = false
    this.maskDelay = 600
    this.placeholder = '○'
    this.type = 'numeric'
    this.label = ''
    this.name = ''
    this.zag = this.useZag(
      zagPinInput.machine,
      () => ({
        count: Number.isFinite(this.length) && this.length > 0 ? Math.floor(this.length) : 6,
        value: toOtpArray(this.value, this.length),
        otp: this.otp,
        disabled: this.disabled,
        invalid: this.invalid,
        readOnly: this.readOnly,
        required: this.required,
        mask: false,
        placeholder: this.placeholder,
        type: this.type,
        name: this.name || undefined,
        onValueChange: (details: { value: string[]; valueAsString: string }) => {
          const prev = toOtpArray(this.value, this.length)
          if (this.mask && this.maskDelay > 0) {
            details.value.forEach((ch, idx) => {
              if (ch && ch !== prev[idx]) this.scheduleMask(idx)
              else if (!ch) this.clearMaskTimer(idx)
            })
          }
          this.value = details.valueAsString
          this.emit<LarosOtpChangeDetail>('laros-otp-change', {
            value: details.value,
            valueAsString: details.valueAsString,
          })
        },
        onValueComplete: (details: { value: string[]; valueAsString: string }) => {
          this.value = details.valueAsString
          this.emit<LarosOtpChangeDetail>('laros-otp-complete', {
            value: details.value,
            valueAsString: details.valueAsString,
          })
        },
      }),
      (service, normalize) =>
        zagPinInput.connect(service, normalize as Parameters<typeof zagPinInput.connect>[1]),
    )
  }

  private clearMaskTimer(index: number): void {
    const existing = this.revealTimers.get(index)
    if (existing !== undefined) {
      clearTimeout(existing)
      this.revealTimers.delete(index)
    }
    this.revealedIndices.delete(index)
  }

  private scheduleMask(index: number): void {
    this.clearMaskTimer(index)
    this.revealedIndices.add(index)
    const timer = setTimeout(() => {
      this.revealedIndices.delete(index)
      this.revealTimers.delete(index)
      this.requestUpdate()
    }, this.maskDelay)
    this.revealTimers.set(index, timer)
  }

  override disconnectedCallback(): void {
    for (const timer of this.revealTimers.values()) clearTimeout(timer)
    this.revealTimers.clear()
    this.revealedIndices.clear()
    super.disconnectedCallback()
  }

  override render(): TemplateResult {
    const api = this.zag.api
    const count = Number.isFinite(this.length) && this.length > 0 ? Math.floor(this.length) : 6
    const indices = Array.from({ length: count }, (_, idx) => idx)
    const chars = toOtpArray(this.value, count)
    return html`
      <div class="l-otp" ${spreadProps(api.getRootProps())}>
        ${
          this.label
            ? html`<label class="l-label" ${spreadProps(api.getLabelProps())}>${this.label}</label>`
            : nothing
        }
        <input ${spreadProps(api.getHiddenInputProps())} />
        <div class="l-otp-control" ${spreadProps(api.getControlProps())}>
          ${indices.map((index) => {
            const cellProps = api.getInputProps({ index }) as Record<string, unknown>
            const shouldHide =
              this.mask && Boolean(chars[index]) && !this.revealedIndices.has(index)
            return html`
              <input
                class=${cx('l-otp-cell', this.invalid && 'is-invalid')}
                ${spreadProps(cellProps)}
                type=${shouldHide ? 'password' : 'text'}
              />
            `
          })}
        </div>
      </div>
    `
  }
}
